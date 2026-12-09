/* Plantilla: Portada
   Dos columnas, como en el lienzo:
   - Izquierda: tarjeta oscura con el logo en blanco del tema, antetítulo («Curso online»),
     título y botón Comenzar.
   - Derecha: la imagen de portada y, debajo, un recuadro con el aviso (el Texto de la
     hoja, por ejemplo la nota sobre la locución) con un icono de sonido.
   En pantallas estrechas las dos columnas se apilan. La imagen es decorativa (alt vacío). */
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
          <button class="boton blanco" data-accion="comenzar">${esc(t('comenzar'))} ${icono('r', 20)}</button>
        </div>
        ${p.imagen || textoAviso ? `<div class="portada-derecha">
          ${p.imagen ? `<div class="caja portada-imagen">${imagen({ archivo: p.imagen.archivo, alt: '' })}</div>` : ''}
          ${textoAviso ? `<div class="caja claro portada-aviso">
            <span class="portada-aviso-icono" aria-hidden="true">${icono('volumen', 22, 2)}</span>
            <div class="portada-aviso-texto">${parrafos(textoAviso)}</div>
          </div>` : ''}
        </div>` : ''}
      </div>
    </div>`;
  },
});
