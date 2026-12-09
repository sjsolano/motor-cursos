---
description: Valida, genera el curso final, crea el SCORM y guarda y sube la versión
argument-hint: ID
allowed-tools: Bash(npm run validar:*), Bash(npm run empaquetar:*), Bash(git add:*), Bash(git commit:*), Bash(git push:*), Bash(git status:*)
---
Ejecuta estos pasos en orden, sin más. Si uno falla, enseña su mensaje tal cual y para.

1. `npm run validar -- $ARGUMENTS`. Si hay errores, enséñalos con pestaña, fila y columna y para.
2. `npm run empaquetar -- $ARGUMENTS` (genera el curso final y crea `salida/$ARGUMENTS.zip`).
3. `git add cursos/$ARGUMENTS` y `git commit -m "Publicación de $ARGUMENTS"`. Si no hay cambios que guardar, sigue.
4. `git push` (si la rama no tiene destino, `git push -u origin HEAD`).

Al terminar responde en tres líneas: dónde está el SCORM, el título y la nota mínima que muestra el paso 2, y que la versión está guardada y subida a GitHub.
