# Electrolingo

App web para aprender electrónica desde cero, en español, armando circuitos en una protoboard 3D.

**Ábrela aquí:** https://anidroid1184.github.io/electrolingo/

Desde el navegador del celular se puede instalar como app, y funciona sin internet.

## Qué hace

- **Ruta de clases:** seis clases con 21 paradas, de la ley de Ohm al primer oscilador.
- **Protoboard 3D:** colocas las piezas y ves pasar la corriente.
- **Simulación real:** si la resistencia es muy baja, el LED se quema.
- **Taller libre:** para armar y probar tus propios circuitos.

| Clase | Tema |
| --- | --- |
| 1 | Electricidad, ley de Ohm, protoboard y el primer LED |
| 2 | Circuitos en serie y en paralelo |
| 3 | Pulsador y potenciómetro |
| 4 | Condensador y tiempo RC |
| 5 | Cómo funciona el chip 555 |
| 6 | Un oscilador con el 555 que enciende y apaga un LED |

## Cómo está hecho

JavaScript puro y [three.js](https://threejs.org) 0.170.0 (licencia MIT, en `lib/`), sin compilación. El avance se guarda en el navegador.

| Archivo | Qué hace |
| --- | --- |
| `lessons.js` | Contenido de las lecciones |
| `circuit.js` | Protoboard y simulación del circuito en el tiempo; se puede probar sin navegador |
| `models.js`, `stage.js` | Piezas 3D, cámara y escenas |
| `main.js` | Ruta, lecciones y progreso |
| `sw.js`, `manifest.webmanifest` | Instalación y uso sin internet |

## Abrirla en tu equipo

```sh
git clone https://github.com/anidroid1184/electrolingo.git
cd electrolingo
npx http-server .
```

Cada push a `main` actualiza la página. Si cambias archivos de la app, sube también el número de la caché en `sw.js`; si no, quienes ya la instalaron seguirán viendo la versión anterior.

## Estado

Las seis clases están en línea. El contenido todavía necesita la revisión de un docente de electrónica.
