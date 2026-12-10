/* Plantilla: Flip cards
   Tarjetas que se giran al pulsarlas: delante el icono y el título,
   detrás el título y el texto. La flecha Siguiente se desbloquea cuando
   se han girado todas al menos una vez.
   Cada tarjeta es un botón (aria-pressed indica si está girada). La cara
   que no se ve se oculta al lector de pantalla. */
(function () {
  const { esc, t, icono, nodos, parrafos } = Motor;

  function preparar(e) {
    if (!e.vistas) { e.vistas = []; e.giradas = []; }
    return e;
  }

  Motor.registrar('flip-cards', {
    completa(estado, p) { return preparar(estado).vistas.length >= p.elementos.length; },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      const total = p.elementos.length;
      return `<div class="flips">
        <div class="flips-cabeza">
          <div class="flips-titulos">
            ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
            <h2>${esc(p.titulo)}</h2>
            ${p.texto ? `<p class="entradilla">${esc(p.texto)}</p>` : ''}
          </div>
          <span class="pista">${icono('hand', 18)}<span id="flips-pista">${esc(t('vistasDe', { n: e.vistas.length, total }))}</span></span>
        </div>
        <ul class="flips-lista" role="list" style="--tarjetas:${total}">
          ${p.elementos.map((c, i) => {
            const girada = e.giradas.includes(i);
            return `<li data-aparece="${esc(c.titulo)}"><button id="tarjeta-${i}" class="tarjeta${girada ? ' girada' : ''}" data-accion="girar" data-i="${i}" aria-pressed="${girada}">
              <span class="tarjeta-interior">
                <span class="tarjeta-cara tarjeta-delante caja principal" ${girada ? 'aria-hidden="true"' : ''}>${nodos(16)}
                  <span class="tarjeta-icono" aria-hidden="true">${icono(c.icono, 28)}</span>
                  <span class="tarjeta-hueco"></span>
                  <span class="tarjeta-titulo">${esc(c.titulo)}</span>
                  <span class="tarjeta-accion">${icono('girar', 16)}${esc(t('darLaVuelta'))}</span>
                </span>
                <span class="tarjeta-cara tarjeta-detras caja claro" ${girada ? '' : 'aria-hidden="true"'}>
                  <span class="tarjeta-titulo">${esc(c.titulo)}</span>
                  ${parrafos(c.texto, 'class="tarjeta-texto"').replace(/<p /g, '<span ').replace(/<\/p>/g, '</span>')}
                  <span class="tarjeta-hueco"></span>
                  <span class="tarjeta-accion">${icono('ok', 16, 2)}${esc(t('tarjetaVista'))}</span>
                </span>
              </span>
            </button></li>`;
          }).join('')}
        </ul>
      </div>`;
    },

    acciones: {
      girar(b, ctx) {
        const e = preparar(ctx.estado);
        const total = ctx.pantalla().elementos.length;
        const i = +b.dataset.i;
        const antes = e.vistas.length;
        const girada = !e.giradas.includes(i);
        e.giradas = girada ? [...e.giradas, i] : e.giradas.filter((x) => x !== i);
        if (!e.vistas.includes(i)) e.vistas.push(i);
        // Se cambia la tarjeta sin redibujar la pantalla, para que se vea el giro.
        b.classList.toggle('girada', girada);
        b.setAttribute('aria-pressed', String(girada));
        const ocultar = (el, si) => si ? el.setAttribute('aria-hidden', 'true') : el.removeAttribute('aria-hidden');
        ocultar(b.querySelector('.tarjeta-delante'), girada);
        ocultar(b.querySelector('.tarjeta-detras'), !girada);
        document.getElementById('flips-pista').textContent = t('vistasDe', { n: e.vistas.length, total });
        if (antes < total && e.vistas.length === total) {
          ctx.refrescarCabecera();
          ctx.aviso(t('actividadCompletada'));
        }
      },
    },
  });
})();
