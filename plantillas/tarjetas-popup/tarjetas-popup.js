/* Plantilla: Tarjetas con pop-up
   Tarjetas con icono, título y una frase. Al pulsar una se abre una ventana (pop-up)
   con la explicación, unos puntos y, si la hoja la trae, una imagen.
   Hoja (Elementos): Título, Texto breve (la frase de la tarjeta), Texto (el pop-up:
   la primera línea es la explicación y cada línea siguiente un punto), Icono e
   Imagen (opcionales).
   Siguiente se desbloquea cuando se han abierto todas las tarjetas.
   Accesibilidad: la ventana es un diálogo modal (role="dialog" aria-modal), el foco
   entra en ella, Tab se queda dentro, Escape la cierra y el foco vuelve a la tarjeta. */
(function () {
  const { esc, t, imagen, icono, nodos, parrafos, enfocar } = Motor;

  function preparar(e) {
    if (!e.vistas) Object.assign(e, { vistas: [], abierta: null });
    return e;
  }

  const lineas = (texto) => String(texto || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);

  function tarjeta(x, i, e, total) {
    const vista = e.vistas.includes(i);
    return `<li data-aparece><button id="tp-t-${i}" class="caja claro tp-tarjeta${vista ? ' vista' : ''}" data-accion="abrir" data-i="${i}" aria-haspopup="dialog"
        aria-label="${esc(`${x.titulo}. ${x.textoBreve}. ${t('masInformacion')}${vista ? `. ${t('visto')}` : ''}`)}">
      ${vista ? `<span class="tp-visto" aria-hidden="true">${icono('ok', 14, 2.75)}${esc(t('visto'))}</span>` : ''}
      <span class="tp-icono" aria-hidden="true">${icono(x.icono || 'documento', 24, 2)}</span>
      <span class="tp-titulo" aria-hidden="true">${esc(x.titulo)}</span>
      <span class="tp-breve" aria-hidden="true">${esc(x.textoBreve)}</span>
      <span class="tp-mas" aria-hidden="true">${esc(t('masInformacion'))}<span class="tp-mas-icono">${icono('mas', 16, 2)}</span></span>
    </button></li>`;
  }

  function ventana(p, e) {
    const i = e.abierta;
    const x = p.elementos[i];
    const [intro, ...puntos] = lineas(x.texto);
    return `<div class="tp-fondo">
      <div class="tp-ventana${x.imagen ? ' con-imagen' : ''}" role="dialog" aria-modal="true" aria-labelledby="tp-ventana-titulo">
        ${x.imagen ? `<div class="tp-ventana-imagen">${imagen(x.imagen)}</div>` : ''}
        <div class="tp-ventana-cuerpo">
          <div class="tp-ventana-cabeza">
            <div>
              <span class="antetitulo">${esc(t('tarjetaDeN', { n: i + 1, total: p.elementos.length }))}</span>
              <h2 id="tp-ventana-titulo">${esc(x.titulo)}</h2>
            </div>
            <button class="tp-cerrar" data-accion="cerrar" aria-label="${esc(t('cerrarVentana'))}">${icono('x', 20, 2)}</button>
          </div>
          ${intro ? `<p class="tp-intro">${esc(intro)}</p>` : ''}
          ${puntos.length ? `<ul class="tp-puntos">${puntos.map((q) => `<li><span class="tp-punto" aria-hidden="true"></span><span>${esc(q)}</span></li>`).join('')}</ul>` : ''}
          <div class="tp-pie"><button class="boton tp-entendido" data-accion="cerrar">${esc(t('entendido'))}</button></div>
        </div>
      </div>
    </div>`;
  }

  function cerrar(ctx) {
    const e = preparar(ctx.estado);
    if (e.abierta === null) return;
    const i = e.abierta;
    e.abierta = null;
    ctx.redibujar();
    enfocar(`#tp-t-${i}`);
    ctx.aviso(t('vistasDe', { n: e.vistas.length, total: ctx.pantalla().elementos.length }));
  }

  Motor.registrar('tarjetas-popup', {
    completa(estado, p) { return preparar(estado).vistas.length >= p.elementos.length; },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      const total = p.elementos.length;
      const abierta = e.abierta !== null;
      return `<div class="zona tp">
        <div class="caja principal tp-lateral"${abierta ? ' inert' : ''}>${nodos()}
          ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
          <h2>${esc(p.titulo)}</h2>
          ${parrafos(p.texto, 'class="entradilla"')}
          <span class="tp-hueco"></span>
          <p class="tp-cuenta">${esc(t('vistasDe', { n: e.vistas.length, total }))}</p>
          <span class="tp-progreso" aria-hidden="true"><span style="width:${(e.vistas.length / total) * 100}%"></span></span>
        </div>
        <ul class="tp-lista" role="list"${abierta ? ' inert' : ''}>${p.elementos.map((x, i) => tarjeta(x, i, e, total)).join('')}</ul>
      </div>${abierta ? ventana(p, e) : ''}`;
    },

    // Escape cierra la ventana y Tab no sale de ella.
    teclado(ev, ctx) {
      const e = preparar(ctx.estado);
      if (e.abierta === null) return;
      if (ev.key === 'Escape') { ev.preventDefault(); cerrar(ctx); return; }
      if (ev.key !== 'Tab') return;
      const dentro = [...document.querySelectorAll('.tp-ventana button')];
      if (!dentro.length) return;
      const primero = dentro[0];
      const ultimo = dentro[dentro.length - 1];
      if (!document.querySelector('.tp-ventana').contains(document.activeElement)) { ev.preventDefault(); primero.focus(); }
      else if (ev.shiftKey && document.activeElement === primero) { ev.preventDefault(); ultimo.focus(); }
      else if (!ev.shiftKey && document.activeElement === ultimo) { ev.preventDefault(); primero.focus(); }
    },

    acciones: {
      abrir(b, ctx) {
        const e = preparar(ctx.estado);
        const i = +b.dataset.i;
        e.abierta = i;
        if (!e.vistas.includes(i)) e.vistas.push(i);
        ctx.redibujar();
        enfocar('.tp-cerrar');
        if (e.vistas.length >= ctx.pantalla().elementos.length) ctx.refrescarCabecera();
      },
      cerrar(b, ctx) { cerrar(ctx); },
    },
  });
})();
