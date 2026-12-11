/* Plantilla: Relacionar columnas
   Dos columnas: conceptos (Título) y definiciones (Texto, mezcladas). Se pulsa un
   concepto y después su definición (o al revés): las dos quedan unidas y comparten
   número, sin líneas. Pulsar una pareja unida la deshace. Con todas unidas se pulsa
   Comprobar: las incorrectas se marcan y se pueden deshacer y volver a unir.
   Siguiente se desbloquea cuando todas las parejas son correctas. */
(function () {
  const { esc, t, icono, nodos, parrafos, enfocar } = Motor;

  // Mezcla fija para cada pantalla que nunca deja todas las definiciones en su sitio.
  function mezclar(n, semilla) {
    let h = 2166136261;
    for (const c of String(semilla)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    const azar = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
    const a = Array.from({ length: n }, (x, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    // Ninguna definición queda frente a su concepto.
    for (let vuelta = 0; vuelta < 20 && a.some((v, i) => v === i); vuelta++) {
      a.forEach((v, i) => { if (v === i) { const j = (i + 1) % n; [a[i], a[j]] = [a[j], a[i]]; } });
    }
    return a;
  }

  function preparar(e, p) {
    if (!e.defs) Object.assign(e, { defs: mezclar(p.elementos.length, p.id), uniones: [], sel: null, comprobado: false });
    return e;
  }
  const numeroDe = (e, lado, i) => e.uniones.findIndex((u) => u[lado === 'c' ? 0 : 1] === i) + 1; // 0 = sin pareja
  const bien = (u) => u[0] === u[1];
  const aciertos = (e) => e.uniones.filter(bien).length;
  const hecho = (e, p) => e.comprobado && e.uniones.length === p.elementos.length && aciertos(e) === p.elementos.length;

  function boton(p, e, lado, i, texto) {
    const n = numeroDe(e, lado, i);
    const elegido = e.sel && e.sel.lado === lado && e.sel.i === i;
    const u = n ? e.uniones[n - 1] : null;
    const ok = e.comprobado && u && bien(u);
    const mal = e.comprobado && u && !bien(u);
    const estado = n ? `${t('parejaN', { n })}${ok ? `, ${t('parejaCorrecta')}` : mal ? `, ${t('parejaIncorrecta')}` : ''}` : t('sinPareja');
    const bloqueado = hecho(e, p);
    return `<button id="rel-${lado}-${i}" class="rel-item rel-${lado}${n ? ' unido' : ''}${elegido ? ' elegido' : ''}${ok ? ' bien' : ''}${mal ? ' mal' : ''}"
        data-accion="pulsar" data-lado="${lado}" data-i="${i}" aria-pressed="${n ? 'true' : String(!!elegido)}"
        aria-label="${esc(`${n ? `${n} ` : ''}${texto}, ${estado}`)}"${bloqueado ? ' disabled' : ''}>
      <span class="rel-marca${n ? '' : ' vacia'}" aria-hidden="true">${n || (elegido ? '?' : '')}</span>
      <span class="rel-texto">${esc(texto)}</span>
    </button>`;
  }

  function retro(e, p) {
    if (!e.comprobado) return '';
    const total = p.elementos.length;
    const n = aciertos(e);
    const todo = n === total;
    return `<div id="rel-retro" class="rel-retro${todo ? '' : ' mal'}" role="status" tabindex="-1">
      <span class="rel-retro-icono" aria-hidden="true">${icono(todo ? 'ok' : 're', 20, 2)}</span>
      <p><b>${esc(t(todo ? 'relacionarBien' : 'relacionarCasi'))}</b> ${esc(todo ? t('relacionarBienNota') : t('relacionarCasiNota', { n, total }))}</p>
    </div>`;
  }

  Motor.registrar('relacionar', {
    completa(estado, p) { return hecho(preparar(estado, p), p); },

    html(p, ctx) {
      const e = preparar(ctx.estado, p);
      const total = p.elementos.length;
      return `<div class="zona rel">
        <div class="caja principal rel-lateral">${nodos()}
          ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
          <h2>${esc(p.titulo)}</h2>
          ${parrafos(p.texto, 'class="entradilla"')}
          <span class="rel-hueco"></span>
          <p id="rel-cuenta" class="rel-cuenta">${esc(t('parejasDe', { n: e.uniones.length, total }))} · ${esc(t('deshacerPareja'))}</p>
          ${retro(e, p)}
          ${hecho(e, p) ? '' : `<div><button class="boton blanco" data-accion="comprobar" aria-disabled="${e.uniones.length === total ? 'false' : 'true'}">${esc(t('comprobar'))}</button></div>`}
        </div>
        <div class="rel-col rel-col-c">
          <h3 class="rel-cabeza">${esc(t('conceptos'))}</h3>
          ${p.elementos.map((x, i) => boton(p, e, 'c', i, x.titulo)).join('')}
        </div>
        <div class="rel-col rel-col-d">
          <h3 class="rel-cabeza">${esc(t('definiciones'))}</h3>
          ${e.defs.map((i) => boton(p, e, 'd', i, p.elementos[i].texto)).join('')}
        </div>
      </div>`;
    },

    acciones: {
      pulsar(b, ctx) {
        const e = preparar(ctx.estado, ctx.pantalla());
        const p = ctx.pantalla();
        const lado = b.dataset.lado;
        const i = +b.dataset.i;
        const texto = lado === 'c' ? p.elementos[i].titulo : p.elementos[i].texto;
        const n = numeroDe(e, lado, i);

        // Pulsar una pareja unida la deshace.
        if (n) {
          e.uniones.splice(n - 1, 1);
          e.sel = null;
          e.comprobado = false;
          ctx.redibujar();
          ctx.aviso(t('parejaDeshecha'));
          enfocar(`#rel-${lado}-${i}`);
          return;
        }
        // Mismo elemento: se deselecciona. Mismo lado: cambia la selección.
        if (e.sel && e.sel.lado === lado) {
          e.sel = e.sel.i === i ? null : { lado, i };
          ctx.redibujar();
          if (e.sel) ctx.aviso(t('seleccionadoElige', { texto }));
          enfocar(`#rel-${lado}-${i}`);
          return;
        }
        // Lado contrario: se unen.
        if (e.sel) {
          const c = lado === 'c' ? i : e.sel.i;
          const d = lado === 'd' ? i : e.sel.i;
          e.uniones.push([c, d]);
          e.sel = null;
          e.comprobado = false;
          ctx.redibujar();
          ctx.aviso(t('parejaHecha', { a: p.elementos[c].titulo, b: p.elementos[d].texto, n: e.uniones.length }));
          // El foco va al siguiente concepto sin pareja, o a Comprobar si ya están todas unidas.
          enfocar(p.elementos.map((x, k) => k).filter((k) => !numeroDe(e, 'c', k)).map((k) => `#rel-c-${k}`)[0] || '[data-accion=comprobar]');
          return;
        }
        e.sel = { lado, i };
        ctx.redibujar();
        ctx.aviso(t('seleccionadoElige', { texto }));
        enfocar(`#rel-${lado}-${i}`);
      },

      comprobar(b, ctx) {
        const e = preparar(ctx.estado, ctx.pantalla());
        if (e.uniones.length < ctx.pantalla().elementos.length) { ctx.aviso(t('unesTodas')); return; }
        e.comprobado = true;
        ctx.redibujar();
        enfocar('#rel-retro');
        if (hecho(e, ctx.pantalla())) ctx.refrescarCabecera();
      },
    },
  });
})();
