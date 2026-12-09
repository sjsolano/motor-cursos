/* Plantilla: Completar frases
   Frases con huecos para escribir. Los huecos y sus respuestas salen de la columna Texto
   de Elementos, entre corchetes: «El principio de [mínimo|menor] privilegio». Se aceptan
   las respuestas sin tildes ni mayúsculas. Texto breve es una pista opcional que se
   muestra cuando la frase no es correcta. Una fila con Categoría «Banco» activa el banco
   de palabras (las respuestas y, si se escriben en su Título, palabras de más).
   Con todos los huecos escritos se pulsa Comprobar. Siguiente se desbloquea cuando
   todas las frases son correctas. */
(function () {
  const { esc, t, icono, nodos, parrafos, enfocar } = Motor;

  // Sin tildes, sin mayúsculas y sin espacios de más.
  const limpiar = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

  function preparar(e) {
    if (!e.resp) Object.assign(e, { resp: {}, comprobado: false });
    return e;
  }
  const clave = (k, h) => `${k}-${h}`;
  const huecosDe = (x) => x.partes.filter((q) => q.respuestas);
  const escrito = (e, k, h) => e.resp[clave(k, h)] || '';
  const huecoBien = (e, x, k, h) => {
    const q = huecosDe(x)[h];
    const v = limpiar(escrito(e, k, h));
    return !!v && q.respuestas.some((r) => limpiar(r) === v);
  };
  const fraseBien = (e, x, k) => huecosDe(x).every((q, h) => huecoBien(e, x, k, h));
  const fraseVacia = (e, x, k) => huecosDe(x).some((q, h) => !limpiar(escrito(e, k, h)));
  const aciertos = (e, p) => p.elementos.filter((x, k) => fraseBien(e, x, k)).length;
  const hecho = (e, p) => e.comprobado && aciertos(e, p) === p.elementos.length;

  function frase(p, e, x, k) {
    const bloqueada = hecho(e, p);
    const comprobada = e.comprobado;
    const bien = comprobada && fraseBien(e, x, k);
    const mal = comprobada && !bien;
    let h = -1;
    const cuerpo = x.partes.map((q) => {
      if (!q.respuestas) return esc(q.texto);
      h++;
      const larga = Math.max(...q.respuestas.map((r) => r.length), 6);
      const ok = comprobada && huecoBien(e, x, k, h);
      const ko = comprobada && !ok;
      return `<label class="solo-lectores" for="hueco-${k}-${h}">${esc(t('fraseN', { n: k + 1 }))}, ${esc(t('huecoN', { n: h + 1 }))}</label><input id="hueco-${k}-${h}" class="cmp-hueco${ok ? ' bien' : ''}${ko ? ' mal' : ''}" type="text" data-k="${k}" data-h="${h}"
        value="${esc(escrito(e, k, h))}" placeholder="${esc(t('escribeAqui'))}" style="width:min(100%,${larga + 8}ch)"
        autocomplete="off" autocapitalize="off" spellcheck="false"${bloqueada || ok ? ' readonly' : ''}${ko ? ' aria-invalid="true"' : ''}>`;
    }).join('');
    const estado = bien ? t('fraseCorrecta') : mal ? t('fraseIncorrecta') : fraseVacia(e, x, k) ? t('sinResponder') : '';
    return `<li class="cmp-frase${bien ? ' bien' : ''}${mal ? ' mal' : ''}">
      <span class="cmp-n" aria-hidden="true">${k + 1}</span>
      <div class="cmp-cuerpo">
        <p class="cmp-texto">${cuerpo}</p>
        ${estado || (mal && x.textoBreve) ? `<p class="cmp-estado" id="cmp-estado-${k}">${estado ? `<b>${esc(estado)}</b>` : ''}${mal && x.textoBreve ? ` ${esc(t('pistaDe', { pista: x.textoBreve }))}` : ''}</p>` : ''}
      </div>
      <span class="cmp-marca${bien ? ' bien' : mal ? ' mal' : ''}" aria-hidden="true">${bien ? icono('ok', 16, 2.75) : mal ? icono('x', 16, 2.75) : ''}</span>
    </li>`;
  }

  function banco(p) {
    if (!p.banco) return '';
    const palabras = [...new Set([
      ...p.elementos.flatMap((x) => huecosDe(x).map((q) => q.respuestas[0])),
      ...(p.distractores || []),
    ])].sort((a, b) => a.localeCompare(b, document.documentElement.lang || 'es'));
    return `<div class="cmp-banco"><h3>${esc(t('palabrasDisponibles'))}</h3>
      <ul role="list">${palabras.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></div>`;
  }

  Motor.registrar('completar', {
    completa(estado, p) { return hecho(preparar(estado), p); },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      const total = p.elementos.length;
      const n = aciertos(e, p);
      const todo = hecho(e, p);
      return `<div class="zona cmp">
        <div class="caja principal cmp-lateral">${nodos()}
          ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
          <h2>${esc(p.titulo)}</h2>
          ${parrafos(p.texto, 'class="entradilla"')}
          <span class="cmp-vacio"></span>
          ${banco(p)}
        </div>
        <div class="cmp-derecha">
          <ol class="cmp-lista">${p.elementos.map((x, k) => frase(p, e, x, k)).join('')}</ol>
          <span class="cmp-hueco-flex"></span>
          <div class="cmp-pie">
            <p id="cmp-retro" class="cmp-resumen" role="status" tabindex="-1">${e.comprobado
              ? `<b>${esc(t(todo ? 'completarBien' : 'completarCasi'))}</b> ${esc(todo ? t('completarBienNota') : t('completarCasiNota', { n, total }))}`
              : ''}</p>
            ${todo ? '' : `<button class="boton blanco" data-accion="comprobar">${esc(t('comprobar'))}</button>`}
          </div>
        </div>
      </div>`;
    },

    // Se llama justo después de dibujar: guarda lo que se escribe y Enter comprueba.
    montar(ctx) {
      const e = preparar(ctx.estado);
      document.querySelectorAll('.cmp-hueco').forEach((campo) => {
        campo.addEventListener('input', () => { e.resp[clave(campo.dataset.k, campo.dataset.h)] = campo.value; });
        campo.addEventListener('keydown', (ev) => {
          if (ev.key !== 'Enter') return;
          ev.preventDefault();
          const campos = [...document.querySelectorAll('.cmp-hueco:not([readonly])')];
          const siguiente = campos[campos.indexOf(campo) + 1];
          if (siguiente && !siguiente.value) siguiente.focus();
          else Motor.plantilla('completar').acciones.comprobar(null, ctx);
        });
      });
    },

    acciones: {
      comprobar(b, ctx) {
        const e = preparar(ctx.estado);
        const p = ctx.pantalla();
        const vacio = p.elementos.findIndex((x, k) => fraseVacia(e, x, k));
        if (vacio >= 0) {
          ctx.aviso(t('rellenaTodos'));
          const x = p.elementos[vacio];
          const h = huecosDe(x).findIndex((q, i) => !limpiar(escrito(e, vacio, i)));
          enfocar(`#hueco-${vacio}-${h}`);
          return;
        }
        e.comprobado = true;
        ctx.redibujar();
        enfocar('#cmp-retro');
        if (hecho(e, p)) ctx.refrescarCabecera();
      },
    },
  });
})();
