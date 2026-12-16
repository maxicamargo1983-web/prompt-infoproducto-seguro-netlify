import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeEmail, entitlementKey, validatePurchaseInput, saveEntitlement, findActiveEntitlement, addBuyerRole } from '../netlify/lib/entitlements.mjs';

const memStore = () => { const m = new Map(); return { m, get: async (k) => m.get(k) ?? null, setJSON: async (k, v) => void m.set(k, JSON.parse(JSON.stringify(v))) }; };

test('normaliza correo y clave SHA-256 estable', () => {
  assert.equal(normalizeEmail('  Ana@Mail.COM '), 'ana@mail.com');
  assert.equal(entitlementKey('ANA@mail.com'), entitlementKey(' ana@mail.com '));
  assert.match(entitlementKey('a@b.co'), /^rodilla-firme\/[0-9a-f]{64}$/);
  assert.ok(!entitlementKey('a@b.co').includes('a@b.co'));
});
test('rechaza producto, precio, moneda o estado incorrectos', () => {
  const base = { name: 'Ana', email: 'a@b.co' };
  for (const bad of [{ product: 'x' }, { price: 1 }, { currency: 'USD' }, { status: 'pending' }]) assert.equal(validatePurchaseInput({ ...base, ...bad }).ok, false);
  assert.equal(validatePurchaseInput(base).ok, true);
  assert.equal(validatePurchaseInput({ name: '', email: 'x' }).ok, false);
});
test('registro idempotente y lectura del derecho', async () => {
  const s = memStore();
  const v = validatePurchaseInput({ name: 'Ana', email: 'A@b.co', result: 'etapa2' });
  const e1 = await saveEntitlement(s, v, new Date('2026-01-01'));
  const e2 = await saveEntitlement(s, v, new Date('2026-02-01'));
  assert.equal(s.m.size, 1);
  assert.equal(e2.grantedAt, e1.grantedAt);
  assert.equal((await findActiveEntitlement(s, ' a@B.co ')).result, 'etapa2');
  assert.equal(await findActiveEntitlement(s, 'otro@b.co'), null);
});
test('agrega buyer preservando roles y metadata, una sola vez', () => {
  const m = addBuyerRole({ roles: ['vip'], plan: 'x' });
  assert.deepEqual(m, { roles: ['vip', 'buyer'], plan: 'x' });
  assert.deepEqual(addBuyerRole(m).roles, ['vip', 'buyer']);
  assert.deepEqual(addBuyerRole(undefined), { roles: ['buyer'] });
});
