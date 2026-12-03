/* Plantilla: Portada
   Imagen de fondo a pantalla completa y tarjeta esmerilada con
   el logo en blanco del tema, antetítulo, título, texto y botón Comenzar. */
Motor.registrar('portada', {
  cabecera: false,
  html(p, ctx) {
    const { esc, t, imagen, icono, nodos, parrafos } = Motor;
    // La tarjeta es oscura: se usa la versión en blanco del logo (logo-white.svg).
    const logo = ctx.tema && ctx.tema.logoBlanco
      ? `<img class="portada-logo" src="${esc(ctx.tema.logoBlanco)}" alt="${esc(ctx.curso.cliente)}">`
      : '';
    return `<div class="portada-fondo">${imagen(p.imagen ? { archivo: p.imagen.archivo, alt: '' } : null)}</div>
    <div class="pantalla portada">
      <div class="caja esmerilado emerge portada-tarjeta">${nodos()}
        ${logo}
        ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
        <h1>${esc(p.titulo)}</h1>
        ${parrafos(p.texto, 'class="entradilla"')}
        <button class="boton blanco" data-accion="comenzar">${esc(t('comenzar'))} ${icono('r', 20)}</button>
      </div>
    </div>`;
  },
});
