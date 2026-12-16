import { getStore } from '@netlify/blobs';
import { STORE_NAME, validatePurchaseInput, saveEntitlement } from '../lib/entitlements.mjs';

export default async (request: Request) => {
  if (request.method !== 'POST') return Response.json({ error: 'method_not_allowed' }, { status: 405 });
  let input;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: 'payload_malformed' }, { status: 400 });
  }
  const v = validatePurchaseInput(input);
  if (!v.ok) return Response.json({ error: 'invalid_purchase', details: v.errors }, { status: 400 });
  try {
    const store = getStore({ name: STORE_NAME, consistency: 'strong' });
    const e = await saveEntitlement(store, v);
    return Response.json({ ok: true, demo: true, status: e.status, grantedAt: e.grantedAt });
  } catch {
    console.log('[register-demo-purchase] store_failed');
    return Response.json({ error: 'entitlement_save_failed' }, { status: 500 });
  }
};
