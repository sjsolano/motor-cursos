---
description: Hace todo el flujo de un curso de cliente (hoja, recursos, locuciones, imágenes y vista previa en entregas/)
argument-hint: Cliente/Curso
allowed-tools: Bash(npm run maquetar:*), Bash(npm run locuciones:*), Bash(npm run imagenes:*), Bash(npm run vista-previa:*), Bash(npm run validar:*)
---
Maqueta el curso de cliente `$ARGUMENTS` (carpeta `../Clientes/<Cliente>/Cursos/<Curso>/`, ver `Clientes/LEEME.md`). No preguntes rutas: salen del argumento. Explica cada paso con una frase sencilla.

1. **Preparar:** `npm run maquetar -- "$ARGUMENTS"`. Copia la hoja, los vídeos, subtítulos, audios, documentos e imágenes a la copia de trabajo `cursos/<ID>/` y revisa la hoja.
   - Si la persona ha dicho que las imágenes de la hoja son provisionales, añade `--vaciar-imagenes` (quita Imagen y Texto alternativo de Pantallas y Módulos para que el paso 3 las rellene).
   - Si sale `FALTA_ESTILO`, pregunta por el «Estilo de imagen» (o usa el que haya dado en su mensaje) y repite el paso con `--estilo "…"`.
   - Si hay **errores**, enséñalos con pestaña, fila y columna y para. Los **avisos** no paran: guárdalos para el resumen.
2. **Locuciones:** `npm run locuciones -- "$ARGUMENTS"` (solo regenera las que cambian; se guardan también en `audios/locuciones/` del cliente). Si falta algo en `.env`, dilo y sigue sin locuciones.
3. **Imágenes:** sigue el comando `/imagenes` (`.claude/commands/imagenes.md`) con `$ARGUMENTS`.
4. **Vista previa:** `npm run vista-previa -- "$ARGUMENTS"`. Queda en `entregas/vista-previa/` del cliente (abrir `index.html` con doble clic).
5. **Resumen** en español sencillo:
   - Avisos, agrupados (estado de las pantallas, textos largos, número de elementos…), con una propuesta para resolver cada grupo sin cambiar el contenido.
   - Imágenes: cuántas del banco y cuántas generadas, y créditos de Magnific gastados.
   - Locuciones generadas y caracteres enviados a ElevenLabs.
   - Qué debe revisar la persona y dónde está la vista previa.

Para la versión final: `/publicar $ARGUMENTS` (deja también el SCORM en `entregas/`).
