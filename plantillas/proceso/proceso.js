/* Plantilla: Proceso
   Contenedor claro con la línea de fases. Al pulsar una fase se muestra su
   detalle debajo. La flecha Siguiente se desbloquea cuando se han visto todas.
   Teclado: Tab entre fases; flechas izquierda/derecha (o arriba/abajo), Inicio y Fin. */
(function () {
  const { esc, t, icono, nodos, parrafos, enfocar } = Motor;

  function preparar(e) {
    if (!e.vistas) { e.vistas = []; e.sel = -1; }
    return e;
  }

  function elegir(i, ctx) {
    const e = preparar(ctx.estado);
    const total = ctx.pantalla().elementos.length;
    const antes = e.vistas.length;
    e.sel = i;
    if (!e.vistas.includes(i)) e.vistas.push(i);
    ctx.redibujar();
    enfocar(`#fase-${i}`);
    if (antes < total && e.vistas.length === total) ctx.aviso(t('actividadCompletada'));
  }

  Motor.registrar('proceso', {
    completa(estado, p) { return preparar(estado).vistas.length >= p.elementos.length; },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      const n = p.elementos.length;
      const maximo = e.vistas.length ? Math.max(...e.vistas) : -1;
      const elegida = e.sel >= 0 ? p.elementos[e.sel] : null;
      return `<div class="zona">
        <div class="caja claro proceso" style="--fases:${n}">${nodos()}
          <div class="proceso-cabeza">
            <div class="proceso-titulos">
              ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
              <h2>${esc(p.titulo)}</h2>
              ${parrafos(p.texto, 'class="entradilla"')}
            </div>
            <span class="pista">${icono('hand', 18)}${esc(t('vistasDe', { n: e.vistas.length, total: n }))}</span>
          </div>
          <div class="proceso-linea">
            <span class="proceso-carril" aria-hidden="true"><i style="width:${maximo <= 0 ? 0 : (maximo / Math.max(n - 1, 1)) * 100}%"></i></span>
            <ol class="proceso-fases">
              ${p.elementos.map((f, i) => {
                const activa = i === e.sel;
                const vista = e.vistas.includes(i);
                return `<li data-aparece="${esc(f.titulo)}"><button id="fase-${i}" class="fase${activa ? ' activa' : ''}${vista ? ' vista' : ''}" data-accion="fase" data-i="${i}" aria-pressed="${activa}" aria-controls="detalle-proceso">
                  <span class="fase-numero" aria-hidden="true">${vista && !activa ? icono('ok', 22, 2) : i + 1}</span>
                  <span class="fase-textos">
                    <span class="fase-titulo"><span class="solo-lectores">${esc(t('faseN', { n: i + 1 }))}: </span>${esc(f.titulo)}</span>
                    <span class="fase-breve">${esc(f.textoBreve)}</span>
                    ${vista && !activa ? `<span class="solo-lectores">, ${esc(t('pestanaVista'))}</span>` : ''}
                  </span>
                </button></li>`;
              }).join('')}
            </ol>
          </div>
          <div id="detalle-proceso" class="caja proceso-detalle${elegida ? ' principal emerge' : ' vacio'}" aria-live="polite">
            ${elegida
              ? `<span class="proceso-detalle-numero" aria-hidden="true">${String(e.sel + 1).padStart(2, '0')}</span>
                 <div><p><strong>${esc(elegida.titulo)}.</strong> ${esc(elegida.texto)}</p></div>`
              : `<p>${esc(t('seleccionaFase'))}</p>`}
          </div>
        </div>
      </div>`;
    },

    acciones: {
      fase(b, ctx) { elegir(+b.dataset.i, ctx); },
    },

    teclado(ev, ctx) {
      if (!ev.target.classList || !ev.target.classList.contains('fase')) return;
      const n = ctx.pantalla().elementos.length;
      const i = +ev.target.dataset.i;
      const destino = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[ev.key];
      if (destino === undefined) return;
      ev.preventDefault();
      // Las flechas solo mueven el foco; la fase se abre con Intro o Espacio.
      enfocar(`#fase-${(destino + n) % n}`);
    },
  });
})();
