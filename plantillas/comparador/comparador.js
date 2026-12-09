/* Plantilla: Comparador
   Dos situaciones superpuestas y una barra deslizante: la fila 1 de Elementos
   es el lado izquierdo y la fila 2 el derecho. La flecha Siguiente se
   desbloquea cuando se ha llegado a los dos extremos de la barra.
   La barra es un control deslizante real (input range): con teclado se mueve
   con las flechas, Re Pág / Av Pág, Inicio y Fin. */
(function () {
  const { esc, t, icono } = Motor;
  const EXTREMO = 8; // a menos de un 8 % del borde cuenta como extremo

  function preparar(e) {
    if (e.valor === undefined) Object.assign(e, { valor: 50, izquierda: false, derecha: false });
    return e;
  }

  function lado(el, clase) {
    return `<div class="comparador-lado ${clase}">
      ${el.dato ? `<span class="antetitulo">${esc(el.dato)}</span>` : ''}
      <h3>${esc(el.titulo)}</h3>
      <ul class="puntos">${(el.puntos || [el.texto]).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    </div>`;
  }

  // Leyenda: cada extremo, visto o pendiente (el icono y el texto, no solo el color).
  function estadoExtremo(el, visto) {
    return `${icono(visto ? 'ok' : 'ojo', 16, 2)}<span>${esc(el.dato || el.titulo)} · ${esc(t(visto ? 'extremoVisto' : 'extremoPendiente'))}</span>`;
  }

  function valorTexto(v, a, b) {
    return t('compararValor', { a: a.dato || a.titulo, pa: v, b: b.dato || b.titulo, pb: 100 - v });
  }

  Motor.registrar('comparador', {
    completa(estado) { const e = preparar(estado); return e.izquierda && e.derecha; },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      const [a, b] = p.elementos;
      const vistos = (e.izquierda ? 1 : 0) + (e.derecha ? 1 : 0);
      return `<div class="zona comparador">
        <div class="comparador-cabeza">
          <div class="comparador-titulos">
            ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
            <h2>${esc(p.titulo)}</h2>
            ${p.texto ? `<p class="entradilla">${esc(p.texto)}</p>` : ''}
          </div>
          <ul class="comparador-leyenda" role="list">
            <li id="cmp-izq" class="${e.izquierda ? 'visto' : ''}">${estadoExtremo(a, e.izquierda)}</li>
            <li id="cmp-der" class="${e.derecha ? 'visto' : ''}">${estadoExtremo(b, e.derecha)}</li>
          </ul>
          <span class="pista">${icono('hand', 18)}<span id="comparador-pista">${esc(t('extremosVistos', { n: vistos }))}</span></span>
        </div>
        <div class="caja comparador-marco" style="--valor:${e.valor}%">
          ${lado(b, 'claro lado-derecho')}
          ${lado(a, 'lado-izquierdo')}
          <span class="comparador-asa" aria-hidden="true"><span>${icono('flechas', 24, 1.8)}</span></span>
          <input type="range" min="0" max="100" step="1" value="${e.valor}" data-accion="comparar"
            aria-label="${esc(t('compararEtiqueta', { a: a.dato || a.titulo, b: b.dato || b.titulo }))}"
            aria-valuetext="${esc(valorTexto(e.valor, a, b))}">
        </div>
      </div>`;
    },

    acciones: {
      // Se actualiza sin redibujar, para no perder el foco ni el arrastre.
      comparar(input, ctx) {
        const e = preparar(ctx.estado);
        const p = ctx.pantalla();
        const v = +input.value;
        const antes = e.izquierda && e.derecha;
        e.valor = v;
        if (v <= EXTREMO) e.derecha = true;      // casi todo el lado derecho a la vista
        if (v >= 100 - EXTREMO) e.izquierda = true;
        const marco = input.closest('.comparador-marco');
        marco.style.setProperty('--valor', v + '%');
        input.setAttribute('aria-valuetext', valorTexto(v, p.elementos[0], p.elementos[1]));
        const vistos = (e.izquierda ? 1 : 0) + (e.derecha ? 1 : 0);
        [['cmp-izq', 0, e.izquierda], ['cmp-der', 1, e.derecha]].forEach(([id, k, v2]) => {
          const li = document.getElementById(id);
          if (li) { li.className = v2 ? 'visto' : ''; li.innerHTML = estadoExtremo(p.elementos[k], v2); }
        });
        document.getElementById('comparador-pista').textContent = t('extremosVistos', { n: vistos });
        if (!antes && e.izquierda && e.derecha) {
          ctx.refrescarCabecera();
          ctx.aviso(t('actividadCompletada'));
        }
      },
    },
  });
})();
