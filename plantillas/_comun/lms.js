/* Comunicación con el LMS (plataforma de formación, como Moodle).
   El curso habla con el LMS a través de un objeto que el LMS deja en la
   ventana que lo contiene: «API» en SCORM 1.2 y «API_1484_11» en SCORM 2004.
   Si no lo encuentra (por ejemplo, al abrir index.html con doble clic),
   el curso funciona igual y simplemente no guarda nada.

   El marco solo usa las funciones de alto nivel de window.LMS
   (iniciar, guardar, resultado, completado, terminar). Cada versión de SCORM
   tiene un «traductor» que convierte esas órdenes en los campos que pide. */
(function () {

  /* ---------- Buscar el API del LMS en las ventanas superiores ---------- */

  function buscarEn(ventana) {
    for (let n = 0; ventana && n < 10; n++) {
      try {
        if (ventana.API_1484_11) return { version: '2004', api: ventana.API_1484_11 };
        if (ventana.API) return { version: '1.2', api: ventana.API };
      } catch (e) { return null; } // ventana de otro dominio: no se puede mirar
      if (!ventana.parent || ventana.parent === ventana) break;
      ventana = ventana.parent;
    }
    return null;
  }

  function buscarAPI() {
    return buscarEn(window) || (window.opener ? buscarEn(window.opener) : null);
  }

  /* ---------- Formatos de tiempo ---------- */

  // SCORM 1.2: HHHH:MM:SS.SS
  function tiempo12(ms) {
    const s = ms / 1000;
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), seg = (s % 60).toFixed(2);
    return `${String(h).padStart(4, '0')}:${String(m).padStart(2, '0')}:${seg.padStart(5, '0')}`;
  }
  // SCORM 2004: duración ISO 8601, por ejemplo PT1H5M30.5S
  function tiempo2004(ms) {
    const s = ms / 1000;
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), seg = Math.round((s % 60) * 100) / 100;
    return `PT${h}H${m}M${seg}S`;
  }

  /* ---------- Traductores por versión ---------- */

  const TRADUCTORES = {
    '1.2': (api) => ({
      iniciar: () => api.LMSInitialize(''),
      leer: (c) => api.LMSGetValue(c),
      escribir: (c, v) => api.LMSSetValue(c, String(v)),
      confirmar: () => api.LMSCommit(''),
      cerrar: () => api.LMSFinish(''),
      error: () => api.LMSGetLastError(),
      // Campos
      reanudando: function () { return this.leer('cmi.core.entry') === 'resume'; },
      datos: 'cmi.suspend_data',
      ubicacion: 'cmi.core.lesson_location',
      estadoActual: function () { return this.leer('cmi.core.lesson_status'); },
      empezado: function () {
        const e = this.estadoActual();
        if (!e || e === 'not attempted' || e === 'unknown') this.escribir('cmi.core.lesson_status', 'incomplete');
      },
      nota: function (pct) {
        this.escribir('cmi.core.score.min', 0);
        this.escribir('cmi.core.score.max', 100);
        this.escribir('cmi.core.score.raw', pct);
      },
      estado: function (aprueba) { this.escribir('cmi.core.lesson_status', aprueba ? 'passed' : 'failed'); },
      completado: function () {
        const e = this.estadoActual();
        if (e !== 'passed' && e !== 'failed') this.escribir('cmi.core.lesson_status', 'completed');
      },
      salida: function (suspender) { this.escribir('cmi.core.exit', suspender ? 'suspend' : ''); },
      tiempo: function (ms) { this.escribir('cmi.core.session_time', tiempo12(ms)); },
      limiteDatos: 4096,
    }),

    // Preparado para SCORM 2004 (todavía no se empaqueta en esta versión).
    '2004': (api) => ({
      iniciar: () => api.Initialize(''),
      leer: (c) => api.GetValue(c),
      escribir: (c, v) => api.SetValue(c, String(v)),
      confirmar: () => api.Commit(''),
      cerrar: () => api.Terminate(''),
      error: () => api.GetLastError(),
      reanudando: function () { return this.leer('cmi.entry') === 'resume'; },
      datos: 'cmi.suspend_data',
      ubicacion: 'cmi.location',
      estadoActual: function () { return this.leer('cmi.success_status'); },
      empezado: function () {
        const c = this.leer('cmi.completion_status');
        if (!c || c === 'not attempted' || c === 'unknown') this.escribir('cmi.completion_status', 'incomplete');
      },
      nota: function (pct) {
        this.escribir('cmi.score.min', 0);
        this.escribir('cmi.score.max', 100);
        this.escribir('cmi.score.raw', pct);
        this.escribir('cmi.score.scaled', pct / 100);
      },
      estado: function (aprueba) {
        this.escribir('cmi.completion_status', 'completed');
        this.escribir('cmi.success_status', aprueba ? 'passed' : 'failed');
      },
      completado: function () { this.escribir('cmi.completion_status', 'completed'); },
      salida: function (suspender) { this.escribir('cmi.exit', suspender ? 'suspend' : 'normal'); },
      tiempo: function (ms) { this.escribir('cmi.session_time', tiempo2004(ms)); },
      limiteDatos: 64000,
    }),
  };

  /* ---------- Funciones que usa el marco ---------- */

  let lms = null;          // traductor activo, o null si no hay LMS
  let abierto = false;     // sesión iniciada y todavía no cerrada
  let inicio = Date.now(); // para calcular el tiempo de la sesión

  // Ejecuta una orden sin que un fallo del LMS rompa el curso.
  function seguro(fn, porDefecto) {
    if (!lms || !abierto) return porDefecto;
    try { return fn(); } catch (e) { console.warn('LMS:', e); return porDefecto; }
  }

  const LMS = {
    get conectado() { return !!lms && abierto; },
    get version() { return lms ? lms.version : null; },

    // Abre la sesión. Devuelve el progreso guardado ({ datos, ubicacion }) o null.
    iniciar() {
      const encontrado = buscarAPI();
      if (!encontrado) return null;
      lms = TRADUCTORES[encontrado.version](encontrado.api);
      lms.version = encontrado.version;
      try {
        const ok = String(lms.iniciar()) === 'true';
        if (!ok) { console.warn('LMS: no se pudo iniciar la sesión (error ' + lms.error() + ')'); lms = null; return null; }
      } catch (e) { console.warn('LMS:', e); lms = null; return null; }
      abierto = true;
      inicio = Date.now();
      return seguro(() => {
        lms.empezado();
        lms.confirmar();
        const texto = lms.leer(lms.datos);
        if (!texto) return null;
        try { return { datos: JSON.parse(texto), ubicacion: lms.leer(lms.ubicacion) }; }
        catch (e) { console.warn('LMS: los datos guardados no se pueden leer; se empieza de cero.'); return null; }
      }, null);
    },

    // Guarda el progreso. confirmar=true pide al LMS que lo grabe ya.
    guardar(datos, ubicacion, confirmar) {
      seguro(() => {
        const texto = datos ? JSON.stringify(datos) : '';
        if (texto.length > lms.limiteDatos) console.warn(`LMS: el progreso ocupa ${texto.length} caracteres y SCORM ${lms.version} admite ${lms.limiteDatos}. Algunos LMS lo recortarán.`);
        lms.escribir(lms.datos, texto);
        lms.escribir(lms.ubicacion, ubicacion || '');
        if (confirmar) lms.confirmar();
      });
    },

    // Resultado del test: nota en porcentaje (0-100) y si aprueba.
    resultado(pct, aprueba) {
      seguro(() => { lms.nota(Math.round(pct)); lms.estado(aprueba); lms.confirmar(); });
    },

    // Curso terminado sin test (todas las pantallas vistas).
    completado() { seguro(() => { lms.completado(); lms.confirmar(); }); },

    // Cierra la sesión con el LMS: tiempo de la sesión, tipo de salida y cierre.
    terminar(suspender = true) {
      seguro(() => {
        lms.tiempo(Date.now() - inicio);
        lms.salida(suspender);
        lms.confirmar();
        lms.cerrar();
      });
      abierto = false;
    },
  };

  window.LMS = LMS;
})();
