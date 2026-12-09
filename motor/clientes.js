// Cursos organizados por cliente.
//
// Los cursos de los clientes viven fuera del motor, en ../Clientes/<Cliente>/Cursos/<Curso>/
// (ver Clientes/LEEME.md): storyboard.xlsx, videos/, subtitulos/, imagenes/, audios/,
// documentos/ y entregas/. Esa carpeta es la «buena»: es la que se edita.
//
// El motor trabaja sobre cursos/<ID>/ (ID = «ID del curso» de la pestaña Curso). Para un
// curso de cliente, esa carpeta es una copia de trabajo que se rehace en cada comando:
//   storyboard.xlsx                       → cursos/<ID>/storyboard.xlsx
//   imagenes/                             → cursos/<ID>/img/
//   videos/, subtitulos/, audios/, documentos/ → cursos/<ID>/media/
//   audios/locuciones/                    → cursos/<ID>/media/locuciones/
// Lo que el motor crea vuelve a la carpeta del cliente: las locuciones a audios/locuciones/
// y la vista previa y el SCORM a entregas/.
//
// Los vídeos pesan mucho: en lugar de copiarlos se crean «enlaces duros» (el mismo archivo
// con dos nombres, sin ocupar el doble de disco). Si no se puede, se copian.

import fs from 'node:fs';
import path from 'node:path';
import { RAIZ } from './storyboard.js';
import { abrirLibro, leerPestana } from './hoja.js';

export const CLIENTES = path.resolve(RAIZ, '..', 'Clientes');
const ORIGEN = 'origen.json';

const EXT_IMAGEN = /\.(jpe?g|png|webp|gif|svg|avif)$/i;
// Carpeta del cliente → subcarpeta de la copia de trabajo.
const CARPETAS_MEDIA = ['videos', 'subtitulos', 'audios', 'documentos'];

const oculto = (n) => n.startsWith('.') || n.startsWith('~$');

// Copia un archivo con un enlace duro si se puede (no ocupa más disco); si no, lo copia.
export function enlazarOCopiar(origen, destino) {
  fs.rmSync(destino, { force: true });
  try { fs.linkSync(origen, destino); } catch { fs.copyFileSync(origen, destino); }
}

// Deja «destino» igual que la lista de archivos { nombre, ruta }: añade, actualiza y quita.
function reflejar(destino, archivos) {
  fs.mkdirSync(destino, { recursive: true });
  const deseados = new Map(archivos.map((a) => [a.nombre, a.ruta]));
  for (const nombre of fs.readdirSync(destino)) {
    const ruta = path.join(destino, nombre);
    if (fs.statSync(ruta).isFile() && !deseados.has(nombre.normalize('NFC'))) fs.rmSync(ruta);
  }
  let cambios = 0;
  for (const [nombre, origen] of deseados) {
    const ruta = path.join(destino, nombre);
    const a = fs.statSync(origen);
    const b = fs.existsSync(ruta) ? fs.statSync(ruta) : null;
    if (b && (b.ino === a.ino || (b.size === a.size && b.mtimeMs >= a.mtimeMs))) continue;
    enlazarOCopiar(origen, ruta);
    cambios++;
  }
  return cambios;
}

const archivosDe = (dir, filtro = () => true) => (fs.existsSync(dir)
  ? fs.readdirSync(dir).filter((n) => !oculto(n) && filtro(n) && fs.statSync(path.join(dir, n)).isFile())
    .map((n) => ({ nombre: n.normalize('NFC'), ruta: path.join(dir, n) }))
  : []);

// «Indra/Sostenibilidad INAP» → carpeta del curso del cliente.
export function carpetaDelCliente(ruta) {
  const partes = ruta.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '').split('/');
  if (partes.length !== 2 || partes.some((p) => !p)) {
    throw new Error(`Escribe el curso como Cliente/Curso, por ejemplo: Indra/Sostenibilidad INAP (has escrito «${ruta}»).`);
  }
  const [cliente, curso] = partes;
  const carpetaCliente = path.join(CLIENTES, cliente);
  if (!fs.existsSync(carpetaCliente)) {
    const hay = fs.existsSync(CLIENTES) ? fs.readdirSync(CLIENTES).filter((n) => !oculto(n) && !n.startsWith('_') && fs.statSync(path.join(CLIENTES, n)).isDirectory()) : [];
    throw new Error(`No encuentro el cliente «${cliente}» en ${CLIENTES}. Clientes: ${hay.join(', ') || 'ninguno'}.`);
  }
  const carpeta = path.join(carpetaCliente, 'Cursos', curso);
  if (!fs.existsSync(carpeta)) {
    const dir = path.join(carpetaCliente, 'Cursos');
    const hay = fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => !oculto(n) && !n.startsWith('_')) : [];
    throw new Error(`No encuentro el curso «${curso}» en ${cliente}/Cursos. Cursos: ${hay.join(', ') || 'ninguno'}.`);
  }
  if (!fs.existsSync(path.join(carpeta, 'storyboard.xlsx'))) {
    throw new Error(`Falta storyboard.xlsx en ${cliente}/Cursos/${curso}/.`);
  }
  return { cliente, curso, carpeta };
}

// Lee el «ID del curso» de la pestaña Curso.
export function idDelStoryboard(rutaHoja) {
  const { filas } = leerPestana(abrirLibro(rutaHoja), 'Curso');
  const fila = filas.find((f) => f.valores['Campo'] === 'ID del curso');
  return fila ? fila.valores['Valor'] : '';
}

// Copia la carpeta del cliente en cursos/<ID>/ y devuelve { id, origen }.
export function sincronizar(ruta, { silencioso = false } = {}) {
  const origen = carpetaDelCliente(ruta);
  const rutaHoja = path.join(origen.carpeta, 'storyboard.xlsx');
  const id = idDelStoryboard(rutaHoja);
  if (!id) throw new Error(`${origen.cliente}/${origen.curso}/storyboard.xlsx: falta el «ID del curso» en la pestaña Curso.`);
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id)) {
    throw new Error(`Curso: el ID del curso «${id}» no vale como nombre de carpeta. Usa solo letras sin tildes, números y guiones.`);
  }
  const trabajo = path.join(RAIZ, 'cursos', id);
  const rutaOrigen = path.join(trabajo, ORIGEN);
  const datosOrigen = { cliente: origen.cliente, curso: origen.curso };
  if (fs.existsSync(trabajo)) {
    const previo = fs.existsSync(rutaOrigen) ? JSON.parse(fs.readFileSync(rutaOrigen, 'utf8')) : null;
    const vacia = fs.readdirSync(trabajo).filter((n) => !oculto(n)).length === 0;
    if (!vacia && (!previo || previo.cliente !== origen.cliente || previo.curso !== origen.curso)) {
      throw new Error(`Ya existe cursos/${id}/ y no es la copia de ${origen.cliente}/${origen.curso}. Cambia el «ID del curso» en la hoja para que no se pisen.`);
    }
  }
  fs.mkdirSync(trabajo, { recursive: true });
  fs.writeFileSync(rutaOrigen, JSON.stringify(datosOrigen, null, 2) + '\n');
  // Esta carpeta es una copia: lo bueno está en la carpeta del cliente. No se guarda en Git
  // (los vídeos pesan cientos de MB).
  fs.writeFileSync(path.join(trabajo, '.gitignore'), '# Copia de trabajo de un curso de cliente (la buena está en Clientes/). No se guarda en Git.\n*\n');

  fs.copyFileSync(rutaHoja, path.join(trabajo, 'storyboard.xlsx'));
  const cambiosImg = reflejar(path.join(trabajo, 'img'), archivosDe(path.join(origen.carpeta, 'imagenes'), (n) => EXT_IMAGEN.test(n)));

  const media = [];
  const repetidos = [];
  for (const sub of CARPETAS_MEDIA) {
    for (const a of archivosDe(path.join(origen.carpeta, sub))) {
      if (media.some((m) => m.nombre === a.nombre)) repetidos.push(`${sub}/${a.nombre}`);
      else media.push(a);
    }
  }
  const cambiosMedia = reflejar(path.join(trabajo, 'media'), media);
  const locuciones = archivosDe(path.join(origen.carpeta, 'audios', 'locuciones'));
  if (locuciones.length || fs.existsSync(path.join(trabajo, 'media', 'locuciones'))) {
    reflejar(path.join(trabajo, 'media', 'locuciones'), locuciones);
  }

  if (!silencioso) {
    console.log(`↻ ${origen.cliente}/${origen.curso} → cursos/${id}/ (copia de trabajo)`);
    console.log(`  Imágenes: ${fs.readdirSync(path.join(trabajo, 'img')).filter((n) => !oculto(n)).length} · Archivos de media: ${media.length} · Locuciones: ${locuciones.filter((l) => l.nombre.endsWith('.mp3')).length}${cambiosImg + cambiosMedia ? ` · Actualizados: ${cambiosImg + cambiosMedia}` : ''}`);
    if (repetidos.length) console.log(`  ⚠ Hay archivos con el mismo nombre en dos carpetas; se usa el primero: ${repetidos.join(', ')}`);
  }
  return { id, origen };
}

// Lee de dónde viene cursos/<ID>/ (null si no es un curso de cliente).
export function origenDe(id) {
  const ruta = path.join(RAIZ, 'cursos', id, ORIGEN);
  if (!fs.existsSync(ruta)) return null;
  const { cliente, curso } = JSON.parse(fs.readFileSync(ruta, 'utf8'));
  const carpeta = path.join(CLIENTES, cliente, 'Cursos', curso);
  return fs.existsSync(carpeta) ? { cliente, curso, carpeta } : null;
}

// Acepta un ID (S-SDLC) o Cliente/Curso (Indra/Sostenibilidad INAP).
// Con Cliente/Curso, primero copia la carpeta del cliente. Devuelve { id, origen }.
export function resolverCurso(argumento) {
  if (argumento.includes('/')) {
    try {
      return sincronizar(argumento);
    } catch (e) {
      console.log(`✖ ${e.message}`);
      process.exit(1);
    }
  }
  return { id: argumento, origen: origenDe(argumento) };
}

// Copia una carpeta (o un archivo) de salida/ a entregas/ del cliente. Reemplaza lo anterior.
export function entregar(origen, rutaSalida, nombre) {
  const destino = path.join(origen.carpeta, 'entregas', nombre);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.rmSync(destino, { recursive: true, force: true });
  const copiar = (de, a) => {
    if (fs.statSync(de).isDirectory()) {
      fs.mkdirSync(a, { recursive: true });
      for (const n of fs.readdirSync(de)) if (n !== '.DS_Store') copiar(path.join(de, n), path.join(a, n));
    } else enlazarOCopiar(de, a);
  };
  copiar(rutaSalida, destino);
  return `${origen.cliente}/Cursos/${origen.curso}/entregas/${nombre}`;
}

// Devuelve las locuciones generadas a la carpeta del cliente (audios/locuciones/).
export function devolverLocuciones(id, origen) {
  const de = path.join(RAIZ, 'cursos', id, 'media', 'locuciones');
  if (!fs.existsSync(de)) return 0;
  const archivos = archivosDe(de);
  reflejar(path.join(origen.carpeta, 'audios', 'locuciones'), archivos);
  return archivos.length;
}
