import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const STORAGE_DIR = path.resolve(__dirname, '../../', process.env.STORAGE_DIR || '../data');
export const JOBS_DIR = path.join(STORAGE_DIR, 'jobs');

export async function ensureStorage() {
  await fs.ensureDir(JOBS_DIR);
}

export async function writeJson(filePath, data) {
  await fs.outputJson(filePath, data, { spaces: 2 });
}

export async function readJson(filePath, defaultValue = null) {
  try {
    return await fs.readJson(filePath);
  } catch (e) {
    return defaultValue;
  }
}

export async function writeText(filePath, text) {
  await fs.outputFile(filePath, text, 'utf-8');
}

export async function fileExists(filePath) {
  return fs.pathExists(filePath);
}
