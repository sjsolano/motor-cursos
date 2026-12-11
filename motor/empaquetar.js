// Comando: npm run empaquetar -- <ID del curso>
// 1. Genera el curso (con la misma revisión que «npm run generar»).
// 2. Añade el imsmanifest.xml que pide SCORM.
// 3. Crea salida/<ID>.zip, listo para subir al LMS (por ejemplo, Moodle).

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { cursosDisponibles, RAIZ } from './storyboard.js';
import { pedirIdCurso } from './informe.js';
import { MANIFIESTOS } from './scorm.js';
import { crearZip } from './zip.js';
import { resolverCurso, entregar } from './clientes.js';

const VERSION_SCORM = '1.2';
// Archivos de la carpeta de salida que no van en el paquete.
const EXCLUIDOS = new Set(['curso.json', '.DS_Store']);

if (!process.argv[2]) {
  pedirIdCurso('empaquetar', cursosDisponibles());
  process.exit(1);
}
// Acepta un ID (S-SDLC) o un curso de cliente (Indra/Sostenibilidad INAP).
const { id: idCurso, origen } = resolverCurso(process.argv[2]);
if (idCurso.endsWith('-vista-previa')) {
  console.log('✖ La vista previa no se empaqueta. Indica el ID del curso, por ejemplo: npm run empaquetar -- S-SDLC');
  process.exit(1);
}

// ---------- 1. Generar el curso ----------
const generar = spawnSync(process.execPath, [path.join(RAIZ, 'motor', 'generar.js'), idCurso], { stdio: 'inherit' });
if (generar.status !== 0) {
  console.log('✖ No se ha creado el paquete SCORM porque el curso no se ha podido generar.');
  console.log('');
  process.exit(1);
}

const carpeta = path.join(RAIZ, 'salida', idCurso);
const datos = JSON.parse(fs.readFileSync(path.join(carpeta, 'curso.json'), 'utf8'));
const { curso } = datos;

// ---------- 2. Lista de archivos y manifiesto ----------
function listar(dir, base = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (EXCLUIDOS.has(e.name)) return [];
    return e.isDirectory() ? listar(path.join(dir, e.name), rel) : [rel];
  }).sort();
}

const archivos = listar(carpeta).filter((f) => f !== 'imsmanifest.xml');
fs.writeFileSync(path.join(carpeta, 'imsmanifest.xml'), MANIFIESTOS[VERSION_SCORM](curso, archivos, {
  datos,
  tamano: archivos.reduce((t, f) => t + fs.statSync(path.join(carpeta, f)).size, 0),
}));

// ---------- 3. Crear el .zip ----------
// imsmanifest.xml tiene que estar en la raíz del zip, no dentro de una carpeta.
const destino = path.join(RAIZ, 'salida', `${idCurso}.zip`);
crearZip(destino, ['imsmanifest.xml', ...archivos].map((f) => ({ nombre: f, ruta: path.join(carpeta, f) })));

const kb = Math.round(fs.statSync(destino).size / 1024);
console.log(`✔ Paquete SCORM ${VERSION_SCORM} creado: salida/${idCurso}.zip (${kb} KB, ${archivos.length + 1} archivos)`);
console.log(`  Título en el LMS: «${curso.titulo}» · Identificador: ${curso.id} · Nota mínima: ${Math.round(curso.notaMinima * 100)} %`);
if (origen) console.log(`  También en ${entregar(origen, destino, `${idCurso}-SCORM.zip`)}`);
console.log('  Súbelo a Moodle como actividad «Paquete SCORM».');
console.log('');
