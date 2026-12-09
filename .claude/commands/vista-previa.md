---
description: Genera la vista previa de un curso para que el cliente la revise
argument-hint: ID o Cliente/Curso
allowed-tools: Bash(npm run vista-previa:*)
---
Ejecuta sin más: `npm run vista-previa -- "$ARGUMENTS"` (vale un ID, `S-SDLC`, o un curso de cliente, `Indra/Sostenibilidad INAP`).

- Si termina bien, responde en dos líneas: dónde abrirla (`salida/<ID>-vista-previa/index.html` o, en un curso de cliente, `entregas/vista-previa/index.html` de su carpeta, con doble clic) y cuántos avisos hay. No expliques los avisos salvo que te lo pida.
- Si hay errores, enséñalos tal cual (con pestaña, fila y columna) y para. No intentes corregir la hoja.
