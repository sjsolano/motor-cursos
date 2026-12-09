/* Plantilla: Texto con imagen
   Imagen a la izquierda y contenedor claro con antetítulo,
   título y texto, como la «Presentación» del prototipo. */
Motor.registrar('texto-imagen', {
  html(p) {
    const { esc, imagen, nodos, parrafos } = Motor;
    return `<div class="zona">
      ${p.imagen ? `<div class="caja ti-imagen">${imagen(p.imagen)}</div>` : ''}
      <div class="caja claro ti-texto">${nodos()}
        ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
        <h2>${esc(p.titulo)}</h2>
        <div class="ti-cuerpo">${parrafos(p.texto)}</div>
      </div>
    </div>`;
  },
});
