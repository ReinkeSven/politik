import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Version überall gleich', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).version;
  const sw = readFileSync(new URL('../app/sw.js', import.meta.url), 'utf8').match(/VERSION = '([^']+)'/)[1];
  const app = readFileSync(new URL('../app/js/app.js', import.meta.url), 'utf8').match(/APP_VERSION = '([^']+)'/)[1];
  assert.equal(sw, pkg);
  assert.equal(app, pkg);
});
