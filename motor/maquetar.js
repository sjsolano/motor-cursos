// Comando: npm run maquetar -- "Cliente/Curso" [--estilo "texto"] [--vaciar-imagenes]
// Es la primera parte de /maquetar: prepara un curso de cliente para el motor.
//   1. Busca la carpeta Clientes/<Cliente>/Cursos/<Curso>/ (ver Clientes/LEEME.md).
//   2. Con --estilo, escribe «Estilo de imagen» en la pestaña Curso (la crea si falta).
//   3. Con --vaciar-imagenes, vacía las columnas Imagen y Texto alternativo de Pantallas y
//      Módulos (imágenes provisionales) para que /imagenes las rellene.
//   4. Añade «Imagen propuesta» al desplegable de Estado.
//   5. Copia la hoja, los vídeos, subtítulos, audios, documentos e imágenes a cursos/<ID>/.
//   6. Revisa la hoja y muestra errores y avisos.
// Antes de cambiar la hoja deja una copia (storyboard.copia.xlsx) junto a ella.
// El resto del flujo (locuciones, imágenes, vista previa) lo encadena el comando /maquetar.

import path from 'node:path';
import { cargarCurso } from './storyboard.js';
import { ESTADOS } from './reglas.js';
import { mostrarInforme } from './informe.js';
import { abrirLibro, leerPestana, ponerCelda, anadirFila, cambiarDesplegable, guardarLibro } from './hoja.js';
import { carpetaDelCliente, sincronizar } from './clientes.js';

const args = process.argv.slice(2);
const iEstilo = args.indexOf('--estilo');
const estiloNuevo = iEstilo >= 0 ? (args[iEstilo + 1] || '').trim() : '';
const ruta = args.find((a, i) => !a.startsWith('--') && i !== iEstilo + 1);
if (!ruta) {
  console.log('Indica el curso como Cliente/Curso. Por ejemplo:');
  console.log('  npm run maquetar -- "Indra/Sostenibilidad INAP"');
  process.exit(1);
}

let origen;
try { origen = carpetaDelCliente(ruta); } catch (e) { console.log(`✖ ${e.message}`); process.exit(1); }
const nombre = `${origen.cliente}/${origen.curso}`;

// ---------- Cambios en la hoja ----------
const libro = abrirLibro(path.join(origen.carpeta, 'storyboard.xlsx'));
const cambios = [];
const curso = leerPestana(libro, 'Curso');
const filaEstilo = curso.filas.find((f) => f.valores['Campo'] === 'Estilo de imagen');
if (estiloNuevo) {
  if (filaEstilo) {
    if (filaEstilo.valores['Valor'] !== estiloNuevo) {
      ponerCelda(libro, 'Curso', filaEstilo.fila, 'Valor', estiloNuevo);
      cambios.push('«Estilo de imagen» actualizado en la pestaña Curso');
    }
  } else {
    anadirFila(libro, 'Curso', {
      Campo: 'Estilo de imagen', Valor: estiloNuevo,
      'Para qué sirve': 'Cómo deben ser las imágenes que busca o genera /imagenes (fotografía o ilustración, ambiente, colores, qué evitar).',
    });
    cambios.push('fila «Estilo de imagen» añadida en la pestaña Curso');
  }
}
if (args.includes('--vaciar-imagenes')) {
  let n = 0;
  for (const pestana of ['Pantallas', 'Módulos']) {
    for (const f of leerPestana(libro, pestana).filas) {
      if (!f.valores['Imagen'] && !f.valores['Texto alternativo']) continue;
      ponerCelda(libro, pestana, f.fila, 'Imagen', '');
      ponerCelda(libro, pestana, f.fila, 'Texto alternativo', '');
      n++;
    }
  }
  if (n) cambios.push(`${n} imágenes provisionales quitadas (Imagen y Texto alternativo vacíos en Pantallas y Módulos)`);
}
if (cambiarDesplegable(libro, 'Pantallas', 'Estado', ESTADOS)) cambios.push('«Imagen propuesta» añadido al desplegable de Estado');
if (cambios.length) {
  guardarLibro(libro);
  console.log(`✎ Cambios en ${nombre}/storyboard.xlsx (copia de la versión anterior en storyboard.copia.xlsx):`);
  cambios.forEach((c) => console.log(`  - ${c}`));
}

// ---------- Copia y revisión ----------
let id;
try { ({ id } = sincronizar(ruta)); } catch (e) { console.log(`✖ ${e.message}`); process.exit(1); }
const resultado = await cargarCurso(id);
mostrarInforme(id, resultado);

const estilo = estiloNuevo || (filaEstilo && filaEstilo.valores['Valor']);
console.log(`ID del curso: ${id} · Copia de trabajo: cursos/${id}/`);
if (!estilo) console.log('⚠ FALTA_ESTILO: la pestaña Curso no tiene «Estilo de imagen». Pídeselo a la persona y vuelve a ejecutar con --estilo "…".');
else console.log(`Estilo de imagen: ${estilo}`);
if (resultado.errores.length) {
  console.log('✖ Hay errores en la hoja. Corrígelos antes de seguir.');
  process.exitCode = 1;
} else {
  console.log('✔ Hoja sin errores. Siguiente: locuciones, imágenes y vista previa.');
}
console.log('');
