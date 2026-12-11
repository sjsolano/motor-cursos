/* Plantilla: Podcast
   Reproductor de audio con capítulos, velocidad y transcripción.
   - Izquierda: portada del episodio (imagen de la hoja o un icono) y su duración.
   - Derecha: título, texto, barra de posición, controles (retroceder, reproducir,
     avanzar, velocidad, transcripción) y la lista de capítulos.
   Capítulos: filas de Elementos con el título y el tiempo de inicio en Dato («3:40»).
   Pulsar un capítulo salta a ese punto. Son opcionales.
   Transcripción: la de la hoja o, si no hay, el texto de los subtítulos (.vtt).
   Siguiente se desbloquea al escuchar el 90 % del episodio. Se cuenta el tiempo que
   suena de verdad, así que saltar con los capítulos no engaña al contador.
   No se vuelve a dibujar la pantalla mientras suena: solo se actualizan los textos. */
(function () {
  const { esc, t, imagen, icono, nodos, parrafos, enfocar } = Motor;

  const UMBRAL = 0.9;                       // parte del audio que hay que escuchar
  const VELOCIDADES = [1, 1.25, 1.5, 0.75];

  function preparar(e) {
    if (!e.velocidad) Object.assign(e, { visto: false, escuchado: 0, tiempo: 0, velocidad: 1, transcripcion: false });
    return e;
  }

  const origen = (p) => `media/${encodeURIComponent(p.archivo)}`;
  const $ = (selector) => document.querySelector(selector);
  const audio = () => $('.pod-audio');

  // 75 → «1:15»; 3725 → «1:02:05»
  function minutos(segundos) {
    const s = Math.max(0, Math.floor(segundos || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
  }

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

  // Capítulo que suena ahora: el último que ya ha empezado.
  function capituloActual(p, actual) {
    let k = -1;
    (p.elementos || []).forEach((c, i) => { if (c.segundos !== null && c.segundos <= actual + 0.2) k = i; });
    return k;
  }

  function pintar(ctx) {
    const a = audio();
    if (!a) return;
    const p = ctx.pantalla();
    const e = ctx.estado;
    const dur = Number.isFinite(a.duration) ? a.duration : 0;
    const actual = a.currentTime || 0;

    $('#pod-t-actual').textContent = minutos(actual);
    $('#pod-t-total').textContent = minutos(dur);
    const etiqueta = $('#pod-etiqueta');
    if (etiqueta && dur) etiqueta.textContent = `${p.antetitulo || t('podcastEtiqueta')} · ${t('duracionMin', { t: minutos(dur) })}`;

    const rango = $('.pod-rango');
    rango.max = dur;
    if (!rango.matches(':active')) rango.value = actual;
    rango.setAttribute('aria-valuetext', t('posicionTexto', { a: minutos(actual), b: minutos(dur) }));
    const barra = $('.pod-barra');
    barra.style.setProperty('--actual', dur ? `${(actual / dur) * 100}%` : '0%');
    barra.style.setProperty('--escuchado', dur ? `${Math.min(100, (e.escuchado / dur) * 100)}%` : '0%');

    const sonando = !a.paused && !a.ended;
    const play = $('[data-accion=alternar]');
    play.innerHTML = icono(sonando ? 'pausa' : 'play', 26);
    play.setAttribute('aria-label', t(sonando ? 'pausar' : 'reproducir'));

    $('#pod-vel').textContent = `${a.playbackRate}×`;
    $('[data-accion=velocidad]').setAttribute('aria-label', `${t('velocidad')}: ${a.playbackRate}×`);
    const tr = $('[data-accion=transcripcion]');
    if (tr) tr.setAttribute('aria-pressed', String(e.transcripcion));
    const panel = $('#pod-transcripcion');
    if (panel) panel.hidden = !e.transcripcion;

    const k = capituloActual(p, actual);
    document.querySelectorAll('.pod-capitulo').forEach((b, i) => {
      if (i === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    $('#pod-estado').textContent = e.visto ? t('podcastCompletado')
      : ctx.vistaPrevia ? t('podcastVistaPrevia')
      : t('podcastUmbral', { pct: Math.round(UMBRAL * 100) });
  }

  let limpiarAnterior = null;

  Motor.registrar('podcast', {
    // Siguiente se desbloquea al escuchar el 90 % del episodio.
    completa(estado) { return preparar(estado).visto === true; },

    html(p, ctx) {
      preparar(ctx.estado);
      if (!p.archivo) return `<div class="zona"><p class="pod-error">${esc(t('podcastError'))}</p></div>`;
      const caps = p.elementos || [];
      return `<div class="zona pod">
        <div class="caja principal pod-portada">${nodos()}
          <div class="pod-imagen">
            ${p.imagen ? imagen(p.imagen) : `<span class="pod-icono" aria-hidden="true">${icono('auriculares', 64, 1.3)}</span>`}
          </div>
          <span class="antetitulo" id="pod-etiqueta">${esc(p.antetitulo || t('podcastEtiqueta'))}</span>
        </div>
        <div class="caja claro pod-reproductor" role="group" aria-label="${esc(t('podcastReproductor'))}">
          <div class="pod-cabeza">
            <h2>${esc(p.titulo)}</h2>
            ${parrafos(p.texto, 'class="pod-texto"')}
          </div>
          <audio class="pod-audio" src="${esc(origen(p))}" preload="metadata"></audio>
          <p class="pod-error" id="pod-error" role="alert" hidden>${esc(t('podcastError'))}</p>
          <div class="pod-controles">
            <div class="pod-barra">
              <span class="pod-barra-escuchado"></span><span class="pod-barra-actual"></span>
              <input class="pod-rango" type="range" min="0" max="0" step="0.1" value="0" data-accion="buscar" aria-label="${esc(t('posicionAudio'))}">
            </div>
            <div class="pod-tiempos" aria-hidden="true"><span id="pod-t-actual">0:00</span><span id="pod-t-total">0:00</span></div>
            <div class="pod-fila">
              <button class="pod-btn" data-accion="retroceder" aria-label="${esc(t('retroceder10'))}">${icono('atras10', 22, 2)}</button>
              <button class="pod-btn pod-play" data-accion="alternar" aria-label="${esc(t('reproducir'))}">${icono('play', 26)}</button>
              <button class="pod-btn" data-accion="adelantar" aria-label="${esc(t('adelantar10'))}">${icono('adelante10', 22, 2)}</button>
              <span class="pod-hueco"></span>
              <button class="pod-btn pod-vel" data-accion="velocidad" aria-label="${esc(t('velocidad'))}"><span id="pod-vel">1×</span></button>
              ${hayTranscripcion(p) ? `<button class="pod-btn pod-transcribir" data-accion="transcripcion" aria-pressed="false" aria-controls="pod-transcripcion">${icono('transcripcion', 20, 2)}<span class="pod-texto-btn">${esc(t('transcripcion'))}</span></button>` : ''}
            </div>
            <p class="pod-estado" id="pod-estado"></p>
          </div>
          ${caps.length ? `<section class="pod-caps" aria-label="${esc(t('capitulos'))}">
            <h3>${esc(t('capitulos'))}</h3>
            <ol>${caps.map((c, i) => `<li><button class="pod-capitulo" data-accion="capitulo" data-i="${i}" aria-label="${esc(t('capituloDesde', { titulo: c.titulo, t: minutos(c.segundos) }))}">
              <span class="pod-cap-t" aria-hidden="true">${minutos(c.segundos)}</span><span class="pod-cap-n" aria-hidden="true">${esc(c.titulo)}</span></button></li>`).join('')}</ol>
          </section>` : ''}
          ${hayTranscripcion(p) ? `<section class="pod-transcripcion" id="pod-transcripcion" tabindex="0" aria-label="${esc(t('transcripcionDelPodcast'))}" hidden>
            <h3>${esc(t('transcripcionDelPodcast'))}</h3>${textoTranscripcion(p)}</section>` : ''}
        </div>
      </div>`;
    },

    // Se llama justo después de dibujar: aquí se conecta el audio.
    montar(ctx) {
      if (limpiarAnterior) limpiarAnterior();
      limpiarAnterior = null;
      const a = audio();
      if (!a) return;
      const e = preparar(ctx.estado);
      a.playbackRate = e.velocidad;

      let ultimo = null;                          // último instante medido mientras suena
      const comprobar = () => {
        if (e.visto || !Number.isFinite(a.duration) || a.duration <= 0) return;
        if (e.escuchado >= UMBRAL * a.duration) {
          e.visto = true;
          ctx.refrescarCabecera();
          ctx.aviso(t('podcastCompletado'));
        }
      };
      a.addEventListener('timeupdate', () => {
        e.tiempo = a.currentTime;
        // Solo cuenta el avance normal mientras suena, no los saltos.
        if (!a.paused && !a.seeking && ultimo !== null) {
          const paso = a.currentTime - ultimo;
          if (paso > 0 && paso < 3) e.escuchado += paso;
        }
        ultimo = a.currentTime;
        comprobar();
        pintar(ctx);
      });
      const reiniciarMedida = () => { ultimo = a.currentTime; pintar(ctx); };
      a.addEventListener('play', reiniciarMedida);
      a.addEventListener('seeked', reiniciarMedida);
      a.addEventListener('pause', () => pintar(ctx));
      a.addEventListener('ratechange', () => pintar(ctx));
      a.addEventListener('ended', () => {
        comprobar();
        pintar(ctx);
      });
      a.addEventListener('error', () => { const m = $('#pod-error'); if (m) m.hidden = false; });
      const alCargar = () => {
        if (e.tiempo > 0) a.currentTime = e.tiempo;
        pintar(ctx);
      };
      if (a.readyState >= 1) alCargar(); else a.addEventListener('loadedmetadata', alCargar, { once: true });
      pintar(ctx);
      limpiarAnterior = () => { a.pause(); };
    },

    acciones: {
      alternar() {
        const a = audio();
        if (a.paused || a.ended) {
          if (a.ended) a.currentTime = 0;
          const prometida = a.play();
          if (prometida && prometida.catch) prometida.catch(() => {});
        } else {
          a.pause();
        }
      },
      retroceder() { const a = audio(); a.currentTime = Math.max(0, a.currentTime - 10); },
      adelantar() { const a = audio(); a.currentTime = Math.min(a.duration || 0, a.currentTime + 10); },
      velocidad(b, ctx) {
        const a = audio();
        const siguiente = VELOCIDADES[(VELOCIDADES.indexOf(ctx.estado.velocidad) + 1) % VELOCIDADES.length];
        ctx.estado.velocidad = siguiente;
        a.playbackRate = siguiente;
      },
      transcripcion(b, ctx) { ctx.estado.transcripcion = !ctx.estado.transcripcion; pintar(ctx); },
      buscar(b) { audio().currentTime = +b.value; },
      capitulo(b, ctx) {
        const a = audio();
        const c = ctx.pantalla().elementos[+b.dataset.i];
        a.currentTime = c.segundos;
        const prometida = a.play();
        if (prometida && prometida.catch) prometida.catch(() => {});
      },
    },
  });
})();
