"""Run the coding agent: every model reads every paper several times.

    python agent/run.py --texts <folder with A.txt, B.txt, C.txt> [--repeats 3] [--models id,id]

Needs the opencode CLI, signed in. Paper texts are not part of this repository.
Each call runs in an empty temporary folder that holds only the prompt and one paper.
--plain uses the same prompt without the definitions.
--why runs the second test (label seven differences between the papers). It needs no paper texts.
Finished calls are saved in data/agent/ and skipped on the next start.
"""
import argparse
import json
import os
import shutil
import subprocess
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "agent"
MODELS = ["opencode-go/deepseek-v4.1-flash", "opencode-go/glm-5.3-flash", "opencode-go/qwen3.8-flash"]
WHY_MESSAGE = "Follow the instructions in prompt.md. Reply with the JSON object only."
MESSAGE = "Follow the instructions in prompt.md for the attached paper.txt. Reply with the JSON object only."


def first_object(text):
    """Return the first complete JSON object in the text, or None."""
    decoder = json.JSONDecoder()
    for i, ch in enumerate(text):
        if ch == "{":
            try:
                obj, _ = decoder.raw_decode(text[i:])
                if isinstance(obj, dict):
                    return obj
            except json.JSONDecodeError:
                pass
    return None


def read_events(stdout):
    """Collect the answer text and the number of tool calls from the JSON event lines."""
    text, tools = [], 0
    for line in stdout.splitlines():
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            continue
        kind, part = str(event.get("type", "")), event.get("part") or {}
        if "tool" in kind or part.get("type") == "tool":
            tools += 1
        elif kind == "text":
            text.append(part.get("text") or event.get("text") or "")
    return "".join(text), tools


def call(prompt, model, paper, repeat, texts, timeout):
    exe = shutil.which("opencode")
    started = time.time()
    with tempfile.TemporaryDirectory() as tmp:
        shutil.copy(ROOT / "agent" / prompt, Path(tmp) / "prompt.md")
        cmd = [exe, "run", MESSAGE if texts else WHY_MESSAGE, "--standalone", "--archived", "--format", "json",
               "-m", model, "--file", "prompt.md"]
        if texts:
            shutil.copy(texts / f"{paper}.txt", Path(tmp) / "paper.txt")
            cmd += ["--file", "paper.txt"]
        try:
            p = subprocess.run(cmd, cwd=tmp, capture_output=True, text=True, encoding="utf-8",
                               errors="replace", timeout=timeout, stdin=subprocess.DEVNULL, env={**os.environ, "PWD": tmp})
            text, tools = read_events(p.stdout)
            error = None if text else f"no answer (exit code {p.returncode})"
        except subprocess.TimeoutExpired:
            text, tools, error = "", 0, "timeout"
    return {"model": model, "paper": paper, "repeat": repeat, "seconds": round(time.time() - started),
            "tool_calls": tools, "error": error, "answer": first_object(text)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--texts", type=Path)
    ap.add_argument("--why", action="store_true")
    ap.add_argument("--models", default=",".join(MODELS))
    ap.add_argument("--papers", default="A,B,C")
    ap.add_argument("--plain", action="store_true")
    ap.add_argument("--repeats", type=int, default=3)
    ap.add_argument("--parallel", type=int, default=6)
    ap.add_argument("--timeout", type=int, default=300)
    a = ap.parse_args()
    if not a.why and not a.texts:
        ap.error("--texts is needed unless --why is used")
    end = "_plain" if a.plain else ""
    prompt, out = (f"why{end}.md", DATA / f"why{end}.json") if a.why else (f"prompt{end}.md", DATA / f"runs{end}.json")
    papers = ["all"] if a.why else a.papers.split(",")
    texts = None if a.why else a.texts.resolve()

    runs = json.loads(out.read_text(encoding="utf-8")) if out.exists() else []
    runs = [r for r in runs if not r["error"]]  # calls that never answered are tried again
    done = {(r["model"], r["paper"], r["repeat"]) for r in runs}
    todo = [(m, p, n) for n in range(1, a.repeats + 1) for m in a.models.split(",") for p in papers
            if (m, p, n) not in done]
    with ThreadPoolExecutor(a.parallel) as pool:
        jobs = [pool.submit(call, prompt, m, p, n, texts, a.timeout) for m, p, n in todo]
        for job in as_completed(jobs):
            r = job.result()
            runs.append(r)
            runs.sort(key=lambda x: (x["model"], x["paper"], x["repeat"]))
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(json.dumps(runs, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
            print(r["model"], r["paper"], r["repeat"], f"{r['seconds']}s", "tools:", r["tool_calls"],
                  r["error"] or ("ok" if r["answer"] else "no JSON"), flush=True)


if __name__ == "__main__":
    main()
