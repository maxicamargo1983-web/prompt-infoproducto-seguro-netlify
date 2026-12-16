const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const result = ['etapa1', 'etapa2', 'etapa3', 'consulta'].includes(params.get('r')) ? params.get('r') : (sessionStorage.getItem('rf_result') || 'etapa1');
const show = (cls, text) => { $('status').className = 'msg ' + cls; $('status').textContent = text; };
$('f').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const name = $('name').value.trim(), email = $('email').value.trim();
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return show('err', 'Completá tu nombre y un correo válido.');
  $('go').disabled = true; show('info', 'Registrando tu compra…');
  try {
    // El backend define producto, precio y moneda; solo mandamos datos de la persona y el resultado del quiz.
    const r = await fetch('/.netlify/functions/register-demo-purchase', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, email, result }) });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.ok) throw new Error(data.error || 'error');
    sessionStorage.setItem('rf_email_hint', email); // solo para avisar si elegís otra cuenta
    show('ok', 'Compra DEMO registrada. Ahora ingresá con Google.');
    setTimeout(() => location.assign('login.html'), 1200);
  } catch { show('err', 'No pudimos registrar la compra. Probá de nuevo en unos segundos.'); $('go').disabled = false; }
});
