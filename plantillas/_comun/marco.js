/* =========================================================
   Marco común del curso
   Cabecera con migas y botones, menú de módulos, navegación
   anterior / siguiente, barra de progreso y barra lateral.
   No contiene textos del curso: todo sale de window.CURSO
   (los datos del storyboard y los textos de interfaz).
   ========================================================= */
(function () {
  'use strict';

  const DATOS = window.CURSO;
  const TEXTOS = DATOS.textos;

  /* ---------- Utilidades que también usan las plantillas ---------- */

  // Evita que un texto de la hoja se interprete como código HTML.
  function esc(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Texto de interfaz, con huecos como {n} o {tipo}.
  function t(clave, valores = {}) {
    let s = TEXTOS[clave] ?? clave;
    for (const [k, v] of Object.entries(valores)) s = s.replace(`{${k}}`, v);
    return s;
  }

  // Convierte los saltos de línea de la hoja en párrafos.
  function parrafos(texto, atributos = '') {
    return String(texto || '').split(/\n+/).filter((p) => p.trim())
      .map((p) => `<p ${atributos}>${esc(p.trim())}</p>`).join('');
  }

  // Imagen del curso. Si no tiene texto alternativo, es decorativa (alt="").
  function imagen(img, clase = 'foto') {
    if (!img) return '';
    return `<img class="${clase}" src="img/${encodeURIComponent(img.archivo)}" alt="${esc(img.alt)}">`;
  }

  const ICONOS = {
    home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
    chev: '<path d="m9 5 7 7-7 7"/>',
    up: '<path d="m18 15-6-6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    re: '<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5"/><path d="M20 3.5v5h-5"/>',
    x: '<path d="M5 5l14 14M19 5 5 19"/>',
    l: '<path d="M20 12H4"/><path d="m10 6-6 6 6 6"/>',
    r: '<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',
    menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    ur: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
    mas: '<circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/>',
    mas1: '<path d="M12 5v14M5 12h14"/>',
    menos: '<path d="M5 12h14"/>',
    flechas: '<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/>',
    girar: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    agarre: '<circle cx="9" cy="6" r="1.2" fill="currentColor"/><circle cx="15" cy="6" r="1.2" fill="currentColor"/><circle cx="9" cy="12" r="1.2" fill="currentColor"/><circle cx="15" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="18" r="1.2" fill="currentColor"/><circle cx="15" cy="18" r="1.2" fill="currentColor"/>',
    saltar: '<path d="m5 5 7 7-7 7"/><path d="m13 5 7 7-7 7"/>',
    // Iconos del reproductor de vídeo y de las descargas
    descargar: '<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M5 21h14"/>',
    adelante10: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    auriculares: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    mas: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    play: '<polygon points="7 4 20 12 7 20 7 4" fill="currentColor"/>',
    pausa: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>',
    atras10: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    volumen: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
    silencio: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>',
    pantalla: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
    pantallaSalir: '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>',
    transcripcion: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/>',
    casilla: '<rect x="3" y="3" width="18" height="18" rx="3"/>',
    // Iconos de la lista permitida de la hoja (columna Icono de Elementos)
    hoja: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-12 14z"/><path d="M5 19c2-5 5-8 9-10"/>',
    personas: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14.5a6 6 0 0 1 3 5.5"/>',
    tendencia: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    llave: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
    ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    error: '<rect x="8" y="6" width="8" height="14" rx="4"/><path d="M19 7l-3 2M5 7l3 2M19 13h-3M5 13h3M19 19l-3-2M5 19l3-2"/>',
    candado: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    documento: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    usuario: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    nube: '<path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"/>',
    alerta: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    engranaje: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    hand: '<path d="M9 11V5a2 2 0 0 1 4 0v6"/><path d="M13 10V9a2 2 0 0 1 4 0v3"/><path d="M17 11a2 2 0 0 1 4 0v3a8 8 0 0 1-8 8h-1a8 8 0 0 1-6.5-3.3L3 15.5a2 2 0 0 1 3-2.6L9 15"/>',
  };
  function icono(nombre, tam = 22, grosor = 1.6) {
    return `<svg aria-hidden="true" focusable="false" width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round">${ICONOS[nombre] || ''}</svg>`;
  }

  // Las cuatro crucecitas decorativas en las esquinas de los contenedores.
  function nodos(margen = 18) {
    const cruz = '<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false"><path d="M7 0v14M0 7h14" stroke="currentColor" stroke-width="1.2"/></svg>';
    return [`left:${margen}px;top:${margen}px`, `right:${margen}px;top:${margen}px`, `left:${margen}px;bottom:${margen}px`, `right:${margen}px;bottom:${margen}px`]
      .map((pos) => `<span class="nodo" style="${pos}">${cruz}</span>`).join('');
  }

  /* ---------- Registro de plantillas ---------- */

  // Cada plantilla se registra así:
  // Motor.registrar('clave', {
  //   html(pantalla, ctx)            → HTML de la pantalla
  //   completa?(estado, pantalla)    → true cuando el alumno ha terminado la actividad
  //   puntuacion?(estado, pantalla)  → { aciertos, total, completa } si la pantalla cuenta para la nota
  //   montar?(ctx)                   → se llama justo después de dibujar la pantalla (para vídeo, etc.)
  //   acciones?: { nombre(boton, ctx, evento) }   → botones con data-accion="nombre"
  //   teclado?(evento, ctx)          → teclas propias (flechas en pestañas…)
  //   cabecera?: false               → pantalla sin cabecera (portada)
  // })
  const plantillas = {};
  function registrar(clave, definicion) { plantillas[clave] = definicion; }
  function plantillaDe(pantalla) { return plantillas[pantalla.clave] || plantillas.pendiente; }

  /* ---------- Estructura del curso ---------- */

  const PANTALLAS = DATOS.pantallas;
  const MODULOS = DATOS.modulos.map((m) => ({
    ...m,
    pantallas: PANTALLAS.map((p, i) => (p.modulo === m.id ? i : -1)).filter((i) => i >= 0),
  })).filter((m) => m.pantallas.length);
  const NAVEGABLES = MODULOS.flatMap((m) => m.pantallas); // las que cuentan para el progreso
  const PORTADA = Math.max(0, PANTALLAS.findIndex((p) => p.clave === 'portada'));
  const MENU = 'menu';
  const RETOMAR = 'retomar';     // pregunta «¿Continuar donde lo dejaste?»
  const DESPEDIDA = 'despedida'; // después de Salir con LMS
  // Vista previa (npm run vista-previa): sin bloqueos de avance y con una etiqueta
  // con el ID y el estado de cada pantalla, para que el cliente comente por número.
  const VISTA_PREVIA = DATOS.vistaPrevia === true;
  const LMS = window.LMS || { conectado: false, iniciar: () => null, guardar() {}, resultado() {}, completado() {}, terminar() {} };

  const S = {
    actual: PORTADA,     // índice de la pantalla, o 'menu'
    volver: null,        // pantalla a la que vuelve «Cerrar menú»
    hechas: new Set(),   // pantallas completadas
    estado: {},          // estado interno de cada pantalla (pestañas vistas, respuestas…)
    lateral: false,
    opciones: false,     // menú «Más opciones» de la cabecera compacta
  };

  const moduloDe = (i) => MODULOS.findIndex((m) => m.pantallas.includes(i));
  const moduloHecho = (m) => MODULOS[m].pantallas.every((i) => S.hechas.has(i));
  const moduloAbierto = (m) => VISTA_PREVIA || m === 0 || moduloHecho(m - 1);
  // Módulo por el que seguir: el primero abierto que aún no está hecho (-1 si están todos).
  const moduloRecomendado = () => MODULOS.findIndex((m, i) => moduloAbierto(i) && !moduloHecho(i));

  function estadoDe(i) { return (S.estado[i] = S.estado[i] || {}); }

  function completa(i) {
    if (VISTA_PREVIA) return true;
    const p = plantillaDe(PANTALLAS[i]);
    return p.completa ? p.completa(estadoDe(i), PANTALLAS[i]) : true;
  }

  function alcanzable(i) {
    if (VISTA_PREVIA) return true;
    if (S.hechas.has(i) || i === S.actual) return true;
    const m = moduloDe(i);
    if (m < 0 || !moduloAbierto(m)) return false;
    const lista = MODULOS[m].pantallas;
    return lista.slice(0, lista.indexOf(i)).every((j) => S.hechas.has(j));
  }

  /* ---------- Elementos de la página ---------- */

  const $ = (s) => document.querySelector(s);
  const escenario = $('#escenario');

  function aviso(texto) {
    const e = $('#aviso');
    if (!e) return;
    e.textContent = texto;
    e.classList.add('visible');
    clearTimeout(e._t);
    e._t = setTimeout(() => e.classList.remove('visible'), 2600);
  }

  /* ---------- Cabecera ---------- */

  /* ---------- Locución (audio de la pantalla) ---------- */
  // Un solo reproductor para todo el curso: suena al entrar en cada pantalla que tenga
  // locución, se para al cambiar de pantalla o al dar al play de un vídeo o podcast, y
  // el alumno puede pausarla o silenciarla (el silencio se recuerda entre pantallas).
  const CLAVE_SILENCIO = 'motor-locucion-silencio';
  let locucion = null;
  let silencio = false;
  try { silencio = localStorage.getItem(CLAVE_SILENCIO) === '1'; } catch (e) { /* sin almacenamiento */ }
  let hayInteraccion = false;
  const audioDe = (i) => (typeof i === 'number' && PANTALLAS[i] ? PANTALLAS[i].audioLocucion : null);
  const locucionSonando = () => !!locucion && !!locucion.src && !locucion.paused && !locucion.ended;

  function botonesLocucion(i) {
    if (!audioDe(i)) return '';
    const suena = locucionSonando();
    return `<span class="locucion" role="group" aria-label="${esc(t('locucion'))}">
      <button class="icono-btn${suena ? ' activo' : ''}" data-accion="locucionPlay" aria-label="${esc(t(suena ? 'locucionPausar' : 'locucionReproducir'))}">${icono(suena ? 'pausa' : 'play', 26, 1.3)}</button>
      <button class="icono-btn" data-accion="locucionSilencio" aria-pressed="${silencio}" aria-label="${esc(t(silencio ? 'locucionActivar' : 'locucionSilenciar'))}">${icono(silencio ? 'silencio' : 'volumen', 28, 1.3)}</button>
    </span>`;
  }

  // Pone al día los botones sin redibujar la pantalla.
  function pintarLocucion() {
    const suena = locucionSonando();
    document.querySelectorAll('[data-accion=locucionPlay]').forEach((b) => {
      b.innerHTML = icono(suena ? 'pausa' : 'play', 26, 1.3);
      b.setAttribute('aria-label', t(suena ? 'locucionPausar' : 'locucionReproducir'));
      b.classList.toggle('activo', suena);
    });
    document.querySelectorAll('[data-accion=locucionSilencio]').forEach((b) => {
      b.innerHTML = icono(silencio ? 'silencio' : 'volumen', 28, 1.3);
      b.setAttribute('aria-pressed', String(silencio));
      b.setAttribute('aria-label', t(silencio ? 'locucionActivar' : 'locucionSilenciar'));
    });
  }

  function prepararLocucion(i) {
    const src = audioDe(i);
    if (!locucion && !src) return;
    if (!locucion) {
      locucion = new Audio();
      locucion.preload = 'auto';
      ['play', 'pause', 'ended', 'error'].forEach((ev) => locucion.addEventListener(ev, pintarLocucion));
      locucion.addEventListener('timeupdate', avanzarApariciones);
      // «pause» llega también al cambiar de audio: solo cuenta si sigue parado.
      ['pause', 'ended', 'error'].forEach((ev) => locucion.addEventListener(ev, () => { if (locucion.paused) terminarApariciones(); }));
    }
    locucion.pause();
    if (src) {
      locucion.src = src;
    } else {
      locucion.removeAttribute('src');
      locucion.load();
    }
    pintarLocucion();
    // Los navegadores solo dejan sonar solos tras un clic del alumno (por ejemplo, en «Comenzar»).
    const activo = hayInteraccion || (navigator.userActivation && navigator.userActivation.hasBeenActive);
    if (src && !silencio && activo) {
      const p = locucion.play();
      if (p && p.catch) p.catch(() => { pintarLocucion(); terminarApariciones(); });
    }
  }

  function alternarLocucion() {
    if (!locucion || !locucion.src) return;
    if (locucionSonando()) { locucion.pause(); return; }
    if (silencio) { silencio = false; try { localStorage.setItem(CLAVE_SILENCIO, '0'); } catch (e) { /* nada */ } }
    document.querySelectorAll('video, audio').forEach((m) => { if (m !== locucion) m.pause(); });
    if (locucion.ended) locucion.currentTime = 0;
    const p = locucion.play();
    if (p && p.catch) p.catch(() => { pintarLocucion(); aviso(t('locucionError')); });
  }

  function alternarSilencio() {
    silencio = !silencio;
    try { localStorage.setItem(CLAVE_SILENCIO, silencio ? '1' : '0'); } catch (e) { /* nada */ }
    if (silencio && locucion) locucion.pause();
    pintarLocucion();
  }

  /* ---------- Apariciones ---------- */

  // Las plantillas marcan con data-aparece las tarjetas y puntos. Al entrar en la
  // pantalla aparecen uno tras otro; si suena la locución, cada uno aparece cuando
  // el audio lo menciona (se calcula por la posición de la palabra en el texto).
  // Si el audio se pausa, se silencia, termina o falla, se ve todo.
  let apariciones = null;
  const sinTildes = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  function mostrar(el) {
    if (!el.classList.contains('por-aparecer')) return;
    el.classList.remove('por-aparecer');
    el.classList.add('aparece');
    el.addEventListener('animationend', function fin(e) {
      if (e.target === el) { el.classList.remove('aparece'); el.removeEventListener('animationend', fin); }
    });
  }

  function terminarApariciones() {
    if (!apariciones) return;
    apariciones.pendientes.forEach((p) => mostrar(p.el));
    apariciones = null;
  }

  // Momento de cada elemento, de 0 a 1 sobre la duración (null si la locución no menciona ninguno).
  function momentos(els, texto) {
    const guion = sinTildes(texto);
    let desde = 0;
    const encontrados = els.map((el) => {
      const clave = el.dataset.aparece || (el.querySelector('h3') || el).textContent;
      const palabras = sinTildes(clave).split(/[^a-z0-9]+/).filter((w) => w.length > 4);
      for (const w of palabras) {
        const k = guion.indexOf(w.slice(0, 7), desde);
        if (k >= 0) { desde = k + 1; return k / guion.length; }
      }
      return null;
    });
    if (encontrados.every((m) => m === null)) return null;
    let anterior = 0;
    return encontrados.map((m) => { anterior = m === null ? anterior + 0.02 : m; return anterior; });
  }

  function programarApariciones(i) {
    apariciones = null;
    const els = [...escenario.querySelectorAll('[data-aparece]')];
    if (!els.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const conAudio = audioDe(i) && locucion && !locucion.paused;
    const cuando = conAudio ? momentos(els, PANTALLAS[i].locucion) : null;
    if (!cuando) {
      els.forEach((el, k) => { el.classList.add('aparece'); el.style.animationDelay = `${0.25 + k * 0.14}s`; });
      return;
    }
    els.forEach((el) => el.classList.add('por-aparecer'));
    apariciones = { pendientes: els.map((el, k) => ({ el, en: cuando[k] })) };
  }

  function avanzarApariciones() {
    if (!apariciones || !Number.isFinite(locucion.duration)) return;
    apariciones.pendientes = apariciones.pendientes.filter((p) => {
      if (locucion.currentTime + 0.3 < p.en * locucion.duration) return true;
      mostrar(p.el);
      return false;
    });
  }

  // Nada queda oculto para quien navega con teclado.
  document.addEventListener('focusin', (e) => { if (e.target.closest && e.target.closest('.por-aparecer')) terminarApariciones(); });

  // Si empieza un vídeo o un podcast, la locución se calla.
  document.addEventListener('play', (e) => {
    if (locucion && e.target !== locucion && locucionSonando()) locucion.pause();
  }, true);

  function cabecera(i) {
    const p = PANTALLAS[i];
    const m = moduloDe(i);
    const k = NAVEGABLES.indexOf(i) + 1;
    const total = NAVEGABLES.length;
    const pct = total ? Math.round((k / total) * 100) : 0;
    const bloqueada = !completa(i);
    return `<header class="cabecera">
      <nav class="migas" aria-label="${esc(t('progreso'))}">
        <button class="icono-btn" data-accion="menu" aria-label="${esc(t('irAlMenu'))}">${icono('home', 30, 1.3)}</button>
        <span class="curso">${esc(DATOS.curso.titulo)}</span>${icono('chev', 24, 1.3)}
        ${m >= 0 ? `<span class="num-modulo"><span class="solo-lectores">${esc(t('modulo'))} </span>${m + 1}</span>` : ''}
        <span class="actual" aria-current="page">${esc(p.titulo)}</span>
      </nav>
      ${k ? `<span class="contador">${String(k).padStart(2, '0')} / ${total}</span>
      <div class="barra-progreso" role="progressbar" aria-label="${esc(t('progreso'))}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>` : ''}
      <div class="botonera">
        ${botonesLocucion(i)}
        <button class="icono-btn secundario" data-accion="repetir" aria-label="${esc(t('repetirPantalla'))}">${icono('re', 28, 1.3)}</button>
        <button class="icono-btn secundario" data-accion="salir" aria-label="${esc(t('salir'))}">${icono('x', 28, 1.3)}</button>
        <button class="icono-btn" data-accion="anterior" aria-label="${esc(t('anterior'))}">${icono('l', 28, 1.3)}</button>
        <button class="icono-btn" data-accion="siguiente" aria-label="${esc(t('siguiente'))}" ${bloqueada ? 'aria-disabled="true"' : ''}>${icono('r', 28, 1.3)}</button>
        <button class="icono-btn secundario" data-accion="lateral" aria-label="${esc(t('verProgreso'))}" aria-expanded="${S.lateral}">${icono('menu', 28, 1.3)}</button>
        <div class="opciones">
          <button class="icono-btn" data-accion="opciones" aria-label="${esc(t('masOpciones'))}" aria-expanded="${S.opciones}" aria-controls="lista-opciones">${icono('mas', 28, 1.3)}</button>
          <ul id="lista-opciones" class="lista-opciones" ${S.opciones ? '' : 'hidden'}>
            <li><button data-accion="lateral">${icono('menu', 20, 1.5)}${esc(t('verProgreso'))}</button></li>
            <li><button data-accion="repetir">${icono('re', 20, 1.5)}${esc(t('repetirPantalla'))}</button></li>
            <li><button data-accion="salir">${icono('x', 20, 1.5)}${esc(t('salir'))}</button></li>
          </ul>
        </div>
      </div>
    </header>`;
  }

  // Las plantillas llaman a esto cuando el alumno completa la actividad,
  // para que se desbloquee la flecha Siguiente sin redibujar la pantalla.
  function refrescarCabecera() {
    const h = escenario.querySelector('.cabecera');
    if (h && typeof S.actual === 'number') h.outerHTML = cabecera(S.actual);
  }

  /* ---------- Menú de módulos ---------- */

  // Tarjetas de módulo que se ven a la vez en el menú; con más, salen flechas para desplazarlas.
  const COLUMNAS_MENU = 3;

  function menu() {
    return `<div class="pantalla menu">
      <div class="menu-cabecera">
        <div><span class="antetitulo">${esc(t('menuDelCurso'))}</span><h1>${esc(DATOS.curso.titulo)}</h1></div>
        <div class="menu-botones">
          ${MODULOS.length > COLUMNAS_MENU ? `<div class="menu-flechas">
            <button class="cuadrado" data-accion="modulosAnteriores" aria-controls="menu-modulos" aria-label="${esc(t('modulosAnteriores'))}">${icono('l', 22, 1.8)}</button>
            <button class="cuadrado" data-accion="modulosSiguientes" aria-controls="menu-modulos" aria-label="${esc(t('modulosSiguientes'))}">${icono('r', 22, 1.8)}</button>
          </div>` : ''}
          <button class="cuadrado" data-accion="cerrarMenu" aria-label="${esc(t('cerrarMenu'))}">${icono('x')}</button>
        </div>
      </div>
      <div class="menu-barra">
        <div>
          <span class="antetitulo">${esc(t('contenido'))}</span>
          <p id="menu-contador" class="menu-contador">${esc(t('modulosCompletados', { n: MODULOS.filter((m, i) => moduloHecho(i)).length, total: MODULOS.length }))}</p>
        </div>
      </div>
      <div id="menu-modulos" class="modulos${MODULOS.length > COLUMNAS_MENU ? ' carrusel' : ''}" data-escalonado style="--columnas:${Math.max(Math.min(MODULOS.length, COLUMNAS_MENU), 1)}" role="group" aria-label="${esc(t('contenido'))}">
        ${MODULOS.map((m, i) => {
          const hecho = moduloHecho(i);
          const abierto = moduloAbierto(i);
          const recomendado = i === moduloRecomendado() && MODULOS.some((x, j) => moduloHecho(j));
          const estado = recomendado ? t('continuaAqui') : hecho ? t('moduloVisto') : abierto ? t('disponible') : t('bloqueado');
          const ic = hecho ? icono('ok', 16, 2) : abierto ? icono('ur', 16, 2) : icono('lock', 16, 2);
          return `<button class="caja tarjeta-modulo${recomendado ? ' recomendado' : ''}" data-accion="modulo" data-i="${i}" ${abierto ? '' : 'disabled'} aria-label="${esc(m.titulo)}: ${esc(estado)}">
            <span class="imagen">${m.imagen ? imagen({ archivo: m.imagen.archivo, alt: '' }) : ''}${recomendado ? `<span class="insignia-recomendado" aria-hidden="true">${esc(t('continuaAqui'))}</span>` : ''}</span>
            <span class="cuerpo"><span class="numero">${esc(t('modulo'))} ${String(i + 1).padStart(2, '0')}</span><span class="titulo">${esc(m.titulo)}</span>
            <span class="descripcion">${esc(m.descripcion)}</span><span class="estado">${ic}${esc(estado)}${abierto ? `<span class="abrir" aria-hidden="true">${icono('ur', 20, 2)}</span>` : ''}</span></span>
          </button>`;
        }).join('')}
      </div>
    </div>`;
  }

  /* ---------- Barra lateral de progreso ---------- */

  function lateral() {
    const k = NAVEGABLES.indexOf(S.actual) + 1;
    const pct = NAVEGABLES.length ? Math.round((NAVEGABLES.filter((i) => S.hechas.has(i)).length / NAVEGABLES.length) * 100) : 0;
    const tituloActual = S.actual === MENU ? t('menuDelCurso') : PANTALLAS[S.actual].titulo;
    const paso = (i) => {
      const actual = i === S.actual;
      const hecho = S.hechas.has(i) && !actual;
      const puede = alcanzable(i);
      const estado = actual ? t('pantallaActual') : hecho ? t('completada') : puede ? t('pendiente') : t('bloqueada');
      return `<li><button class="paso ${hecho ? 'hecho' : ''} ${actual ? 'actual' : ''}" data-accion="saltar" data-i="${i}" ${puede ? '' : 'disabled'} ${actual ? 'aria-current="step"' : ''} aria-label="${esc(PANTALLAS[i].titulo)}: ${esc(estado)}">
        <span class="marca">${hecho ? icono('ok', 14, 2.4) : ''}</span><span class="texto">${esc(PANTALLAS[i].titulo)}</span>${puede ? '' : icono('lock', 15, 1.8)}</button></li>`;
    };
    return `<button class="velo" data-accion="lateral" aria-label="${esc(t('cerrarProgreso'))}" tabindex="-1"></button>
    <aside class="lateral" role="dialog" aria-modal="true" aria-label="${esc(t('progresoDelCurso'))}">
      <header>
        <div style="flex:1">
          <div class="donde">${k ? esc(t('pantallaDe', { n: k, total: NAVEGABLES.length })) + ' · ' : ''}${esc(DATOS.curso.titulo)}</div>
          <div class="titulo-actual">${esc(tituloActual)}</div>
          <div class="porcentaje"><div><i style="width:${pct}%"></i></div>${pct} %</div>
        </div>
        <button class="cuadrado" data-accion="lateral" aria-label="${esc(t('cerrarProgreso'))}">${icono('up')}</button>
      </header>
      <div class="lista">
        ${MODULOS.map((m, mi) => `<h2>${esc(m.titulo)}${moduloAbierto(mi) ? '' : `<span>${icono('lock', 12, 1.8)}${esc(t('bloqueado'))}</span>`}</h2>
        <ol>${m.pantallas.map(paso).join('')}</ol>`).join('')}
      </div>
    </aside>`;
  }

  /* ---------- Dibujar la pantalla actual ---------- */

  // Vuelve a empezar la pantalla actual: borra su estado y la marca como no completada.
  function reiniciarPantalla() {
    delete S.estado[S.actual];
    S.hechas.delete(S.actual);
    dibujar();
  }

  /* ---------- Guardar y recuperar el progreso (LMS) ---------- */
  // Se guarda con los ID de pantalla de la hoja (no con su posición),
  // para que un cambio de orden en el storyboard no mezcle el progreso.

  const idDe = (i) => (typeof i === 'number' ? PANTALLAS[i].id : i);
  const indiceDe = (id) => {
    if (id === MENU) return MENU;
    const i = PANTALLAS.findIndex((p) => p.id === id);
    return i >= 0 ? i : null;
  };

  function instantanea() {
    const e = {};
    for (const [i, est] of Object.entries(S.estado)) {
      if (est && Object.keys(est).length) e[PANTALLAS[i].id] = est;
    }
    return { v: 1, h: [...S.hechas].map(idDe), e };
  }

  function restaurar(d) {
    if (!d || d.v !== 1) return;
    S.hechas = new Set((d.h || []).map(indiceDe).filter((i) => typeof i === 'number'));
    S.estado = {};
    for (const [id, est] of Object.entries(d.e || {})) {
      const i = indiceDe(id);
      if (typeof i === 'number') S.estado[i] = est;
    }
  }

  let guardado = null;   // progreso leído del LMS al empezar
  let completadoEnviado = false;

  function guardar(confirmar) {
    // En la pregunta «¿Continuar…?» todavía no se ha cargado el progreso: no se toca lo guardado.
    if (!LMS.conectado || S.actual === RETOMAR) return;
    const donde = typeof S.actual === 'number' || S.actual === MENU ? idDe(S.actual) : '';
    LMS.guardar(instantanea(), donde, confirmar);
    // Curso sin pantallas que cuenten para la nota: se da por completado cuando se han visto todas.
    if (!hayPuntuables() && !completadoEnviado && NAVEGABLES.every((i) => S.hechas.has(i))) {
      completadoEnviado = true;
      LMS.completado();
    }
  }

  // Pantallas que cuentan para la nota (Test y Opción múltiple): cada plantilla
  // ofrece puntuacion(estado, pantalla) y aquí se suman todas en una única nota.
  const puntuaDe = (i) => plantillas[PANTALLAS[i].clave] && plantillas[PANTALLAS[i].clave].puntuacion;
  const hayPuntuables = () => PANTALLAS.some((p, i) => puntuaDe(i));

  function nota() {
    let aciertos = 0;
    let total = 0;
    let completa = true;
    PANTALLAS.forEach((p, i) => {
      if (!puntuaDe(i)) return;
      const r = plantillas[p.clave].puntuacion(S.estado[i] || {}, p);
      aciertos += r.aciertos;
      total += r.total;
      if (!r.completa) completa = false;
    });
    return { aciertos, total, completa };
  }

  // Al terminar una pantalla con nota. El resultado se envía al LMS solo cuando
  // están terminadas todas las pantallas que cuentan para la nota.
  function resultadoTest() {
    const n = nota();
    if (n.completa && n.total) {
      const fraccion = n.aciertos / n.total;
      LMS.resultado(fraccion * 100, fraccion >= DATOS.curso.notaMinima);
    }
    guardar(true);
  }

  // Pantallas propias del marco: retomar y despedida. Usan la imagen de la portada.
  function pantallaAviso(titulo, texto, botones) {
    const fondo = PANTALLAS[PORTADA] && PANTALLAS[PORTADA].imagen;
    return `<div class="aviso-fondo">${fondo ? imagen({ archivo: fondo.archivo, alt: '' }) : ''}</div>
    <div class="pantalla aviso-pantalla">
      <div class="caja esmerilado emerge aviso-tarjeta" ${botones ? 'role="dialog" aria-modal="true" aria-labelledby="aviso-titulo"' : ''}>
        <span class="antetitulo">${esc(DATOS.curso.titulo)}</span>
        <h1 id="aviso-titulo">${esc(titulo)}</h1>
        ${texto ? `<p class="entradilla">${esc(texto)}</p>` : ''}
        ${botones ? `<div class="aviso-botones">${botones}</div>` : ''}
      </div>
    </div>`;
  }

  function salir() {
    if (!LMS.conectado) return ir(PORTADA); // sin LMS: vuelve a la portada, como antes
    if (typeof S.actual === 'number' && completa(S.actual)) S.hechas.add(S.actual);
    guardar(true);
    LMS.terminar(true);
    S.actual = DESPEDIDA;
    S.lateral = false;
    S.opciones = false;
    dibujar();
    const titulo = escenario.querySelector('h1');
    if (titulo) { titulo.tabIndex = -1; titulo.focus(); }
    // Si el LMS abrió el curso en una ventana nueva, se intenta cerrarla.
    setTimeout(() => { try { window.close(); } catch (e) { /* nada */ } }, 1500);
  }

  // Si se cierra la ventana sin pulsar Salir, se guarda y se cierra la sesión igualmente.
  window.addEventListener('pagehide', () => {
    if (!LMS.conectado) return;
    if (typeof S.actual === 'number' && completa(S.actual)) S.hechas.add(S.actual);
    guardar(true);
    LMS.terminar(true);
  });

  function iniciar() {
    guardado = LMS.iniciar();
    const d = guardado && guardado.datos;
    if (d && ((d.h || []).length || Object.keys(d.e || {}).length)) {
      S.actual = RETOMAR;
    }
    ir(S.actual);
  }

  function ctx(i) {
    return {
      estado: estadoDe(i), indice: i, curso: DATOS.curso, tema: DATOS.tema,
      pantalla: () => PANTALLAS[i],
      refrescarCabecera, aviso, redibujar: dibujar, reiniciar: reiniciarPantalla,
      // Pasa a la siguiente pantalla (lo usa, por ejemplo, el Test al terminar).
      siguiente,
      // true en la vista previa (npm run vista-previa): sin bloqueos de avance.
      vistaPrevia: VISTA_PREVIA,
      // Avisa de que se ha terminado una pantalla con nota (el marco calcula y envía la nota total).
      resultadoTest,
      // Nota total del curso: { aciertos, total, completa } sumando Test y Opción múltiple.
      nota,
      // Datos del módulo de esta pantalla (número, título, imagen y pantallas), o null.
      modulo: () => {
        const m = moduloDe(i);
        if (m < 0) return null;
        const lista = MODULOS[m].pantallas;
        return {
          indice: m, total: MODULOS.length, titulo: MODULOS[m].titulo, imagen: MODULOS[m].imagen || null,
          pantallas: lista.map((j) => ({ indice: j, id: PANTALLAS[j].id, titulo: PANTALLAS[j].titulo, tipo: PANTALLAS[j].tipo, clave: PANTALLAS[j].clave })),
          esUltima: lista[lista.length - 1] === i,
          haySiguiente: m < MODULOS.length - 1,
        };
      },
    };
  }

  // Menú con más de 3 módulos: las flechas desplazan la fila una tarjeta cada vez.
  function desplazarModulos(sentido) {
    const caja = document.getElementById('menu-modulos');
    const tarjeta = caja && caja.querySelector('.tarjeta-modulo');
    if (!tarjeta) return;
    const paso = tarjeta.getBoundingClientRect().width + parseFloat(getComputedStyle(caja).columnGap || 0);
    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    caja.scrollBy({ left: sentido * paso, behavior: sinMovimiento ? 'auto' : 'smooth' });
  }

  // Pone al día las flechas del menú: se desactivan al llegar a cada extremo.
  function pintarFlechasMenu() {
    const caja = document.getElementById('menu-modulos');
    if (!caja) return;
    const alFinal = caja.scrollLeft + caja.clientWidth >= caja.scrollWidth - 2;
    const alInicio = caja.scrollLeft <= 2;
    const prev = document.querySelector('[data-accion=modulosAnteriores]');
    const sig = document.querySelector('[data-accion=modulosSiguientes]');
    if (prev) { prev.disabled = alInicio; }
    if (sig) { sig.disabled = alFinal; }
  }

  function dibujar() {
    let html;
    if (S.actual === MENU) {
      html = `<main class="principal-completo">${menu()}</main>`;
    } else if (S.actual === RETOMAR) {
      html = `<main class="principal-completo">${pantallaAviso(t('retomarPregunta'), t('retomarNota'),
        `<button class="boton blanco" data-accion="continuar">${esc(t('continuar'))} ${icono('r', 20)}</button>
         <button class="boton" data-accion="empezarDeNuevo">${icono('re', 20)} ${esc(t('empezarDeNuevo'))}</button>`)}</main>`;
    } else if (S.actual === DESPEDIDA) {
      html = `<main class="principal-completo">${pantallaAviso(t('despedidaTitulo'), t('despedidaTexto'))}</main>`;
    } else {
      const p = PANTALLAS[S.actual];
      const plantilla = plantillaDe(p);
      const cuerpo = plantilla.html(p, ctx(S.actual));
      html = plantilla.cabecera === false
        ? `<main class="principal-completo">${cuerpo}</main>${audioDe(S.actual) ? `<div class="locucion-flotante">${botonesLocucion(S.actual)}</div>` : ''}`
        : `<div class="pantalla">${cabecera(S.actual)}<main class="contenido">${cuerpo}</main></div>`;
    }
    escenario.innerHTML = html + (S.lateral ? lateral() : '') + etiquetaVistaPrevia();
    if (S.actual === MENU) {
      const caja = document.getElementById('menu-modulos');
      if (caja) {
        // El módulo por el que seguir se coloca a la vista (si el menú es un carrusel, se desplaza hasta él).
        const rec = caja.querySelector('.recomendado');
        if (rec && caja.scrollWidth > caja.clientWidth) {
          caja.scrollLeft = Math.min(rec.offsetLeft - caja.firstElementChild.offsetLeft, caja.scrollWidth - caja.clientWidth);
        }
        caja.addEventListener('scroll', pintarFlechasMenu, { passive: true });
        pintarFlechasMenu();
      }
    }
    // Las plantillas que lo necesitan (el vídeo) preparan aquí sus elementos ya dibujados.
    if (typeof S.actual === 'number') {
      const plantilla = plantillaDe(PANTALLAS[S.actual]);
      if (plantilla.montar) plantilla.montar(ctx(S.actual));
    }
  }

  // Etiqueta discreta en una esquina: «Vista previa · P03 · Borrador».
  function etiquetaVistaPrevia() {
    if (!VISTA_PREVIA || typeof S.actual !== 'number') return '';
    const p = PANTALLAS[S.actual];
    const partes = [t('vistaPrevia'), p.id, p.estado || t('sinEstado')].filter(Boolean);
    return `<p class="etiqueta-vista-previa">${partes.map(esc).join(' · ')}</p>`;
  }

  function ir(destino) {
    S.lateral = false;
    S.opciones = false;
    if (typeof S.actual === 'number' && completa(S.actual)) S.hechas.add(S.actual);
    if (typeof destino === 'number' && NAVEGABLES.includes(destino)) S.volver = destino;
    S.actual = destino;
    dibujar();
    prepararLocucion(destino);
    programarApariciones(destino);
    window.scrollTo(0, 0);
    // Animación de entrada
    escenario.classList.remove('entrada');
    void escenario.offsetWidth;
    escenario.classList.add('entrada');
    clearTimeout(ir._t);
    ir._t = setTimeout(() => escenario.classList.remove('entrada'), 1300);
    // El foco va al título de la pantalla
    const titulo = escenario.querySelector('h1, h2');
    if (titulo) { titulo.tabIndex = -1; titulo.focus({ preventScroll: true }); }
    guardar(true);
  }

  function siguiente() {
    const i = S.actual;
    if (i === MENU) return;
    if (!completa(i)) { aviso(t('completaActividad')); return; }
    S.hechas.add(i);
    const m = moduloDe(i);
    if (m < 0) return ir(MENU);
    const lista = MODULOS[m].pantallas;
    const pos = lista.indexOf(i);
    ir(pos < lista.length - 1 ? lista[pos + 1] : MENU);
  }

  function anterior() {
    const i = S.actual;
    if (i === MENU) return;
    const m = moduloDe(i);
    if (m < 0) return ir(MENU);
    const lista = MODULOS[m].pantallas;
    const pos = lista.indexOf(i);
    ir(pos > 0 ? lista[pos - 1] : MENU);
  }

  function abrirCerrarLateral() {
    S.lateral = !S.lateral;
    S.opciones = false;
    dibujar();
    const foco = S.lateral
      ? escenario.querySelector('.lateral [aria-current]') || escenario.querySelector('.lateral .cuadrado')
      : escenario.querySelector('[data-accion=lateral]');
    if (foco) foco.focus();
  }

  /* ---------- Acciones de los botones ---------- */

  const ACCIONES = {
    comenzar: () => ir(MENU),
    menu: () => ir(MENU),
    cerrarMenu: () => ir(S.volver ?? PORTADA),
    salir,
    // Pantalla «¿Quieres continuar donde lo dejaste?»
    continuar: () => {
      restaurar(guardado.datos);
      const i = indiceDe(guardado.ubicacion);
      ir(i === MENU || (typeof i === 'number' && alcanzable(i)) ? i : MENU);
    },
    empezarDeNuevo: () => {
      guardado = null;
      S.hechas = new Set();
      S.estado = {};
      ir(PORTADA);
    },
    modulosAnteriores: () => desplazarModulos(-1),
    modulosSiguientes: () => desplazarModulos(1),
    siguiente,
    // «Siguiente capítulo» (Resumen del capítulo): va a la primera pantalla del módulo
    // siguiente si ya está abierto; si no, al menú.
    capituloSiguiente: () => {
      const i = S.actual;
      if (typeof i !== 'number') return;
      if (!completa(i)) { aviso(t('completaActividad')); return; }
      S.hechas.add(i);
      const m = moduloDe(i);
      ir(m >= 0 && m + 1 < MODULOS.length && moduloAbierto(m + 1) ? MODULOS[m + 1].pantallas[0] : MENU);
    },
    anterior,
    lateral: abrirCerrarLateral,
    opciones: () => {
      S.opciones = !S.opciones;
      refrescarCabecera();
      const destino = S.opciones ? escenario.querySelector('#lista-opciones button') : escenario.querySelector('[data-accion=opciones]');
      if (destino) destino.focus();
    },
    locucionPlay: alternarLocucion,
    locucionSilencio: alternarSilencio,
    saltar: (b) => ir(+b.dataset.i),
    modulo: (b) => ir(MODULOS[+b.dataset.i].pantallas[0]),
    repetir: () => {
      S.opciones = false;
      reiniciarPantalla();
      aviso(t('pantallaReiniciada'));
      const titulo = escenario.querySelector('main h1, main h2');
      if (titulo) { titulo.tabIndex = -1; titulo.focus({ preventScroll: true }); }
    },
  };

  escenario.addEventListener('click', () => { hayInteraccion = true; }, true);
  escenario.addEventListener('click', (e) => {
    if (S.opciones && !e.target.closest('.opciones')) { S.opciones = false; refrescarCabecera(); }
    const b = e.target.closest('[data-accion]');
    if (!b || b.disabled) return;
    if (b.tagName === 'INPUT') return; // los campos (botones de opción) se atienden en «change»
    ejecutar(b, e);
  });

  // Barras deslizantes (input range): las plantillas las atienden mientras se mueven.
  // No se guarda en el LMS en cada movimiento; se guarda al soltar («change»).
  escenario.addEventListener('input', (e) => {
    const b = e.target.closest('input[type=range][data-accion]');
    if (!b || typeof S.actual !== 'number') return;
    const p = plantillaDe(PANTALLAS[S.actual]);
    if (p.acciones && p.acciones[b.dataset.accion]) p.acciones[b.dataset.accion](b, ctx(S.actual), e);
  });

  // Botones de opción (radio) y otros campos: actúan al cambiar de valor,
  // también cuando se eligen con las flechas del teclado.
  escenario.addEventListener('change', (e) => {
    const b = e.target.closest('[data-accion]');
    if (b && b.tagName === 'INPUT') ejecutar(b, e);
  });

  function ejecutar(b, e) {
    const nombre = b.dataset.accion;
    if (ACCIONES[nombre]) return ACCIONES[nombre](b, e);
    // Acciones propias de la plantilla de la pantalla actual
    if (typeof S.actual === 'number') {
      const p = plantillaDe(PANTALLAS[S.actual]);
      if (p.acciones && p.acciones[nombre]) {
        p.acciones[nombre](b, ctx(S.actual), e);
        guardar(false); // la actividad ha cambiado: se anota en el LMS (sin forzar la grabación)
      }
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (S.opciones) { ACCIONES.opciones(); return; }
      if (S.lateral) { abrirCerrarLateral(); return; }
    }
    // Teclas propias de la plantilla (por ejemplo, flechas en las pestañas)
    if (!S.lateral && typeof S.actual === 'number') {
      const p = plantillaDe(PANTALLAS[S.actual]);
      if (p.teclado) p.teclado(e, ctx(S.actual));
    }
  });

  // Pone el foco en un elemento de la pantalla (tras redibujarla).
  function enfocar(selector) {
    const el = typeof selector === 'string' ? escenario.querySelector(selector) : selector;
    if (!el) return;
    if (!el.matches('button, a, input, [tabindex]')) el.tabIndex = -1;
    el.focus({ preventScroll: false });
  }

  /* ---------- Exportar para las plantillas ---------- */

  window.Motor = { registrar, plantilla: (clave) => plantillas[clave], esc, t, parrafos, imagen, icono, nodos, enfocar, iniciar };
})();
