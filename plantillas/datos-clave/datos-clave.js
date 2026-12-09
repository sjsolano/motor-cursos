/* Plantilla: Datos clave
   Contenedor oscuro con antetítulo, título e introducción, y de 2 a 4 tarjetas
   con una cifra grande (Dato), lo que mide (Título) y una explicación (Texto).
   Imagen lateral opcional. No tiene actividad: Siguiente está libre. */
Motor.registrar('datos-clave', {
  html(p) {
    const { esc, imagen, nodos, parrafos } = Motor;
    return `<div class="zona">
      <div class="caja datos-caja">${nodos()}
        <div class="datos-cabeza">
          ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
          <h2>${esc(p.titulo)}</h2>
          ${parrafos(p.texto, 'class="entradilla"')}
        </div>
        <ul class="datos-lista" role="list" style="--datos:${p.elementos.length}" data-escalonado>
          ${p.elementos.map((e, i) => `<li class="caja dato ${i % 2 ? 'claro' : 'principal'}">
            <span class="dato-cifra">${esc(e.dato)}</span>
            <span class="dato-titulo">${esc(e.titulo)}</span>
            ${parrafos(e.texto, 'class="dato-texto"')}
          </li>`).join('')}
        </ul>
      </div>
      ${p.imagen ? `<div class="caja datos-imagen">${imagen(p.imagen)}</div>` : ''}
    </div>`;
  },
});
