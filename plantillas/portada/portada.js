/* Plantilla: Portada
   Dos columnas, como en el lienzo:
   - Izquierda: tarjeta oscura con el logo en blanco del tema, antetítulo («Curso online»),
     título y botón Comenzar.
   - Derecha: la imagen de portada y, debajo, un recuadro con el aviso (el Texto de la
     hoja, por ejemplo la nota sobre la locución) con un icono de sonido.
   En pantallas estrechas las dos columnas se apilan. La imagen es decorativa (alt vacío).
   - «Sobre este curso» abre una ventana con la ficha del curso (pestaña Curso: descripción,
     objetivos, destinatarios, duración, nivel…), cómo se navega y las ayudas de accesibilidad.
     La pide la UNE 71362:2020. Es un <dialog> nativo: Escape lo cierra y el foco vuelve al botón. */
Motor.registrar('portada', {
  cabecera: false,
  html(p, ctx) {
    const { esc, t, imagen, icono, nodos, parrafos } = Motor;
    // La tarjeta es oscura: se usa la versión en blanco del logo (logo-white.svg).
    const logo = ctx.tema && ctx.tema.logoBlanco
      ? `<img class="portada-logo" src="${esc(ctx.tema.logoBlanco)}" alt="${esc(ctx.curso.cliente)}">`
      : '';
    const textoAviso = String(p.texto || '').trim();
    return `<div class="pantalla portada">
      <div class="portada-rejilla${p.imagen || textoAviso ? '' : ' sola'}">
        <div class="caja principal emerge portada-tarjeta">${nodos()}
          ${logo}
          <div class="portada-titulos">
            ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
            <h1>${esc(p.titulo)}</h1>
          </div>
          <div class="portada-botones">
            <button class="boton blanco" data-accion="comenzar">${esc(t('comenzar'))} ${icono('r', 20)}</button>
            <button class="boton portada-info-boton" data-accion="sobreCurso" aria-haspopup="dialog" aria-controls="portada-info">${esc(t('sobreEsteCurso'))}</button>
          </div>
        </div>
        ${p.imagen || textoAviso ? `<div class="portada-derecha">
          ${p.imagen ? `<div class="caja portada-imagen">${imagen({ archivo: p.imagen.archivo, alt: '' })}</div>` : ''}
          ${textoAviso ? `<div class="caja claro portada-aviso">
            <span class="portada-aviso-icono" aria-hidden="true">${icono('volumen', 22, 2)}</span>
            <div class="portada-aviso-texto">${parrafos(textoAviso)}</div>
          </div>` : ''}
        </div>` : ''}
      </div>
      ${fichaDelCurso(ctx)}
    </div>`;
  },
  montar() {
    const d = document.getElementById('portada-info');
    if (!d) return;
    // Al cerrar (botón, Escape o clic fuera), el foco vuelve al botón que la abrió.
    d.addEventListener('close', () => { const b = document.querySelector('.portada-info-boton'); if (b) b.focus(); });
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  },
  acciones: {
    sobreCurso() { const d = document.getElementById('portada-info'); if (d && !d.open) d.showModal(); },
    cerrarSobreCurso() { const d = document.getElementById('portada-info'); if (d && d.open) d.close(); },
  },
});

function fichaDelCurso(ctx) {
  const { esc, t, icono } = Motor;
  const f = ctx.curso.ficha || {};
  const pantallas = (window.CURSO && window.CURSO.pantallas) || [];
  const hayMedios = pantallas.some((p) => ['video', 'video-lateral', 'podcast'].includes(p.clave));
  const datos = [
    [t('duracion'), f.duracion], [t('nivel'), f.nivel], [t('destinatarios'), f.destinatarios],
    [t('version'), f.version], [t('autoria'), f.autoria], [t('licencia'), f.licencia],
  ].filter(([, v]) => v);
  return `<dialog class="portada-info claro" id="portada-info" aria-labelledby="portada-info-titulo">
    <div class="portada-info-cabeza">
      <h2 id="portada-info-titulo">${esc(t('sobreEsteCurso'))}</h2>
      <button class="portada-info-cerrar" data-accion="cerrarSobreCurso" aria-label="${esc(t('cerrarVentana'))}">${icono('x', 20, 2)}</button>
    </div>
    ${f.descripcion ? `<p>${esc(f.descripcion)}</p>` : ''}
    ${datos.length ? `<dl class="portada-info-datos">${datos.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    ${f.objetivos && f.objetivos.length ? `<h3>${esc(t('objetivos'))}</h3><ul>${f.objetivos.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
    <h3>${esc(t('comoSeNavega'))}</h3>
    <p>${esc(t('comoSeNavegaTexto'))}</p>
    <h3>${esc(t('ayudasAccesibilidad'))}</h3>
    <p>${esc(t('ayudasAccesibilidadTexto'))}${hayMedios ? ` ${esc(t('ayudasAccesibilidadMedios'))}` : ''}</p>
    <div class="portada-info-pie"><button class="boton" data-accion="cerrarSobreCurso">${esc(t('entendido'))}</button></div>
  </dialog>`;
}
