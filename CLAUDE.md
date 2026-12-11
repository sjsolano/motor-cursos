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
- Veinticinco tipos de pantalla (ver la tabla de «El storyboard»). La pantalla de Resultados se genera sola después del Test o de la Opción múltiple.
- Menú de módulos, navegación con anterior y siguiente, barra de progreso y bloqueo de la flecha siguiente hasta completar la actividad.
- Un tema: Indra.
- Salida: una carpeta con el curso que se abre con doble clic en `index.html`.

Fuera, para fases posteriores: locuciones con ElevenLabs y subtítulos, SCORM 2004 y más temas.

## Estructura de carpetas

```
motor-cursos/
  CLAUDE.md
  package.json
  .claude/commands/    Comandos del equipo: /maquetar, /imagenes, /locuciones, /nuevo-curso, /vista-previa y /publicar.
  referencia/          Prototipo HTML del curso S-SDLC y lienzo/ con el diseño de todas las pantallas. Solo se consulta.
  motor/               Código que lee la hoja, la valida y genera el curso.
  plantillas/_comun/   Marco (cabecera, navegación, progreso), lms.js, index.html, textos-interfaz.json y storyboards/ (modelos de hoja).
  plantillas/<clave>/  Una carpeta por tipo de pantalla: <clave>.js y <clave>.css (también resultados/ y pendiente/).
  temas/indra/         tema.css con variables de color, tipografías y logo.
  cursos/<id>/         storyboard.xlsx, img/ con las imágenes y media/ con vídeos, subtítulos .vtt y documentos para descargar.
  salida/<id>/         Curso generado. Nunca se edita a mano: se borra y se vuelve a generar.
  salida/<id>-vista-previa/  Vista previa para el cliente. Nunca se empaqueta.
../Clientes/<Cliente>/Cursos/<Curso>/  Cursos de cliente (ver ../Clientes/LEEME.md): storyboard.xlsx, videos/, subtitulos/, imagenes/, audios/, documentos/ y entregas/.
```

**Referencia de diseño:** la de todas las pantallas está en `referencia/lienzo/`. Lee antes su `LEEME.md`.

## El storyboard

El archivo tiene estas pestañas. Los nombres de pestañas y columnas son exactos. **Las columnas se leen siempre por su nombre, nunca por su posición**: el orden puede cambiar entre versiones de la hoja (por ejemplo, en Elementos, Imagen y Texto alternativo ya no son las últimas).

**Curso** (columnas: Campo, Valor, Para qué sirve). Una fila por dato: ID del curso, Título, Cliente, Tema, Idioma, Nota mínima para aprobar, Título si aprueba, Texto si aprueba, Título si no aprueba, Texto si no aprueba y, opcionales, Subtítulos al empezar («No» si los vídeos ya traen subtítulos incrustados; el botón CC sigue disponible) y Estilo de imagen (una frase que usa /imagenes: tipo de imagen, ambiente, colores, qué evitar). Ficha del curso (UNE 71362:2020), opcional pero el validador avisa si falta: Descripción, Objetivos (uno por línea), Destinatarios, Duración (45 min, 1 h 30 min o 90), Nivel (Básico, Intermedio o Avanzado), Palabras clave (separadas por comas), Autoría, Licencia y Versión. Van a los metadatos LOM de imsmanifest.xml (motor/scorm.js) y a la ventana «Sobre este curso» de la portada.

**Módulos**: ID, Título, Descripción, Imagen, Texto alternativo.

**Pantallas**: ID, Módulo, Tipo, Título, Antetítulo, Texto, Imagen, Texto alternativo, Locución, Estado, Notas para el equipo y, opcionales, Archivo, Subtítulos, Transcripción y Posición de imagen (Izquierda o Derecha, solo en Texto con imagen y Acordeón).
- Tipo es uno de los 25 tipos de la tabla de abajo.
- **Archivo, Subtítulos y Transcripción** (opcionales, solo obligatorias si el curso usa Vídeo): Archivo es el nombre de un archivo de `cursos/<id>/media/` (el vídeo en Vídeo; el resumen para descargar, opcional, en Resumen del capítulo); Subtítulos es un .vtt de esa carpeta; Transcripción es el texto (si falta, se usa el de los subtítulos). El .vtt se lee al validar y va dentro de `js/datos.js`, porque los navegadores no cargan archivos .vtt sueltos al abrir `index.html` con doble clic.
- Estado es uno de: Borrador, En revisión, Imagen propuesta, Aprobado. «Imagen propuesta» lo pone /imagenes en las pantallas a las que ha puesto imagen, para que alguien la revise y la pase a Aprobado.
- Texto alternativo: «decorativa» marca una imagen decorativa a propósito (sale con `alt=""` y no se avisa). En Hotspots no vale.
- Notas para el equipo nunca se muestra en el curso.
- Locución se lee pero no se usa en el MVP.

**Elementos**: Pantalla, Orden, Título, Texto, Texto breve, Dato, Icono, Categoría, Posición X, Posición Y, Imagen, Texto alternativo. Una fila por elemento (pestaña, apartado, fase, tarjeta, punto, tarea, palabra…). Pantalla es el ID de la pantalla a la que pertenece. Cada tipo usa solo algunas columnas:
- **Texto breve**: texto corto bajo cada fase de Proceso.
- **Dato**: la cifra en Datos clave, la etiqueta de cada lado en Comparador o la letra en Rosco.
- **Icono**: en Flip cards. Lista permitida: escudo, llave, ojo, error, candado, documento, usuario, nube, alerta, engranaje, hoja, personas, tendencia.
- **Categoría**: en Arrastrar, la zona correcta de la tarea (las zonas salen de las categorías, en el orden en que aparecen). En Rosco, «Empieza por» o «Contiene».
- **Posición X y Posición Y**: en Hotspots, dónde va el punto, en % (0 a 100) desde la izquierda y desde arriba de la imagen.
- Las columnas Texto breve, Dato, Icono, Categoría y Posición X/Y solo son obligatorias en la hoja si el curso usa un tipo que las necesita (así las hojas antiguas, como PRUEBA-ERRORES, siguen leyéndose).

**Preguntas**: Pantalla, Nº, Enunciado, Opción A, Opción B, Opción C, Opción D, Correcta, Explicación. La usan tres tipos:
- **Test**: de 2 a 4 opciones; Correcta es una letra de la A a la D.
- **Opción múltiple**: igual que Test, pero Correcta admite varias letras separadas por comas («A, C»). Se acierta marcando todas las correctas y ninguna más. Con una sola letra se muestra como respuesta única (bolitas); con varias, casillas cuadradas.
- **Verdadero o falso**: Enunciado es la afirmación, las opciones se dejan vacías y Correcta es «Verdadero» o «Falso».

**Guía**: instrucciones para quien rellena la hoja. El motor la ignora, pero sus reglas están copiadas en `motor/reglas.js`.

### Tipos de pantalla (pestaña Guía)

| Tipo | Clave (plantilla) | Qué usa de Elementos o Preguntas | Reglas y límites |
|---|---|---|---|
| Portada | portada | — | Título 70, Texto 120 (sale como aviso junto a la imagen, p. ej. la nota de locución). |
| Texto con imagen | texto-imagen | Pantallas: Posición de imagen (opcional). | Título 60, Texto 450. Una línea del Texto que empieza por «- » es un punto con viñeta. Posición de imagen: Izquierda (por defecto) o Derecha; otro valor = error. |
| Datos clave | datos-clave | Elementos: Dato (cifra), Título, Texto. Imagen lateral opcional en Pantallas. | 2 a 4 datos. Dato 6, Título 20, Texto 120. |
| Proceso | proceso | Elementos: Título (fase), Texto breve, Texto (detalle al pulsar). | 3 a 6 fases. Título 20, Texto breve 40, Texto 200. |
| Comparador | comparador | Elementos: fila 1 = izquierda, fila 2 = derecha. Dato (etiqueta), Título y Texto con un punto por línea. | **Exactamente 2 filas** (error). Título 40. 2 a 4 puntos de 80. |
| Pestañas | pestanas | Elementos: Título, Texto, Imagen. | 2 a 4 pestañas. Título 20, Texto 350. |
| Acordeón | acordeon | Elementos: Título, Texto. Imagen y Posición de imagen (opcional) en Pantallas. | 3 a 6 apartados. Título 50, Texto 300. |
| Hotspots | hotspots | Elementos: Título, Texto, Posición X, Posición Y. | **Imagen y texto alternativo obligatorios** (error). Posiciones de 0 a 100 (error). 2 a 6 puntos. Título 30, Texto 160. |
| Flip cards | flip-cards | Elementos: Icono, Título (anverso), Texto (reverso). | Icono de la lista (error). 2 a 4 tarjetas. Título 25, Texto 160. |
| Arrastrar | arrastrar | Elementos: Título (tarea), Categoría (zona correcta). | 4 a 9 tareas, 2 a 4 categorías. Tarea 40. |
| Rosco | rosco | Elementos: Dato (letra), Título (palabra), Texto (definición), Categoría. | Letra única y categoría «Empieza por» o «Contiene» (error); la palabra debe empezar por la letra o contenerla (error). 6 a 15 palabras. Definición 140. Se aceptan respuestas sin tildes ni mayúsculas. |
| Verdadero o falso | verdadero-falso | Preguntas: Enunciado, Correcta, Explicación. | Correcta «Verdadero» o «Falso» (error). 2 a 6 afirmaciones. Enunciado 150, Explicación 150. |
| Test | test | Preguntas: Enunciado, 2 a 4 opciones, Correcta (letra), Explicación. | Enunciado 150, Opción 90. Cuenta para la nota. |
| Separador de capítulo | separador-capitulo | — | Título 60, Antetítulo 30 (libre; si está vacío, «Capítulo X de Y» automático), Texto 200. El número de capítulo y la lista de pantallas salen de Módulos y Pantallas. Aviso si no es la primera pantalla de su módulo o si el módulo no tiene más pantallas. |
| Resumen del capítulo | resumen-capitulo | Elementos: Título (idea), Texto. Archivo opcional (descarga). | 2 a 6 ideas. Título de idea 40, Texto 120. Título 50, Texto 160. Si es la última del módulo, su botón pasa al capítulo siguiente. |
| Opción múltiple | opcion-multiple | Preguntas: Enunciado, 2 a 4 opciones, Correcta (una o varias letras), Explicación. | Enunciado 150, Opción 90. Letra no válida = error. Cuenta para la nota junto con el Test. |
| Vídeo | video | Pantallas: Imagen (portada), Archivo (obligatorio), Subtítulos, Transcripción. | Archivo obligatorio y con extensión de vídeo (error). Siguiente se desbloquea al ver el 90 %; no se puede adelantar más de lo visto (en la vista previa sí). Título 70, Texto 200. |
| Caso práctico | caso-practico | Elementos: Título (decisión), Texto (consecuencia), Categoría (Correcta o Incorrecta). Una fila opcional con Categoría «Pregunta» lleva la pregunta en el Título (si no hay, «¿Qué haces?»). Imagen opcional en Pantallas. | 2 a 3 decisiones y **exactamente una Correcta** (error). El Texto de la pantalla es solo la situación. Decisión 120, consecuencia 250, pregunta 80, Texto 450. Siguiente se desbloquea al elegir la correcta o ver todas. |
| Ordenar pasos | ordenar | Elementos: Título (paso), Texto (detalle, opcional). El orden de las filas es el orden correcto. | 3 a 8 pasos. Título 40, Texto 80. Arrastrar o botones subir/bajar. |
| Relacionar columnas | relacionar | Elementos: Título (concepto), Texto (definición). | 3 a 6 parejas. Concepto 30, definición 100. Se pulsa concepto y definición; las parejas comparten número. |
| Completar frases | completar | Elementos: Texto con huecos `[palabra]` o `[menor\|mínimo]`, Texto breve (pista, opcional). Fila con Categoría «Banco» = banco de palabras (su Título: palabras de más separadas por comas). | 3 a 8 frases; frase sin hueco o corchete sin cerrar = error. Sin tildes ni mayúsculas. Frase 200, pista 60. |
| Podcast | podcast | Pantallas: Imagen (portada, opcional), Archivo (audio, obligatorio), Subtítulos, Transcripción. Elementos (opcionales): Título (capítulo) y Dato (minuto de inicio, «3:40»). | Archivo con extensión de audio (.mp3, .m4a, .wav, .ogg, .aac; error). Capítulos en orden creciente de tiempo (error), 2 a 8, título 40. Título 70, Texto 200. Siguiente se desbloquea al escuchar el 90 % (se cuenta lo que suena, no los saltos). |
| Tarjetas con pop-up | tarjetas-popup | Elementos: Icono (opcional), Título, Texto breve (la tarjeta), Texto (el pop-up: primera línea = explicación, resto = puntos), Imagen (opcional). | 2 a 6 tarjetas. Título 30, Texto breve 60, Texto 400. Siguiente se desbloquea al abrirlas todas. |
| Vídeo con imagen | video-lateral | Pantallas: Imagen (columna lateral), Archivo (obligatorio), Subtítulos, Transcripción. | Como Vídeo, pero sin portada previa: título e imagen a la izquierda y el vídeo entero (sin recortes) a la derecha. El Texto no se muestra. Reutiliza `video` (lista `ACOMPANANTES`). Título 70. |
| Texto con tarjetas | texto-tarjetas | Elementos: Icono (opcional), Título, Texto. Imagen y Posición de imagen en Pantallas. | 2 a 4 tarjetas informativas, no se pulsan. Título 60, Texto 300; tarjeta: título 25, texto 90. |
| Resultados (automática) | resultados | No se añade en Pantallas: se genera después del Test. | Usa la nota mínima y los textos de Curso. La nota del curso suma todas las preguntas del Test y de la Opción múltiple. |

Los números son caracteres máximos recomendados (aviso, no bloquea) salvo donde dice «error». Un número de elementos fuera del rango recomendado es un aviso; una pantalla sin elementos o preguntas es un error.

**Al añadir un tipo de pantalla nuevo:** hay que ampliar el rango del desplegable de Tipo. En la hoja, la validación de datos de la columna Tipo (pestaña Pantallas) lee los nombres de la columna A de la pestaña Guía (`'Guía'!$A$2:$A$26`, 25 tipos). Si no se amplía el rango, el tipo nuevo no aparece en la lista. No se puede escribir la lista a mano: con tantos tipos pasa del límite de 255 caracteres de Excel.

## Reglas del código

- **Ningún texto del curso se escribe en el código.** Todo sale de la hoja. Los textos fijos de la interfaz (Siguiente, Menú, Comprobar…) van en un único archivo de textos de interfaz.
- **Las plantillas no conocen al cliente.** Los colores y las fuentes salen solo de variables CSS del tema. Lo que debe llamar la atención (progreso, estado actual y aciertos) usa `--color-acento` sobre fondos oscuros y `--color-acento-oscuro` sobre fondos claros; todo tema nuevo debe definir las dos (en Indra, el verde de la paleta secundaria del manual, con contraste AA comprobado).
- Usa HTML, CSS y JavaScript sin frameworks. El curso generado debe funcionar sin conexión y abriendo `index.html` directamente.
- Mantén las dependencias al mínimo. Para leer el .xlsx basta un paquete. Pregunta antes de añadir cualquier otro.
- **Validación:** antes de generar, revisa la hoja y da los errores en español, indicando pestaña, fila y columna. Por ejemplo: «Pantallas, fila 5: falta la imagen "chip.jpg" en cursos/S-SDLC/img». Errores que bloquean: tipo desconocido, ID repetido, pantalla de Elementos o Preguntas que no existe, imagen que no está en la carpeta, test sin preguntas, letra correcta que no tiene opción, y las reglas propias de cada tipo marcadas como «error» en la tabla de tipos. Avisos que no bloquean: pantallas que no están Aprobadas, textos más largos que los límites de la pestaña Guía, imágenes sin texto alternativo.
- Usa el prototipo de `referencia/` como modelo de diseño y comportamiento de cada pantalla. Copia su estilo, no su estructura: allí el contenido está dentro del código, y aquí debe venir de la hoja.

## Títulos y apariciones

- Todos los títulos de pantalla usan `--titulo-pantalla` (Portada usa `--titulo-portada` y el menú `--titulo-menu`). No pongas tamaños propios en una plantilla.
- Las tarjetas y puntos que deben entrar uno a uno llevan `data-aparece` (con el texto que los nombra, si no es su `h3`). El marco los muestra escalonados y, si suena la locución, cuando el audio los menciona (calculado por la posición de la palabra en la columna Locución). Si el audio se pausa, se silencia o termina, se ve todo; con `prefers-reduced-motion` no hay animación.

## Diseño adaptable (responsive)

**Todas las plantillas, las que existen y las nuevas, deben ser adaptables.** El curso funciona como una web, no como un lienzo fijo que se escala.

- El curso ocupa toda la ventana. El contenido tiene un ancho máximo (`--ancho-maximo`) y el fondo del tema rellena el resto.
- Tamaños de texto y espacios con las variables fluidas de `plantillas/_comun/marco.css` (`--texto`, `--titulo-pantalla`, `--relleno`, `--hueco`…). Usan `clamp()` con `rem`, así que nunca quedan demasiado pequeños y respetan el zoom. No uses tamaños fijos en píxeles para textos ni anchos de columna.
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

**Cursos de cliente (lo normal desde diciembre de 2026):** `/maquetar Cliente/Curso` hace todo el flujo sin preguntar rutas. Lee `../Clientes/<Cliente>/Cursos/<Curso>/storyboard.xlsx`, copia vídeos, subtítulos, audios, documentos e imágenes, añade «Estilo de imagen» si falta (y lo pide), valida, genera las locuciones, rellena las imágenes con `/imagenes` y deja la vista previa en `entregas/vista-previa/`. `/publicar Cliente/Curso` deja también el SCORM en `entregas/<ID>-SCORM.zip`.
- La carpeta del cliente es la buena. El motor trabaja sobre una **copia de trabajo** en `cursos/<ID>/` (ID = «ID del curso» de la hoja), que se rehace en cada comando, lleva un `origen.json` y no se guarda en Git (su `.gitignore` lo ignora todo: los vídeos pesan cientos de MB). Los vídeos se «copian» con enlaces duros: no ocupan el doble de disco.
- Correspondencia: `imagenes/` → `img/`; `videos/`, `subtitulos/`, `audios/` y `documentos/` → `media/`; `audios/locuciones/` ↔ `media/locuciones/` (las locuciones generadas vuelven al cliente).
- Todos los comandos `npm run` aceptan un ID (`S-SDLC`) o `"Cliente/Curso"` entre comillas. Código: `motor/clientes.js` (copia y entregas), `motor/maquetar.js`, `motor/imagenes.js` y `motor/hoja.js` (edita celdas del .xlsx sin paquetes, buscando columnas por nombre; antes de guardar deja `storyboard.copia.xlsx`).
- `npm run maquetar -- "Cliente/Curso" [--estilo "…"] [--vaciar-imagenes]`: prepara, copia y valida. `--vaciar-imagenes` quita Imagen y Texto alternativo de Pantallas y Módulos (imágenes provisionales).
- `npm run imagenes -- "Cliente/Curso" --lista | --aplicar propuesta.json`: la parte de la hoja de `/imagenes`. Huecos: pantallas con Imagen vacía cuyo tipo muestra imagen (no Hotspots), una sola portada común para todos los Vídeos y las imágenes de Módulos (menú). Las imágenes las busca Claude con Magnific: primero el banco de Freepik (40 créditos la gratuita) y, si nada encaja, las genera (unos 135). Se guardan en `imagenes/` del cliente y se apuntan en `imagenes/creditos-imagenes.md`.

**Flujo de trabajo sin cliente:** `/nuevo-curso ID tema` → rellenar `cursos/ID/storyboard.xlsx` y poner las imágenes en `img/` → `/vista-previa ID` para que el cliente comente por número de pantalla → corregir la hoja → `/publicar ID` (valida, genera, crea el SCORM, guarda la versión con Git y la sube a GitHub).

- `npm run nuevo-curso -- ID tema [modelo]`: crea `cursos/ID/` con `img/` y una copia de `plantillas/_comun/storyboards/<modelo>.xlsx` (por defecto `vacio`: solo cabeceras y la Guía) con el ID y el Tema rellenados. Avisa si el tema no existe y nunca sobrescribe un curso.
- `npm run vista-previa -- ID`: como generar, pero en `salida/ID-vista-previa/`, sin bloqueos de avance, sin LMS y con una etiqueta en una esquina con el ID y el estado de cada pantalla («Vista previa · P03 · Borrador»).
- `npm run generar -- S-SDLC`: valida la hoja y, si no hay errores, borra y vuelve a crear `salida/S-SDLC/` (index.html, tema/, css/, js/, img/ y curso.json). **Ya funciona.** El curso se abre con doble clic en `salida/S-SDLC/index.html`.
- `npm run validar -- S-SDLC`: solo valida la hoja. **Ya funciona.** Muestra errores y avisos y, si no hay errores, guarda los datos del curso en `salida/S-SDLC/curso.json`.

- `npm run locuciones -- ID [--solo P01,P02] [--forzar]`: lee la columna Locución y genera un MP3 por pantalla con ElevenLabs en `cursos/ID/media/locuciones/<pantalla>.mp3`. Solo regenera los que han cambiado de texto, voz o modelo (control en `control.json`). Usa `.env` (`ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`, `ELEVENLABS_MODEL`, por defecto `eleven_v4`), que Git nunca sube. Al generar el curso, las pantallas con MP3 reciben `audioLocucion`: el marco reproduce la locución al entrar en la pantalla (tras el primer clic del alumno), con botones de pausa y de silenciar (el silencio se recuerda); se para al cambiar de pantalla o al dar al play de un vídeo o podcast. Sin locución, no hay botones.
- `npm run empaquetar -- S-SDLC`: genera el curso, añade `imsmanifest.xml` (SCORM 1.2, con el ID, el título y la nota mínima de la pestaña Curso) y crea `salida/S-SDLC.zip`, listo para subir a Moodle como «Paquete SCORM». **Ya funciona.** No usa paquetes externos: el .zip lo crea `motor/zip.js` con lo que trae Node.

`cursos/PRUEBA-ERRORES/` es una copia del storyboard con cuatro errores puestos a propósito (imagen que no existe, ID repetido, tipo mal escrito y pregunta sin letra correcta). Sirve para comprobar que el validador los detecta: `npm run validar -- PRUEBA-ERRORES`. No se corrige.

Cómo está montado el curso generado:
- `plantillas/_comun/marco.js` y `marco.css`: página adaptable, cabecera (con menú «Más opciones» en pantallas estrechas), menú de módulos, navegación, progreso y barra lateral. También ofrece `Motor.registrar()` para las plantillas.
- `plantillas/<clave>/<clave>.js` y `<clave>.css`: una plantilla por tipo de pantalla (están hechos los 25 tipos). Una plantilla puede definir `puntuacion(estado, pantalla)` (cuenta para la nota; el marco suma las de todas las pantallas) y `montar(ctx)` (se llama justo después de dibujar la pantalla; lo usa Vídeo para conectar el reproductor). Si un tipo no tiene plantilla, se usa `pendiente/` (tarjeta provisional).
- `plantillas/resultados/`: la pantalla de Resultados. No es un tipo del storyboard: la muestra el Test al terminar. El generador la incluye siempre que el curso tenga un Test (lista `ACOMPANANTES` de `motor/generar.js`).
- Las pantallas con actividad bloquean Siguiente hasta completarla: ver todas las pestañas, fases o tarjetas, abrir todos los apartados o puntos, llegar a los dos extremos del Comparador, colocar bien todas las tareas de Arrastrar, responder todas las letras del Rosco y todas las afirmaciones o preguntas.
- `plantillas/_comun/textos-interfaz.json`: todos los textos fijos de la interfaz, por idioma.
- `plantillas/_comun/index.html`: la página base; el generador rellena idioma, título y scripts.
- Los datos van en `js/datos.js` (`window.CURSO`) y no en un .json, para que funcione abriendo el archivo sin servidor.
- `temas/indra/`: `tema.css` (variables de color y tipografía), `fuentes/` (For Future Sans extraída del prototipo) `logo.svg` (versión normal, para fondos claros) y `logo-white.svg` (versión oficial en blanco, para fondos oscuros como la portada). El generador los pasa a las plantillas como `tema.logo` y `tema.logoBlanco`.

Comunicación con el LMS (SCORM):
- `plantillas/_comun/lms.js` busca el API del LMS (`API` en SCORM 1.2, `API_1484_11` en 2004) y ofrece `window.LMS` con funciones sencillas (iniciar, guardar, resultado, completado, terminar). Cada versión tiene su «traductor» de campos; el de 2004 está preparado pero aún no se empaqueta. Sin LMS (doble clic) no hace nada y el curso funciona igual.
- `marco.js` guarda en `suspend_data` las pantallas hechas y el estado de cada actividad (incluidas las respuestas del test), usando los ID de pantalla de la hoja, y en `lesson_location` la última pantalla. Al volver pregunta «¿Quieres continuar donde lo dejaste?». Salir guarda, envía el tiempo de la sesión y cierra la sesión; si se cierra la ventana sin Salir, se hace lo mismo.
- Estado: «incomplete» al empezar; el Test envía la nota (0-100) y «passed» o «failed» según la nota mínima. Un curso sin test se marca «completed» al ver todas las pantallas.
- `motor/scorm.js`: manifiestos. Para SCORM 2004, añadir allí su manifiesto.

Los nombres de archivo se comparan en forma NFC (macOS guarda a veces «á» como «a» + tilde): así «3A El Cambio Climático.mp4» se encuentra aunque la hoja y el disco lo escriban distinto.

Código del validador: `motor/reglas.js` (los 25 tipos con sus reglas, listas permitidas y límites de la Guía), `motor/storyboard.js` (lee y revisa la hoja y monta el objeto del curso) y `motor/validar.js` (el comando).
