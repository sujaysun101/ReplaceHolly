# ReplaceHolly

A Node backend and Next.js frontend skeleton with tests and no data layer.

## What it does
- Node backend with a src folder and its own package.json
- Next.js frontend app under frontend/
- Tests under tests/ for the skeleton
- Placeholder pipeline stages in the backend code, with no real provider wired in

## Who it is for
Developers who want a small two part web app skeleton to build on.

## Status
In development. Not deployed yet, so there is no live demo.

## Tech stack
Node backend and a Next.js frontend. There is no database, no auth, and no AI wiring in this repo.

## Getting started
Backend:

```sh
cd backend
npm install
npm run dev
```

Frontend:

```sh
cd frontend
npm install
npm run dev
```

## Security & validation tests
Movie job creation and lookup validate UUID v4 identifiers, keep job file paths confined inside `JOBS_DIR`, bound prompt length, allowlist job options, and hide internal pipeline exception strings from stored error payloads:

```sh
node --test backend/tests/jobValidation.test.js
```
