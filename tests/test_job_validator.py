import pathlib
import tempfile
import unittest
import uuid

from pipeline.job_validator import sanitize_pipeline_error, validate_render_job


class TestReplaceHollyJobValidator(unittest.TestCase):
    def test_valid_uuid_v4_job_resolves_inside_root(self) -> None:
        jid = str(uuid.uuid4())
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            job = validate_render_job(jid, "  Generate intro clip  ", 30, root)
            self.assertEqual(job.job_id, jid)
            self.assertEqual(job.prompt, "Generate intro clip")
            self.assertEqual(job.duration_sec, 30)
            self.assertEqual(job.output_path.parent, root.resolve())

    def test_rejects_traversal_and_bad_bounds(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            with self.assertRaises(ValueError):
                validate_render_job("../../etc/passwd", "ok", 10, root)
            with self.assertRaises(ValueError):
                validate_render_job(str(uuid.uuid4()), "", 10, root)
            with self.assertRaises(ValueError):
                validate_render_job(str(uuid.uuid4()), "ok", 601, root)
            with self.assertRaises(ValueError):
                validate_render_job(str(uuid.uuid4()), "ok", True, root)  # type: ignore[arg-type]

    def test_sanitizes_unknown_error_text(self) -> None:
        self.assertEqual(sanitize_pipeline_error("PROVIDER_TIMEOUT"), "PROVIDER_TIMEOUT")
        self.assertEqual(sanitize_pipeline_error("Traceback: secret key leak"), "INTERNAL_ERROR")


if __name__ == "__main__":
    unittest.main()
