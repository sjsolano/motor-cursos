// Comando: npm run validar -- <ID del curso>
// Revisa el storyboard, muestra errores y avisos, y guarda salida/<ID>/curso.json.

import fs from 'node:fs';
import path from 'node:path';
import { cargarCurso, RAIZ } from './storyboard.js';

const idCurso = process.argv[2];

if (!idCurso) {
  const cursos = fs.existsSync(path.join(RAIZ, 'cursos')) ? fs.readdirSync(path.join(RAIZ, 'cursos')).filter((n) => !n.startsWith('.')) : [];
  console.log('Indica qué curso quieres revisar. Por ejemplo:');
  console.log('  npm run validar -- S-SDLC');
  if (cursos.length) console.log(`Cursos disponibles: ${cursos.join(', ')}`);
  process.exit(1);
}

const { datos, errores, avisos } = await cargarCurso(idCurso);

console.log('');
console.log(`Revisión del storyboard: cursos/${idCurso}/storyboard.xlsx`);
console.log('');

if (errores.length) {
  console.log(`ERRORES (${errores.length}) · Bloquean la generación del curso. Hay que corregirlos:`);
  errores.forEach((m) => console.log(`  ✖ ${m}`));
  console.log('');
}

if (avisos.length) {
  console.log(`AVISOS (${avisos.length}) · No bloquean, pero conviene revisarlos:`);
  avisos.forEach((m) => console.log(`  ⚠ ${m}`));
  console.log('');
}

const numPantallas = datos ? datos.pantallas.length : 0;
console.log('RESUMEN');
console.log(`  Pantallas: ${numPantallas}`);
console.log(`  Errores:   ${errores.length}`);
console.log(`  Avisos:    ${avisos.length}`);
console.log('');

if (errores.length === 0) {
  const carpeta = path.join(RAIZ, 'salida', idCurso);
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'curso.json'), JSON.stringify(datos, null, 2) + '\n');
  console.log('✔ No hay errores. El storyboard está listo para generar el curso.');
  console.log(`  Datos del curso guardados en salida/${idCurso}/curso.json`);
} else {
  console.log('✖ Hay errores. Corrígelos en el storyboard y vuelve a ejecutar la revisión.');
  console.log('  No se ha guardado curso.json hasta que no haya errores.');
  process.exitCode = 1;
}
console.log('');
