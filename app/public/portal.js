import { getUser, logout, isBuyer } from './auth.js';
import { STAGES } from './quiz-data.js';
import { PLANS } from './portal-content.js';
const $ = (id) => document.getElementById(id);
function render(key) {
  const s = STAGES[key] ? key : 'etapa1';
  $('stage').textContent = STAGES[s].name; $('sum').textContent = STAGES[s].summary;
  $('modules').replaceChildren(...PLANS[s].map(([title, items]) => {
    const d = document.createElement('details'); d.open = true;
    const sm = document.createElement('summary'); sm.textContent = title;
    const ul = document.createElement('ul');
    items.forEach((t) => { const li = document.createElement('li'); li.textContent = t; ul.append(li); });
    d.append(sm, ul); return d;
  }));
}
document.querySelectorAll('[data-s]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); render(a.dataset.s); }));
$('out').onclick = async () => { await logout(); location.assign('/login.html'); };
render(sessionStorage.getItem('rf_result'));
// Verificación de cortesía: la autoridad real es la regla de Netlify que entregó este archivo.
getUser().then((u) => { if (!u || !isBuyer(u)) location.assign('/login.html'); else $('who').textContent = `Sesión: ${u.name || u.email}`; }).catch(() => location.assign('/login.html'));
