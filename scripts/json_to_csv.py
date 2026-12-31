"""Write data/hoce.csv (one row per study and H-O-C-E dimension) from data/hoce.json."""
import csv
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
data = json.loads((root / "data" / "hoce.json").read_text(encoding="utf-8"))

with open(root / "data" / "hoce.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["study", "citation", "doi", "dimension", "summary", "quote", "source_location", "verdict"])
    for s in data["studies"]:
        for k in "HOCE":
            x = s[k]
            w.writerow([s["id"], s["short"], s["doi"], k, x["summary"], x.get("quote", ""),
                        x["where"], x.get("verdict", "")])
print("wrote data/hoce.csv")
