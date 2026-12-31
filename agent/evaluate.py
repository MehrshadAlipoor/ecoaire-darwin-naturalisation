"""Score the agent runs with code only. No model judges another model.

    python agent/evaluate.py --texts <folder with A.txt, B.txt, C.txt>

Reasoning: is each quoted passage really in the paper? (4 quotes per run)
Output:    does each coded field equal the reference table? (7 fields per run)
Stability: do all repeats give the same answer?
A missing or invalid answer, or a run that used any tool, counts as wrong. Nothing is dropped.
"""
import argparse
import json
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FIELDS = {"outcome": "O", "similarity": "O", "community": "O", "sites": "C", "species": "C",
          "overall_phylogenetic_effect": "E", "verdict": "E"}


def squash(text):
    """Letters and digits only, lower case: ignores line breaks, hyphenation and quote styles, never words."""
    return "".join(c for c in unicodedata.normalize("NFKC", str(text)).lower() if c.isalnum())


def quote_ok(quote, squashed_paper):
    """True only if the whole quote (at least 5 words) stands in the paper as one passage."""
    return isinstance(quote, str) and len(quote.split()) >= 5 and squash(quote) in squashed_paper


def value(answer, field):
    """The agent's value for a field in comparable form, or None."""
    block = answer.get(FIELDS[field]) if isinstance(answer, dict) else None
    v = block.get(field) if isinstance(block, dict) else None
    if field == "similarity":
        return sorted({str(x).lower() for x in v}) if isinstance(v, list) and v else None
    if field in ("sites", "species"):
        if isinstance(v, str) and v.replace(",", "").isdigit():
            v = int(v.replace(",", ""))
        return v if type(v) is int else None
    return v.strip().lower() if isinstance(v, str) else None


def quote_of(answer, dim):
    block = answer.get(dim) if isinstance(answer, dict) else None
    return block.get("quote") if isinstance(block, dict) else None


def score(runs, ref, papers):
    models = sorted({r["model"] for r in runs})
    repeats = max(r["repeat"] for r in runs)
    for r in runs:
        r["answer"] = None if r["tool_calls"] else r["answer"]  # it may have looked outside the paper
    cells, summary = [], []
    for m in models:
        q_ok = f_ok = stable = 0
        for p in "ABC":
            group = [r for r in runs if r["model"] == m and r["paper"] == p]
            for dim in "HOCE":
                ok = sum(quote_ok(quote_of(r["answer"], dim), papers[p]) for r in group)
                q_ok += ok
                cells.append({"model": m, "paper": p, "kind": "quote", "item": dim, "ok": ok})
            for f in FIELDS:
                got = [value(r["answer"], f) for r in group]
                ok = sum(g == ref[p][f] for g in got)
                same = len(got) == repeats and None not in got and all(g == got[0] for g in got)
                f_ok += ok
                stable += same
                cells.append({"model": m, "paper": p, "kind": "field", "item": f, "ok": ok, "stable": same,
                              "got": got, "expected": ref[p][f]})
        mine = [r for r in runs if r["model"] == m]
        summary.append({"model": m, "quotes_ok": q_ok, "quotes_total": 12 * repeats,
                        "fields_ok": f_ok, "fields_total": 21 * repeats, "stable": stable, "stable_total": 21,
                        "runs": len(mine), "tool_calls": sum(r["tool_calls"] for r in mine),
                        "no_answer": 3 * repeats - sum(r["answer"] is not None for r in mine)})
    return {"repeats": repeats, "models": models, "summary": summary, "cells": cells}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--texts", type=Path, required=True)
    texts = ap.parse_args().texts
    data = ROOT / "data" / "agent"
    ref = json.loads((ROOT / "agent" / "reference.json").read_text(encoding="utf-8"))
    papers = {p: squash((texts / f"{p}.txt").read_text(encoding="utf-8")) for p in "ABC"}
    out = {"fields": list(FIELDS)}
    for name, file in (("definitions", "runs.json"), ("plain", "runs_plain.json")):
        if (data / file).exists():
            out[name] = score(json.loads((data / file).read_text(encoding="utf-8")), ref, papers)
            for s in out[name]["summary"]:
                print(name, s)
    (data / "metrics.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
