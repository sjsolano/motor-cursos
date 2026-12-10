// Comando: npm run imagenes -- <curso> --lista
//          npm run imagenes -- <curso> --aplicar <archivo.json>
// <curso> es un ID (S-SDLC) o un curso de cliente (Indra/Sostenibilidad INAP).
//
// Es la parte «de la hoja» del comando /imagenes. Las imágenes las busca y las genera
// Claude con Magnific (banco de imágenes de Freepik o generación con IA); este script:
//   --lista   dice qué huecos de imagen hay que rellenar (columna Imagen vacía) y con qué
//             contexto, y los guarda en cursos/<ID>/imagenes-pendientes.json.
//   --aplicar escribe en el storyboard la imagen, el texto alternativo («decorativa» si lo es)
//             y el estado «Imagen propuesta», y anota de dónde sale cada imagen y su licencia
//             en creditos-imagenes.md (en la carpeta de imágenes).
//
// Qué huecos se rellenan:
//   - Pantallas cuyo tipo muestra una imagen de pantalla (Portada, Texto con imagen, Vídeo…)
//     y tienen la columna Imagen vacía. Hotspots no: su imagen la tiene que dar el cliente.
//   - Todas las pantallas de Vídeo comparten una sola portada (un único hueco).
//   - Módulos con la columna Imagen vacía (salen en el menú; son decorativas).

import fs from 'node:fs';
import path from 'node:path';
import { RAIZ } from './storyboard.js';
import { ESTADOS, ESTADO_IMAGEN_PROPUESTA } from './reglas.js';
import { abrirLibro, leerPestana, ponerCelda, cambiarDesplegable, guardarLibro } from './hoja.js';
import { resolverCurso, sincronizar } from './clientes.js';

// Tipo → { formato recomendado, decorativa }. Decorativa: el curso la muestra con alt="".
const TIPOS_CON_IMAGEN = {
  'Portada': { formato: '4:3', decorativa: true },
  'Texto con imagen': { formato: '4:3', decorativa: false },
  'Texto con tarjetas': { formato: '3:4', decorativa: false },
  'Vídeo con imagen': { formato: '3:4', decorativa: true },
  'Datos clave': { formato: '3:4', decorativa: false },
  'Acordeón': { formato: '4:3', decorativa: false },
  'Caso práctico': { formato: '4:3', decorativa: false },
  'Test': { formato: '4:3', decorativa: false },
  'Opción múltiple': { formato: '4:3', decorativa: false },
  'Verdadero o falso': { formato: '4:3', decorativa: false },
  'Separador de capítulo': { formato: '16:9', decorativa: true },
  'Podcast': { formato: '1:1', decorativa: true },
  'Vídeo': { formato: '16:9', decorativa: true },
};

const args = process.argv.slice(2);
const argumento = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--aplicar');
const iAplicar = args.indexOf('--aplicar');
if (!argumento || (!args.includes('--lista') && iAplicar < 0)) {
  console.log('Uso:');
  console.log('  npm run imagenes -- "Indra/Sostenibilidad INAP" --lista');
  console.log('  npm run imagenes -- "Indra/Sostenibilidad INAP" --aplicar propuesta.json');
  process.exit(1);
}

const { id, origen } = resolverCurso(argumento);
// La hoja que se edita es la buena: la del cliente si la hay; si no, la de cursos/<ID>/.
const rutaHoja = origen ? path.join(origen.carpeta, 'storyboard.xlsx') : path.join(RAIZ, 'cursos', id, 'storyboard.xlsx');
const carpetaImagenes = origen ? path.join(origen.carpeta, 'imagenes') : path.join(RAIZ, 'cursos', id, 'img');
const visibleImagenes = origen ? `${origen.cliente}/Cursos/${origen.curso}/imagenes` : `cursos/${id}/img`;
const rutaPendientes = path.join(RAIZ, 'cursos', id, 'imagenes-pendientes.json');
const recortar = (s, n = 300) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

const libro = abrirLibro(rutaHoja);
const pantallas = leerPestana(libro, 'Pantallas');
const modulos = leerPestana(libro, 'Módulos');
const elementos = leerPestana(libro, 'Elementos');
const curso = leerPestana(libro, 'Curso');
const estilo = (curso.filas.find((f) => f.valores['Campo'] === 'Estilo de imagen') || { valores: {} }).valores['Valor'] || '';
const tituloCurso = (curso.filas.find((f) => f.valores['Campo'] === 'Título') || { valores: {} }).valores['Valor'] || '';

// ---------- Huecos ----------
function huecos() {
  const lista = [];
  const videos = [];
  for (const f of pantallas.filas) {
    const v = f.valores;
    const reglas = TIPOS_CON_IMAGEN[v['Tipo']];
    if (!v['ID'] || !reglas || v['Imagen']) continue;
    if (v['Tipo'] === 'Vídeo') { videos.push(f); continue; }
    const apartados = elementos.filas.filter((e) => e.valores['Pantalla'] === v['ID'])
      .map((e) => e.valores['Título']).filter(Boolean);
    lista.push({
      clave: v['ID'], pestana: 'Pantallas', filas: [f.fila], pantallas: [v['ID']], tipo: v['Tipo'],
      titulo: v['Título'], texto: recortar(v['Texto']), apartados, modulo: v['Módulo'],
      formato: reglas.formato, decorativa: reglas.decorativa, archivo: `${v['ID'].toLowerCase()}.jpg`,
    });
  }
  if (videos.length) {
    lista.push({
      clave: 'videos', pestana: 'Pantallas', filas: videos.map((f) => f.fila), pantallas: videos.map((f) => f.valores['ID']),
      tipo: 'Vídeo', titulo: `Portada común de los ${videos.length} vídeos`, texto: videos.map((f) => f.valores['Título']).join(' · '),
      apartados: [], formato: '16:9', decorativa: true, archivo: 'portada-videos.jpg',
    });
  }
  for (const f of modulos.filas) {
    const v = f.valores;
    if (!v['ID'] || v['Imagen']) continue;
    lista.push({
      clave: v['ID'], pestana: 'Módulos', filas: [f.fila], pantallas: [], tipo: 'Módulo (menú)',
      titulo: v['Título'], texto: recortar(v['Descripción'] || ''), apartados: [],
      formato: '4:3', decorativa: true, archivo: `${v['ID'].toLowerCase()}.jpg`,
    });
  }
  return lista;
}

if (args.includes('--lista')) {
  const lista = huecos();
  fs.writeFileSync(rutaPendientes, JSON.stringify({ curso: tituloCurso, estilo, carpeta: carpetaImagenes, huecos: lista }, null, 2) + '\n');
  console.log('');
  console.log(`Imágenes para «${tituloCurso}»`);
  console.log(estilo ? `Estilo de imagen: ${estilo}` : '⚠ FALTA_ESTILO: la pestaña Curso no tiene «Estilo de imagen». Pídeselo a la persona antes de buscar imágenes.');
  console.log(`Huecos por rellenar: ${lista.length}`);
  for (const h of lista) {
    console.log(`  · ${h.clave} (${h.tipo}, ${h.formato}${h.decorativa ? ', decorativa' : ''}) → ${h.archivo}: ${h.titulo}`);
  }
  console.log(`Detalle (texto y apartados de cada pantalla): cursos/${id}/imagenes-pendientes.json`);
  console.log(`Las imágenes se guardan en: ${visibleImagenes}/`);
  console.log('');
  process.exit(0);
}

// ---------- Aplicar ----------
const propuesta = JSON.parse(fs.readFileSync(path.resolve(args[iAplicar + 1]), 'utf8'));
const pendientes = fs.existsSync(rutaPendientes) ? JSON.parse(fs.readFileSync(rutaPendientes, 'utf8')).huecos : huecos();
const errores = [];
const hechas = [];
for (const p of propuesta) {
  const hueco = pendientes.find((h) => h.clave === p.clave);
  if (!hueco) { errores.push(`${p.clave}: no es un hueco pendiente.`); continue; }
  if (!fs.existsSync(path.join(carpetaImagenes, p.archivo))) { errores.push(`${p.clave}: no encuentro «${p.archivo}» en ${visibleImagenes}/.`); continue; }
  const alt = hueco.decorativa ? 'decorativa' : (p.alt || '').trim();
  if (!alt) { errores.push(`${p.clave}: falta el texto alternativo.`); continue; }
  for (const fila of hueco.filas) {
    ponerCelda(libro, hueco.pestana, fila, 'Imagen', p.archivo);
    ponerCelda(libro, hueco.pestana, fila, 'Texto alternativo', alt);
    if (hueco.pestana === 'Pantallas') ponerCelda(libro, 'Pantallas', fila, 'Estado', ESTADO_IMAGEN_PROPUESTA);
  }
  hechas.push({ ...p, hueco });
}
if (hechas.length) {
  cambiarDesplegable(libro, 'Pantallas', 'Estado', ESTADOS);
  guardarLibro(libro);

  // Créditos: de dónde sale cada imagen y con qué licencia.
  const rutaCreditos = path.join(carpetaImagenes, 'creditos-imagenes.md');
  const nuevo = !fs.existsSync(rutaCreditos);
  const filas = hechas.map((h) => `| ${h.archivo} | ${h.hueco.pantallas.join(', ') || h.clave} | ${h.origen === 'stock' ? 'Banco de imágenes (Freepik)' : 'Generada con IA (Magnific)'} | ${(h.fuente || '').replace(/\|/g, '/')} | ${h.licencia || ''} | ${h.creditos ?? ''} | ${new Date().toISOString().slice(0, 10)} |`);
  fs.appendFileSync(rutaCreditos, (nuevo
    ? `# Créditos de las imágenes\n\nLo anota /imagenes. Las de stock se usan con la licencia de Freepik de la cuenta de Magnific; las generadas no tienen autor.\n\n| Archivo | Dónde | Origen | Fuente | Licencia | Créditos | Fecha |\n|---|---|---|---|---|---|---|\n`
    : '') + filas.join('\n') + '\n');
  if (origen) sincronizar(`${origen.cliente}/${origen.curso}`, { silencioso: true });
}
console.log('');
console.log(`✔ Imágenes escritas en el storyboard: ${hechas.length}${hechas.length ? ` (estado «${ESTADO_IMAGEN_PROPUESTA}» en sus pantallas)` : ''}`);
if (hechas.length) console.log(`  Copia de seguridad de la hoja anterior: storyboard.copia.xlsx · Créditos en ${visibleImagenes}/creditos-imagenes.md`);
errores.forEach((e) => console.log(`  ✖ ${e}`));
console.log('');
if (errores.length) process.exitCode = 1;
