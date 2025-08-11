# ReplaceHolly — AI Movie Platform (MVP Scaffold)

This repository contains a minimal end-to-end scaffold for an AI-powered movie creation pipeline:

- Frontend: Next.js UI to enter a prompt, monitor progress, and preview outputs
- Backend: Node.js Express server with a modular pipeline for Script → Shots → Storyboards → Scene → Assembly
- Storage: Local `data/` folder for artifacts (scripts, JSON, images/video placeholders)

This MVP uses stubbed providers by default. If you add API keys and FFmpeg, it can produce basic outputs and is ready to integrate real AI APIs (OpenAI/Anthropic, Runway/Pika/Stability, ElevenLabs, Suno, etc.).

## Stack
- Frontend: Next.js, React
- Backend: Node.js (Express), dotenv
- Optional: FFmpeg (for video assembly), real AI API keys via environment variables

## Quick start

1) Prerequisites
- Node.js 18+
- (Optional) FFmpeg in PATH (for video assembly)

2) Backend

- Copy env example and adjust as needed

```powershell
Copy-Item .\backend\.env.example .\backend\.env
```

- Install dependencies and run the server

```powershell
cd .\backend
npm install
npm run dev
```

Backend will start on http://localhost:4000.

3) Frontend

- Install dependencies and run the dev server

```powershell
cd ..\frontend
npm install
npm run dev
```

Frontend will start on http://localhost:3000.

4) Use it
- Open http://localhost:3000
- Enter a prompt and submit
- Watch job status update through stages
- If FFmpeg and/or provider API keys are present, you’ll see richer artifacts and final video output

## Configuration

Backend `.env` variables:

- PORT=4000
- STORAGE_DIR=../data
- OPENAI_API_KEY=...
- ANTHROPIC_API_KEY=...
- ELEVENLABS_API_KEY=...
- SUNO_API_KEY=...
- VIDEO_PROVIDER=runway|pika|stability|sora|mock

If no keys are set, the server uses mock generators that produce placeholder artifacts.

## Architecture

- pipeline/pipeline.js orchestrates stages and persists job state under `data/jobs/<jobId>`
- services/* implement logical steps (script/storyboard/video/voice/music/edit)
- providers/* wrap external APIs; all are optional and mocked if not configured
- routes/movies.js exposes endpoints to create and track jobs

## API

- POST /api/movies
  - body: { prompt: string, options?: { scenes?: number, style?: string, language?: string } }
  - returns: { id: string }

- GET /api/movies/:id
  - returns: job object with status and artifacts

- GET /api/movies
  - returns: list of jobs (summary)

- Static assets: GET /assets/* serves files from STORAGE_DIR

## Notes
- This is an MVP scaffold intended for rapid experimentation. Replace mock providers with real integrations incrementally.
- If FFmpeg isn't installed, the edit step will skip final video rendering and report a helpful message.

## Next steps
- Add Redis/BullMQ for distributed/robust job processing
- Add WebSockets/SSE for live progress updates
- Integrate real providers (OpenAI/Anthropic, Runway/Pika/Stability, ElevenLabs, Suno)
- Implement actor-consistent character IDs and embeddings
- Add authentication and monetization tiers
- Move storage to S3/GCS and adopt cloud GPU workers
