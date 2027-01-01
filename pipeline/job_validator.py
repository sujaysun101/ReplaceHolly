"""Non-TS Python media pipeline validation helpers for ReplaceHolly."""

from __future__ import annotations

import pathlib
import uuid
from dataclasses import dataclass

MAX_PROMPT_CHARS = 2000
MAX_DURATION_SECONDS = 600
SAFE_ERROR_CODES = frozenset({
    "INVALID_INPUT",
    "UNSUPPORTED_MEDIA",
    "PROVIDER_TIMEOUT",
    "QUOTA_EXCEEDED",
    "INTERNAL_ERROR",
})


@dataclass(frozen=True)
class ValidatedRenderJob:
    job_id: str
    prompt: str
    duration_sec: int
    output_path: pathlib.Path


def validate_render_job(job_id: str, prompt: str, duration_sec: int, base_dir: pathlib.Path) -> ValidatedRenderJob:
    """Validate UUID v4 job IDs, prompt/duration bounds, and path containment."""
    try:
        parsed = uuid.UUID(job_id)
    except ValueError as exc:
        raise ValueError("job_id must be a valid UUID") from exc
    if parsed.version != 4 or str(parsed) != job_id.lower():
        raise ValueError("job_id must be a canonical UUID v4")

    cleaned_prompt = (prompt or "").strip()
    if not cleaned_prompt:
        raise ValueError("prompt must be non-empty")
    if len(cleaned_prompt) > MAX_PROMPT_CHARS:
        raise ValueError(f"prompt exceeds {MAX_PROMPT_CHARS} characters")

    if not isinstance(duration_sec, int) or isinstance(duration_sec, bool):
        raise ValueError("duration_sec must be an integer")
    if duration_sec <= 0 or duration_sec > MAX_DURATION_SECONDS:
        raise ValueError(f"duration_sec must be between 1 and {MAX_DURATION_SECONDS}")

    root = base_dir.resolve()
    target = (root / f"{parsed}.mp4").resolve()
    if root not in target.parents:
        raise ValueError("resolved output path escapes job storage directory")

    return ValidatedRenderJob(
        job_id=str(parsed),
        prompt=cleaned_prompt,
        duration_sec=duration_sec,
        output_path=target,
    )


def sanitize_pipeline_error(raw_code: str | None) -> str:
    """Never leak raw exception messages or stack traces into persisted job records."""
    code = (raw_code or "").strip().upper()
    return code if code in SAFE_ERROR_CODES else "INTERNAL_ERROR"
