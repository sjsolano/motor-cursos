---
description: Genera las locuciones (un MP3 por pantalla) con ElevenLabs a partir de la columna Locución
argument-hint: ID [--solo P01,P02] [--forzar]
allowed-tools: Bash(npm run locuciones:*)
---
Ejecuta sin más: `npm run locuciones -- $ARGUMENTS`

- Solo regenera las locuciones cuyo texto ha cambiado. Con `--solo P01,P02` limita la prueba a esas pantallas; con `--forzar` las regenera todas.
- Si falta algo en `.env`, dile a la persona qué línea rellenar y para. No pidas ni escribas nunca la clave en el chat.
- Cuando termine, resume en dos líneas: cuántas se han generado y dónde están (`cursos/$ARGUMENTS/media/locuciones/`). Cada generación gasta caracteres del plan de ElevenLabs: dilo si fueron muchos.
