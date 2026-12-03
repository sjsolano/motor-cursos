/* Plantilla: Resultados del test
   No es un tipo de pantalla del storyboard: la muestra la plantilla Test
   cuando se han respondido todas las preguntas.
   Muestra el porcentaje de aciertos, la nota mínima (pestaña Curso) y el
   título y texto de «aprueba» o «no aprueba» (pestaña Curso).
   Botones: revisar las respuestas y, según el caso, repetir el test o ir al menú. */
(function () {
  const { esc, t, imagen, icono, nodos, parrafos } = Motor;

  // Porcentaje en el formato del idioma del curso (por ejemplo «67 %» en español)
  function porcentaje(valor, ctx) {
    return new Intl.NumberFormat(ctx.curso.idioma || document.documentElement.lang, { style: 'percent', maximumFractionDigits: 0 }).format(valor);
  }

  Motor.registrar('resultados', {
    porcentaje,

    html(p, ctx, r) {
      const nota = r.total ? r.aciertos / r.total : 0;
      const minimo = ctx.curso.notaMinima;
      const aprueba = nota >= minimo;
      const textos = ctx.curso.resultados[aprueba ? 'aprueba' : 'noAprueba'];
      return `<div class="zona">
        ${p.imagen ? `<div class="caja resultados-imagen">${imagen(p.imagen)}</div>` : ''}
        <div class="caja claro resultados ${aprueba ? 'aprobado' : 'suspendido'}">${nodos()}
          <span class="antetitulo">${esc(t('tuPuntuacion'))}</span>
          <p class="resultados-cifra">${esc(porcentaje(nota, ctx))}</p>
          <p class="resultados-aciertos">${esc(t('aciertosDe', { n: r.aciertos, total: r.total }))}</p>
          <div class="resultados-barra" aria-hidden="true">
            <span class="resultados-relleno" style="width:${Math.round(nota * 100)}%"></span>
            <span class="resultados-marca" style="left:${Math.round(minimo * 100)}%"></span>
          </div>
          <p class="resultados-minimo">${esc(t('minimoParaSuperar', { nota: porcentaje(minimo, ctx) }))}</p>
          <span class="resultados-hueco"></span>
          <h2 id="titulo-resultado">${esc(textos.titulo)}</h2>
          ${parrafos(textos.texto, 'class="entradilla"')}
          <div class="resultados-botones">
            <button class="boton" data-accion="revisar">${esc(t('revisarRespuestas'))}</button>
            ${aprueba
              ? `<button class="boton lleno" data-accion="menu">${esc(t('volverAlMenu'))}${icono('r', 20)}</button>`
              : `<button class="boton lleno" data-accion="repetirTest">${icono('re', 20)}${esc(t('repetirTest'))}</button>`}
          </div>
        </div>
      </div>`;
    },
  });
})();
