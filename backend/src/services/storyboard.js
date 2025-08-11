import path from 'path';
import fs from 'fs-extra';
import { JOBS_DIR } from '../utils/storage.js';

// Generate placeholder storyboard images for each shot
export async function generateStoryboards(jobId, shotsData) {
  const dir = path.join(JOBS_DIR, jobId, 'storyboards');
  await fs.ensureDir(dir);
  const items = (shotsData.shots || []).map((shot) => {
    const file = path.join(dir, `${shot.id}.txt`);
    return { ...shot, storyboard: `assets/jobs/${jobId}/storyboards/${shot.id}.txt`, _abs: file };
  });
  // Write placeholder text files describing the storyboard
  await Promise.all(items.map((i) => fs.outputFile(i._abs, `Storyboard placeholder for ${i.id}: ${i.description}`, 'utf-8')));
  items.forEach(i => delete i._abs);
  return { items };
}
