/* Plantilla: Caso práctico
   Una situación y de 2 a 3 decisiones. Al elegir una se ve su consecuencia
   (columna Texto de Elementos); la decisión correcta se marca con la Categoría
   «Correcta». Se puede volver atrás y ver las demás.
   Texto de la pantalla: la situación. Si tiene más de una línea, la última es la
   pregunta que se destaca (por ejemplo «¿Qué haces?»).
   Siguiente se desbloquea al elegir la decisión correcta o al ver todas. */
(function () {
  const { esc, t, imagen, icono, nodos, enfocar } = Motor;
  const LETRAS = 'ABC';

  function preparar(e) {
    if (!e.vistas) Object.assign(e, { vistas: [], actual: null });
    return e;
  }
  const correcta = (p, i) => p.elementos[i].categoria === 'Correcta';
  const completa = (e, p) => e.vistas.some((i) => correcta(p, i)) || e.vistas.length >= p.elementos.length;

  function situacion(p) {
    const lineas = String(p.texto || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
    const pregunta = lineas.length > 1 ? lineas.pop() : '';
    return `${lineas.map((l) => `<p class="entradilla">${esc(l)}</p>`).join('')}${pregunta ? `<p class="cp-pregunta">${esc(pregunta)}</p>` : ''}`;
  }

  function opcion(p, e, i) {
    const x = p.elementos[i];
    const vista = e.vistas.includes(i);
    const buena = vista && correcta(p, i);
    const mala = vista && !correcta(p, i);
    const estado = buena ? `, ${t('casoBuena')}` : mala ? `, ${t('casoMala')}` : '';
    return `<button id="cp-op-${i}" class="cp-opcion${e.actual === i ? ' elegida' : ''}${buena ? ' buena' : ''}${mala ? ' mala' : ''}"
        data-accion="elegir" data-i="${i}" aria-pressed="${e.actual === i}" aria-label="${esc(`${LETRAS[i]}. ${x.titulo}${estado}`)}">
      <span class="cp-letra" aria-hidden="true">${LETRAS[i]}</span>
      <span class="cp-texto">${esc(x.titulo)}</span>
      ${vista ? `<span class="cp-marca" aria-hidden="true">${icono(buena ? 'ok' : 'x', 16, 2.5)}</span>` : ''}
    </button>`;
  }

  function consecuencia(p, e) {
    if (e.actual === null) {
      return `<div id="cp-retro" class="caja principal cp-retro cp-vacio" role="status" tabindex="-1">${nodos(12)}
        <p>${esc(t('casoEligeUna'))}</p>
        <p class="cp-cuenta">${esc(t('casoVistasDe', { n: e.vistas.length, total: p.elementos.length }))}</p>
      </div>`;
    }
    const x = p.elementos[e.actual];
    const buena = correcta(p, e.actual);
    const listo = completa(e, p);
    return `<div id="cp-retro" class="caja principal cp-retro ${buena ? 'buena' : 'mala'}" role="status" tabindex="-1">${nodos(12)}
      <div class="cp-retro-cabeza"><span class="cp-retro-icono" aria-hidden="true">${icono(buena ? 'ok' : 'x', 20, 2.5)}</span>
        <h3>${esc(t(buena ? 'casoBuena' : 'casoMala'))}</h3></div>
      <p>${esc(x.texto)}</p>
      <span class="cp-hueco"></span>
      <div class="cp-botones">
        ${buena && !listo ? '' : `<button class="boton" data-accion="otras">${esc(t('verOtrasOpciones'))}</button>`}
        ${listo ? `<button class="boton blanco" data-accion="siguiente">${esc(t('continuar'))}${icono('r', 20)}</button>` : ''}
      </div>
    </div>`;
  }

  Motor.registrar('caso-practico', {
    completa(estado, p) { return completa(preparar(estado), p); },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      return `<div class="zona cp">
        <div class="caja claro cp-situacion">
          ${p.imagen ? `<div class="cp-imagen">${imagen(p.imagen)}</div>` : ''}
          <div class="cp-cuerpo">
            ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
            <h2>${esc(p.titulo)}</h2>
            ${situacion(p)}
          </div>
        </div>
        <div class="cp-decision">
          <div class="cp-opciones" role="group" aria-label="${esc(t('casoEligeUna'))}">${p.elementos.map((x, i) => opcion(p, e, i)).join('')}</div>
          ${consecuencia(p, e)}
        </div>
      </div>`;
    },

    acciones: {
      elegir(b, ctx) {
        const e = preparar(ctx.estado);
        const p = ctx.pantalla();
        const i = +b.dataset.i;
        const eraCompleta = completa(e, p);
        e.actual = i;
        if (!e.vistas.includes(i)) e.vistas.push(i);
        ctx.redibujar();
        enfocar('#cp-retro');
        if (!eraCompleta && completa(e, p)) ctx.refrescarCabecera();
      },

      otras(b, ctx) {
        const e = preparar(ctx.estado);
        const anterior = e.actual;
        e.actual = null;
        ctx.redibujar();
        enfocar(`#cp-op-${anterior}`);
      },
    },
  });
})();
