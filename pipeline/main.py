"""Non-TS Python HTTP service for ReplaceHolly's media pipeline & missed-call intake."""

from __future__ import annotations

import json
import os
import pathlib
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any

from pipeline.job_validator import sanitize_pipeline_error, validate_render_job

MAX_BODY_BYTES = 512 * 1024
_lock = threading.Lock()
_jobs_validated = 0


def _inc_jobs() -> int:
    global _jobs_validated
    with _lock:
        _jobs_validated += 1
        return _jobs_validated


def _get_jobs() -> int:
    with _lock:
        return _jobs_validated


def _allowed_origins() -> set[str]:
    raw = os.environ.get("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
    return {item.strip() for item in raw.split(",") if item.strip() and item.strip() != "*"}


def handle_job_validation(payload: dict[str, Any], base_dir: pathlib.Path | None = None) -> tuple[int, dict[str, Any]]:
    storage = base_dir if base_dir is not None else pathlib.Path(os.environ.get("JOBS_DIR", "./data/jobs"))
    try:
        job = validate_render_job(
            job_id=str(payload.get("job_id", "")),
            prompt=str(payload.get("prompt", "")),
            duration_sec=payload.get("duration_sec"),
            base_dir=storage,
        )
    except ValueError as exc:
        return 422, {"error": str(exc), "error_code": sanitize_pipeline_error("INVALID_INPUT")}
    _inc_jobs()
    return 200, {
        "job_id": job.job_id,
        "duration_sec": job.duration_sec,
        "output_filename": job.output_path.name,
    }


def handle_missed_call_summary(payload: dict[str, Any]) -> tuple[int, dict[str, Any]]:
    caller = str(payload.get("caller_number", "")).strip()
    intent = str(payload.get("intent", "")).strip()
    if not caller or len(caller) > 32:
        return 422, {"error": "caller_number must be 1-32 characters"}
    if not intent or len(intent) > 500:
        return 422, {"error": "intent must be 1-500 characters"}
    needs_callback = bool(payload.get("needs_callback", True))
    priority = "high" if any(k in intent.lower() for k in ("urgent", "emergency", "leak", "outage")) else "normal"
    return 200, {
        "caller_number": caller,
        "intent": intent,
        "needs_callback": needs_callback,
        "priority": priority,
    }


def render_prometheus_metrics() -> str:
    return (
        "# HELP replaceholly_jobs_validated_total Total media render jobs validated\n"
        "# TYPE replaceholly_jobs_validated_total counter\n"
        f"replaceholly_jobs_validated_total {_get_jobs()}\n"
    )


class ReplaceHollyHandler(BaseHTTPRequestHandler):
    def _send(self, status: int, body: bytes, content_type: str) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        origin = self.headers.get("Origin", "")
        if origin and origin in _allowed_origins():
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.end_headers()
        self.wfile.write(body)

    def _send_json(self, status: int, payload: dict[str, Any]) -> None:
        self._send(status, json.dumps(payload).encode("utf-8"), "application/json; charset=utf-8")

    def do_GET(self) -> None:  # noqa: N802
        if self.path == "/health":
            self._send_json(200, {"status": "ok", "service": "replaceholly-pipeline"})
            return
        if self.path == "/metrics":
            self._send(200, render_prometheus_metrics().encode("utf-8"), "text/plain; version=0.0.4; charset=utf-8")
            return
        self._send_json(404, {"error": "not found"})

    def do_POST(self) -> None:  # noqa: N802
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > MAX_BODY_BYTES:
            self._send_json(413 if length > MAX_BODY_BYTES else 400, {"error": "invalid body size"})
            return
        try:
            payload = json.loads(self.rfile.read(length))
        except json.JSONDecodeError:
            self._send_json(400, {"error": "invalid json"})
            return
        if not isinstance(payload, dict):
            self._send_json(400, {"error": "json body must be an object"})
            return
        if self.path == "/api/jobs/validate":
            code, body = handle_job_validation(payload)
            self._send_json(code, body)
            return
        if self.path == "/api/calls/summarize":
            code, body = handle_missed_call_summary(payload)
            self._send_json(code, body)
            return
        self._send_json(404, {"error": "not found"})


def main() -> None:
    port = int(os.environ.get("PORT", "8095"))
    server = ThreadingHTTPServer(("0.0.0.0", port), ReplaceHollyHandler)
    server.serve_forever()


if __name__ == "__main__":
    main()
