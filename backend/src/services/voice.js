import path from 'path';
import fs from 'fs-extra';
import { JOBS_DIR } from '../utils/storage.js';

// Generate placeholder voice files
export async function generateVoices(jobId, shotsData) {
  const dir = path.join(JOBS_DIR, jobId, 'voices');
  await fs.ensureDir(dir);
  const items = (shotsData.shots || []).map((shot, idx) => {
    const file = path.join(dir, `${idx + 1}-${shot.id}.txt`);
    return { ...shot, voicePath: `assets/jobs/${jobId}/voices/${idx + 1}-${shot.id}.txt`, _abs: file };
  });
  await Promise.all(items.map((i) => fs.outputFile(i._abs, `Voice placeholder for ${i.id}`, 'utf-8')));
  items.forEach(i => delete i._abs);
  return { items };
}
