"""A versioned identity reference, independent of website display filters."""
from __future__ import annotations

import ast
import hashlib
import json
from pathlib import Path


def text(value: object) -> str:
    return "" if value is None or str(value) == "nan" else str(value).strip()


def list_value(value: object) -> list[str]:
    if isinstance(value, list):
        return [text(item) for item in value if text(item)]
    raw = text(value)
    if raw.startswith("["):
        parsed = ast.literal_eval(raw)
        if not isinstance(parsed, list):
            raise ValueError("Expected a list")
        return list_value(parsed)
    return [item.strip() for item in raw.split(",") if item.strip()]


def is_submission(row: dict) -> bool:
    return text(row.get("added_via_form")).lower() == "true"


def identity(row: dict) -> dict:
    code = text(row.get("entity")) or None
    record_id = text(row.get("record_id"))
    if not record_id:
        raise ValueError(f"Missing stable record ID: {code}")
    return {
        "id": f"systemchart:{record_id}", "code": code,
        "name": text(row["entity_long"]),
        "aliases": list_value(row.get("entity_aliases")),
        "category": text(row.get("category")) or None,
        "subcategory": text(row.get("subcategory")) or None,
        "principal_organs": list_value(row.get("un_principal_organ")),
        "visible": text(row.get("on_display")).lower() == "true",
        "review_needed": (text(row.get("review_needed")).lower() == "true"
                          if text(row.get("review_needed")) else None),
    }


def build_reference(rows: list[dict], source: dict) -> dict:
    accepted = [r for r in rows if not is_submission(r)
                and text(r.get("entity_long"))]
    entities = sorted(map(identity, accepted), key=lambda e: (e["code"] or "", e["id"]))
    for field in ("id", "code"):
        values = [e[field].casefold() for e in entities if e[field]]
        if len(values) != len(set(values)):
            raise ValueError(f"Duplicate entity {field}")
    return {"schema_version": 1, "source": source, "entities": entities,
            "excluded_count": len(rows) - len(accepted)}


def write_reference(rows: list[dict], source_path: Path | None, destination: Path) -> None:
    source = {"kind": "System Chart / Airtable catalogue",
              "sha256": hashlib.sha256(source_path.read_bytes() if source_path else
                                       json.dumps(rows, sort_keys=True, default=str).encode()).hexdigest()}
    result = build_reference(rows, source)
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")


def main() -> None:
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    records = json.loads(args.source.read_text())
    rows = [{**r["fields"], "record_id": r["id"]} for r in records]
    write_reference(rows, args.source, args.destination)


if __name__ == "__main__":
    main()
