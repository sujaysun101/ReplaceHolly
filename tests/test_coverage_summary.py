import unittest

from tools.coverage_summary import build_coverage_summary


class TestCoverageSummary(unittest.TestCase):
    def test_builds_sorted_summary_with_missing_callback_warning(self):
        res = build_coverage_summary(
            "Evening Shift 5pm-11pm",
            "Alex",
            [
                {"caller": "Sam", "phone": "555-0101", "topic": "Reschedule", "priority": "normal"},
                {"caller": "Dana", "phone": "", "topic": "Urgent pipe leak", "priority": "urgent", "action_needed": "Call dispatch"},
            ],
        )
        self.assertEqual(res["total_items"], 2)
        self.assertEqual(res["urgent_count"], 1)
        self.assertEqual(res["missing_callback"], ["Dana"])
        self.assertEqual(res["items"][0]["caller"], "Dana")
        self.assertIn("NO CALLBACK NUMBER", res["text"])
        self.assertIn("Call dispatch", res["text"])

    def test_rejects_invalid_inputs(self):
        with self.assertRaises(ValueError):
            build_coverage_summary("", "Alex", [])
        with self.assertRaises(ValueError):
            build_coverage_summary("Morning", "", [])
        with self.assertRaises(ValueError):
            build_coverage_summary("Morning", "Alex", [{"caller": "", "priority": "normal"}])
        with self.assertRaises(ValueError):
            build_coverage_summary("Morning", "Alex", [{"caller": "Pat", "priority": "critical"}])


if __name__ == "__main__":
    unittest.main()
