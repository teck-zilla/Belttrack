import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const tokensJson = JSON.parse(
  await readFile(new URL('../tokens-complete.json', import.meta.url), 'utf8')
);
const variablesCss = await readFile(
  new URL('../variables.css', import.meta.url),
  'utf8'
);

test('tokens-complete.json defines complete dark color role mappings', () => {
  const darkRoles = tokensJson['colour roles dark'];
  assert.ok(darkRoles, 'colour roles dark must exist in tokens-complete.json');

  for (const requiredRole of [
    'primary',
    'on primary',
    'surface',
    'on surface',
    'surface container lowest',
    'error',
    'on error',
    'error container',
    'on error container',
    'outline',
    'outline variant'
  ]) {
    assert.ok(darkRoles[requiredRole]?.value, `dark role "${requiredRole}" must be defined`);
  }
});

test('variables.css compiles dark theme selector and prefers-color-scheme fallback without undefined tokens', () => {
  assert.match(variablesCss, /:root\[data-theme="dark"\]\s*\{/);
  assert.match(variablesCss, /@media\s*\(prefers-color-scheme:\s*dark\)/);
  assert.doesNotMatch(variablesCss, /:\s*undefined;/);
  assert.match(variablesCss, /--color-surface:\s*#0b0c0fff;/);
  assert.match(variablesCss, /--color-surface-container-lowest:\s*#131419ff;/);
  assert.match(variablesCss, /--color-error:\s*#ffb4a4ff;/);
});
