/* Plantilla: Resumen del capítulo
   A la izquierda, una etiqueta con el número de capítulo, el título, la introducción,
   el botón para descargar el resumen (solo si hay Archivo en la hoja) y el botón para
   seguir. A la derecha, las ideas clave en tarjetas numeradas (pestaña Elementos).
   No tiene actividad: Siguiente está siempre disponible.
   Si es la última pantalla del módulo, el botón pasa al capítulo siguiente (o al menú). */
(function () {
  const { esc, t, icono, nodos, parrafos } = Motor;

  Motor.registrar('resumen-capitulo', {
    html(p, ctx) {
      const m = ctx.modulo();
      let accion = 'siguiente';
      let etiqueta = t('continuar');
      if (m && m.esUltima) {
        accion = 'capituloSiguiente';
        etiqueta = t(m.haySiguiente ? 'siguienteCapitulo' : 'volverAlMenu');
      }
      return `<div class="zona resumen">
        <div class="caja principal resumen-lateral">${nodos()}
          ${m ? `<span class="resumen-etiqueta">${esc(t('resumenCapitulo', { n: m.indice + 1 }))}</span>` : ''}
          <h2>${esc(p.titulo)}</h2>
          ${parrafos(p.texto, 'class="entradilla"')}
          <span class="resumen-hueco"></span>
          <div class="resumen-botones">
            ${p.archivo ? `<a class="boton" href="media/${encodeURIComponent(p.archivo)}" download>${icono('descargar', 20)}${esc(t('descargarResumen'))}</a>` : ''}
            <button class="boton blanco" data-accion="${accion}">${esc(etiqueta)}${icono('r', 20)}</button>
          </div>
        </div>
        <div class="resumen-ideas" data-escalonado>
          ${p.elementos.map((x, i) => `<article data-aparece class="caja claro resumen-idea">
            <span class="resumen-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
            <h3>${esc(x.titulo)}</h3>
            ${parrafos(x.texto)}
          </article>`).join('')}
        </div>
      </div>`;
    },
  });
})();
