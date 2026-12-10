/* Plantilla: Texto con tarjetas
   Imagen a un lado y, al otro, título, texto y de 2 a 4 tarjetas informativas
   (icono opcional, título y texto). No hay nada que pulsar. */
Motor.registrar('texto-tarjetas', {
  html(p) {
    const { esc, imagen, icono, nodos, parrafos } = Motor;
    return `<div class="zona${p.posicionImagen === 'derecha' ? ' tt-derecha' : ''}">
      ${p.imagen ? `<div class="caja tt-imagen">${imagen(p.imagen)}</div>` : ''}
      <div class="caja claro tt-contenido">${nodos()}
        ${p.antetitulo ? `<span class="antetitulo">${esc(p.antetitulo)}</span>` : ''}
        <h2>${esc(p.titulo)}</h2>
        ${p.texto ? `<div class="tt-texto">${parrafos(p.texto)}</div>` : ''}
        <ul class="tt-tarjetas" role="list">
          ${p.elementos.map((x) => `<li class="caja principal tt-tarjeta" data-aparece>
            ${x.icono ? `<span aria-hidden="true">${icono(x.icono, 34)}</span>` : ''}
            <h3>${esc(x.titulo)}</h3>
            ${parrafos(x.texto)}
          </li>`).join('')}
        </ul>
      </div>
    </div>`;
  },
});
