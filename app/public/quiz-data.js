// Datos y lógica del quiz. Sin datos sensibles: el resultado solo personaliza la experiencia.
export const QUESTIONS = [
  { id: 'edad', text: '¿En qué rango de edad estás?', scored: false, options: [['30 a 39 años'], ['40 a 49 años'], ['50 a 59 años'], ['60 años o más']] },
  { id: 'zona', text: '¿Dónde sentís más el dolor?', scored: false, options: [['Adelante, alrededor de la rótula'], ['Del lado interno'], ['Del lado externo'], ['Atrás, en el hueco'], ['En toda la rodilla']] },
  { id: 'frecuencia', text: '¿Con qué frecuencia te duele la rodilla?', options: [['Casi nunca', 0], ['Algunas veces al mes', 1], ['Varias veces por semana', 2], ['Casi todos los días', 3]] },
  { id: 'intensidad', text: 'En tu peor momento, ¿cuánto duele? (0 nada, 10 insoportable)', options: [['1 a 3, molestia leve', 0], ['4 a 5, molesta pero sigo', 1], ['6 a 7, me frena', 2], ['8 a 10, muy fuerte', 3]] },
  { id: 'escaleras', text: '¿Cómo te llevás con las escaleras?', options: [['Sin problema', 0], ['Noto molestia al bajar', 1], ['Subo y bajo con dolor', 2], ['Las evito o necesito apoyarme', 3]] },
  { id: 'sentado', text: 'Después de estar sentado un rato, ¿cómo arranca la rodilla al pararte?', options: [['Normal', 0], ['Un poco dura', 1], ['Dura y dolorida unos minutos', 2], ['Me cuesta mucho arrancar', 3]] },
  { id: 'manana', text: '¿Cuánto dura la rigidez al levantarte a la mañana?', options: [['No tengo', 0], ['Menos de 5 minutos', 1], ['De 5 a 15 minutos', 2], ['Más de 15 minutos', 3]] },
  { id: 'caminata', text: '¿Cuánto podés caminar antes de que aparezca el dolor?', options: [['Más de una hora', 0], ['Entre 30 y 60 minutos', 1], ['Entre 10 y 30 minutos', 2], ['Menos de 10 minutos', 3]] },
  { id: 'sentadilla', text: '¿Qué pasa al agacharte o arrodillarte?', options: [['Lo hago sin problema', 0], ['Lo hago con molestia', 1], ['Lo hago con mucho dolor', 2], ['No puedo hacerlo', 3]] },
  { id: 'crujidos', text: '¿Sentís o escuchás crujidos al mover la rodilla?', options: [['No', 0], ['A veces, sin dolor', 1], ['Seguido, con dolor', 2]] },
  { id: 'hinchazon', text: '¿Notás la rodilla hinchada o caliente en las últimas semanas?', options: [['Nunca', 0], ['Una vez, se fue sola', 1], ['A veces, después de actividad', 2], ['Casi siempre', 3]] },
  { id: 'actividad', text: '¿Cuánta actividad física hacés hoy?', scored: false, options: [['Ninguna'], ['Camino un poco'], ['Entreno 1 o 2 veces por semana'], ['Entreno 3 o más veces por semana']] },
  { id: 'alarma1', text: '¿La rodilla se te traba, se te bloquea o sentís que "se va" y te falla?', red: true, options: [['No', 0], ['Sí', 1]] },
  { id: 'alarma2', text: '¿Tuviste un golpe o caída reciente con hinchazón, dolor intenso en reposo o de noche, fiebre o enrojecimiento?', red: true, options: [['No', 0], ['Sí', 1]] },
];

export const STAGES = {
  etapa1: { name: 'Etapa 1: Activación', summary: 'Molestias leves o intermitentes. Es el mejor momento para actuar: movilidad y activación para proteger la rodilla.' },
  etapa2: { name: 'Etapa 2: Fortalecimiento', summary: 'Dolor moderado que ya limita algunas actividades. Toca fortalecer de forma progresiva y controlada.' },
  etapa3: { name: 'Etapa 3: Control del dolor', summary: 'Dolor frecuente o rigidez marcada. Empezamos con ejercicios suaves y de bajo impacto para calmar y recuperar confianza.' },
  consulta: { name: 'Primero, consultá a un profesional', summary: 'Alguna de tus respuestas indica señales de alarma. Antes de entrenar, necesitás una evaluación médica o kinesiológica.' },
};

export function scoreQuiz(answers) {
  // answers: { [questionId]: índice de opción elegida }
  let total = 0;
  let red = false;
  for (const q of QUESTIONS) {
    const idx = answers[q.id];
    if (!Number.isInteger(idx) || idx < 0 || idx >= q.options.length) throw new Error(`respuesta_invalida:${q.id}`);
    const pts = q.options[idx][1] ?? 0;
    if (q.red && pts > 0) red = true;
    if (q.scored !== false && !q.red) total += pts;
  }
  const result = red ? 'consulta' : total <= 8 ? 'etapa1' : total <= 17 ? 'etapa2' : 'etapa3';
  return { total, result };
}
