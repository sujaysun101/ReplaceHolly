import path from 'path';
import fs from 'fs-extra';
import { JOBS_DIR } from '../utils/storage.js';

// Assemble final video (mock)
export async function assembleFinal(jobId, scenes, voices, music) {
  const file = path.join(JOBS_DIR, jobId, 'final.txt');
  const summary = [
    `Final assembly placeholder`,
    `Scenes: ${scenes.items?.length || 0}`,
    `Voices: ${voices.items?.length || 0}`,
    `Music: ${music.track}`
  ].join('\n');
  await fs.outputFile(file, summary, 'utf-8');
  return `assets/jobs/${jobId}/final.txt`;
}
