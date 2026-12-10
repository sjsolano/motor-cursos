/* Plantilla: Acordeón
   Columna izquierda con la imagen y un recuadro con antetítulo, título
   e instrucción. A la derecha, la lista de apartados desplegables.
   Solo hay un apartado abierto a la vez (como en el prototipo).
   La flecha Siguiente se desbloquea cuando se han abierto todos. */
(function () {
  const { esc, t, imagen, icono, nodos, parrafos, enfocar } = Motor;

  function preparar(estado) {
    if (!estado.abiertos) { estado.abiertos = []; estado.abierto = -1; }
    return estado;
  }

  Motor.registrar('acordeon', {
    completa(estado, p) { return preparar(estado).abiertos.length >= p.elementos.length; },

    html(p, ctx) {
      const e = preparar(ctx.estado);
      const total = p.elementos.length;
      return `<div class="zona${p.posicionImagen === 'derecha' ? ' acordeon-derecha' : ''}">
        <div class="caja acordeon-lateral">
          ${p.imagen ? imagen(p.imagen) : ''}
          <div class="caja principal acordeon-intro">
            ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
            <h2>${esc(p.titulo)}</h2>
            ${parrafos(p.texto, 'class="entradilla"')}
            <span class="pista">${icono('hand', 18)}${esc(t('abiertosDe', { n: e.abiertos.length, total }))}</span>
          </div>
        </div>
        <div class="caja claro acordeon-lista">${nodos()}
          <div class="acordeon-apartados">
            ${p.elementos.map((x, i) => {
              const abierto = e.abierto === i;
              const visto = e.abiertos.includes(i);
              return `<div data-aparece="${esc(x.titulo)}" class="apartado${abierto ? ' abierto' : ''}">
                <h3>
                  <button id="apartado-${i}" class="apartado-boton" aria-expanded="${abierto}" aria-controls="contenido-${i}" data-accion="apartado" data-i="${i}">
                    <span class="apartado-numero${visto ? ' visto' : ''}" aria-hidden="true">${visto && !abierto ? icono('ok', 18, 2) : i + 1}</span>
                    <span class="apartado-titulo">${esc(x.titulo)}</span>
                    ${visto && !abierto ? `<span class="solo-lectores">, ${esc(t('pestanaVista'))}</span>` : ''}
                    <span class="apartado-signo" aria-hidden="true">${icono(abierto ? 'menos' : 'mas1', 20)}</span>
                  </button>
                </h3>
                <div id="contenido-${i}" role="region" aria-labelledby="apartado-${i}" class="apartado-contenido emerge"${abierto ? '' : ' hidden'}>
                  ${parrafos(x.texto)}
                  ${x.imagen ? `<div class="caja apartado-imagen">${imagen(x.imagen)}</div>` : ''}
                </div>
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>`;
    },

    acciones: {
      apartado(b, ctx) {
        const e = preparar(ctx.estado);
        const total = ctx.pantalla().elementos.length;
        const i = +b.dataset.i;
        const antes = e.abiertos.length;
        e.abierto = e.abierto === i ? -1 : i;
        if (!e.abiertos.includes(i)) e.abiertos.push(i);
        ctx.redibujar();
        enfocar(`#apartado-${i}`);
        if (antes < total && e.abiertos.length === total) ctx.aviso(t('actividadCompletada'));
      },
    },

    teclado(ev) {
      // Flechas arriba/abajo, Inicio y Fin para moverse entre apartados (patrón ARIA opcional).
      if (!ev.target.classList || !ev.target.classList.contains('apartado-boton')) return;
      const botones = [...document.querySelectorAll('.apartado-boton')];
      const i = botones.indexOf(ev.target);
      const destino = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: botones.length - 1 }[ev.key];
      if (destino === undefined) return;
      ev.preventDefault();
      botones[(destino + botones.length) % botones.length].focus();
    },
  });
})();
