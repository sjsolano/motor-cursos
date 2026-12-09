---
description: Rellena las imágenes que faltan en el storyboard con el banco de imágenes de Freepik o generándolas con Magnific
argument-hint: Cliente/Curso (o ID)
allowed-tools: Bash(npm run imagenes:*), Bash(curl:*), Bash(sips:*), Bash(mkdir:*), Bash(ls:*)
---
Rellena las imágenes que faltan en el curso `$ARGUMENTS`. Usa Magnific (conector MCP): primero el banco de imágenes (más barato y más real) y, si no hay nada que encaje, una imagen generada.

## 1. Qué falta
`npm run imagenes -- "$ARGUMENTS" --lista`

- Si sale `FALTA_ESTILO`, pregunta a la persona por el estilo de imagen (una frase: tipo de imagen, ambiente, colores, qué evitar) y escríbelo con `npm run maquetar -- "$ARGUMENTS" --estilo "…"`. Luego vuelve a listar.
- Si no hay huecos, dilo y termina.
- Lee `cursos/<ID>/imagenes-pendientes.json`: cada hueco trae la pantalla, su tipo, título, texto, apartados, el formato recomendado, si es decorativa y el nombre de archivo que debe tener.

## 2. Saldo antes
Llama a `magnific_start` (o `account_balance`) y apunta los créditos disponibles.

## 3. Una imagen por hueco
Para cada hueco, en este orden:

1. **Banco de imágenes:** `stock_search` con `content_type: "photo"`, palabras clave en inglés sacadas del título y el texto de la pantalla y del Estilo de imagen, `orientation` según el formato (16:9 y 4:3 → landscape; 3:4 → portrait; 1:1 → square) y `ai_generated: "excluded"`. Prefiere las gratuitas (`premium: false`, 40 créditos) a las premium (150).
2. **Mira antes de elegir:** descarga la vista previa de las 2 o 3 mejores (`curl -s -o <scratchpad>/x.jpg <previewUrl>`) y ábrelas con Read. Vale si encaja con el contenido y con el estilo, **no tiene texto, logotipos ni marcas** y no se repite con otra imagen del curso.
3. **Si ninguna vale, genera:** `images_generate` con un prompt que describa la escena de esa pantalla más el Estilo de imagen tal cual, `aspectRatio` del formato y `mode: "auto"`. Espera con `creations_wait` y revisa el resultado con Read antes de darlo por bueno.
4. **Guarda el archivo** con el nombre que trae el hueco en la carpeta de imágenes que indica la lista (la del cliente, `imagenes/`): `curl -sL -o "<carpeta>/<archivo>" "<url>"` (`stock_download` da la URL del banco). Redúcela para que el curso pese poco: `sips -Z 1600 -s format jpeg "<carpeta>/<archivo>"`.
5. **Texto alternativo:** si el hueco no es decorativo, escribe una frase en español que describa lo que se ve y aporte al contenido (máx. 150 caracteres). Si es decorativo, el script pone «decorativa».

Las pantallas de Vídeo comparten una sola portada (hueco `videos`). Puedes lanzar varias búsquedas y generaciones a la vez.

## 4. Escribirlas en la hoja
Crea un JSON en el scratchpad con una entrada por imagen:
`[{"clave":"P04","archivo":"p04.jpg","alt":"…","origen":"stock|generada","fuente":"título y id de Freepik, o el prompt resumido","licencia":"Freepik gratuita|Freepik premium|Generada (Magnific)","creditos":40}]`
y ejecuta `npm run imagenes -- "$ARGUMENTS" --aplicar <ruta del JSON>`.
El script pone la imagen, el texto alternativo y el estado **«Imagen propuesta»** en esas pantallas, guarda una copia de la hoja anterior y apunta los créditos en `creditos-imagenes.md`.

## 5. Saldo después y resumen
Vuelve a mirar el saldo. Resume en pocas líneas: cuántas imágenes de stock y cuántas generadas, créditos gastados (antes − después) y que las pantallas quedan en «Imagen propuesta» hasta que alguien las revise y las pase a Aprobado.
