import path from 'path';
import fs from 'fs-extra';
import { JOBS_DIR } from '../utils/storage.js';

// Render placeholder scenes (mock video files as .txt metadata)
export async function renderScenes(jobId, shotsData) {
  const dir = path.join(JOBS_DIR, jobId, 'scenes');
  await fs.ensureDir(dir);
  const items = (shotsData.shots || []).map((shot, idx) => {
    const file = path.join(dir, `${idx + 1}-${shot.id}.txt`);
    return { ...shot, scenePath: `assets/jobs/${jobId}/scenes/${idx + 1}-${shot.id}.txt`, _abs: file };
  });
  await Promise.all(items.map((i) => fs.outputFile(i._abs, `Scene placeholder for ${i.id}: camera=${i.camera} duration=${i.durationSec}s`, 'utf-8')));
  items.forEach(i => delete i._abs);
  return { items };
}
