import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import {
  isValidJobId,
  resolveJobFile,
  validateCreateJobInput,
  sanitizePipelineError,
  MAX_PROMPT_LENGTH,
} from '../src/utils/jobValidation.js';

const VALID_ID = '550e8400-e29b-41d4-a716-446655440000';

test('isValidJobId accepts UUID v4 and rejects traversal payloads', () => {
  assert.equal(isValidJobId(VALID_ID), true);
  assert.equal(isValidJobId('../etc/passwd'), false);
  assert.equal(isValidJobId('..\\..\\secret'), false);
  assert.equal(isValidJobId('not-a-uuid'), false);
});

test('resolveJobFile confines paths inside jobsDir', () => {
  const jobsDir = path.resolve('/tmp/replaceholly-jobs');
  const resolved = resolveJobFile(jobsDir, VALID_ID, 'job.json');
  assert.equal(resolved, path.resolve(jobsDir, VALID_ID, 'job.json'));
  assert.equal(resolveJobFile(jobsDir, '../escape', 'job.json'), null);
  assert.equal(resolveJobFile(jobsDir, VALID_ID, '../job.json'), null);
});

test('validateCreateJobInput enforces prompt bounds and filters options', () => {
  assert.equal(validateCreateJobInput({}).ok, false);
  assert.equal(validateCreateJobInput({ prompt: 'x'.repeat(MAX_PROMPT_LENGTH + 1) }).ok, false);
  assert.equal(validateCreateJobInput({ prompt: 'Hello', options: [] }).ok, false);
  const ok = validateCreateJobInput({
    prompt: '  A short film about robots  ',
    options: { style: 'cinematic', duration: 60, captions: true, injected: 'drop-me', badNum: Number.NaN },
  });
  assert.deepEqual(ok, {
    ok: true,
    prompt: 'A short film about robots',
    options: { style: 'cinematic', duration: 60, captions: true },
  });
});

test('sanitizePipelineError hides internal exception text', () => {
  assert.equal(sanitizePipelineError(), 'Pipeline execution failed');
});
