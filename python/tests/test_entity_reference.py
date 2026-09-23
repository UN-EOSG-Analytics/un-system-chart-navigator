"""The reusable catalogue is independent of website visibility."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from entity_reference import build_reference


def record(code, **fields):
    return {"record_id": f"rec-{code}", "entity": code,
            "entity_long": f"Full {code}", **fields}


class EntityReferenceTests(unittest.TestCase):
    def test_hidden_entities_survive_but_submissions_do_not(self):
        rows = [record("A", on_display="False", entity_aliases="Old A"),
                record("B", added_via_form="TRUE"), record("C", entity_long="")]
        result = build_reference(rows, {"sha256": "fixture"})
        self.assertEqual([e["code"] for e in result["entities"]], ["A"])
        self.assertEqual(result["entities"][0]["aliases"], ["Old A"])
        self.assertFalse(result["entities"][0]["visible"])
        self.assertEqual(result["excluded_count"], 2)

    def test_identity_and_categories_are_preserved(self):
        row = record("ECA", category="Regional Commissions",
                     un_principal_organ="['Economic and Social Council']")
        entity = build_reference([row], {})["entities"][0]
        self.assertEqual(entity["id"], "systemchart:rec-ECA")
        self.assertEqual(entity["principal_organs"], ["Economic and Social Council"])
        self.assertEqual(entity["category"], "Regional Commissions")

    def test_named_records_need_no_acronym_and_review_can_be_unknown(self):
        entity = build_reference([record(None)], {})["entities"][0]
        self.assertIsNone(entity["code"])
        self.assertIsNone(entity["review_needed"])
        self.assertEqual(entity["id"], "systemchart:rec-None")

    def test_submission_flags(self):
        for flag in (True, "True", "TRUE", "true"):
            self.assertEqual(build_reference([record("A", added_via_form=flag)], {})["entities"], [])

    def test_duplicate_codes_or_ids_fail(self):
        with self.assertRaises(ValueError):
            build_reference([record("A"), record("A")], {})
        with self.assertRaises(ValueError):
            build_reference([record("A"), record("B", record_id="rec-A")], {})


if __name__ == "__main__":
    unittest.main()
