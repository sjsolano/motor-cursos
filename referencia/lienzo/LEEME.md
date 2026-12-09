# Referencia de diseño: lienzo «Plantilla e-learning – nueva propuesta de diseño»

Copia de las pantallas del lienzo de diseño (Índigo y coral), a 9 de diciembre de 2026.
Original: https://claude.ai/artifact/GqTP5oDku4hiDyV1dyJXwV

- Cada `*.dc.html` es una pantalla de 1280 × 720 **estática**: sirve como referencia de
  maquetación, jerarquía, estados y textos de ejemplo. No es código para copiar tal cual
  (usa un `support.js` del editor de diseño que no existe aquí).
- `canvas.json` tiene el título y el número de cada pantalla y su sección.
- Los colores están escritos en HEX de la paleta Índigo y coral. En el motor, las plantillas
  **solo usan variables del tema** (`temas/<cliente>/tema.css`): traduce cada color a su
  variable, nunca escribas un HEX en una plantilla.
- Las pantallas de «Recursos 2D · Personajes» y «Sistema de diseño» no son plantillas del motor.
