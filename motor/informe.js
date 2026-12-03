// Muestra en pantalla el resultado de la revisión del storyboard.
// Lo usan los comandos «validar» y «generar».

export function mostrarInforme(idCurso, { datos, errores, avisos }) {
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

  console.log('RESUMEN');
  console.log(`  Pantallas: ${datos ? datos.pantallas.length : 0}`);
  console.log(`  Errores:   ${errores.length}`);
  console.log(`  Avisos:    ${avisos.length}`);
  console.log('');
}

// Si falta el ID del curso, explica cómo usar el comando.
export function pedirIdCurso(comando, cursosDisponibles) {
  console.log('Indica qué curso quieres usar. Por ejemplo:');
  console.log(`  npm run ${comando} -- S-SDLC`);
  if (cursosDisponibles.length) console.log(`Cursos disponibles: ${cursosDisponibles.join(', ')}`);
}
