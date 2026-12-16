import { getStore } from '@netlify/blobs';
import { STORE_NAME, findActiveEntitlement, addBuyerRole, normalizeEmail } from './entitlements.mjs';

const log = (code, extra = '') => console.log(`[identity-hook] ${code}${extra ? ' ' + extra : ''}`);
const empty = () => Response.json({}, { status: 200 });

export function extractUser(body) {
  return body?.user ?? body?.payload?.user ?? null;
}

// `deps.store` permite probar sin Netlify. En producción se usa getStore() del runtime.
export async function handleIdentityHook(request, event, deps = {}) {
  let body;
  try {
    body = await request.json();
  } catch {
    log('payload_malformed', event);
    return empty();
  }

  const user = extractUser(body);
  const email = normalizeEmail(user?.email);
  if (!user || !email) {
    log('user_missing', event);
    return empty();
  }

  let entitlement;
  try {
    const store = deps.store ?? getStore({ name: STORE_NAME, consistency: 'strong' });
    entitlement = await findActiveEntitlement(store, email);
  } catch (err) {
    log('entitlement_lookup_failed', `${event} ${err?.name ?? 'Error'}`);
    // 500 evita emitir una sesión sin rol por una falla transitoria.
    return Response.json({ error: 'entitlement_lookup_failed' }, { status: 500 });
  }

  if (!entitlement) {
    log('no_entitlement', event);
    return empty();
  }

  log('buyer_assigned', event);
  return Response.json({ app_metadata: addBuyerRole(user.app_metadata) });
}
