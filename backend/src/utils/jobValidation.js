import path from 'path';

export const MAX_PROMPT_LENGTH = 4000;
const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ALLOWED_OPTION_KEYS = new Set(['duration', 'style', 'voice', 'aspectRatio', 'music', 'captions']);

export function isValidJobId(id) {
  return typeof id === 'string' && UUID_V4_RE.test(id);
}

export function resolveJobFile(jobsDir, id, filename = 'job.json') {
  if (!isValidJobId(id)) return null;
  if (typeof filename !== 'string' || path.basename(filename) !== filename) return null;
  const base = path.resolve(jobsDir);
  const target = path.resolve(base, id, filename);
  if (!target.startsWith(base + path.sep)) return null;
  return target;
}

export function validateCreateJobInput(body) {
  const { prompt, options } = body && typeof body === 'object' ? body : {};
  if (typeof prompt !== 'string' || !prompt.trim()) {
    return { ok: false, error: 'prompt is required' };
  }
  const trimmedPrompt = prompt.trim();
  if (trimmedPrompt.length > MAX_PROMPT_LENGTH) {
    return { ok: false, error: `prompt must be ${MAX_PROMPT_LENGTH} characters or fewer` };
  }
  if (options !== undefined && (options === null || typeof options !== 'object' || Array.isArray(options))) {
    return { ok: false, error: 'options must be an object' };
  }
  const sanitizedOptions = {};
  if (options) {
    for (const [key, value] of Object.entries(options)) {
      if (!ALLOWED_OPTION_KEYS.has(key)) continue;
      if (typeof value === 'string') {
        sanitizedOptions[key] = value.trim().slice(0, 120);
      } else if (typeof value === 'number' && Number.isFinite(value)) {
        sanitizedOptions[key] = value;
      } else if (typeof value === 'boolean') {
        sanitizedOptions[key] = value;
      }
    }
  }
  return { ok: true, prompt: trimmedPrompt, options: sanitizedOptions };
}

export function sanitizePipelineError() {
  return 'Pipeline execution failed';
}
