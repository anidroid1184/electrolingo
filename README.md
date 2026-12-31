# Electrolingo

App web para aprender electrónica desde cero, en español y en 3D. La clase 1 cubre electricidad, ley de Ohm, componentes básicos, protoboard y el primer LED con su resistencia.

- `lessons.js`: contenido de las lecciones.
- `circuit.js`: protoboard y cálculo del circuito (se puede probar sin navegador).
- `models.js` y `stage.js`: piezas 3D, cámara y escenas.
- `main.js`: ruta, lecciones y progreso (se guarda en el navegador).
- `sw.js` y `manifest.webmanifest`: permiten instalarla en el celular y usarla sin internet.

No necesita compilarse. Para probarla: `npx http-server .` y abrir la dirección que aparece.

Usa [three.js](https://threejs.org) 0.170.0 (licencia MIT, en `lib/`).
