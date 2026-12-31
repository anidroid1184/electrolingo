# Electrolingo

App web para aprender electrónica desde cero, en español y en 3D. Tiene seis clases:

1. Electricidad, ley de Ohm, componentes, protoboard y el primer LED.
2. Circuitos en serie y en paralelo.
3. Pulsador y potenciómetro.
4. Condensador y tiempo RC.
5. Cómo funciona el chip 555.
6. Un oscilador con el 555 que enciende y apaga un LED.

- `lessons.js`: contenido de las lecciones.
- `circuit.js`: protoboard y simulación del circuito en el tiempo (se puede probar sin navegador).
- `models.js` y `stage.js`: piezas 3D, cámara y escenas.
- `main.js`: ruta, lecciones y progreso (se guarda en el navegador).
- `sw.js` y `manifest.webmanifest`: permiten instalarla en el celular y usarla sin internet.

No necesita compilarse. Para probarla: `npx http-server .` y abrir la dirección que aparece.

Usa [three.js](https://threejs.org) 0.170.0 (licencia MIT, en `lib/`).
