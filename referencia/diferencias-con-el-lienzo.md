# Diferencias de diseño: plantillas del motor frente al lienzo

Fecha: 9 de diciembre de 2026. Es una **lista para decidir**: todavía no se ha cambiado nada.
Se ha comparado cada plantilla anterior a esta tanda con su pantalla de `referencia/lienzo/`
(estructura, jerarquía, elementos y estados; los colores no cuentan, porque el tema los cambia).
Impacto: **alto** = se nota a primera vista; **medio** = cambia la composición o falta un elemento;
**bajo** = detalle.

## Alto

- **Portada.** Lienzo: dos columnas (tarjeta con logo, «Curso online», título y Comenzar, a un lado;
  imagen y aviso de locución destacado con icono y botón de accesibilidad, al otro). Motor: imagen a
  toda la pantalla con una tarjeta esmerilada; el aviso de locución sale como un párrafo más del Texto
  y no hay botón de opciones de accesibilidad.

## Medio

- **Menú de módulos.** Lienzo: tarjetas de 3 en 3 con flechas para ver más módulos, contador
  «1 de 6 módulos completado», estados Visto / Disponible / Bloqueado y una imagen del curso junto al
  título. Motor: todas las tarjetas en una sola fila (una columna por módulo), sin flechas, sin contador
  y sin imagen en la cabecera.
- **Datos clave.** Lienzo: título, texto e imagen opcional en una columna a la izquierda (4/12) y las
  tarjetas a la derecha (8/12), con la cifra muy grande. Motor: título arriba, tarjetas debajo e imagen
  como columna aparte a la derecha.
- **Comparador.** Lienzo: título a la izquierda (4/12), comparador a la derecha (8/12), leyenda con cada
  extremo «visto / pendiente» y pista de teclado; los puntos llevan icono. Motor: título arriba y el
  comparador a todo el ancho; solo un contador «n de 2 extremos».
- **Hotspots.** Lienzo: imagen a la izquierda (8/12) y explicación a la derecha (4/12); el detalle es una
  ventana flotante sobre la imagen con la etiqueta «Punto 3»; bajo el contador hay una lista de los
  puntos con su estado. Motor: texto a la izquierda e imagen a la derecha (al revés); el detalle sale
  debajo del texto y no hay lista de puntos.
- **Texto con imagen.** Lienzo: entradilla, párrafo y **lista de puntos con viñeta**. Motor: solo
  párrafos (no hay forma de escribir una lista) y el texto queda pegado abajo.
- **Presentación del curso** (pantalla 03 del lienzo: texto, caja «¿Cómo hacer el curso?», imagen
  vertical y botón Siguiente en la pantalla). No existe como tipo del motor.

## Bajo

- **Pestañas.** Lienzo: texto con lista de puntos (7/12) y una zona de imagen o icono (5/12) siempre
  presente. Motor: sin lista de puntos; imagen solo si la hoja la trae.
- **Acordeón.** Lienzo: numeración «01», «02»…; el apartado abierto lleva un párrafo y una línea
  pequeña «Ejemplo: …». Motor: «1», «2»…; sin línea de ejemplo (en cambio permite una imagen por
  apartado, que el lienzo no tiene).
- **Flip cards.** Lienzo: el reverso lleva una etiqueta pequeña sobre el título (por ejemplo «Cómo
  prevenirlo») y siempre hay 4 tarjetas por fila. Motor: sin etiqueta en el reverso y el número de
  columnas depende de cuántas tarjetas haya.
- **Arrastrar.** Lienzo: cada zona muestra un contador («1 tarea», «0 tareas»). Motor: zonas numeradas
  sin contador.
- **Rosco.** Lienzo: marcador grande de aciertos, «1 fallo · 5 por jugar» y leyenda de colores
  (acertada, fallada, pasada, pendiente). Motor: solo «aciertos de N», sin fallos, sin pendientes y sin
  leyenda.
- **Verdadero o falso.** Lienzo: las opciones son un grupo de radio y la parte izquierda muestra
  «Afirmación 2 de 5». Motor: botones con `aria-pressed` y el contador va en otro sitio (el resultado
  para quien usa la pantalla es parecido; solo cambia el rol).
- **Resultados.** Lienzo: la cifra grande es la de aciertos («10 /12»), la barra marca «Mínimo para
  superar el curso: 9» y los botones son Revisar / Continuar. Motor: la cifra grande es el porcentaje,
  los aciertos van debajo y los botones cambian según se apruebe o no (Volver al menú / Repetir).
- **Proceso.** Sin diferencias relevantes.
- **Test, Opción múltiple, Separador de capítulo, Resumen del capítulo y Vídeo.** Sin diferencias
  relevantes (se hicieron desde el lienzo). Una diferencia buscada: el Separador ya no muestra la
  duración que sí aparece en el lienzo.

## Fuera de esta lista

El lienzo tiene más pantallas que el motor no tiene como tipo (flujos, gráficos, escenas, personajes,
imágenes para revelar, tarjetas de detalle, expresiones, pantalla base).
