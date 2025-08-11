import path from 'path';
import fs from 'fs-extra';
import { JOBS_DIR } from '../utils/storage.js';

// Generate placeholder music
export async function composeMusic(jobId, shotsData) {
  const file = path.join(JOBS_DIR, jobId, 'music.txt');
  await fs.outputFile(file, `Music placeholder for ${shotsData.shots?.length || 0} shots`, 'utf-8');
  return { track: `assets/jobs/${jobId}/music.txt` };
}
