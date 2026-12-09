/* Plantilla: Verdadero o falso
   Una afirmación cada vez. Al pulsar Verdadero o Falso se corrige al momento
   y se muestra la explicación; después se pasa a la siguiente afirmación.
   No cuenta para la nota. La flecha Siguiente se desbloquea al responder todas.
   Las respuestas son botones (no botones de opción), para que moverse con
   las flechas del teclado no responda sin querer. */
(function () {
  const { esc, t, icono, imagen, nodos, parrafos, enfocar } = Motor;

  function preparar(e) {
    if (!e.respuestas) Object.assign(e, { i: 0, respuestas: {} });
    return e;
  }
  const respondidas = (e) => Object.keys(e.respuestas).length;
  const VALORES = ['Verdadero', 'Falso']; // los valores de la columna Correcta
  const nombre = (v) => t(v === 'Verdadero' ? 'verdadero' : 'falso');

  Motor.registrar('verdadero-falso', {
    completa(estado, p) { return respondidas(preparar(estado)) >= p.preguntas.length; },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      const total = p.preguntas.length;
      const i = Math.min(e.i, total - 1);
      const q = p.preguntas[i];
      const elegida = e.respuestas[i];
      const corregida = elegida !== undefined;
      const bien = corregida && elegida === q.correcta;
      const ultima = i === total - 1;

      const botones = VALORES.map((v) => {
        const ok = corregida && v === q.correcta;
        const ko = corregida && v === elegida && !ok;
        const marcas = [];
        if (corregida && v === elegida) marcas.push(t('tuRespuesta'));
        if (ok) marcas.push(t('respuestaCorrecta'));
        return `<button class="vf-opcion${ok ? ' ok' : ''}${ko ? ' ko' : ''}" data-accion="responderVF" data-v="${v}"
            aria-pressed="${v === elegida}"${corregida ? ' aria-disabled="true"' : ''}>
          <span class="vf-marca" aria-hidden="true">${icono(v === 'Verdadero' ? 'ok' : 'x', 20, 2)}</span>
          <span>${esc(nombre(v))}${marcas.length ? `<span class="solo-lectores"> (${esc(marcas.join(', '))})</span>` : ''}</span>
        </button>`;
      }).join('');

      const retro = corregida
        ? `<div id="vf-retro" class="vf-retro${bien ? '' : ' mal'}" tabindex="-1">
            <span class="retro-icono" aria-hidden="true">${icono(bien ? 'ok' : 'x', 20, 2)}</span>
            <div class="vf-retro-texto"><p class="retro-titulo">${esc(t(bien ? 'vfCorrecto' : 'vfIncorrecto', { valor: nombre(q.correcta).toLowerCase() }))}</p>
            ${q.explicacion ? parrafos(q.explicacion) : ''}</div>
            ${ultima ? '' : `<button class="boton" data-accion="siguienteVF">${esc(t('siguienteAfirmacion'))}${icono('r', 20)}</button>`}
          </div>`
        : `<div class="vf-retro vacia"><p>${esc(t('eligeUnaOpcion'))}</p></div>`;

      return `<div class="zona">
        <div class="caja vf-lateral${p.imagen ? '' : ' principal'}">
          ${p.imagen ? imagen(p.imagen) : ''}
          <div class="caja esmerilado vf-recuadro">
            ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
            <h2>${esc(p.titulo)}</h2>
            ${parrafos(p.texto, 'class="entradilla"')}
            <div class="vf-progreso" aria-hidden="true">${p.preguntas.map((x, k) => `<span${k < respondidas(e) ? ' class="hecha"' : ''}></span>`).join('')}</div>
          </div>
        </div>
        <div class="vf-cuerpo">
          <div class="caja principal vf-afirmacion">${nodos()}
            <span class="antetitulo">${esc(t('afirmacionDe', { n: i + 1, total }))}</span>
            <p id="vf-enunciado" class="vf-enunciado">${esc(q.enunciado)}</p>
          </div>
          <div class="vf-opciones" role="group" aria-labelledby="vf-enunciado">${botones}</div>
          ${retro}
        </div>
      </div>`;
    },

    acciones: {
      responderVF(b, ctx) {
        const e = preparar(ctx.estado);
        const p = ctx.pantalla();
        const i = Math.min(e.i, p.preguntas.length - 1);
        if (e.respuestas[i] !== undefined) return;
        e.respuestas[i] = b.dataset.v;
        ctx.redibujar();
        enfocar('#vf-retro');
        if (respondidas(e) === p.preguntas.length) {
          ctx.refrescarCabecera();
          ctx.aviso(t('actividadCompletada'));
        }
      },
      siguienteVF(b, ctx) {
        const e = preparar(ctx.estado);
        e.i = Math.min(e.i + 1, ctx.pantalla().preguntas.length - 1);
        ctx.redibujar();
        enfocar('#vf-enunciado');
      },
    },
  });
})();
