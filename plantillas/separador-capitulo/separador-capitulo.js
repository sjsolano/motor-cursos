/* Plantilla: Separador de capítulo
   Abre un módulo. A la izquierda, el número de capítulo, su título, la introducción
   y el botón para empezar. A la derecha, la imagen del capítulo y la lista
   de pantallas del módulo. El número, el total de capítulos y la lista salen solos del
   storyboard (pestañas Módulos y Pantallas); el Antetítulo es libre y, si está vacío, se muestra «Capítulo X de Y».
   No tiene actividad: Siguiente está siempre disponible. */
(function () {
  const { esc, t, imagen, icono, nodos, parrafos } = Motor;

  // Pantallas que se muestran en la lista: todas las del módulo menos esta,
  // otros separadores y los resúmenes.
  const NO_LISTAR = ['separador-capitulo', 'resumen-capitulo'];

  Motor.registrar('separador-capitulo', {
    html(p, ctx) {
      const m = ctx.modulo();
      const lista = m ? m.pantallas.filter((x) => x.indice !== ctx.indice && !NO_LISTAR.includes(x.clave)) : [];
      const foto = p.imagen || (m && m.imagen);
      const numero = m ? m.indice + 1 : 1;
      const meta = lista.length ? t(lista.length === 1 ? 'pantallasUna' : 'pantallasN', { n: lista.length }) : '';
      // Antetítulo libre; si está vacío, «Capítulo X de Y» calculado solo.
      const etiqueta = p.antetitulo || t('capituloDe', { n: numero, total: m ? m.total : 1 });

      return `<div class="zona separador">
        <div class="caja principal separador-principal">${nodos()}
          <div class="separador-cabeza">
            <span class="separador-cifra" aria-hidden="true">${String(numero).padStart(2, '0')}</span>
            <span class="separador-datos">
              <span class="antetitulo">${esc(etiqueta)}</span>
              ${meta ? `<span class="separador-meta">${esc(meta)}</span>` : ''}
            </span>
          </div>
          <h2>${esc(p.titulo)}</h2>
          ${parrafos(p.texto, 'class="entradilla"')}
          <span class="separador-hueco"></span>
          <div><button class="boton blanco" data-accion="siguiente">${esc(t('empezarCapitulo'))}${icono('r', 20)}</button></div>
        </div>
        <div class="separador-lateral">
          ${foto ? `<div class="caja separador-imagen">${imagen({ archivo: foto.archivo, alt: foto.alt })}</div>` : ''}
          ${lista.length ? `<div class="caja separador-lista">${nodos(14)}
            <h3 class="antetitulo">${esc(t('enEsteCapitulo'))}</h3>
            <ol>${lista.map((x, k) => `<li><span class="separador-n" aria-hidden="true">${k + 1}</span>${esc(x.titulo)}</li>`).join('')}</ol>
          </div>` : ''}
        </div>
      </div>`;
    },
  });
})();
