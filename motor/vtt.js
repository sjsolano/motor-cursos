// Lee un archivo de subtítulos WebVTT (.vtt) y lo convierte en una lista de frases
// con su tiempo de inicio y de fin en segundos. El curso las muestra él mismo
// (así funcionan también abriendo index.html con doble clic, donde los navegadores
// no dejan cargar archivos .vtt aparte).

const TIEMPO = /((?:\d+:)?\d{1,2}:\d{2}[.,]\d{3})\s+-->\s+((?:\d+:)?\d{1,2}:\d{2}[.,]\d{3})/;

// «01:02.500» o «00:01:02.500» → segundos.
function segundos(t) {
  const partes = t.replace(',', '.').split(':').map(Number);
  while (partes.length < 3) partes.unshift(0);
  return Math.round((partes[0] * 3600 + partes[1] * 60 + partes[2]) * 1000) / 1000;
}

function limpiar(texto) {
  return texto
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}

/**
 * Devuelve { frases, problemas }.
 * - frases: [{ ini, fin, texto }] en orden.
 * - problemas: mensajes (sin pestaña ni fila) de lo que no se ha podido leer.
 */
export function leerVtt(contenido) {
  const texto = String(contenido).replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const bloques = texto.split(/\n{2,}/);
  const frases = [];
  const problemas = [];
  if (!/^WEBVTT/.test(bloques[0])) {
    return { frases, problemas: ['el archivo debe empezar por la línea «WEBVTT»'] };
  }
  for (const bloque of bloques.slice(1)) {
    const lineas = bloque.split('\n');
    if (/^(NOTE|STYLE|REGION)\b/.test(lineas[0])) continue;
    const k = lineas.findIndex((l) => l.includes('-->'));
    if (k < 0) continue;
    const m = lineas[k].match(TIEMPO);
    if (!m) { problemas.push(`no entiendo el tiempo «${lineas[k].trim()}». El formato es 00:00:01.000 --> 00:00:04.000`); continue; }
    const ini = segundos(m[1]);
    const fin = segundos(m[2]);
    const frase = limpiar(lineas.slice(k + 1).join(' '));
    if (fin <= ini) { problemas.push(`la frase «${frase.slice(0, 30)}…» termina antes de empezar (${m[1]} --> ${m[2]})`); continue; }
    if (frase) frases.push({ ini, fin, texto: frase });
  }
  if (!frases.length && !problemas.length) problemas.push('no tiene ninguna frase con su tiempo');
  return { frases, problemas };
}
