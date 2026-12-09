// Comando: npm run validar -- <ID del curso>
// Revisa el storyboard, muestra errores y avisos, y guarda salida/<ID>/curso.json.

import fs from 'node:fs';
import path from 'node:path';
import { cargarCurso, cursosDisponibles, RAIZ } from './storyboard.js';
import { mostrarInforme, pedirIdCurso } from './informe.js';
import { resolverCurso } from './clientes.js';

// Acepta un ID (S-SDLC) o un curso de cliente (Indra/Sostenibilidad INAP).
if (!process.argv[2]) {
  pedirIdCurso('validar', cursosDisponibles());
  process.exit(1);
}
const { id: idCurso } = resolverCurso(process.argv[2]);

const resultado = await cargarCurso(idCurso);
mostrarInforme(idCurso, resultado);

if (resultado.errores.length === 0) {
  const carpeta = path.join(RAIZ, 'salida', idCurso);
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'curso.json'), JSON.stringify(resultado.datos, null, 2) + '\n');
  console.log('✔ No hay errores. El storyboard está listo para generar el curso.');
  console.log(`  Datos del curso guardados en salida/${idCurso}/curso.json`);
} else {
  console.log('✖ Hay errores. Corrígelos en el storyboard y vuelve a ejecutar la revisión.');
  console.log('  No se ha guardado curso.json hasta que no haya errores.');
  process.exitCode = 1;
}
console.log('');
