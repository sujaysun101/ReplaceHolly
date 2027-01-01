import pathlib
import tempfile
import unittest
import uuid

from pipeline.main import handle_job_validation, handle_missed_call_summary, render_prometheus_metrics


class TestReplaceHollyPipelineHttp(unittest.TestCase):
    def test_validate_job_endpoint_logic(self) -> None:
        jid = str(uuid.uuid4())
        with tempfile.TemporaryDirectory() as tmp:
            code, body = handle_job_validation(
                {"job_id": jid, "prompt": "Intro video", "duration_sec": 45},
                base_dir=pathlib.Path(tmp),
            )
            self.assertEqual(code, 200)
            self.assertEqual(body["output_filename"], f"{jid}.mp4")

            bad_code, bad_body = handle_job_validation(
                {"job_id": "../escape", "prompt": "x", "duration_sec": 10},
                base_dir=pathlib.Path(tmp),
            )
            self.assertEqual(bad_code, 422)
            self.assertEqual(bad_body["error_code"], "INVALID_INPUT")

    def test_missed_call_priority(self) -> None:
        code, body = handle_missed_call_summary(
            {"caller_number": "+15551234567", "intent": "Urgent pipe leak in lobby"}
        )
        self.assertEqual(code, 200)
        self.assertEqual(body["priority"], "high")
        self.assertEqual(handle_missed_call_summary({"caller_number": "", "intent": "hi"})[0], 422)

    def test_metrics_exposition(self) -> None:
        self.assertIn("replaceholly_jobs_validated_total", render_prometheus_metrics())


if __name__ == "__main__":
    unittest.main()
