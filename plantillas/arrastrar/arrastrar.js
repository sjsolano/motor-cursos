/* Plantilla: Arrastrar
   Tareas que se colocan en su zona (las zonas salen de la columna Categoría).
   Se pueden arrastrar con el ratón o, con teclado y en pantallas táctiles,
   pulsar una tarea y después la zona. Una tarea ya colocada se puede volver a
   seleccionar para moverla. Con todas colocadas se pulsa Comprobar: las mal
   colocadas se marcan y hay que moverlas y volver a comprobar.
   La flecha Siguiente se desbloquea cuando todas están en su sitio. */
(function () {
  const { esc, t, icono, nodos, enfocar } = Motor;

  function preparar(e) {
    if (!e.lugar) Object.assign(e, { lugar: {}, sel: null, comprobado: false });
    return e;
  }
  const colocada = (e, i) => e.lugar[i] !== undefined;
  const bien = (e, p, i) => colocada(e, i) && p.categorias[e.lugar[i]] === p.elementos[i].categoria;
  const aciertos = (e, p) => p.elementos.filter((x, i) => bien(e, p, i)).length;

  function tarea(p, e, i) {
    const enZona = colocada(e, i);
    const mal = e.comprobado && enZona && !bien(e, p, i);
    const ok = e.comprobado && enZona && !mal;
    let nombre = p.elementos[i].titulo;
    if (enZona) nombre = t('tareaEn', { tarea: nombre, zona: p.categorias[e.lugar[i]] });
    if (mal) nombre += `, ${t('tareaIncorrecta')}`;
    return `<li><button id="tarea-${i}" class="tarea${enZona ? ' colocada' : ''}${mal ? ' mal' : ''}${ok ? ' bien' : ''}"
        draggable="true" data-accion="elegir" data-i="${i}" aria-pressed="${e.sel === i}" aria-label="${esc(nombre)}">
      ${icono('agarre', 18)}<span class="tarea-texto">${esc(p.elementos[i].titulo)}</span>${mal ? icono('x', 18, 2) : ok ? icono('ok', 18, 2) : ''}
    </button></li>`;
  }

  function retro(p, e) {
    if (!e.comprobado) return '';
    const total = p.elementos.length;
    const n = aciertos(e, p);
    const todo = n === total;
    return `<div id="retro-arrastrar" class="retro-arrastrar${todo ? '' : ' mal'}" role="status" tabindex="-1">
      <span class="retro-icono" aria-hidden="true">${icono(todo ? 'ok' : 're', 20, 2)}</span>
      <p><b>${esc(t(todo ? 'arrastrarBien' : 'arrastrarCasi'))}</b> ${esc(todo ? t('arrastrarBienNota') : t('arrastrarCasiNota', { n, total }))}</p>
    </div>`;
  }

  // Selecciona o deselecciona una tarea sin redibujar (así el arrastre no se corta).
  function marcar(e, i) {
    e.sel = i;
    document.querySelectorAll('.tarea').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
    const raiz = document.querySelector('.arrastrar');
    if (raiz) raiz.classList.toggle('eligiendo', i !== null);
  }

  function colocar(z, ctx) {
    const e = preparar(ctx.estado);
    const p = ctx.pantalla();
    if (e.sel === null) { ctx.aviso(t('primeroSelecciona')); return; }
    const i = e.sel;
    e.lugar[i] = z;
    e.sel = null;
    e.comprobado = false;
    ctx.redibujar();
    ctx.aviso(t('tareaColocada', { tarea: p.elementos[i].titulo, zona: p.categorias[z] }));
    // El foco va a la siguiente tarea por colocar, o a Comprobar si ya no quedan.
    enfocar(document.querySelector('.arrastrar-banco .tarea') || document.querySelector('[data-accion=comprobar]') || `#tarea-${i}`);
  }

  Motor.registrar('arrastrar', {
    completa(estado, p) {
      const e = preparar(estado);
      return e.comprobado && aciertos(e, p) === p.elementos.length;
    },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      const indices = p.elementos.map((x, i) => i);
      const banco = indices.filter((i) => !colocada(e, i));
      const hecho = e.comprobado && aciertos(e, p) === p.elementos.length;
      return `<div class="zona arrastrar${e.sel !== null ? ' eligiendo' : ''}">
        <div class="arrastrar-lateral">
          <div class="arrastrar-titulos">${nodos(0)}
            ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
            <h2>${esc(p.titulo)}</h2>
          </div>
          ${p.texto ? `<p class="entradilla">${esc(p.texto)}</p>` : ''}
          <ul class="arrastrar-banco" role="list" aria-label="${esc(t('tareasPorClasificar'))}">
            ${banco.map((i) => tarea(p, e, i)).join('') || `<li class="arrastrar-vacio">${esc(t('todasColocadas'))}</li>`}
          </ul>
          <span class="arrastrar-hueco"></span>
          ${retro(p, e)}
          ${hecho ? '' : `<div><button class="boton blanco" data-accion="comprobar" aria-disabled="${banco.length ? 'true' : 'false'}">${esc(t('comprobar'))}</button></div>`}
        </div>
        <div class="arrastrar-zonas">
          ${p.categorias.map((z, zi) => `<div class="caja principal destino" data-accion="colocar" data-z="${zi}">
            <button class="destino-boton" data-accion="colocar" data-z="${zi}" aria-label="${esc(t('colocarEn', { zona: z }))}">
              <span class="destino-numero" aria-hidden="true">${zi + 1}</span><span>${esc(z)}</span>
            </button>
            <ul class="destino-area" role="list" aria-label="${esc(z)}">
              ${indices.filter((i) => e.lugar[i] === zi).map((i) => tarea(p, e, i)).join('') || `<li class="destino-vacio" aria-hidden="true">${esc(t('sueltaAqui'))}</li>`}
            </ul>
          </div>`).join('')}
        </div>
      </div>`;
    },

    acciones: {
      elegir(b, ctx) {
        const e = preparar(ctx.estado);
        const i = +b.dataset.i;
        if (e.sel === i) { marcar(e, null); return; }
        marcar(e, i);
        ctx.aviso(t('tareaElegida', { tarea: ctx.pantalla().elementos[i].titulo }));
      },

      colocar(b, ctx) { colocar(+b.dataset.z, ctx); },

      comprobar(b, ctx) {
        const e = preparar(ctx.estado);
        const p = ctx.pantalla();
        if (p.elementos.some((x, i) => !colocada(e, i))) { ctx.aviso(t('colocaTodas')); return; }
        e.comprobado = true;
        ctx.redibujar();
        enfocar('#retro-arrastrar');
        if (aciertos(e, p) === p.elementos.length) ctx.refrescarCabecera();
      },
    },
  });

  /* Arrastrar con el ratón. Se reutilizan las mismas acciones de pulsar:
     al empezar a arrastrar se selecciona la tarea y al soltar se pulsa la zona. */
  document.addEventListener('dragstart', (ev) => {
    const b = ev.target.closest && ev.target.closest('.arrastrar .tarea');
    if (!b) return;
    ev.dataTransfer.setData('text/plain', b.dataset.i);
    ev.dataTransfer.effectAllowed = 'move';
    if (b.getAttribute('aria-pressed') !== 'true') b.click();
  });
  document.addEventListener('dragover', (ev) => {
    const z = ev.target.closest && ev.target.closest('.arrastrar .destino');
    if (!z) return;
    ev.preventDefault();
    document.querySelectorAll('.destino.encima').forEach((d) => d !== z && d.classList.remove('encima'));
    z.classList.add('encima');
  });
  document.addEventListener('dragleave', (ev) => {
    const z = ev.target.closest && ev.target.closest('.arrastrar .destino');
    if (z && !z.contains(ev.relatedTarget)) z.classList.remove('encima');
  });
  document.addEventListener('drop', (ev) => {
    const z = ev.target.closest && ev.target.closest('.arrastrar .destino');
    if (!z) return;
    ev.preventDefault();
    z.classList.remove('encima');
    z.querySelector('.destino-boton').click();
  });
})();
