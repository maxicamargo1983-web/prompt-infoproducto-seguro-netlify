import { QUESTIONS, STAGES, scoreQuiz } from './quiz-data.js';
const $ = (id) => document.getElementById(id);
const answers = {};
let i = 0;
$('start').onclick = () => { $('intro').hidden = true; $('quiz').hidden = false; render(); };
$('back').onclick = () => { i = Math.max(0, i - 1); render(); };
function render() {
  const q = QUESTIONS[i];
  $('count').textContent = `Pregunta ${i + 1} de ${QUESTIONS.length}`;
  $('prog').style.width = `${(i / QUESTIONS.length) * 100}%`;
  $('qtext').textContent = q.text;
  $('back').hidden = i === 0;
  $('opts').replaceChildren(...q.options.map(([label], idx) => {
    const b = document.createElement('button');
    b.className = 'opt'; b.type = 'button'; b.textContent = label;
    b.onclick = () => { answers[q.id] = idx; i++; i < QUESTIONS.length ? render() : finish(); };
    return b;
  }));
}
function finish() {
  const { result } = scoreQuiz(answers);
  // Solo personalización, jamás autorización.
  sessionStorage.setItem('rf_result', result);
  const s = STAGES[result];
  $('quiz').hidden = true; $('result').hidden = false;
  $('rname').textContent = s.name; $('rsum').textContent = s.summary;
  $('alarm').hidden = result !== 'consulta';
  $('buy').href = `checkout.html?r=${result}`;
}
