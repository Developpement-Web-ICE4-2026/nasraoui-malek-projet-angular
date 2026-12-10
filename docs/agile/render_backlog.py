"""Rebuild the CSV and Markdown views of backlog.json, or verify them with --check."""
import argparse
import csv
import io
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
STATUSES = ("Backlog", "À faire", "En cours", "En revue", "Terminé")


def render(items):
    seen = set()
    table = io.StringIO(newline="")
    writer = csv.DictWriter(table, fieldnames=items[0], lineterminator="\n")
    writer.writeheader()
    board = ["# Product backlog", "",
             "Local board for **Suivi du projet - SelmiDental**. Estimates are relative story points. "
             "Edit backlog.json and run `python docs/agile/render_backlog.py` to refresh both views.", ""]
    for status in STATUSES:
        members = [item["id"] for item in items if item["status"] == status]
        board.append(f"- **{status}** · {', '.join(members) or '—'}")
    for item in items:
        key = item["id"]
        if key in seen or item["status"] not in STATUSES or item["estimate_points"] <= 0:
            raise ValueError(f"Invalid work item {key}")
        deps = item["dependencies"]
        if any(dep not in seen for dep in deps):
            raise ValueError(f"Missing or out-of-order prerequisite for {key}")
        if item["status"] == "Terminé" and not item["evidence"]:
            raise ValueError(f"Missing completion evidence for {key}")
        seen.add(key)
        writer.writerow({**item, "dependencies": ", ".join(deps)})
        board.extend(["", f"### {key} — {item['title']}", "",
                      f"Sprint {item['sprint']} | {item['priority']} | {item['epic']} | "
                      f"{item['status']} | {item['estimate_points']} points", "",
                      item["user_story"] + ".", "", item["description"], "",
                      f"Acceptance: {item['acceptance_criteria']}.",
                      f"Dependencies: {', '.join(deps) or 'None'}."])
        if item["evidence"]:
            board.append(f"Evidence: {item['evidence']}")
    return {"backlog.csv": table.getvalue(), "BACKLOG.md": "\n".join(board) + "\n"}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    items = json.loads((ROOT / "backlog.json").read_text(encoding="utf-8"))
    for name, content in render(items).items():
        path = ROOT / name
        if args.check:
            if path.read_text(encoding="utf-8") != content:
                raise SystemExit(f"Stale view: {name}")
        else:
            path.write_text(content, encoding="utf-8", newline="\n")
    print(f"{len(items)} backlog items validated")
