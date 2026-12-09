/* Plantilla: Hotspots
   Columna con el título y la instrucción, y la imagen con puntos para pulsar.
   Al pulsar un punto se muestra su explicación en la columna (y el lector de
   pantalla la lee). La flecha Siguiente se desbloquea cuando se han visto todos.
   Los puntos se colocan con Posición X e Y (en % sobre la imagen): la imagen
   se muestra entera, sin recortar, para que los puntos caigan siempre en su sitio.
   Teclado: Tab entre puntos, Intro o Espacio para abrir, Escape para cerrar. */
(function () {
  const { esc, t, icono, parrafos, enfocar } = Motor;

  function preparar(e) {
    if (!e.vistos) { e.vistos = []; e.sel = -1; }
    return e;
  }

  function abrir(i, ctx) {
    const e = preparar(ctx.estado);
    const total = ctx.pantalla().elementos.length;
    const antes = e.vistos.length;
    e.sel = e.sel === i ? -1 : i;
    if (!e.vistos.includes(i)) e.vistos.push(i);
    ctx.redibujar();
    enfocar(`#punto-${i}`);
    if (antes < total && e.vistos.length === total) ctx.aviso(t('actividadCompletada'));
  }

  function cerrar(ctx) {
    const e = preparar(ctx.estado);
    if (e.sel < 0) return false;
    const i = e.sel;
    e.sel = -1;
    ctx.redibujar();
    enfocar(`#punto-${i}`);
    return true;
  }

  Motor.registrar('hotspots', {
    completa(estado, p) { return preparar(estado).vistos.length >= p.elementos.length; },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      const total = p.elementos.length;
      const sel = e.sel >= 0 ? p.elementos[e.sel] : null;
      return `<div class="zona hotspots">
        <div class="hotspots-lateral">
          <div class="caja principal hotspots-intro">
            ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
            <h2>${esc(p.titulo)}</h2>
            ${parrafos(p.texto, 'class="entradilla"')}
            <span class="pista">${icono('hand', 18)}${esc(t('descubiertosDe', { n: e.vistos.length, total }))}</span>
          </div>
          <div id="detalle-punto" class="caja hotspots-detalle${sel ? ' claro emerge' : ' vacio'}" aria-live="polite">
            ${sel ? `<div class="hotspots-detalle-cabeza">
                <span class="hotspots-detalle-numero" aria-hidden="true">${e.sel + 1}</span>
                <h3>${esc(sel.titulo)}</h3>
                <button class="cuadrado" data-accion="cerrarPunto" aria-label="${esc(t('cerrarDetalle'))}">${icono('x', 20)}</button>
              </div>
              ${parrafos(sel.texto)}`
              : `<p>${esc(t('pulsaUnPunto'))}</p>`}
          </div>
        </div>
        <div class="hotspots-escena">
          <div class="hotspots-lienzo">
            <img class="hotspots-foto" src="img/${esc(p.imagen.archivo)}" alt="${esc(p.imagen.alt)}">
            ${p.elementos.map((h, i) => {
              const activo = e.sel === i;
              const visto = e.vistos.includes(i);
              return `<button id="punto-${i}" class="punto${activo ? ' activo' : visto ? ' visto' : ''}" style="left:${h.x}%;top:${h.y}%"
                data-accion="punto" data-i="${i}" aria-expanded="${activo}" aria-controls="detalle-punto"
                aria-label="${esc(t('puntoN', { n: i + 1 }))}: ${esc(h.titulo)}${visto && !activo ? `, ${esc(t('pestanaVista'))}` : ''}">
                ${visto && !activo ? icono('ok', 20, 2) : i + 1}
              </button>`;
            }).join('')}
          </div>
        </div>
      </div>`;
    },

    acciones: {
      punto(b, ctx) { abrir(+b.dataset.i, ctx); },
      cerrarPunto(b, ctx) { cerrar(ctx); },
    },

    teclado(ev, ctx) {
      if (ev.key === 'Escape' && cerrar(ctx)) ev.preventDefault();
    },
  });
})();
