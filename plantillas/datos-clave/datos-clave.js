/* Plantilla: Datos clave
   Contenedor oscuro con antetítulo, título e introducción, y de 2 a 4 tarjetas
   con una cifra grande (Dato), lo que mide (Título) y una explicación (Texto).
   Imagen lateral opcional. No tiene actividad: Siguiente está libre. */
Motor.registrar('datos-clave', {
  html(p) {
    const { esc, imagen, nodos, parrafos } = Motor;
    // Como en el lienzo: título, texto e imagen opcional en una columna a la izquierda
    // y las cifras a la derecha (de 3 en 3 como máximo por fila).
    const columnas = p.elementos.length <= 3 ? p.elementos.length : 2;
    return `<div class="zona">
      <div class="datos-lateral">
        <div class="caja datos-caja">${nodos()}
          <div class="datos-cabeza">
            ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
            <h2>${esc(p.titulo)}</h2>
            ${parrafos(p.texto, 'class="entradilla"')}
          </div>
        </div>
        ${p.imagen ? `<div class="caja datos-imagen">${imagen(p.imagen)}</div>` : ''}
      </div>
      <ul class="datos-lista" role="list" style="--datos:${columnas}" data-escalonado>
        ${p.elementos.map((e, i) => `<li class="caja dato ${i % 2 ? 'claro' : 'principal'}" data-aparece="${esc(e.titulo)}">
          <span class="dato-cifra">${esc(e.dato)}</span>
          <span class="dato-titulo">${esc(e.titulo)}</span>
          ${parrafos(e.texto, 'class="dato-texto"')}
        </li>`).join('')}
      </ul>
    </div>`;
  },
});
