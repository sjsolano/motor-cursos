/* Plantilla: Rosco
   Un círculo de letras. Para cada letra se muestra la pista («Empieza por» o
   «Contiene») y la definición; se escribe la palabra o se pasa (Pasapalabra).
   Las pasadas vuelven al final. Se aceptan respuestas sin tildes y sin mayúsculas.
   La flecha Siguiente se desbloquea cuando se han respondido todas las letras,
   aciertos y fallos incluidos.
   Accesibilidad: el campo de respuesta tiene su etiqueta y «lee» la pista, la
   definición y el resultado de la respuesta anterior al recibir el foco. */
(function () {
  const { esc, t, icono, nodos, enfocar } = Motor;

  function preparar(e) {
    if (!e.st) Object.assign(e, { i: 0, st: {}, ultimo: null });
    return e;
  }

  // Quita tildes, mayúsculas y espacios de más para comparar respuestas.
  const normalizar = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/\s+/g, ' ').trim();

  const respondida = (e, k) => e.st[k] === 'ok' || e.st[k] === 'ko';
  const terminado = (e, p) => p.elementos.every((x, k) => respondida(e, k));
  const aciertos = (e, p) => p.elementos.filter((x, k) => e.st[k] === 'ok').length;

  // Pasa a la siguiente letra sin responder (las pasadas cuentan como pendientes).
  function avanzar(e, n) {
    for (let k = 1; k <= n; k++) {
      const j = (e.i + k) % n;
      if (!respondida(e, j)) { e.i = j; return; }
    }
  }

  function rueda(p, e, fin) {
    const n = p.elementos.length;
    return `<div class="rosco-rueda">
      <ol class="rosco-letras" aria-label="${esc(t('roscoLetras'))}">
        ${p.elementos.map((x, k) => {
          const a = -Math.PI / 2 + (k / n) * 2 * Math.PI;
          const st = e.st[k] || '';
          const estado = st === 'ok' ? t('acertada') : st === 'ko' ? t('fallada') : st === 'skip' ? t('pasada') : t('pendiente');
          const actual = k === e.i && !fin;
          let etiqueta = t('letraEstado', { letra: x.dato, estado });
          if (fin && st === 'ko') etiqueta += ` (${x.titulo})`;
          return `<li class="rosco-letra ${st}${actual ? ' actual' : ''}" style="left:${(50 + 43 * Math.cos(a)).toFixed(2)}%;top:${(50 + 43 * Math.sin(a)).toFixed(2)}%"
            ${actual ? 'aria-current="step"' : ''}><span aria-hidden="true">${esc(x.dato)}</span><span class="solo-lectores">${esc(etiqueta)}</span></li>`;
        }).join('')}
      </ol>
      <div class="rosco-marcador" aria-hidden="true"><span class="rosco-aciertos">${aciertos(e, p)}</span><span>${esc(t('aciertosDeTotal', { total: n }))}</span></div>
    </div>`;
  }

  function retro(e) {
    if (!e.ultimo) return '';
    const [ok, palabra] = e.ultimo;
    return `<div id="rosco-retro" class="rosco-retro${ok ? '' : ' mal'}">
      <span class="retro-icono" aria-hidden="true">${icono(ok ? 'ok' : 'x', 20, 2)}</span>
      <p>${esc(t(ok ? 'roscoCorrecto' : 'roscoIncorrecto', { palabra }))}</p>
    </div>`;
  }

  function juego(p, e) {
    const x = p.elementos[e.i];
    const describe = ['rosco-pista', 'rosco-definicion'];
    if (e.ultimo) describe.unshift('rosco-retro');
    return `${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
      <h2 class="rosco-titulo">${esc(p.titulo)}</h2>
      <p class="rosco-pista" id="rosco-pista">${esc(x.categoria)} <span class="rosco-pista-letra">${esc(x.dato)}</span></p>
      <p class="rosco-definicion" id="rosco-definicion">${esc(x.texto)}</p>
      <div class="rosco-formulario">
        <label class="solo-lectores" for="rosco-respuesta">${esc(t('tuRespuestaEtiqueta'))}</label>
        <input id="rosco-respuesta" class="rosco-campo" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
          placeholder="${esc(t('escribeTuRespuesta'))}" aria-describedby="${describe.join(' ')}">
        <button class="boton blanco" data-accion="responder">${esc(t('responder'))}</button>
      </div>
      <div class="rosco-pasar">
        <button class="boton" data-accion="pasar">${icono('saltar', 18)}${esc(t('pasapalabra'))}</button>
        <span class="rosco-nota">${esc(t('pasadasVuelven'))}</span>
      </div>
      ${retro(e)}`;
  }

  function final(p, e) {
    const n = p.elementos.length;
    const a = aciertos(e, p);
    const titulo = a === n ? 'roscoPerfecto' : a / n >= 0.6 ? 'roscoMuyBien' : 'roscoBuenIntento';
    return `<span class="antetitulo">${esc(t('roscoCompletado'))}</span>
      <h2 class="rosco-titulo rosco-titulo-final">${esc(t(titulo))}</h2>
      ${retro(e)}
      <p class="entradilla">${esc(t('roscoResumen', { n: a, total: n }))}</p>
      <div><button class="boton" data-accion="otraVez">${icono('re', 18)}${esc(t('jugarOtraVez'))}</button></div>`;
  }

  function responder(ctx) {
    const e = preparar(ctx.estado);
    const p = ctx.pantalla();
    const campo = document.getElementById('rosco-respuesta');
    const valor = normalizar(campo && campo.value);
    if (!valor) { ctx.aviso(t('escribeOPasa')); if (campo) campo.focus(); return; }
    const x = p.elementos[e.i];
    const ok = valor === normalizar(x.titulo);
    e.st[e.i] = ok ? 'ok' : 'ko';
    e.ultimo = [ok, x.titulo];
    if (terminado(e, p)) {
      ctx.redibujar();
      ctx.refrescarCabecera();
      enfocar('.rosco-titulo');
      ctx.aviso(t('actividadCompletada'));
      return;
    }
    avanzar(e, p.elementos.length);
    ctx.redibujar();
    enfocar('#rosco-respuesta');
  }

  Motor.registrar('rosco', {
    completa(estado, p) { return terminado(preparar(estado), p); },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      const fin = terminado(e, p);
      return `<div class="zona">
        <div class="caja rosco">${nodos()}
          ${rueda(p, e, fin)}
          <div class="rosco-panel">${fin ? final(p, e) : juego(p, e)}</div>
        </div>
      </div>`;
    },

    acciones: {
      responder(b, ctx) { responder(ctx); },
      pasar(b, ctx) {
        const e = preparar(ctx.estado);
        e.st[e.i] = 'skip';
        e.ultimo = null;
        avanzar(e, ctx.pantalla().elementos.length);
        ctx.redibujar();
        enfocar('#rosco-respuesta');
      },
      otraVez(b, ctx) {
        ctx.reiniciar();
        enfocar('#rosco-respuesta');
      },
    },

    // Intro en el campo de respuesta equivale a pulsar Responder
    // (se pulsa el botón para que el progreso se guarde igual).
    teclado(ev) {
      if (ev.key === 'Enter' && ev.target.id === 'rosco-respuesta') {
        ev.preventDefault();
        document.querySelector('[data-accion=responder]').click();
      }
    },
  });
})();
