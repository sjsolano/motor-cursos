/* Plantilla: Pestañas
   Contenedor claro con antetítulo, título e introducción, una fila de
   pestañas y el panel de la pestaña elegida (texto e imagen).
   La flecha Siguiente se desbloquea cuando se han visto todas.
   Teclado: flechas izquierda/derecha, Inicio y Fin para cambiar de pestaña. */
(function () {
  const { esc, t, imagen, icono, nodos, parrafos, enfocar } = Motor;

  function preparar(estado) {
    if (!estado.vistas) { estado.vistas = [0]; estado.sel = 0; }
    return estado;
  }

  function elegir(i, ctx, p) {
    const e = preparar(ctx.estado);
    const total = p.elementos.length;
    const antes = e.vistas.length;
    e.sel = (i + total) % total;
    if (!e.vistas.includes(e.sel)) e.vistas.push(e.sel);
    ctx.redibujar();
    enfocar(`#pestana-${e.sel}`);
    if (antes < total && e.vistas.length === total) ctx.aviso(t('actividadCompletada'));
  }

  Motor.registrar('pestanas', {
    completa(estado, p) { return preparar(estado).vistas.length >= p.elementos.length; },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      const el = p.elementos[e.sel];
      const total = p.elementos.length;
      return `<div class="zona">
        <div class="caja claro pestanas">${nodos()}
          <div class="pestanas-cabeza">
            <div class="pestanas-titulos">
              ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
              <h2 id="titulo-pestanas">${esc(p.titulo)}</h2>
              ${parrafos(p.texto, 'class="entradilla"')}
            </div>
            <span class="pista">${icono('hand', 18)}${esc(t('vistasDe', { n: e.vistas.length, total }))}</span>
          </div>
          <div class="pestanas-lista" role="tablist" aria-labelledby="titulo-pestanas">
            ${p.elementos.map((x, i) => {
              const sel = i === e.sel;
              const vista = e.vistas.includes(i) && !sel;
              return `<button role="tab" id="pestana-${i}" class="pestana" aria-selected="${sel}" aria-controls="panel-pestana" tabindex="${sel ? 0 : -1}" data-accion="pestana" data-i="${i}">
                <span>${esc(x.titulo)}</span>${vista ? `${icono('ok', 16, 2)}<span class="solo-lectores">, ${esc(t('pestanaVista'))}</span>` : ''}
              </button>`;
            }).join('')}
          </div>
          <div class="pestanas-panel emerge" role="tabpanel" id="panel-pestana" aria-labelledby="pestana-${e.sel}" tabindex="0">
            <div class="pestanas-texto">
              <h3>${esc(el.titulo)}</h3>
              ${parrafos(el.texto)}
            </div>
            ${el.imagen ? `<div class="caja pestanas-imagen">${imagen(el.imagen)}</div>` : ''}
          </div>
        </div>
      </div>`;
    },

    acciones: {
      pestana(b, ctx) { elegir(+b.dataset.i, ctx, ctx.pantalla()); },
    },

    teclado(ev, ctx) {
      if (ev.target.getAttribute('role') !== 'tab') return;
      const e = preparar(ctx.estado);
      const total = ctx.pantalla().elementos.length;
      const destino = { ArrowRight: e.sel + 1, ArrowLeft: e.sel - 1, Home: 0, End: total - 1 }[ev.key];
      if (destino === undefined) return;
      ev.preventDefault();
      elegir(destino, ctx, ctx.pantalla());
    },
  });
})();
