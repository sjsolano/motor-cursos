/* Plantilla: Ordenar pasos
   Los pasos (pestaña Elementos, en su orden correcto) se muestran mezclados.
   Se ordenan arrastrándolos con el ratón o con los botones de subir y bajar
   (que también sirven con teclado y en pantallas táctiles). Con todos colocados
   se pulsa Comprobar: los que no están en su sitio se marcan y se siguen moviendo.
   Siguiente se desbloquea cuando el orden es el correcto. */
(function () {
  const { esc, t, icono, nodos, parrafos, enfocar } = Motor;

  // Mezcla fija para cada pantalla (siempre sale igual) que nunca coincide con el orden correcto.
  function mezclar(n, semilla) {
    let h = 2166136261;
    for (const c of String(semilla)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    const azar = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
    const a = Array.from({ length: n }, (x, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    if (a.every((v, i) => v === i)) a.push(a.shift());
    return a;
  }

  function preparar(e, p) {
    if (!e.orden) Object.assign(e, { orden: mezclar(p.elementos.length, p.id), comprobado: false });
    return e;
  }
  const enSitio = (e, k) => e.orden[k] === k;
  const aciertos = (e) => e.orden.filter((v, k) => v === k).length;
  const hecho = (e) => e.comprobado && aciertos(e) === e.orden.length;

  function paso(p, e, k) {
    const i = e.orden[k];
    const x = p.elementos[i];
    const total = e.orden.length;
    const ok = e.comprobado && enSitio(e, k);
    const mal = e.comprobado && !enSitio(e, k);
    const bloqueado = hecho(e);
    const estado = ok ? t('pasoEnSitio') : mal ? t('pasoFuera') : '';
    return `<li class="ord-paso${ok ? ' bien' : ''}${mal ? ' mal' : ''}" data-accion="soltar" data-k="${k}" ${bloqueado ? '' : 'draggable="true"'}>
      <span class="ord-agarre" aria-hidden="true">${icono('agarre', 20)}</span>
      <span class="ord-n" aria-hidden="true">${k + 1}</span>
      <span class="ord-texto">
        <span class="ord-titulo">${esc(x.titulo)}</span>
        ${x.texto ? `<span class="ord-detalle">${esc(x.texto)}</span>` : ''}
        <span class="solo-lectores">${esc(t('posicionDe', { n: k + 1, total }))}${estado ? `, ${esc(estado)}` : ''}</span>
      </span>
      ${ok ? `<span class="ord-marca" aria-hidden="true">${icono('ok', 16, 2.75)}</span>` : mal ? `<span class="ord-marca mal" aria-hidden="true">${icono('x', 16, 2.75)}</span>` : ''}
      <span class="ord-botones">
        <button id="ord-sube-${k}" class="ord-btn" data-accion="mover" data-k="${k}" data-d="-1" aria-label="${esc(t('subirPaso', { paso: x.titulo }))}"${k === 0 || bloqueado ? ' disabled' : ''}>${icono('up', 20, 2.25)}</button>
        <button id="ord-baja-${k}" class="ord-btn" data-accion="mover" data-k="${k}" data-d="1" aria-label="${esc(t('bajarPaso', { paso: x.titulo }))}"${k === total - 1 || bloqueado ? ' disabled' : ''}>${icono('down', 20, 2.25)}</button>
      </span>
    </li>`;
  }

  function retro(e) {
    if (!e.comprobado) return '';
    const total = e.orden.length;
    const n = aciertos(e);
    const todo = n === total;
    return `<div id="ord-retro" class="ord-retro${todo ? '' : ' mal'}" role="status" tabindex="-1">
      <span class="ord-retro-icono" aria-hidden="true">${icono(todo ? 'ok' : 're', 20, 2)}</span>
      <p><b>${esc(t(todo ? 'ordenarBien' : 'ordenarCasi'))}</b> ${esc(todo ? t('ordenarBienNota') : t('ordenarCasiNota', { n, total }))}</p>
    </div>`;
  }

  // Mueve el paso de la posición «de» a la posición «a».
  function mover(ctx, de, a, foco) {
    const e = ctx.estado;
    if (a < 0 || a >= e.orden.length || a === de) return;
    const [i] = e.orden.splice(de, 1);
    e.orden.splice(a, 0, i);
    e.comprobado = false;
    ctx.redibujar();
    ctx.aviso(t('pasoMovido', { paso: ctx.pantalla().elementos[i].titulo, n: a + 1, total: e.orden.length }));
    enfocar(foco(a));
  }

  let arrastrando = null; // posición del paso que se está arrastrando con el ratón

  Motor.registrar('ordenar', {
    completa(estado, p) { return hecho(preparar(estado, p)); },

    html(p, ctx) {
      const e = preparar(ctx.estado, p);
      return `<div class="zona ord">
        <div class="caja principal ord-lateral">${nodos()}
          ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
          <h2>${esc(p.titulo)}</h2>
          ${parrafos(p.texto, 'class="entradilla"')}
          <span class="ord-hueco"></span>
          <div class="ord-ayuda"><b>${esc(t('conTeclado'))}</b><span>${esc(t('ordenarTeclado'))}</span></div>
        </div>
        <div class="ord-derecha">
          <ol class="ord-lista" aria-label="${esc(t('pasosParaOrdenar'))}">${e.orden.map((i, k) => paso(p, e, k)).join('')}</ol>
          ${retro(e)}
          ${hecho(e) ? '' : `<div class="ord-pie"><button class="boton blanco" data-accion="comprobar">${esc(t('comprobar'))}</button></div>`}
        </div>
      </div>`;
    },

    acciones: {
      mover(b, ctx) {
        const k = +b.dataset.k;
        const d = +b.dataset.d;
        // Si el botón se queda sin uso (primero o último), el foco pasa al otro botón del mismo paso.
        mover(ctx, k, k + d, (a) => (d < 0 ? (a === 0 ? `#ord-baja-${a}` : `#ord-sube-${a}`) : (a === ctx.estado.orden.length - 1 ? `#ord-sube-${a}` : `#ord-baja-${a}`)));
      },

      // Soltar un paso arrastrado sobre otro.
      soltar(b, ctx) {
        if (arrastrando === null) return;
        const de = arrastrando;
        arrastrando = null;
        mover(ctx, de, +b.dataset.k, (a) => `#ord-sube-${a}:not(:disabled), #ord-baja-${a}`);
      },

      comprobar(b, ctx) {
        const e = ctx.estado;
        e.comprobado = true;
        ctx.redibujar();
        enfocar('#ord-retro');
        if (hecho(e)) ctx.refrescarCabecera();
      },
    },
  });

  /* Arrastrar con el ratón (el botón de la acción «soltar» está en cada paso). */
  document.addEventListener('dragstart', (ev) => {
    const li = ev.target.closest && ev.target.closest('.ord-paso');
    if (!li) return;
    arrastrando = +li.dataset.k;
    ev.dataTransfer.setData('text/plain', String(arrastrando));
    ev.dataTransfer.effectAllowed = 'move';
    li.classList.add('arrastrado');
  });
  document.addEventListener('dragover', (ev) => {
    const li = ev.target.closest && ev.target.closest('.ord-paso');
    if (!li || arrastrando === null) return;
    ev.preventDefault();
    document.querySelectorAll('.ord-paso.encima').forEach((x) => x !== li && x.classList.remove('encima'));
    li.classList.add('encima');
  });
  document.addEventListener('drop', (ev) => {
    const li = ev.target.closest && ev.target.closest('.ord-paso');
    if (!li || arrastrando === null) return;
    ev.preventDefault();
    li.click();
  });
  document.addEventListener('dragend', () => {
    arrastrando = null;
    document.querySelectorAll('.ord-paso.arrastrado, .ord-paso.encima').forEach((x) => x.classList.remove('arrastrado', 'encima'));
  });
})();
