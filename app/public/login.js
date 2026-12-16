import { oauthLogin, handleAuthCallback, getUser, logout, isBuyer } from './auth.js';
const $ = (id) => document.getElementById(id);
const show = (cls, t) => { $('status').className = 'msg ' + cls; $('status').textContent = t; };
$('g').onclick = () => oauthLogin('google');
$('out').onclick = async () => { await logout(); location.assign('login.html'); };
(async () => {
  try {
    if (location.hash) await handleAuthCallback();
    const user = await getUser();
    if (!user) return;
    $('out').hidden = false;
    if (isBuyer(user)) { show('ok', 'Acceso confirmado. Abriendo tu programa…'); return location.assign('/portal.html'); }
    const hint = sessionStorage.getItem('rf_email_hint');
    const wrong = hint && user.email && hint.toLowerCase() !== user.email.toLowerCase();
    show('err', wrong
      ? 'Ingresaste con una cuenta distinta a la del checkout. Cerrá sesión y entrá con la cuenta de la compra.'
      : 'Tu cuenta está autenticada, pero no encontramos una compra asociada a este correo. Si compraste con otro correo, cerrá sesión y probá con esa cuenta.');
  } catch { show('err', 'No pudimos completar el ingreso. Probá de nuevo.'); }
})();
