/* Plantilla: Opción múltiple
   Igual que el Test, pero cada pregunta puede tener varias respuestas correctas
   y las opciones son casillas. Una pregunta cuenta como acertada solo si se marcan
   todas las correctas y ninguna incorrecta. Cuenta para la nota del curso junto
   con el Test: el marco suma las preguntas de todas las pantallas con nota.
   Fases: «inicio», «pregunta» (se marcan casillas, se comprueba y se explica),
   «resultado» (lo dibuja la plantilla resultados.js) y «revision».
   Las casillas son input checkbox reales dentro de un fieldset: funcionan con
   teclado y lector de pantalla. Siguiente se desbloquea al responder todas. */
(function () {
  const { esc, t, imagen, icono, parrafos, enfocar } = Motor;

  function preparar(e) {
    if (!e.fase) Object.assign(e, { fase: 'inicio', i: 0, sel: [], corregida: false, respuestas: {} });
    return e;
  }
  const respondidas = (e) => Object.keys(e.respuestas).length;
  const igual = (a, b) => a.length === b.length && a.every((l) => b.includes(l));
  const acertada = (q, marcadas) => Array.isArray(marcadas) && igual(marcadas, q.correctas);

  function resultado(e, p) {
    const aciertos = p.preguntas.filter((q, k) => acertada(q, e.respuestas[k])).length;
    return { aciertos, total: p.preguntas.length };
  }

  // Si todavía quedan por hacer otras pantallas con nota (por ejemplo el Test), se enseña
  // solo el resultado de esta actividad; la nota del curso aparece cuando están todas hechas.
  function notaVisible(e, p, ctx) {
    const global = ctx.nota();
    return global.completa ? global : resultado(e, p);
  }

  const textoMarcadas = (n) => t(n === 0 ? 'marcadasCero' : n === 1 ? 'marcadasUna' : 'marcadasN', { n });

  function lateral(p, contenido, clase = '') {
    return `<div class="caja om-lateral${clase}">
      ${p.imagen ? imagen(p.imagen) : ''}
      <div class="caja esmerilado om-recuadro">${contenido}</div>
    </div>`;
  }

  function inicio(p) {
    return `<div class="zona">
      ${lateral(p, `
        ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
        <h2>${esc(p.titulo)}</h2>
        ${parrafos(p.texto, 'class="entradilla"')}
        <div><button class="boton blanco" data-accion="empezar">${esc(t('empezar'))}${icono('r', 20)}</button></div>`, ' om-inicio')}
    </div>`;
  }

  function pregunta(p, e) {
    const revision = e.fase === 'revision';
    const q = p.preguntas[e.i];
    const total = p.preguntas.length;
    const corregida = revision || e.corregida;
    const marcadas = corregida ? (e.respuestas[e.i] || []) : e.sel;
    const ultima = e.i === total - 1;
    // Con una sola correcta: bolitas (elegir una). Con varias: cuadritos (marcar todas).
    const unica = q.correctas.length === 1;

    const opciones = q.opciones.map((o) => {
      const marcada = marcadas.includes(o.letra);
      const correcta = q.correctas.includes(o.letra);
      const ok = corregida && correcta;
      const ko = corregida && marcada && !correcta;
      const falta = ok && !marcada;
      const notas = [];
      if (corregida && marcada) notas.push(t('tuRespuesta'));
      if (ok) notas.push(t('respuestaCorrecta'));
      if (falta) notas.push(t('noMarcada'));
      return `<label class="om-opcion${unica ? ' unica' : ''}${ok ? ' ok' : ''}${ko ? ' ko' : ''}${falta ? ' falta' : ''}">
        <input type="${unica ? 'radio' : 'checkbox'}" name="respuesta" value="${o.letra}" data-accion="respuesta"${marcada ? ' checked' : ''}${corregida ? ' disabled' : ''}>
        <span class="om-casilla" aria-hidden="true">${unica ? '' : icono('ok', 16, 2.75)}</span>
        <span class="om-letra" aria-hidden="true">${o.letra}</span>
        <span class="om-texto">${esc(o.texto)}${notas.length ? `<span class="solo-lectores"> (${esc(notas.join(', '))})</span>` : ''}</span>
        ${ok || ko ? `<span class="om-marca" aria-hidden="true">${icono(ok ? 'ok' : 'x', 18, 2)}</span>` : ''}
      </label>`;
    }).join('');

    let retro = '';
    if (corregida) {
      const bien = acertada(q, e.respuestas[e.i]);
      retro = `<div id="retro" class="om-retro ${bien ? 'bien' : 'mal'}" tabindex="-1">
        <span class="om-retro-icono" aria-hidden="true">${icono(bien ? 'ok' : 'x', 20, 2)}</span>
        <div><p class="om-retro-titulo">${esc(unica
          ? (bien ? t('correcto') : t('incorrecto', { letra: q.correctas[0] }))
          : (bien ? t('omCorrecto') : t('omIncorrecto', { letras: q.correctas.join(', ') })))}</p>
        ${q.explicacion ? parrafos(q.explicacion) : ''}</div>
      </div>`;
    }

    const avanzar = `<button class="boton blanco" data-accion="${ultima ? 'verResultado' : 'siguientePregunta'}">${esc(t(ultima ? 'verResultado' : 'siguientePregunta'))}${icono('r', 20)}</button>`;
    let pie;
    if (revision) {
      pie = `<button class="boton" data-accion="anteriorPregunta"${e.i === 0 ? ' disabled' : ''}>${icono('l', 20)}${esc(t('preguntaAnterior'))}</button>${avanzar}`;
    } else if (corregida) {
      pie = avanzar;
    } else {
      pie = `<span id="om-contador" class="om-contador" role="status">${unica ? '' : esc(textoMarcadas(e.sel.length))}</span>
        <button class="boton blanco" data-accion="comprobar" aria-disabled="${e.sel.length ? 'false' : 'true'}">${esc(t('comprobar'))}</button>`;
    }

    const contador = t('preguntaDe', { n: e.i + 1, total }) + (revision ? ` · ${t('enRevision')}` : '');
    return `<div class="zona">
      ${lateral(p, `
        <span class="antetitulo">${esc(contador)}</span>
        <h2 id="enunciado">${esc(q.enunciado)}</h2>
        <p class="om-pista">${unica ? '<span class="om-pista-bolita" aria-hidden="true"></span>' : icono('casilla', 20, 1.6)}<span>${esc(t(corregida ? 'revisaRespuesta' : unica ? 'unaCorrecta' : 'variasCorrectas'))}</span></p>`)}
      <div class="om-respuestas">
        <fieldset class="om-opciones" aria-labelledby="enunciado">${opciones}</fieldset>
        ${retro}
        <div class="om-pie${corregida ? ' om-pie-fin' : ''}">${pie}</div>
      </div>
    </div>`;
  }

  function irA(ctx, cambios, foco) {
    Object.assign(ctx.estado, cambios);
    ctx.redibujar();
    enfocar(foco);
  }

  Motor.registrar('opcion-multiple', {
    completa(estado, p) { return respondidas(preparar(estado)) >= p.preguntas.length; },

    // Cuenta para la nota del curso (el marco suma Test y Opción múltiple).
    puntuacion(estado, p) {
      const e = preparar(estado);
      return { ...resultado(e, p), completa: respondidas(e) >= p.preguntas.length };
    },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      if (e.fase === 'inicio') return inicio(p);
      if (e.fase === 'resultado') return Motor.plantilla('resultados').html(p, ctx, notaVisible(e, p, ctx));
      return pregunta(p, e);
    },

    acciones: {
      empezar(b, ctx) { irA(ctx, { fase: 'pregunta', i: 0, sel: [], corregida: false }, '#enunciado'); },

      respuesta(b, ctx) {
        // Se anota la casilla sin redibujar, para no perder el foco.
        const e = ctx.estado;
        e.sel = b.type === 'radio' ? [] : (e.sel || []).filter((l) => l !== b.value);
        if (b.checked) e.sel.push(b.value);
        e.sel.sort();
        const c = document.getElementById('om-contador');
        if (c && b.type !== 'radio') c.textContent = textoMarcadas(e.sel.length);
        const boton = document.querySelector('[data-accion=comprobar]');
        if (boton) boton.setAttribute('aria-disabled', e.sel.length ? 'false' : 'true');
      },

      comprobar(b, ctx) {
        const e = ctx.estado;
        if (!e.sel.length) { ctx.aviso(t('marcaAlMenosUna')); return; }
        e.respuestas[e.i] = [...e.sel].sort();
        irA(ctx, { corregida: true }, '#retro');
      },

      siguientePregunta(b, ctx) { irA(ctx, { i: ctx.estado.i + 1, sel: [], corregida: false }, '#enunciado'); },
      anteriorPregunta(b, ctx) { irA(ctx, { i: Math.max(0, ctx.estado.i - 1) }, '#enunciado'); },

      verResultado(b, ctx) {
        irA(ctx, { fase: 'resultado' }, '#titulo-resultado');
        ctx.resultadoTest(); // el marco suma todas las pantallas con nota y avisa al LMS
        const r = notaVisible(ctx.estado, ctx.pantalla(), ctx);
        const pct = Motor.plantilla('resultados').porcentaje;
        ctx.aviso(t('resumenResultado', { nota: pct(r.total ? r.aciertos / r.total : 0, ctx), minimo: pct(ctx.curso.notaMinima, ctx) }));
      },

      revisar(b, ctx) { irA(ctx, { fase: 'revision', i: 0 }, '#enunciado'); },

      repetirTest(b, ctx) {
        ctx.reiniciar();
        enfocar('.om-recuadro h2');
      },
    },
  });
})();
