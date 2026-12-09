// Comando: npm run locuciones -- <ID del curso> [--solo P01,P02] [--forzar]
// Lee la columna «Locución» del storyboard y genera un MP3 por pantalla con ElevenLabs.
// Los guarda en cursos/<ID>/media/locuciones/<ID de pantalla>.mp3.
// Solo vuelve a generar las locuciones cuyo texto (o voz o modelo) ha cambiado.
// La clave y la voz salen del archivo .env (que Git nunca sube).

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { cargarCurso, cursosDisponibles, RAIZ } from './storyboard.js';
import { mostrarInforme, pedirIdCurso } from './informe.js';
import { resolverCurso, devolverLocuciones } from './clientes.js';

const args = process.argv.slice(2);
const argumento = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--solo');
if (!argumento) {
  pedirIdCurso('locuciones', cursosDisponibles());
  process.exit(1);
}
const forzar = args.includes('--forzar');
// La comprobación de .env va antes de copiar nada.
const iSolo = args.indexOf('--solo');
const solo = iSolo >= 0 && args[iSolo + 1] ? new Set(args[iSolo + 1].split(',').map((s) => s.trim()).filter(Boolean)) : null;

// ---------- .env (sin paquetes: son líneas CLAVE=valor) ----------
function leerEnv() {
  const ruta = path.join(RAIZ, '.env');
  const env = {};
  if (!fs.existsSync(ruta)) return env;
  for (const linea of fs.readFileSync(ruta, 'utf8').split(/\r?\n/)) {
    const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !linea.trim().startsWith('#')) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return env;
}
const env = leerEnv();
const clave = env.ELEVENLABS_API_KEY || process.env.ELEVENLABS_API_KEY;
const voz = env.ELEVENLABS_VOICE_ID || process.env.ELEVENLABS_VOICE_ID;
const modelo = env.ELEVENLABS_MODEL || process.env.ELEVENLABS_MODEL || 'eleven_v4';
if (!clave || !voz) {
  console.log('✖ Faltan datos en el archivo .env (en la carpeta principal del proyecto).');
  if (!clave) console.log('  - ELEVENLABS_API_KEY: tu clave de API de ElevenLabs.');
  if (!voz) console.log('  - ELEVENLABS_VOICE_ID: el ID de la voz.');
  process.exit(1);
}

// ---------- Hoja ----------
// Acepta un ID (S-SDLC) o un curso de cliente (Indra/Sostenibilidad INAP).
const { id: idCurso, origen } = resolverCurso(argumento);
const resultado = await cargarCurso(idCurso);
if (resultado.errores.length) {
  mostrarInforme(idCurso, resultado);
  console.log('✖ La hoja tiene errores. Corrígelos antes de generar locuciones.');
  process.exit(1);
}
const pantallas = resultado.datos.pantallas.filter((p) => p.locucion && p.locucion.trim());
if (solo) {
  const noExisten = [...solo].filter((id) => !resultado.datos.pantallas.some((p) => p.id === id));
  if (noExisten.length) console.log(`⚠ No existe la pantalla ${noExisten.join(', ')} en la hoja.`);
}

const carpeta = path.join(RAIZ, 'cursos', idCurso, 'media', 'locuciones');
fs.mkdirSync(carpeta, { recursive: true });
const rutaControl = path.join(carpeta, 'control.json');
const control = fs.existsSync(rutaControl) ? JSON.parse(fs.readFileSync(rutaControl, 'utf8')) : {};
const huella = (texto) => crypto.createHash('sha256').update([texto.trim(), voz, modelo].join('\u0000')).digest('hex');

// ---------- Generación ----------
async function generar(texto) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voz)}?output_format=mp3_44100_128`;
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'xi-api-key': clave, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text: texto.trim(), model_id: modelo }),
  });
  if (!r.ok) {
    let detalle = '';
    try { const j = await r.json(); detalle = j.detail?.message || j.detail?.status || JSON.stringify(j.detail || j); } catch { /* sin detalle */ }
    throw new Error(`ElevenLabs respondió ${r.status}${detalle ? `: ${detalle}` : ''}`);
  }
  return Buffer.from(await r.arrayBuffer());
}

let nuevas = 0, iguales = 0, fallos = 0, saltadas = 0;
const caracteres = [];
for (const p of pantallas) {
  if (solo && !solo.has(p.id)) { saltadas++; continue; }
  const archivo = path.join(carpeta, `${p.id}.mp3`);
  const h = huella(p.locucion);
  if (!forzar && control[p.id] === h && fs.existsSync(archivo)) { iguales++; continue; }
  try {
    const mp3 = await generar(p.locucion);
    fs.writeFileSync(archivo, mp3);
    control[p.id] = h;
    fs.writeFileSync(rutaControl, JSON.stringify(control, null, 2) + '\n');
    nuevas++;
    caracteres.push(p.locucion.trim().length);
    console.log(`  ✔ ${p.id}: locución generada (${p.locucion.trim().length} caracteres)`);
  } catch (e) {
    fallos++;
    console.log(`  ✖ ${p.id}: ${e.message}`);
    if (/ 401| 402| 429/.test(e.message)) { console.log('  Se para aquí: revisa la clave, el saldo o el límite de uso de ElevenLabs.'); break; }
  }
}

// Locuciones que ya no tienen texto en la hoja: se avisan, no se borran.
const huerfanas = fs.readdirSync(carpeta).filter((f) => f.endsWith('.mp3'))
  .map((f) => f.replace(/\.mp3$/, ''))
  .filter((id) => !pantallas.some((p) => p.id === id));

console.log('');
console.log(`Locuciones: ${nuevas} generadas · ${iguales} sin cambios · ${fallos} con error${saltadas ? ` · ${saltadas} fuera de --solo` : ''}`);
if (caracteres.length) console.log(`Caracteres enviados a ElevenLabs: ${caracteres.reduce((a, b) => a + b, 0)}`);
if (huerfanas.length) console.log(`⚠ Hay MP3 de pantallas sin locución en la hoja: ${huerfanas.join(', ')}. No se han borrado.`);
console.log(`Carpeta: cursos/${idCurso}/media/locuciones/`);
if (origen) console.log(`Copiadas también a ${origen.cliente}/Cursos/${origen.curso}/audios/locuciones/ (${devolverLocuciones(idCurso, origen)} archivos)`);
if (fallos) process.exitCode = 1;
