import test from 'node:test';
import assert from 'node:assert/strict';
import { handleIdentityHook } from '../netlify/lib/legacy-identity-hook.mjs';
import { saveEntitlement, validatePurchaseInput } from '../netlify/lib/entitlements.mjs';

const memStore = () => { const m = new Map(); return { get: async (k) => m.get(k) ?? null, setJSON: async (k, v) => void m.set(k, v) }; };
const req = (body) => new Request('http://x/', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) });
const bought = async () => { const s = memStore(); await saveEntitlement(s, validatePurchaseInput({ name: 'A', email: 'ana@b.co' })); return s; };

test('lee body.user y body.payload.user; respuesta solo app_metadata en la raíz', async () => {
  const store = await bought();
  for (const body of [{ user: { email: 'Ana@B.co', app_metadata: { roles: ['vip'], k: 1 } } }, { payload: { user: { email: 'ana@b.co', app_metadata: { roles: ['vip'], k: 1 } } } }]) {
    const res = await handleIdentityHook(req(body), 'login', { store });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { app_metadata: { roles: ['vip', 'buyer'], k: 1 } });
  }
});
test('sin derecho activo: respuesta vacía y sin buyer', async () => {
  const res = await handleIdentityHook(req({ user: { email: 'otro@b.co' } }), 'login', { store: memStore() });
  assert.equal(res.status, 200); assert.deepEqual(await res.json(), {});
});
test('clasifica payload ilegible, usuario ausente y falla de Blobs', async () => {
  const logs = []; const orig = console.log; console.log = (m) => logs.push(m);
  try {
    await handleIdentityHook(req('no-json'), 'login', { store: memStore() });
    await handleIdentityHook(req({ foo: 1 }), 'login', { store: memStore() });
    const bad = { get: async () => { throw new Error('boom'); } };
    const res = await handleIdentityHook(req({ user: { email: 'a@b.co' } }), 'login', { store: bad });
    assert.equal(res.status, 500);
  } finally { console.log = orig; }
  assert.ok(logs.some((l) => l.includes('payload_malformed')));
  assert.ok(logs.some((l) => l.includes('user_missing')));
  assert.ok(logs.some((l) => l.includes('entitlement_lookup_failed')));
  assert.ok(!logs.join('\n').includes('a@b.co'));
});
