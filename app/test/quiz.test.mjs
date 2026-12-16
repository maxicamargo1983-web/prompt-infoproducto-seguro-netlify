import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, scoreQuiz } from '../public/quiz-data.js';

const all = (idxFn) => Object.fromEntries(QUESTIONS.map((q) => [q.id, idxFn(q)]));
test('14 preguntas', () => assert.equal(QUESTIONS.length, 14));
test('etapas según puntaje', () => {
  assert.equal(scoreQuiz(all(() => 0)).result, 'etapa1');
  assert.equal(scoreQuiz(all((q) => (q.scored === false || q.red ? 0 : 1))).result, 'etapa2'); // 9 puntos
  assert.equal(scoreQuiz(all((q) => (q.scored === false || q.red ? 0 : q.options.length - 1))).result, 'etapa3');
});
test('señal de alarma fuerza consulta', () => assert.equal(scoreQuiz({ ...all(() => 0), alarma1: 1 }).result, 'consulta'));
test('respuesta inválida lanza error', () => assert.throws(() => scoreQuiz({})));
