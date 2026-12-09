---
description: Valida, genera el curso final, crea el SCORM y guarda y sube la versión
argument-hint: ID o Cliente/Curso
allowed-tools: Bash(npm run validar:*), Bash(npm run empaquetar:*), Bash(git add:*), Bash(git commit:*), Bash(git push:*), Bash(git status:*)
---
Ejecuta estos pasos en orden, sin más. Si uno falla, enseña su mensaje tal cual y para. `$ARGUMENTS` puede ser un ID (`S-SDLC`) o un curso de cliente (`Indra/Sostenibilidad INAP`); ponlo siempre entre comillas.

1. `npm run validar -- "$ARGUMENTS"`. Si hay errores, enséñalos con pestaña, fila y columna y para.
2. `npm run empaquetar -- "$ARGUMENTS"` (genera el curso final y crea `salida/<ID>.zip`; en un curso de cliente lo deja también en su carpeta `entregas/<ID>-SCORM.zip`).
3. Solo si es un ID (sin «/»): `git add cursos/$ARGUMENTS` y `git commit -m "Publicación de $ARGUMENTS"`. Si no hay cambios que guardar, sigue. Un curso de cliente no se guarda en Git: vive en la carpeta Clientes/ (con vídeos de cientos de MB); sáltate este paso y el siguiente y dilo.
4. `git push` (si la rama no tiene destino, `git push -u origin HEAD`).

Al terminar responde en tres líneas: dónde está el SCORM, el título y la nota mínima que muestra el paso 2, y si la versión está guardada y subida a GitHub.
