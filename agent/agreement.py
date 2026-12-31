"""How often do the models agree, with themselves and with each other? Code only, no model as judge.

    python agent/agreement.py

Within:  two repeats of the same model give the same answer to the same question.
Between: two different models give the same answer to the same question.
Both are shares of all pairs of answers. A missing answer, or a run that used a tool, never agrees.

Test 1 (facts):  seven fields for each of three papers, from runs.json and runs_plain.json.
Test 2 (reasons): one label for each of seven differences, from why.json and why_plain.json.
The labels in data/hoce.json are one reader's view, so for test 2 agreement is the main result
and the match with those labels comes second. Seven questions make this a pilot, not a benchmark.
"valid" leaves out the answers without a label, so that a broken reply is not mistaken for another opinion.
"""
import json
from collections import Counter
from itertools import combinations
from pathlib import Path

from evaluate import FIELDS, value

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "agent"
LABELS = ("meaning", "measurement", "context")


def label(answer, n):
    """The label a run gave to difference n, or None."""
    block = answer.get(str(n)) if isinstance(answer, dict) else None
    v = block.get("label") if isinstance(block, dict) else block
    v = v.strip().lower() if isinstance(v, str) else None
    return v if v in LABELS else None


def pairs(questions):
    """questions: one {model: [answers of its repeats]} per question. Returns agreeing and all pairs."""
    same = lambda a, b: a is not None and a == b
    within = [same(a, b) for q in questions for got in q.values() for a, b in combinations(got, 2)]
    between = [same(a, b) for q in questions for x, y in combinations(q.values(), 2) for a in x for b in y]
    return {"within": [sum(within), len(within)], "between": [sum(between), len(between)]}


def majority(got):
    """The label given most often, or None on a tie."""
    ranked = Counter(g for g in got if g).most_common(2)
    return None if not ranked or (len(ranked) == 2 and ranked[0][1] == ranked[1][1]) else ranked[0][0]


def same_majority(questions):
    """For how many questions do all models have the same most common label?"""
    tops = [{majority(got) for got in q.values()} for q in questions]
    return [sum(len(t) == 1 and None not in t for t in tops), len(tops)]


def scores(rows):
    """Agreement between answers, and the share of answers that match each reader."""
    match = lambda who: [sum(g == r[who] for r in rows for got in r["got"].values() for g in got),
                         sum(len(got) for r in rows for got in r["got"].values())]
    return {**pairs([r["got"] for r in rows]), "match": match("table"), "match_reader_2": match("reader_2")}


def by_model(runs, get):
    models = sorted({r["model"] for r in runs})
    return {m: [None if r["tool_calls"] else get(r["answer"])
                for r in sorted(runs, key=lambda r: r["repeat"]) if r["model"] == m] for m in models}


def load(name):
    path = DATA / name
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else None


def main():
    out = {"facts": {}, "reasons": {}}
    for arm, end in (("definitions", ""), ("plain", "_plain")):
        runs = load(f"runs{end}.json")
        if runs:
            out["facts"][arm] = pairs([by_model([r for r in runs if r["paper"] == p], lambda a, f=f: value(a, f))
                                       for p in "ABC" for f in FIELDS])
        runs = load(f"why{end}.json")
        if runs:
            table = {d["id"]: d["type"] for d in json.loads((ROOT / "data" / "hoce.json").read_text(encoding="utf-8"))["differences"]}
            items = json.loads((ROOT / "agent" / "why_items.json").read_text(encoding="utf-8"))
            second = json.loads((ROOT / "agent" / "why_human.json").read_text(encoding="utf-8"))["reader_2"]["labels"]
            rows = [{"id": i["id"], "table": table[i["id"]], "reader_2": second[str(i["n"])], "got": by_model(runs, lambda a, n=i["n"]: label(a, n))} for i in items]
            valid = [{**r, "got": {m: [g for g in got if g] for m, got in r["got"].items()}} for r in rows]
            broken = sum(not any(label(r["answer"], i["n"]) for i in items) for r in runs)
            out["reasons"][arm] = {**scores(rows), "valid": scores(valid), "replies": [len(runs) - broken, len(runs)],
                                   "same_majority": same_majority([r["got"] for r in rows]),
                                   "readers": [sum(r["table"] == r["reader_2"] for r in rows), len(rows)],
                                   "tool_calls": sum(r["tool_calls"] for r in runs), "items": rows}
    (DATA / "agreement.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for test, arms in out.items():
        for arm, r in arms.items():
            print(test, arm, {k: v for k, v in r.items() if k != "items"})


if __name__ == "__main__":
    main()
