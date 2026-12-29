import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const serverSrc = fs.readFileSync(path.resolve('backend/src/server.js'), 'utf8');

test('Express server configures explicit CORS origins and security headers', () => {
  assert.match(serverSrc, /CORS_ORIGINS/);
  assert.doesNotMatch(serverSrc, /app\.use\(cors\(\)\)/);
  assert.match(serverSrc, /X-Content-Type-Options/);
  assert.match(serverSrc, /X-Frame-Options/);
  assert.match(serverSrc, /disable\('x-powered-by'\)/);
});
