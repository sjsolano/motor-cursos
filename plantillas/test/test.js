/* Plantilla: Test
   Fases: «inicio» (título e instrucciones), «pregunta» (una pregunta cada vez:
   se elige una respuesta, se confirma y se muestra si es correcta con su
   explicación), «resultado» (lo dibuja la plantilla resultados.js) y
   «revision» (repasar las respuestas ya dadas).
   Las respuestas son botones de opción reales (input radio) dentro de un
   fieldset, así funcionan con teclado (flechas) y lector de pantalla.
   La flecha Siguiente se desbloquea cuando se han respondido todas. */
(function () {
  const { esc, t, imagen, icono, parrafos, enfocar } = Motor;

  function preparar(e) {
    if (!e.fase) Object.assign(e, { fase: 'inicio', i: 0, sel: null, corregida: false, respuestas: {} });
    return e;
  }
  const respondidas = (e) => Object.keys(e.respuestas).length;

  function resultado(e, p) {
    const aciertos = p.preguntas.filter((q, k) => e.respuestas[k] === q.correcta).length;
    return { aciertos, total: p.preguntas.length };
  }

  /* Columna izquierda: imagen con un recuadro esmerilado */
  function lateral(p, contenido, clase = '') {
    return `<div class="caja test-lateral${clase}">
      ${p.imagen ? imagen(p.imagen) : ''}
      <div class="caja esmerilado test-recuadro">${contenido}</div>
    </div>`;
  }

  function inicio(p) {
    return `<div class="zona">
      ${lateral(p, `
        ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
        <h2>${esc(p.titulo)}</h2>
        ${parrafos(p.texto, 'class="entradilla"')}
        <div><button class="boton blanco" data-accion="empezar">${esc(t('empezarTest'))}${icono('r', 20)}</button></div>`, ' test-inicio')}
    </div>`;
  }

  function pregunta(p, e) {
    const revision = e.fase === 'revision';
    const q = p.preguntas[e.i];
    const total = p.preguntas.length;
    const corregida = revision || e.corregida;
    const elegida = revision || e.corregida ? e.respuestas[e.i] : e.sel;
    const ultima = e.i === total - 1;

    const opciones = q.opciones.map((o) => {
      const ok = corregida && o.letra === q.correcta;
      const ko = corregida && o.letra === elegida && !ok;
      const marcas = [];
      if (corregida && o.letra === elegida) marcas.push(t('tuRespuesta'));
      if (ok) marcas.push(t('respuestaCorrecta'));
      return `<label class="opcion${ok ? ' ok' : ''}${ko ? ' ko' : ''}">
        <input type="radio" name="respuesta" value="${o.letra}" data-accion="respuesta"${o.letra === elegida ? ' checked' : ''}${corregida ? ' disabled' : ''}>
        <span class="opcion-bolita" aria-hidden="true"></span>
        <span class="opcion-letra">${o.letra}</span>
        <span class="opcion-texto">${esc(o.texto)}${marcas.length ? `<span class="solo-lectores"> (${esc(marcas.join(', '))})</span>` : ''}</span>
        ${ok || ko ? `<span class="opcion-marca" aria-hidden="true">${icono(ok ? 'ok' : 'x', 18, 2)}</span>` : ''}
      </label>`;
    }).join('');

    let retro = '';
    if (corregida) {
      const bien = e.respuestas[e.i] === q.correcta;
      retro = `<div id="retro" class="retro ${bien ? 'bien' : 'mal'}" tabindex="-1">
        <span class="retro-icono" aria-hidden="true">${icono(bien ? 'ok' : 'x', 20, 2)}</span>
        <div><p class="retro-titulo">${esc(bien ? t('correcto') : t('incorrecto', { letra: q.correcta }))}</p>
        ${q.explicacion ? parrafos(q.explicacion) : ''}</div>
      </div>`;
    }

    let botones;
    if (revision) {
      botones = `<button class="boton" data-accion="anteriorPregunta"${e.i === 0 ? ' disabled' : ''}>${icono('l', 20)}${esc(t('preguntaAnterior'))}</button>
        <button class="boton blanco" data-accion="${ultima ? 'verResultado' : 'siguientePregunta'}">${esc(t(ultima ? 'verResultado' : 'siguientePregunta'))}${icono('r', 20)}</button>`;
    } else if (corregida) {
      botones = `<button class="boton blanco" data-accion="${ultima ? 'verResultado' : 'siguientePregunta'}">${esc(t(ultima ? 'verResultado' : 'siguientePregunta'))}${icono('r', 20)}</button>`;
    } else {
      botones = `<button class="boton blanco" data-accion="confirmar" aria-disabled="${e.sel ? 'false' : 'true'}">${esc(t('confirmar'))}</button>`;
    }

    const contador = t('preguntaDe', { n: e.i + 1, total }) + (revision ? ` · ${t('enRevision')}` : '');
    return `<div class="zona">
      ${lateral(p, `
        <span class="antetitulo">${esc(contador)}</span>
        <h2 id="enunciado">${esc(q.enunciado)}</h2>
        <p class="pista">${esc(t(corregida ? 'revisaRespuesta' : 'eligeYConfirma'))}</p>`)}
      <div class="test-respuestas">
        <fieldset class="test-opciones" aria-labelledby="enunciado">${opciones}</fieldset>
        ${retro}
        <div class="test-botones">${botones}</div>
      </div>
    </div>`;
  }

  function irA(ctx, cambios, foco) {
    Object.assign(ctx.estado, cambios);
    ctx.redibujar();
    enfocar(foco);
  }

  Motor.registrar('test', {
    completa(estado, p) { return respondidas(preparar(estado)) >= p.preguntas.length; },

    // Cuenta para la nota del curso (el marco suma Test y Opción múltiple).
    puntuacion(estado, p) {
      const e = preparar(estado);
      return { ...resultado(e, p), completa: respondidas(e) >= p.preguntas.length };
    },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      if (e.fase === 'inicio') return inicio(p);
      if (e.fase === 'resultado') return Motor.plantilla('resultados').html(p, ctx, ctx.nota());
      return pregunta(p, e);
    },

    acciones: {
      empezar(b, ctx) { irA(ctx, { fase: 'pregunta', i: 0, sel: null, corregida: false }, '#enunciado'); },

      respuesta(b, ctx) {
        // Se marca la elección sin redibujar, para no perder el foco del botón de opción.
        ctx.estado.sel = b.value;
        const c = document.querySelector('[data-accion=confirmar]');
        if (c) c.setAttribute('aria-disabled', 'false');
      },

      confirmar(b, ctx) {
        const e = ctx.estado;
        if (!e.sel) { ctx.aviso(t('eligeRespuesta')); return; }
        e.respuestas[e.i] = e.sel;
        irA(ctx, { corregida: true }, '#retro');
      },

      siguientePregunta(b, ctx) { irA(ctx, { i: ctx.estado.i + 1, sel: null, corregida: false }, '#enunciado'); },
      anteriorPregunta(b, ctx) { irA(ctx, { i: Math.max(0, ctx.estado.i - 1) }, '#enunciado'); },

      verResultado(b, ctx) {
        irA(ctx, { fase: 'resultado' }, '#titulo-resultado');
        ctx.resultadoTest(); // el marco suma todas las pantallas con nota y avisa al LMS
        const r = ctx.nota();
        const pct = Motor.plantilla('resultados').porcentaje;
        ctx.aviso(t('resumenResultado', { nota: pct(r.total ? r.aciertos / r.total : 0, ctx), minimo: pct(ctx.curso.notaMinima, ctx) }));
      },

      revisar(b, ctx) { irA(ctx, { fase: 'revision', i: 0 }, '#enunciado'); },

      repetirTest(b, ctx) {
        ctx.reiniciar();
        enfocar('.test-recuadro h2');
      },
    },
  });
})();
