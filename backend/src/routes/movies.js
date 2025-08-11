import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { JOBS_DIR, writeJson, readJson } from '../utils/storage.js';
import { runPipeline } from '../pipeline/pipeline.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  // list jobs (summary)
  res.json({ ok: true, items: [] });
});

router.post('/', async (req, res) => {
  const { prompt, options = {} } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ ok: false, error: 'prompt is required' });
  }
  const id = uuidv4();
  const jobDir = path.join(JOBS_DIR, id);
  const jobFile = path.join(jobDir, 'job.json');
  const initial = {
    id,
    prompt,
    options,
    status: 'queued',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    stages: [],
    artifacts: {}
  };
  await writeJson(jobFile, initial);

  // Fire-and-forget pipeline
  runPipeline(id).catch(async (err) => {
    const failed = await readJson(jobFile, initial);
    failed.status = 'failed';
    failed.error = err?.message || String(err);
    failed.updatedAt = new Date().toISOString();
    await writeJson(jobFile, failed);
  });

  res.json({ ok: true, id });
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const job = await readJson(path.join(JOBS_DIR, id, 'job.json'));
  if (!job) return res.status(404).json({ ok: false, error: 'not found' });
  res.json({ ok: true, job });
});

export default router;
