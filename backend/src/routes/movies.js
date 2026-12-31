import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { JOBS_DIR, writeJson, readJson } from '../utils/storage.js';
import { runPipeline } from '../pipeline/pipeline.js';
import {
  isValidJobId,
  resolveJobFile,
  validateCreateJobInput,
  sanitizePipelineError,
} from '../utils/jobValidation.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  // list jobs (summary)
  res.json({ ok: true, items: [] });
});

router.post('/', async (req, res) => {
  const validated = validateCreateJobInput(req.body);
  if (!validated.ok) {
    return res.status(400).json({ ok: false, error: validated.error });
  }
  const id = uuidv4();
  const jobFile = resolveJobFile(JOBS_DIR, id, 'job.json');
  if (!jobFile) {
    return res.status(500).json({ ok: false, error: 'Failed to allocate job storage' });
  }
  const initial = {
    id,
    prompt: validated.prompt,
    options: validated.options,
    status: 'queued',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    stages: [],
    artifacts: {}
  };
  await writeJson(jobFile, initial);

  // Fire-and-forget pipeline
  runPipeline(id).catch(async (err) => {
    console.error(`Pipeline failed for job ${id}:`, err);
    const failed = await readJson(jobFile, initial);
    failed.status = 'failed';
    failed.error = sanitizePipelineError();
    failed.updatedAt = new Date().toISOString();
    await writeJson(jobFile, failed);
  });

  res.json({ ok: true, id });
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  if (!isValidJobId(id)) {
    return res.status(400).json({ ok: false, error: 'invalid job id' });
  }
  const jobFile = resolveJobFile(JOBS_DIR, id, 'job.json');
  const job = jobFile ? await readJson(jobFile) : null;
  if (!job) return res.status(404).json({ ok: false, error: 'not found' });
  res.json({ ok: true, job });
});

export default router;
