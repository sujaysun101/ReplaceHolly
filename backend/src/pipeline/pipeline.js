import path from 'path';
import { JOBS_DIR, readJson, writeJson, writeText } from '../utils/storage.js';
import { generateScript } from '../services/script.js';
import { breakIntoShots } from '../services/shots.js';
import { generateStoryboards } from '../services/storyboard.js';
import { renderScenes } from '../services/video.js';
import { generateVoices } from '../services/voice.js';
import { composeMusic } from '../services/music.js';
import { assembleFinal } from '../services/edit.js';

async function updateJob(id, update) {
  const jobFile = path.join(JOBS_DIR, id, 'job.json');
  const job = (await readJson(jobFile)) || {};
  const merged = { ...job, ...update, updatedAt: new Date().toISOString() };
  await writeJson(jobFile, merged);
  return merged;
}

async function pushStage(id, stage) {
  const jobFile = path.join(JOBS_DIR, id, 'job.json');
  const job = (await readJson(jobFile)) || {};
  job.stages = job.stages || [];
  job.stages.push({ name: stage, at: new Date().toISOString() });
  await writeJson(jobFile, job);
}

export async function runPipeline(id) {
  const jobFile = path.join(JOBS_DIR, id, 'job.json');
  let job = await readJson(jobFile);
  if (!job) throw new Error('Job not found');

  await updateJob(id, { status: 'running' });

  // 1) Script
  await pushStage(id, 'script');
  const script = await generateScript(job);
  await writeText(path.join(JOBS_DIR, id, 'script.txt'), script);
  job = await updateJob(id, { artifacts: { ...job.artifacts, script: `assets/jobs/${id}/script.txt` } });

  // 2) Shots
  await pushStage(id, 'shots');
  const shots = await breakIntoShots(script, job.options);
  await writeJson(path.join(JOBS_DIR, id, 'shots.json'), shots);
  job = await updateJob(id, { artifacts: { ...job.artifacts, shots: `assets/jobs/${id}/shots.json` } });

  // 3) Storyboards
  await pushStage(id, 'storyboards');
  const storyboards = await generateStoryboards(id, shots);
  await writeJson(path.join(JOBS_DIR, id, 'storyboards.json'), storyboards);
  job = await updateJob(id, { artifacts: { ...job.artifacts, storyboards: `assets/jobs/${id}/storyboards.json` } });

  // 4) Video scenes
  await pushStage(id, 'video');
  const scenes = await renderScenes(id, shots);
  await writeJson(path.join(JOBS_DIR, id, 'scenes.json'), scenes);
  job = await updateJob(id, { artifacts: { ...job.artifacts, scenes: `assets/jobs/${id}/scenes.json` } });

  // 5) Voices
  await pushStage(id, 'voice');
  const voices = await generateVoices(id, shots);
  await writeJson(path.join(JOBS_DIR, id, 'voices.json'), voices);
  job = await updateJob(id, { artifacts: { ...job.artifacts, voices: `assets/jobs/${id}/voices.json` } });

  // 6) Music
  await pushStage(id, 'music');
  const music = await composeMusic(id, shots);
  await writeJson(path.join(JOBS_DIR, id, 'music.json'), music);
  job = await updateJob(id, { artifacts: { ...job.artifacts, music: `assets/jobs/${id}/music.json` } });

  // 7) Edit/Assemble
  await pushStage(id, 'edit');
  const finalVideo = await assembleFinal(id, scenes, voices, music);
  job = await updateJob(id, { artifacts: { ...job.artifacts, final: finalVideo } });

  await updateJob(id, { status: 'completed' });
}
