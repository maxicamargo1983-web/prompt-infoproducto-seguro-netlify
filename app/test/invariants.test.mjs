import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

test('funciones: nombres reservados exactos y runtime moderno', () => {
  const files = readdirSync('netlify/functions').sort();
  assert.deepEqual(files, ['identity-login.mts', 'identity-signup.mts', 'register-demo-purchase.mts']);
  for (const f of files) {
    const src = readFileSync(`netlify/functions/${f}`, 'utf8');
    assert.match(src, /export default/);
    assert.match(src, /request: Request/);
    assert.doesNotMatch(src, /export const handler|eventSubscriptions|connectLambda|refreshSession/);
  }
});
test('_redirects cubre cada ruta con Role=buyer y fallback', () => {
  const r = readFileSync('public/_redirects', 'utf8');
  for (const p of ['/portal.html', '/portal', '/portal/', '/portal-assets/*']) {
    const lines = r.split('\n').filter((l) => l.startsWith(p + ' '));
    assert.equal(lines.length, 2, p);
    assert.ok(lines.some((l) => /Role=buyer/.test(l)), p);
    assert.ok(lines.some((l) => /\/login\.html\s+401!/.test(l)), p);
  }
});
test('el front no usa almacenamiento del navegador como autoridad', () => {
  assert.ok(!/isBuyer\([^)]*(localStorage|sessionStorage)/.test(readFileSync('public/portal.js', 'utf8')));
  assert.ok(existsSync('public/auth.js'));
});
