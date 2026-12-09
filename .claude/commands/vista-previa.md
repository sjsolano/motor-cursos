---
description: Genera la vista previa de un curso para que el cliente la revise
argument-hint: ID
allowed-tools: Bash(npm run vista-previa:*)
---
Ejecuta sin más: `npm run vista-previa -- $ARGUMENTS`

- Si termina bien, responde en dos líneas: dónde abrirla (`salida/$ARGUMENTS-vista-previa/index.html`, con doble clic) y cuántos avisos hay. No expliques los avisos salvo que te lo pida.
- Si hay errores, enséñalos tal cual (con pestaña, fila y columna) y para. No intentes corregir la hoja.
