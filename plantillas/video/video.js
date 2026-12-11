/* Plantilla: Vídeo
   Dos fases en la misma pantalla:
   - «portada»: imagen (o primer fotograma) con una tarjeta con la duración, el título
     y el botón Reproducir.
   - «reproduccion»: reproductor propio con barra de posición, pausa, retroceder 10 s,
     sonido, tiempo, subtítulos (.vtt de la hoja), transcripción, velocidad y pantalla
     completa.
   Reglas: Siguiente se desbloquea al ver el 90 % del vídeo y no se puede adelantar más
   allá de lo visto la primera vez (en la vista previa sí). Los subtítulos los dibuja el
   propio reproductor con los datos del .vtt, así funcionan también abriendo index.html
   con doble clic, donde los navegadores no cargan archivos .vtt aparte.
   Todo el estado (fase, lo visto, ajustes) se guarda en el estado de la pantalla. */
(function () {
  const { esc, t, imagen, icono, nodos, parrafos, enfocar } = Motor;

  const UMBRAL = 0.9;                       // parte del vídeo que hay que ver para continuar
  const VELOCIDADES = [1, 1.25, 1.5, 0.75];

  function preparar(e) {
    if (!e.fase) {
      Object.assign(e, { fase: 'portada', visto: false, maxVisto: 0, tiempo: 0, subtitulos: null, transcripcion: false, velocidad: 1, silenciado: false });
    }
    return e;
  }

  // Mientras nadie pulse CC, los subtítulos salen como diga la hoja («Subtítulos al empezar»).
  function subtitulosIniciales(e, curso) {
    if (e.subtitulos == null) e.subtitulos = curso.subtitulosAlEmpezar !== false;
  }

  const origen = (p) => `media/${encodeURIComponent(p.archivo)}`;
  const $ = (selector) => document.querySelector(selector);
  const video = () => $('.video-elemento');

  // 75 → «1:15»; 3725 → «1:02:05»
  function minutos(segundos) {
    const s = Math.max(0, Math.floor(segundos || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
  }

  // Transcripción: la de la hoja o, si no hay, el texto de los subtítulos agrupado por frases.
  function textoTranscripcion(p) {
    if (p.transcripcion) return parrafos(p.transcripcion);
    const grupos = [];
    let actual = [];
    (p.subtitulos || []).forEach((f) => {
      actual.push(f.texto);
      if (/[.!?…:]$/.test(f.texto)) { grupos.push(actual.join(' ')); actual = []; }
    });
    if (actual.length) grupos.push(actual.join(' '));
    return grupos.map((g) => `<p>${esc(g)}</p>`).join('');
  }
  const hayTranscripcion = (p) => !!(p.transcripcion || (p.subtitulos && p.subtitulos.length));

  /* ---------- Fase 1: portada ---------- */

  function portada(p) {
    const hayImagen = !!p.imagen;
    return `<div class="zona">
      <div class="caja video-portada">
        ${hayImagen ? imagen(p.imagen) : ''}
        <video class="video-elemento${hayImagen ? '' : ' foto'}"${hayImagen ? ' hidden' : ''} src="${esc(origen(p))}" preload="metadata" muted playsinline aria-hidden="true" tabindex="-1"></video>
        <div class="caja esmerilado video-tarjeta">${nodos()}
          <span class="antetitulo" id="video-etiqueta">${esc(p.antetitulo || t('videoEtiqueta'))}</span>
          <h2>${esc(p.titulo)}</h2>
          ${parrafos(p.texto, 'class="entradilla"')}
          <div><button class="boton blanco" data-accion="reproducir">${icono('play', 20)}${esc(t('reproducir'))}</button></div>
        </div>
      </div>
    </div>`;
  }

  /* ---------- Fase 2: reproductor ---------- */

  function reproductor(p, ctx) {
    subtitulosIniciales(ctx.estado, ctx.curso);
    const boton = (accion, contenido, atributos = '', clase = '') =>
      `<button class="video-btn${clase}" data-accion="${accion}" ${atributos}>${contenido}</button>`;
    return `<div class="caja video-reproductor" id="video-reproductor" role="group" aria-label="${esc(t('videoReproductor'))}">
        <div class="video-pantalla">
          <div class="video-visor">
          <video class="video-elemento" src="${esc(origen(p))}"${p.imagen ? ` poster="img/${encodeURIComponent(p.imagen.archivo)}"` : ''} preload="metadata" playsinline></video>
          <div class="video-cabeza"><span class="video-etiqueta">${esc(t('videoEtiqueta'))}</span><h2>${esc(p.titulo)}</h2></div>
          <p class="video-subtitulo${ctx.curso.subtitulosAlEmpezar === false ? ' arriba' : ''}" id="video-subtitulo" aria-hidden="true" hidden></p>
          <p class="video-error" id="video-error" role="alert" hidden>${esc(t('videoError'))}</p>
          </div>
          <section class="video-transcripcion" id="video-transcripcion" tabindex="0" aria-label="${esc(t('transcripcionDelVideo'))}" hidden>
            <h3>${esc(t('transcripcionDelVideo'))}</h3>
            ${textoTranscripcion(p)}
          </section>
        </div>
        <div class="video-controles">
          <div class="video-barra">
            <span class="video-barra-visto"></span><span class="video-barra-actual"></span>
            <span class="video-barra-umbral" style="left:${UMBRAL * 100}%" aria-hidden="true"></span>
            <input class="video-rango" type="range" min="0" max="0" step="0.1" value="0" data-accion="buscar" aria-label="${esc(t('posicionVideo'))}">
          </div>
          <div class="video-fila">
            ${boton('alternar', icono('play', 22), `aria-label="${esc(t('reproducir'))}"`, ' video-play')}
            ${boton('retroceder', icono('atras10', 22, 2), `aria-label="${esc(t('retroceder10'))}"`)}
            ${boton('silenciar', icono('volumen', 22, 2), `aria-label="${esc(t('silenciar'))}" aria-pressed="false"`)}
            <span class="video-tiempo" aria-hidden="true"><span id="video-t-actual">0:00</span><span class="video-t-total"> / <span id="video-t-total">0:00</span></span></span>
            <span class="video-estado" id="video-estado"></span>
            ${p.subtitulos && p.subtitulos.length ? boton('subtitulos', 'CC', `aria-label="${esc(t('subtitulosCC'))}" aria-pressed="${ctx.estado.subtitulos !== false}"`) : ''}
            ${hayTranscripcion(p) ? boton('transcripcion', `${icono('transcripcion', 22, 2)}<span class="video-texto-btn">${esc(t('transcripcion'))}</span>`, `aria-label="${esc(t('transcripcion'))}" aria-pressed="false" aria-controls="video-transcripcion"`) : ''}
            ${boton('velocidad', '<span id="video-vel">1×</span>', `aria-label="${esc(t('velocidad'))}"`)}
            ${boton('pantallaCompleta', icono('pantalla', 22, 2), `aria-label="${esc(t('pantallaCompleta'))}"`)}
          </div>
        </div>
      </div>`;
  }

  /* ---------- Poner al día lo que se ve (sin volver a dibujar la pantalla) ---------- */

  const pulsado = (accion, valor) => {
    const b = $(`[data-accion=${accion}]`);
    if (b) b.setAttribute('aria-pressed', String(valor));
  };

  function pintar(ctx) {
    const v = video();
    const e = ctx.estado;
    if (!v || e.fase !== 'reproduccion') return;
    const dur = Number.isFinite(v.duration) ? v.duration : 0;
    const actual = v.currentTime || 0;
    const visto = Math.max(e.maxVisto || 0, actual);

    $('#video-t-actual').textContent = minutos(actual);
    $('#video-t-total').textContent = minutos(dur);

    const rango = $('.video-rango');
    rango.max = dur;
    if (!rango.matches(':active')) rango.value = actual;
    rango.setAttribute('aria-valuetext', t('posicionTexto', { a: minutos(actual), b: minutos(dur) }));
    const barra = $('.video-barra');
    barra.style.setProperty('--actual', dur ? `${(actual / dur) * 100}%` : '0%');
    barra.style.setProperty('--visto', dur ? `${(visto / dur) * 100}%` : '0%');

    const jugando = !v.paused && !v.ended;
    const play = $('[data-accion=alternar]');
    play.innerHTML = icono(jugando ? 'pausa' : 'play', 22);
    play.setAttribute('aria-label', t(jugando ? 'pausar' : 'reproducir'));

    pulsado('silenciar', v.muted);
    pulsado('subtitulos', e.subtitulos);
    pulsado('transcripcion', e.transcripcion);
    const vel = $('#video-vel');
    vel.textContent = `${v.playbackRate}×`;
    $('[data-accion=velocidad]').setAttribute('aria-label', `${t('velocidad')}: ${v.playbackRate}×`);
    const pantalla = $('[data-accion=pantallaCompleta]');
    const completa = !!document.fullscreenElement || !!document.webkitFullscreenElement;
    pantalla.innerHTML = icono(completa ? 'pantallaSalir' : 'pantalla', 22, 2);
    pantalla.setAttribute('aria-label', t(completa ? 'salirPantallaCompleta' : 'pantallaCompleta'));

    $('#video-estado').textContent = e.visto ? t('videoCompletado')
      : ctx.vistaPrevia ? t('videoVistaPrevia')
      : t('videoUmbral', { pct: Math.round(UMBRAL * 100) });
    const panel = $('#video-transcripcion');
    if (panel) panel.hidden = !e.transcripcion;
    subtitulo(ctx);
  }

  function subtitulo(ctx) {
    const v = video();
    const caja = $('#video-subtitulo');
    const p = ctx.pantalla();
    if (!v || !caja) return;
    const frase = ctx.estado.subtitulos && p.subtitulos ? p.subtitulos.find((f) => v.currentTime >= f.ini && v.currentTime < f.fin) : null;
    if (!frase) { caja.hidden = true; return; }
    if (caja.textContent !== frase.texto) caja.textContent = frase.texto;
    caja.hidden = false;
  }

  /* ---------- Plantilla ---------- */

  let limpiarAnterior = null;   // quita los oyentes de la pantalla anterior
  let ultimoAviso = 0;

  Motor.registrar('video', {
    // Siguiente se desbloquea al ver el 90 % del vídeo.
    completa(estado) { return preparar(estado).visto === true; },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      if (!p.archivo) return `<div class="zona"><p class="video-error">${esc(t('videoError'))}</p></div>`;
      return e.fase === 'portada' ? portada(p) : `<div class="zona">${reproductor(p, ctx)}</div>`;
    },

    // El reproductor solo, para las plantillas que lo colocan de otra forma (Vídeo con imagen).
    reproductor,

    // Se llama justo después de dibujar la pantalla: aquí se conecta el reproductor.
    montar(ctx) {
      if (limpiarAnterior) limpiarAnterior();
      limpiarAnterior = null;
      const p = ctx.pantalla();
      const e = preparar(ctx.estado);
      subtitulosIniciales(e, ctx.curso);
      const v = video();
      if (!v) return;

      if (e.fase === 'portada') {
        // Con la duración conocida, la etiqueta pasa a «Vídeo · 2:30 min» (o «Antetítulo · 2:30 min»).
        v.addEventListener('loadedmetadata', () => {
          const etiqueta = $('#video-etiqueta');
          if (etiqueta && Number.isFinite(v.duration)) etiqueta.textContent = `${p.antetitulo || t('videoEtiqueta')} · ${t('duracionMin', { t: minutos(v.duration) })}`;
        });
        return;
      }

      v.playbackRate = e.velocidad;
      v.muted = e.silenciado;

      const comprobarVisto = () => {
        if (e.visto || !Number.isFinite(v.duration) || v.duration <= 0) return;
        if (e.maxVisto >= UMBRAL * v.duration) {
          e.visto = true;
          ctx.refrescarCabecera();
          ctx.aviso(t('videoCompletado'));
        }
      };

      const alAvanzar = () => {
        e.tiempo = v.currentTime;
        // Solo cuenta como «visto» el avance normal, no los saltos.
        if (!v.paused && !v.seeking && v.currentTime > e.maxVisto && v.currentTime - e.maxVisto < 3) e.maxVisto = v.currentTime;
        comprobarVisto();
        pintar(ctx);
      };

      let cuadro = 0;
      const bucleSubtitulos = () => {
        subtitulo(ctx);
        if (!v.paused && !v.ended) cuadro = requestAnimationFrame(bucleSubtitulos);
      };

      v.addEventListener('timeupdate', alAvanzar);
      v.addEventListener('play', () => { pintar(ctx); cuadro = requestAnimationFrame(bucleSubtitulos); });
      v.addEventListener('pause', () => pintar(ctx));
      v.addEventListener('seeked', () => pintar(ctx));
      v.addEventListener('ratechange', () => pintar(ctx));
      v.addEventListener('volumechange', () => pintar(ctx));
      v.addEventListener('ended', () => {
        if (Number.isFinite(v.duration)) e.maxVisto = v.duration;
        comprobarVisto();
        pintar(ctx);
      });
      v.addEventListener('error', () => { const m = $('#video-error'); if (m) m.hidden = false; });
      // Nunca se puede saltar más allá de lo visto la primera vez (salvo en la vista previa).
      v.addEventListener('seeking', () => {
        if (!ctx.vistaPrevia && v.currentTime > e.maxVisto + 0.5) v.currentTime = e.maxVisto;
      });

      const alCargar = () => {
        if (e.tiempo > 0) v.currentTime = Math.min(e.tiempo, Math.max(e.maxVisto, 0) || e.tiempo);
        pintar(ctx);
        if (e.autoplay) {
          delete e.autoplay;
          const prometida = v.play();
          if (prometida && prometida.catch) prometida.catch(() => pintar(ctx));
        }
      };
      if (v.readyState >= 1) alCargar(); else v.addEventListener('loadedmetadata', alCargar, { once: true });
      pintar(ctx);

      const alCambiarPantallaCompleta = () => pintar(ctx);
      document.addEventListener('fullscreenchange', alCambiarPantallaCompleta);
      document.addEventListener('webkitfullscreenchange', alCambiarPantallaCompleta);
      limpiarAnterior = () => {
        cancelAnimationFrame(cuadro);
        document.removeEventListener('fullscreenchange', alCambiarPantallaCompleta);
        document.removeEventListener('webkitfullscreenchange', alCambiarPantallaCompleta);
      };
    },

    acciones: {
      reproducir(b, ctx) {
        Object.assign(ctx.estado, { fase: 'reproduccion', autoplay: true });
        ctx.redibujar();
        enfocar('[data-accion=alternar]');
      },

      alternar() {
        const v = video();
        if (v.paused || v.ended) {
          if (v.ended) v.currentTime = 0;
          const prometida = v.play();
          if (prometida && prometida.catch) prometida.catch(() => {});
        } else {
          v.pause();
        }
      },

      retroceder() { const v = video(); v.currentTime = Math.max(0, v.currentTime - 10); },

      silenciar(b, ctx) { const v = video(); v.muted = !v.muted; ctx.estado.silenciado = v.muted; },

      subtitulos(b, ctx) { ctx.estado.subtitulos = !ctx.estado.subtitulos; pintar(ctx); },

      transcripcion(b, ctx) { ctx.estado.transcripcion = !ctx.estado.transcripcion; pintar(ctx); },

      velocidad(b, ctx) {
        const v = video();
        const siguiente = VELOCIDADES[(VELOCIDADES.indexOf(ctx.estado.velocidad) + 1) % VELOCIDADES.length];
        ctx.estado.velocidad = siguiente;
        v.playbackRate = siguiente;
      },

      pantallaCompleta() {
        const caja = $('#video-reproductor');
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        } else if (caja) {
          (caja.requestFullscreen || caja.webkitRequestFullscreen).call(caja);
        }
      },

      // Barra de posición: se puede ir atrás, pero no más allá de lo visto.
      buscar(b, ctx) {
        const v = video();
        const e = ctx.estado;
        let destino = +b.value;
        if (!ctx.vistaPrevia && destino > e.maxVisto + 0.25) {
          destino = e.maxVisto;
          b.value = destino;
          if (Date.now() - ultimoAviso > 3000) { ultimoAviso = Date.now(); ctx.aviso(t('videoNoAdelantar')); }
        }
        v.currentTime = destino;
      },
    },
  });
})();
