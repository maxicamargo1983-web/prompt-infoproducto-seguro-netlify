import { createHash } from 'node:crypto';

export const PRODUCT = Object.freeze({
  id: 'rodilla-firme',
  priceArs: 19990,
  currency: 'ARS',
  status: 'active',
});

export const STORE_NAME = 'entitlements';
export const VALID_RESULTS = ['etapa1', 'etapa2', 'etapa3', 'consulta'];

export function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

export function entitlementKey(email) {
  const hash = createHash('sha256').update(normalizeEmail(email)).digest('hex');
  return `${PRODUCT.id}/${hash}`;
}

// Valida lo que envía el navegador. Producto, precio, moneda y estado los define el servidor.
export function validatePurchaseInput(input) {
  const errors = [];
  const email = normalizeEmail(input?.email);
  const name = String(input?.name ?? '').trim().slice(0, 120);
  if (!isValidEmail(email)) errors.push('email_invalid');
  if (!name) errors.push('name_missing');
  for (const [field, expected] of [
    ['product', PRODUCT.id],
    ['price', PRODUCT.priceArs],
    ['currency', PRODUCT.currency],
    ['status', PRODUCT.status],
  ]) {
    if (input?.[field] !== undefined && input[field] !== expected) errors.push(`${field}_mismatch`);
  }
  const result = VALID_RESULTS.includes(input?.result) ? input.result : 'etapa1';
  return { ok: errors.length === 0, errors, email, name, result };
}

export function buildEntitlement({ email, name, result }, now = new Date(), previous = null) {
  const iso = now.toISOString();
  return {
    status: 'active',
    product: PRODUCT.id,
    email: normalizeEmail(email),
    name,
    result,
    source: 'demo-checkout',
    orderedAt: previous?.orderedAt ?? iso,
    grantedAt: previous?.grantedAt ?? iso,
  };
}

export function isActiveEntitlement(e) {
  return !!e && e.status === 'active' && e.product === PRODUCT.id;
}

export async function saveEntitlement(store, data, now = new Date()) {
  const key = entitlementKey(data.email);
  const previous = await store.get(key, { type: 'json', consistency: 'strong' });
  const entitlement = buildEntitlement(data, now, previous);
  await store.setJSON(key, entitlement); // idempotente: misma clave, fechas originales preservadas
  return entitlement;
}

export async function findActiveEntitlement(store, email) {
  const e = await store.get(entitlementKey(email), { type: 'json', consistency: 'strong' });
  return isActiveEntitlement(e) && e.email === normalizeEmail(email) ? e : null;
}

export function addBuyerRole(appMetadata) {
  const meta = appMetadata && typeof appMetadata === 'object' ? { ...appMetadata } : {};
  const roles = Array.isArray(meta.roles) ? [...meta.roles] : [];
  if (!roles.includes('buyer')) roles.push('buyer');
  meta.roles = roles;
  return meta;
}
