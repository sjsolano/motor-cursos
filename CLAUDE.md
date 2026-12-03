# Motor de cursos e-learning

## Qué es este proyecto

Una herramienta que convierte un **storyboard en hoja de cálculo** (.xlsx) en un **curso e-learning en HTML**.

El curso se monta combinando tres piezas:

1. **Contenido:** el storyboard del curso (`cursos/<id>/storyboard.xlsx`).
2. **Plantillas:** una por tipo de pantalla. Saben cómo se ve y cómo se comporta cada pantalla, pero no tienen textos.
3. **Tema:** los colores, la tipografía y el logo del cliente.

El objetivo es que un cambio del cliente se resuelva editando la hoja y volviendo a generar el curso, sin tocar código.

## Quién trabaja contigo

La persona que usa este proyecto **no es desarrolladora**. Es diseñadora de e-learning y está aprendiendo.

- Explica cada paso en español y con palabras sencillas. Si usas un término técnico, explícalo en una frase.
- Trabaja por etapas pequeñas. Al terminar cada una, di qué has hecho, qué archivos has creado o cambiado y cómo comprobarlo.
- **Pregunta antes de instalar** cualquier paquete o programa, y antes de borrar o sobrescribir archivos.
- Si algo falla, explica qué ha pasado y cómo lo vas a resolver antes de cambiar nada importante.
- Al terminar una etapa que funciona, propón guardar una versión con Git y explica qué significa.

## Alcance del MVP

Dentro:

- Leer el storyboard .xlsx y validarlo.
- Cinco tipos de pantalla: Portada, Texto con imagen, Pestañas, Acordeón y Test. La pantalla de Resultados se genera sola después del Test.
- Menú de módulos, navegación con anterior y siguiente, barra de progreso y bloqueo de la flecha siguiente hasta completar la actividad.
- Un tema: Indra.
- Salida: una carpeta con el curso que se abre con doble clic en `index.html`.

Fuera, para fases posteriores: locuciones con ElevenLabs y subtítulos, empaquetado SCORM, más tipos de pantalla, guardar el progreso del alumno y más temas.

## Estructura de carpetas

```
motor-cursos/
  CLAUDE.md
  package.json
  referencia/          Prototipo HTML del curso S-SDLC. Solo se consulta, no se edita.
  motor/               Código que lee la hoja, la valida y genera el curso.
  plantillas/          Un archivo por tipo de pantalla, más el marco común (cabecera, navegación, progreso).
  temas/indra/         tema.css con variables de color, tipografías y logo.
  cursos/<id>/         storyboard.xlsx e img/ con las imágenes del curso.
  salida/<id>/         Curso generado. Nunca se edita a mano: se borra y se vuelve a generar.
```

## El storyboard

El archivo tiene estas pestañas. Los nombres de pestañas y columnas son exactos.

**Curso** (columnas: Campo, Valor, Para qué sirve). Una fila por dato: ID del curso, Título, Cliente, Tema, Idioma, Nota mínima para aprobar, Título si aprueba, Texto si aprueba, Título si no aprueba, Texto si no aprueba.

**Módulos**: ID, Título, Descripción, Imagen, Texto alternativo.

**Pantallas**: ID, Módulo, Tipo, Título, Antetítulo, Texto, Imagen, Texto alternativo, Locución, Estado, Notas para el equipo.
- Tipo es uno de: Portada, Texto con imagen, Pestañas, Acordeón, Test.
- Estado es uno de: Borrador, En revisión, Aprobado.
- Notas para el equipo nunca se muestra en el curso.
- Locución se lee pero no se usa en el MVP.

**Elementos**: Pantalla, Orden, Título, Texto, Imagen, Texto alternativo. Una fila por pestaña o por apartado de acordeón. Pantalla es el ID de la pantalla a la que pertenece.

**Preguntas**: Pantalla, Nº, Enunciado, Opción A, Opción B, Opción C, Opción D, Correcta, Explicación. Correcta es una letra de la A a la D.

**Guía**: instrucciones para quien rellena la hoja. El motor la ignora.

## Reglas del código

- **Ningún texto del curso se escribe en el código.** Todo sale de la hoja. Los textos fijos de la interfaz (Siguiente, Menú, Comprobar…) van en un único archivo de textos de interfaz.
- **Las plantillas no conocen al cliente.** Los colores y las fuentes salen solo de variables CSS del tema.
- Usa HTML, CSS y JavaScript sin frameworks. El curso generado debe funcionar sin conexión y abriendo `index.html` directamente.
- Mantén las dependencias al mínimo. Para leer el .xlsx basta un paquete. Pregunta antes de añadir cualquier otro.
- **Validación:** antes de generar, revisa la hoja y da los errores en español, indicando pestaña, fila y columna. Por ejemplo: «Pantallas, fila 5: falta la imagen "chip.jpg" en cursos/S-SDLC/img». Errores que bloquean: tipo desconocido, ID repetido, pantalla de Elementos o Preguntas que no existe, imagen que no está en la carpeta, test sin preguntas, letra correcta que no tiene opción. Avisos que no bloquean: pantallas que no están Aprobadas, textos más largos que los límites de la pestaña Guía, imágenes sin texto alternativo.
- Usa el prototipo de `referencia/` como modelo de diseño y comportamiento de cada pantalla. Copia su estilo, no su estructura: allí el contenido está dentro del código, y aquí debe venir de la hoja.

## Diseño adaptable (responsive)

**Todas las plantillas, las que existen y las nuevas, deben ser adaptables.** El curso funciona como una web, no como un lienzo fijo que se escala.

- El curso ocupa toda la ventana. El contenido tiene un ancho máximo (`--ancho-maximo`) y el fondo del tema rellena el resto.
- Tamaños de texto y espacios con las variables fluidas de `plantillas/marco.css` (`--texto`, `--titulo-pantalla`, `--relleno`, `--hueco`…). Usan `clamp()` con `rem`, así que nunca quedan demasiado pequeños y respetan el zoom. No uses tamaños fijos en píxeles para textos ni anchos de columna.
- Puntos de corte en `em`: `56em` (tableta vertical: columnas apiladas, imagen arriba y texto debajo, cabecera compacta con «Más opciones») y `30em` (móvil).
- Ampliar al 200 % no puede ocultar contenido ni obligar a desplazarse en horizontal (WCAG 1.4.4 y 1.4.10). El desplazamiento vertical sí está permitido.
- Antes de dar por buena una plantilla, pruébala en 1920×1080, 1280×720, 1024×768, 768×1024, 390×844 y 640×360 (equivale a 1280×720 con zoom al 200 %).

## Accesibilidad (base para llegar a WCAG 2.2 AA)

- Todos los controles son botones o enlaces reales, con nombre accesible.
- Todo se puede usar con teclado y el foco siempre es visible.
- Pestañas y acordeón usan los roles y atributos ARIA correspondientes.
- Al cambiar de pantalla, el foco va al título de la pantalla.
- Las imágenes con texto alternativo lo llevan en `alt`. Si está vacío, la imagen es decorativa (`alt=""`).
- El idioma del documento sale de la pestaña Curso.
- Las animaciones respetan `prefers-reduced-motion`.

## Comandos

Cuando existan, documenta aquí los comandos. La idea es:

- `npm run generar -- S-SDLC`: valida la hoja y, si no hay errores, borra y vuelve a crear `salida/S-SDLC/` (index.html, tema/, css/, js/, img/ y curso.json). **Ya funciona.** El curso se abre con doble clic en `salida/S-SDLC/index.html`.
- `npm run validar -- S-SDLC`: solo valida la hoja. **Ya funciona.** Muestra errores y avisos y, si no hay errores, guarda los datos del curso en `salida/S-SDLC/curso.json`.

- `npm run empaquetar -- S-SDLC`: genera el curso, añade `imsmanifest.xml` (SCORM 1.2, con el ID, el título y la nota mínima de la pestaña Curso) y crea `salida/S-SDLC.zip`, listo para subir a Moodle como «Paquete SCORM». **Ya funciona.** No usa paquetes externos: el .zip lo crea `motor/zip.js` con lo que trae Node.

`cursos/PRUEBA-ERRORES/` es una copia del storyboard con cuatro errores puestos a propósito (imagen que no existe, ID repetido, tipo mal escrito y pregunta sin letra correcta). Sirve para comprobar que el validador los detecta: `npm run validar -- PRUEBA-ERRORES`. No se corrige.

Cómo está montado el curso generado:
- `plantillas/marco.js` y `marco.css`: página adaptable, cabecera (con menú «Más opciones» en pantallas estrechas), menú de módulos, navegación, progreso y barra lateral. También ofrece `Motor.registrar()` para las plantillas.
- `plantillas/<clave>.js` y `<clave>.css`: una plantilla por tipo de pantalla (portada, texto-imagen, pestanas, acordeon y test). Si un tipo no tiene plantilla, se usa `pendiente.js` (tarjeta provisional).
- `plantillas/resultados.js` y `.css`: la pantalla de Resultados. No es un tipo del storyboard: la muestra el Test al terminar. El generador la incluye siempre que el curso tenga un Test (lista `ACOMPANANTES` de `motor/generar.js`).
- Pestañas, Acordeón y Test bloquean Siguiente hasta ver todas las pestañas, abrir todos los apartados o responder todas las preguntas.
- `plantillas/textos-interfaz.json`: todos los textos fijos de la interfaz, por idioma.
- `plantillas/index.html`: la página base; el generador rellena idioma, título y scripts.
- Los datos van en `js/datos.js` (`window.CURSO`) y no en un .json, para que funcione abriendo el archivo sin servidor.
- `temas/indra/`: `tema.css` (variables de color y tipografía), `fuentes/` (For Future Sans extraída del prototipo) `logo.svg` (versión normal, para fondos claros) y `logo-white.svg` (versión oficial en blanco, para fondos oscuros como la portada). El generador los pasa a las plantillas como `tema.logo` y `tema.logoBlanco`.

Comunicación con el LMS (SCORM):
- `plantillas/lms.js` busca el API del LMS (`API` en SCORM 1.2, `API_1484_11` en 2004) y ofrece `window.LMS` con funciones sencillas (iniciar, guardar, resultado, completado, terminar). Cada versión tiene su «traductor» de campos; el de 2004 está preparado pero aún no se empaqueta. Sin LMS (doble clic) no hace nada y el curso funciona igual.
- `marco.js` guarda en `suspend_data` las pantallas hechas y el estado de cada actividad (incluidas las respuestas del test), usando los ID de pantalla de la hoja, y en `lesson_location` la última pantalla. Al volver pregunta «¿Quieres continuar donde lo dejaste?». Salir guarda, envía el tiempo de la sesión y cierra la sesión; si se cierra la ventana sin Salir, se hace lo mismo.
- Estado: «incomplete» al empezar; el Test envía la nota (0-100) y «passed» o «failed» según la nota mínima. Un curso sin test se marca «completed» al ver todas las pantallas.
- `motor/scorm.js`: manifiestos. Para SCORM 2004, añadir allí su manifiesto.

Código del validador: `motor/reglas.js` (tipos, estados y límites de texto de la Guía), `motor/storyboard.js` (lee y revisa la hoja y monta el objeto del curso) y `motor/validar.js` (el comando).
