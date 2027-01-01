# Gaffer *(formerly `ReplaceHolly`)*

Batch video job validation and processing pipeline that catches broken render configs before burning GPU credits.

> **Brand rename note:** Canonical V2 brand is **`Gaffer`** (`ReplaceHolly` → `Gaffer`).

## Architecture (Non-TS Backend Majority — `#1` Python)
- **Pipeline Service (`pipeline/`):** Non-TS **Python 3.13** HTTP service (`/health`, `/metrics` Prometheus, `/api/jobs/validate`, `/api/calls/summarize`) with canonical UUID v4 path containment and sanitized error codes.
- **Database & Cache:** Standalone PostgreSQL 17 (`migrations/001_jobs_and_calls.sql`) + Redis 7 (no Supabase).
- **Legacy Node Backend (`backend/`):** Retained during transition with hardened CORS allowlist, security headers, and `jobValidation.js`.
- **Infra & Load Testing:** Non-root `Dockerfile.pipeline`, `docker-compose.yml`, and `loadtest/k6_smoke.js`.

## Verification

```bash
python3 -B -m unittest discover -s tests -v
```
