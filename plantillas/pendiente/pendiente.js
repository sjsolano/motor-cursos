/* Plantilla provisional para los tipos de pantalla que todavía no existen.
   Muestra el tipo y el título, y deja pasar con Siguiente. */
Motor.registrar('pendiente', {
  html(p) {
    const { esc, t, nodos } = Motor;
    return `<div class="zona">
      <div class="caja claro pendiente">${nodos()}
        <span class="pendiente-etiqueta">${esc(t('plantillaPendiente', { tipo: p.tipo }))}</span>
        ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
        <h2>${esc(p.titulo)}</h2>
        <p class="entradilla">${esc(t('plantillaPendienteNota'))}</p>
      </div>
    </div>`;
  },
});
