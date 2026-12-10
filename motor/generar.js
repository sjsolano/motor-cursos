// Comando: npm run generar -- <ID del curso>
// 1. Revisa el storyboard. Si hay errores, se detiene.
// 2. Borra salida/<ID>/ y la vuelve a crear con el curso listo para abrir:
//    index.html, tema/, css/, js/, img/ y curso.json.
//
// Comando: npm run vista-previa -- <ID del curso>
// Igual, pero para que el cliente revise: sin bloqueos de avance, sin LMS y con
// una etiqueta con el ID y el estado de cada pantalla. Se crea en
// salida/<ID>-vista-previa/ y nunca se empaqueta.

import fs from 'node:fs';
import path from 'node:path';
import { cargarCurso, cursosDisponibles, RAIZ } from './storyboard.js';
import { mostrarInforme, pedirIdCurso } from './informe.js';
import { resolverCurso, entregar, enlazarOCopiar } from './clientes.js';

const PLANTILLAS = path.join(RAIZ, 'plantillas');
// Archivos comunes a todos los cursos (marco, LMS, página base y textos de interfaz).
const COMUN = path.join(PLANTILLAS, '_comun');
// Las piezas comunes están en plantillas/_comun/; cada tipo de pantalla, en su
// propia carpeta: plantillas/<clave>/<clave>.js y <clave>.css.
const COMUNES = new Set(['lms', 'marco']);
const rutaPlantilla = (nombre, ext) => COMUNES.has(nombre)
  ? path.join(COMUN, `${nombre}.${ext}`)
  : path.join(PLANTILLAS, nombre, `${nombre}.${ext}`);

// Orden de los archivos de plantillas. Primero la comunicación con el LMS (lms.js),
// después el marco; «pendiente» se usa para cualquier tipo de pantalla que
// todavía no tenga plantilla.
const ARCHIVOS_FIJOS = ['lms', 'marco', 'pendiente'];

const VISTA_PREVIA = process.argv.includes('--vista-previa');
const argumento = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!argumento) {
  pedirIdCurso(VISTA_PREVIA ? 'vista-previa' : 'generar', cursosDisponibles());
  process.exit(1);
}
// Acepta un ID (S-SDLC) o un curso de cliente (Indra/Sostenibilidad INAP).
const { id: idCurso, origen } = resolverCurso(argumento);

// ---------- 1. Revisar ----------
const resultado = await cargarCurso(idCurso);
mostrarInforme(idCurso, resultado);
if (resultado.errores.length) {
  console.log('✖ No se ha generado el curso porque hay errores. Corrígelos y vuelve a intentarlo.');
  console.log('');
  process.exit(1);
}
const { datos } = resultado;

// ---------- 2. Comprobar el tema ----------
const carpetaTema = path.join(RAIZ, 'temas', datos.curso.tema);
if (!fs.existsSync(path.join(carpetaTema, 'tema.css'))) {
  console.log(`✖ No encuentro el tema «${datos.curso.tema}» (temas/${datos.curso.tema}/tema.css). Revisa la fila «Tema» de la pestaña Curso.`);
  process.exit(1);
}

// ---------- 3. Preparar la carpeta de salida ----------
const carpetaSalida = VISTA_PREVIA ? `${idCurso}-vista-previa` : idCurso;
const salida = path.join(RAIZ, 'salida', carpetaSalida);
fs.rmSync(salida, { recursive: true, force: true });
for (const sub of ['css', 'js', 'img']) fs.mkdirSync(path.join(salida, sub), { recursive: true });

// Tema: se copia la carpeta entera (tema.css, fuentes y logo si lo hay).
fs.cpSync(carpetaTema, path.join(salida, 'tema'), { recursive: true });
// logo.*: versión normal (para fondos claros). logo-white.*: versión en blanco (para fondos oscuros).
const archivosTema = fs.readdirSync(carpetaTema);
const logo = archivosTema.find((f) => /^logo\.(svg|png|jpe?g|webp)$/i.test(f));
const logoBlanco = archivosTema.find((f) => /^logo-white\.(svg|png|jpe?g|webp)$/i.test(f));

// ---------- 4. Plantillas: CSS y JavaScript ----------
// Se incluyen el marco, la plantilla provisional y las plantillas de los tipos
// que usa el curso y que ya existen.
const clavesUsadas = [...new Set(datos.pantallas.map((p) => p.clave))];
const existe = (nombre, ext) => fs.existsSync(rutaPlantilla(nombre, ext));
// Algunas plantillas necesitan otra: el Test y la Opción múltiple muestran la pantalla de Resultados.
const ACOMPANANTES = { test: ['resultados'], 'opcion-multiple': ['resultados'], 'video-lateral': ['video'] };
// La vista previa no incluye lms.js: así nunca envía datos a un LMS.
const nombres = [...new Set([
  ...ARCHIVOS_FIJOS.filter((n) => !(VISTA_PREVIA && n === 'lms')),
  ...clavesUsadas.filter((c) => existe(c, 'js')).flatMap((c) => [...(ACOMPANANTES[c] || []), c]),
])].filter((n) => existe(n, 'js'));
const pendientes = clavesUsadas.filter((c) => !existe(c, 'js'));

const css = nombres.filter((n) => existe(n, 'css'))
  .map((n) => `/* ===== plantillas/${n}.css ===== */\n` + fs.readFileSync(rutaPlantilla(n, 'css'), 'utf8'))
  .join('\n');
fs.writeFileSync(path.join(salida, 'css', 'curso.css'), css);

for (const n of nombres) fs.copyFileSync(rutaPlantilla(n, 'js'), path.join(salida, 'js', `${n}.js`));

// ---------- 4b. Locuciones ----------
// Si existe cursos/<ID>/media/locuciones/<pantalla>.mp3 (lo crea /locuciones) y la pantalla
// tiene texto de locución, el curso lo usa. Si no hay MP3, la pantalla simplemente no suena.
const carpetaLocuciones = path.join(RAIZ, 'cursos', idCurso, 'media', 'locuciones');
const locucionesUsadas = [];
for (const p of datos.pantallas) {
  if (p.locucion && p.locucion.trim() && fs.existsSync(path.join(carpetaLocuciones, `${p.id}.mp3`))) {
    p.audioLocucion = `media/locuciones/${p.id}.mp3`;
    locucionesUsadas.push(p.id);
  }
}

// ---------- 5. Datos del curso ----------
// Se guardan como script (datos.js) y no como JSON para que el curso
// funcione abriendo index.html con doble clic, sin servidor.
const todosLosTextos = JSON.parse(fs.readFileSync(path.join(COMUN, 'textos-interfaz.json'), 'utf8'));
const textos = todosLosTextos[datos.curso.idioma] || todosLosTextos.es;
if (!todosLosTextos[datos.curso.idioma]) {
  console.log(`⚠ No hay textos de interfaz en «${datos.curso.idioma}»; se usan los de español.`);
}
const datosCurso = { ...datos, ...(VISTA_PREVIA ? { vistaPrevia: true } : {}), textos, tema: {
  nombre: datos.curso.tema,
  logo: logo ? `tema/${logo}` : null,
  logoBlanco: logoBlanco ? `tema/${logoBlanco}` : null,
} };
fs.writeFileSync(path.join(salida, 'js', 'datos.js'),
  '// Datos del curso generados desde el storyboard. No editar a mano.\nwindow.CURSO = ' + JSON.stringify(datosCurso, null, 2) + ';\n');
fs.writeFileSync(path.join(salida, 'curso.json'), JSON.stringify(datos, null, 2) + '\n');

// ---------- 6. Imágenes que usa el curso ----------
const imagenes = new Set();
const anotar = (img) => { if (img && img.archivo) imagenes.add(img.archivo); };
datos.modulos.forEach((m) => anotar(m.imagen));
datos.pantallas.forEach((p) => {
  anotar(p.imagen);
  (p.elementos || []).forEach((e) => anotar(e.imagen));
});
for (const archivo of imagenes) {
  fs.copyFileSync(path.join(RAIZ, 'cursos', idCurso, 'img', archivo), path.join(salida, 'img', archivo));
}

// ---------- 6b. Archivos de media (vídeos y descargas) ----------
// Solo se copian los que se usan en la hoja. Los subtítulos (.vtt) ya van dentro de datos.js.
const archivosMedia = [...new Set(datos.pantallas.map((p) => p.archivo).filter(Boolean))];
if (archivosMedia.length) fs.mkdirSync(path.join(salida, 'media'), { recursive: true });
for (const archivo of archivosMedia) {
  // Enlace duro si se puede: los vídeos no ocupan el doble de disco.
  enlazarOCopiar(path.join(RAIZ, 'cursos', idCurso, 'media', archivo), path.join(salida, 'media', archivo));
}

if (locucionesUsadas.length) {
  fs.mkdirSync(path.join(salida, 'media', 'locuciones'), { recursive: true });
  for (const id of locucionesUsadas) {
    fs.copyFileSync(path.join(carpetaLocuciones, `${id}.mp3`), path.join(salida, 'media', 'locuciones', `${id}.mp3`));
  }
}

// ---------- 7. index.html ----------
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const html = fs.readFileSync(path.join(COMUN, 'index.html'), 'utf8')
  .replace('{{idioma}}', esc(datos.curso.idioma))
  .replace('{{titulo}}', esc(datos.curso.titulo))
  .replace('{{scripts}}', nombres.map((n) => `<script src="js/${n}.js"></script>`).join('\n'));
fs.writeFileSync(path.join(salida, 'index.html'), html);

// ---------- Resultado ----------
console.log(VISTA_PREVIA ? `✔ Vista previa generada en salida/${carpetaSalida}/` : `✔ Curso generado en salida/${carpetaSalida}/`);
console.log(`  Ábrelo con doble clic en salida/${carpetaSalida}/index.html`);
if (VISTA_PREVIA) console.log('  Sin bloqueos de avance y con el ID y el estado de cada pantalla en una esquina. No se empaqueta.');
console.log(`  Pantallas: ${datos.pantallas.length} · Imágenes copiadas: ${imagenes.size}${archivosMedia.length ? ` · Archivos de media: ${archivosMedia.length}` : ''}${locucionesUsadas.length ? ` · Locuciones: ${locucionesUsadas.length}` : ''}`);
if (pendientes.length) {
  const nombresTipo = [...new Set(datos.pantallas.filter((p) => pendientes.includes(p.clave)).map((p) => p.tipo))];
  console.log(`  Tipos con plantilla provisional: ${nombresTipo.join(', ')}`);
}
// Curso de cliente: la vista previa se deja también en su carpeta entregas/.
if (VISTA_PREVIA && origen) {
  console.log(`  También en ${entregar(origen, salida, 'vista-previa')}/ (ábrela con doble clic en index.html)`);
}
if (!logoBlanco) console.log(`  Nota: el tema «${datos.curso.tema}» no tiene logo en blanco (temas/${datos.curso.tema}/logo-white.svg). La portada se muestra sin logo.`);
console.log('');
