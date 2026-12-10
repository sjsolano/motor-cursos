/* Plantilla: Texto con imagen
   Imagen (a la izquierda o a la derecha, según la columna Posición de imagen) y contenedor claro con antetítulo,
   título y texto, como la «Presentación» del prototipo. */
Motor.registrar('texto-imagen', {
  // El Texto de la hoja: un párrafo por línea. Una línea que empieza por «- » (o «• »)
  // es un punto con viñeta; varias seguidas forman una lista.
  cuerpo(texto) {
    const { esc } = Motor;
    const lineas = String(texto || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
    let html = '';
    let lista = [];
    const cerrar = () => {
      if (lista.length) html += `<ul class="ti-puntos" role="list">${lista.map((q) => `<li data-aparece><span class="ti-vineta" aria-hidden="true"></span><span>${esc(q)}</span></li>`).join('')}</ul>`;
      lista = [];
    };
    lineas.forEach((l) => {
      const m = l.match(/^[-•]\s+(.*)$/);
      if (m) lista.push(m[1]); else { cerrar(); html += `<p>${esc(l)}</p>`; }
    });
    cerrar();
    return html;
  },

  html(p) {
    const { esc, imagen, nodos } = Motor;
    return `<div class="zona${p.posicionImagen === 'derecha' ? ' ti-derecha' : ''}">
      ${p.imagen ? `<div class="caja ti-imagen">${imagen(p.imagen)}</div>` : ''}
      <div class="caja claro ti-texto">${nodos()}
        ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
        <h2>${esc(p.titulo)}</h2>
        <div class="ti-cuerpo">${this.cuerpo(p.texto)}</div>
      </div>
    </div>`;
  },
});
