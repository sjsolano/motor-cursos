/* Plantilla: Vídeo con imagen
   Columna izquierda con el título y una imagen relacionada; a la derecha, el
   reproductor de la plantilla Vídeo (mismas reglas), sin portada previa y con el
   vídeo entero, sin recortes. */
(function () {
  const { esc, t, imagen } = Motor;
  const base = Motor.plantilla('video');

  Motor.registrar('video-lateral', {
    ...base,

    html(p, ctx) {
      base.completa(ctx.estado);          // prepara el estado si es la primera vez
      ctx.estado.fase = 'reproduccion';   // aquí no hay portada
      return `<div class="zona vl-zona">
        <div class="vl-lateral">
          <div class="caja principal vl-titulo">
            ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
            <h2>${esc(p.titulo)}</h2>
          </div>
          ${p.imagen ? `<div class="caja vl-imagen">${imagen(p.imagen)}</div>` : ''}
        </div>
        ${p.archivo ? base.reproductor({ ...p, imagen: null }, ctx) : `<p class="video-error">${esc(t('videoError'))}</p>`}
      </div>`;
    },
  });
})();
