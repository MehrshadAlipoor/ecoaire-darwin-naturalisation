"""Check that data/hoce.json is complete: every cell has a summary and a source, every difference a valid type."""
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
data = json.loads((root / "data" / "hoce.json").read_text(encoding="utf-8"))
ids = {s["id"] for s in data["studies"]}
problems = []
for s in data["studies"]:
    for k in "HOCE":
        for field in ("short", "summary", "where"):
            if not s[k].get(field):
                problems.append(f"{s['id']}.{k} has no {field}")
for d in data["differences"]:
    if d["type"] not in ("meaning", "measurement", "context") or d["dimension"] not in "HOCE" or not set(d["studies"]) <= ids:
        problems.append(f"difference {d['id']} is not valid")
if problems:
    raise SystemExit("\n".join(problems))
print(f"{len(ids)} studies, {4 * len(ids)} cells and {len(data['differences'])} differences are complete")
