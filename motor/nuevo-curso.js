// Comando: npm run nuevo-curso -- <ID> <tema> [modelo]
// Crea cursos/<ID>/ con:
//   - storyboard.xlsx: copia de un modelo de hoja (por defecto, el vacío: solo
//     cabeceras y la pestaña Guía) con el ID del curso y el Tema ya rellenados.
//   - img/: carpeta vacía para las imágenes del curso.
// Los modelos están en plantillas/_comun/storyboards/<modelo>.xlsx.
// Nunca sobrescribe un curso que ya existe.

import fs from 'node:fs';
import path from 'node:path';
import { RAIZ } from './storyboard.js';
import { leerZip, crearZip } from './zip.js';

const MODELOS = path.join(RAIZ, 'plantillas', '_comun', 'storyboards');
const listar = (dir, filtro) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter(filtro) : []);
const temas = listar(path.join(RAIZ, 'temas'), (n) => fs.existsSync(path.join(RAIZ, 'temas', n, 'tema.css')));
const modelos = listar(MODELOS, (n) => n.endsWith('.xlsx')).map((n) => n.replace(/\.xlsx$/, ''));

const [idCurso, tema, modelo = 'vacio'] = process.argv.slice(2);

if (!idCurso || !tema) {
  console.log('Indica el ID del curso y el tema. Por ejemplo:');
  console.log('  npm run nuevo-curso -- CIBER-01 indra');
  console.log(`Temas disponibles: ${temas.join(', ') || 'ninguno'}`);
  console.log(`Modelos de hoja: ${modelos.join(', ')} (opcional, por defecto «vacio»)`);
  process.exit(1);
}
if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(idCurso)) {
  console.log(`✖ El ID «${idCurso}» no vale: usa solo letras sin tildes, números, guiones y guiones bajos (por ejemplo, CIBER-01).`);
  process.exit(1);
}
if (idCurso.endsWith('-vista-previa')) {
  console.log('✖ El ID no puede terminar en «-vista-previa»: ese nombre lo usa la vista previa.');
  process.exit(1);
}
const carpeta = path.join(RAIZ, 'cursos', idCurso);
if (fs.existsSync(carpeta)) {
  console.log(`✖ Ya existe cursos/${idCurso}/. No la toco para no borrar nada. Elige otro ID.`);
  process.exit(1);
}
const origen = path.join(MODELOS, `${modelo}.xlsx`);
if (!fs.existsSync(origen)) {
  console.log(`✖ No existe el modelo de hoja «${modelo}». Modelos disponibles: ${modelos.join(', ')}`);
  process.exit(1);
}

// Escribe un valor en la columna Valor de la fila cuyo Campo es «campo» (pestaña Curso).
const xml = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const textoCelda = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
function rellenar(hoja, campo, valor) {
  return hoja.replace(/<row r="(\d+)"[^>]*>.*?<\/row>/gs, (fila, n) => {
    const a = fila.match(/<c r="A\d+"[^>]*><is><t[^>]*>(.*?)<\/t><\/is><\/c>/s);
    if (!a || textoCelda(a[1]).trim() !== campo) return fila;
    return fila.replace(/<c r="B\d+"( s="\d+")?[^>]*?(\/>|>.*?<\/c>)/s,
      (_, estilo = '') => `<c r="B${n}"${estilo} t="inlineStr"><is><t>${xml(valor)}</t></is></c>`);
  });
}

const archivos = leerZip(origen).map((a) => {
  if (a.nombre !== 'xl/worksheets/sheet1.xml') return a;
  let hoja = a.datos.toString('utf8');
  hoja = rellenar(hoja, 'ID del curso', idCurso);
  hoja = rellenar(hoja, 'Tema', tema);
  return { nombre: a.nombre, datos: Buffer.from(hoja, 'utf8') };
});

fs.mkdirSync(path.join(carpeta, 'img'), { recursive: true });
fs.writeFileSync(path.join(carpeta, 'img', '.gitkeep'), '');
crearZip(path.join(carpeta, 'storyboard.xlsx'), archivos);

console.log(`✔ Curso creado en cursos/${idCurso}/`);
console.log(`  storyboard.xlsx (modelo «${modelo}», con ID del curso y Tema rellenados) e img/ vacía.`);
if (!temas.includes(tema)) {
  console.log(`⚠ El tema «${tema}» no existe en temas/. Temas disponibles: ${temas.join(', ') || 'ninguno'}.`);
  console.log(`  Créalo en temas/${tema}/tema.css o cambia la fila «Tema» de la pestaña Curso antes de generar.`);
}
console.log('  Siguiente paso: rellena la hoja y genera la vista previa con /vista-previa ' + idCurso);
console.log('');
