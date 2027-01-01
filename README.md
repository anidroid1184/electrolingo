# Electrolingo

App web para aprender electrónica desde cero, en español, armando circuitos en una protoboard 3D.

**Ábrela aquí:** https://anidroid1184.github.io/electrolingo/

Desde el navegador del celular se puede instalar como app, y funciona sin internet.

![Portada de Electrolingo](docs/captura.jpg)

## Por qué existe

Empezar en electrónica suele exigir comprar piezas y entender teoría antes de ver algo funcionar. Electrolingo lo hace al revés: es para alguien que no sabe nada, y desde la primera clase arma circuitos en 3D, los ve encender y puede equivocarse sin dañar nada.

## Qué hace

- **Ruta de clases:** ocho clases con 30 paradas, de la ley de Ohm a una luz nocturna y un instrumento que se toca con sombras.
- **Protoboard 3D:** colocas las piezas y ves pasar la corriente.
- **Simulación:** calcula tensiones y corrientes; si la resistencia es muy baja, el LED se quema. Incluye voltímetro y sonido.
- **Práctica:** repaso de lo que fallaste, reto del día, preguntas contra el reloj y averías al azar para reparar.
- **Biblioteca:** glosario, fichas de piezas en 3D, calculadoras, lista para armarlo con piezas reales, seguridad y fuentes con enlaces.
- **Taller libre:** para armar tus propios circuitos, guardarlos y compartirlos con un enlace.
- **Perfil:** nivel, racha, insignias y un código para pasar el avance a otro equipo.

| Clase | Tema |
| --- | --- |
| 1 | Electricidad, ley de Ohm, protoboard y el primer LED |
| 2 | Circuitos en serie y en paralelo |
| 3 | Pulsador y potenciómetro |
| 4 | Condensador y tiempo RC |
| 5 | Cómo funciona el chip 555 |
| 6 | Un oscilador con el 555 que enciende y apaga un LED |
| 7 | Voltímetro, transistor, sensor de luz y una luz nocturna automática |
| 8 | Sonido: el 555 con parlante, un teremín de luz y un timbre |

## Recorrido

Cada parada de la ruta es una lección corta. Así se ven sus secciones:

<table>
<tr>
<td width="50%" valign="top"><img src="docs/ruta.jpg" alt="La ruta: las clases en orden, parada por parada"><br><b>La ruta</b><br>Las clases en orden, parada por parada.</td>
<td width="50%" valign="top"><img src="docs/ohm.jpg" alt="Lecciones con controles: mueves el voltaje y la resistencia, y la corriente cambia al instante"><br><b>Lecciones con controles</b><br>Mueves el voltaje y la resistencia, y la corriente cambia al instante.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/piezas.jpg" alt="Piezas de cerca: armas los colores de una resistencia hasta llegar a 470 Ω"><br><b>Piezas de cerca</b><br>Armas los colores de una resistencia hasta llegar a 470 Ω.</td>
<td width="50%" valign="top"><img src="docs/proto.jpg" alt="La protoboard por dentro: se ven las láminas que conectan los agujeros"><br><b>La protoboard por dentro</b><br>Se ven las láminas que conectan los agujeros.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/oscilador.jpg" alt="El oscilador con 555: el circuito terminado, con el voltaje del condensador en vivo"><br><b>El oscilador con 555</b><br>El circuito terminado, con el voltaje del condensador en vivo.</td>
<td width="50%" valign="top"><img src="docs/libre.jpg" alt="Taller libre: una protoboard vacía y todas las piezas"><br><b>Taller libre</b><br>Una protoboard vacía y todas las piezas.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/nocturna.jpg" alt="Luz nocturna: Un transistor y un sensor encienden el LED cuando oscurece el cuarto."><br><b>Luz nocturna</b><br>Un transistor y un sensor encienden el LED cuando oscurece el cuarto.</td>
<td width="50%" valign="top"><img src="docs/teremin.jpg" alt="Teremín de luz: La luz cambia el tono del 555, y se oye."><br><b>Teremín de luz</b><br>La luz cambia el tono del 555, y se oye.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/practica.jpg" alt="Práctica: Reto del día, repaso, relámpago y averías."><br><b>Práctica</b><br>Reto del día, repaso, relámpago y averías.</td>
<td width="50%" valign="top"><img src="docs/calculadoras.jpg" alt="Biblioteca: Calculadoras, glosario, piezas, lista de compra y fuentes."><br><b>Biblioteca</b><br>Calculadoras, glosario, piezas, lista de compra y fuentes.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/perfil.jpg" alt="Perfil: Nivel, racha, días practicados e insignias."><br><b>Perfil</b><br>Nivel, racha, días practicados e insignias.</td>
</tr>
</table>

## Cómo está hecho

JavaScript puro y [three.js](https://threejs.org) 0.170.0 (licencia MIT, en `lib/`), sin compilación. El avance se guarda en el navegador.

| Archivo | Qué hace |
| --- | --- |
| `lessons.js` | Contenido de las lecciones |
| `library.js` | Glosario, piezas, calculadoras, lista de compra y fuentes |
| `practice.js` | Preguntas y averías al azar, y circuitos en un enlace |
| `circuit.js` | Protoboard y simulación del circuito en el tiempo; se puede probar sin navegador |
| `models.js`, `stage.js` | Piezas 3D, cámara y escenas |
| `main.js` | Ruta, lecciones y progreso |
| `pages.js` | Pantallas de práctica, biblioteca y perfil |
| `sound.js` | Sonidos, hechos en el momento |
| `test/` | Pruebas automáticas |
| `sw.js`, `manifest.webmanifest` | Instalación y uso sin internet |

## Instalar y ejecutar

Necesitas [Git](https://git-scm.com) y [Node.js](https://nodejs.org) para el servidor local. No hay dependencias que instalar ni compilación.

```sh
git clone https://github.com/anidroid1184/electrolingo.git
cd electrolingo
npx http-server . -c-1
```

Abre http://localhost:8080. Si no tienes Node, `python3 -m http.server 8080` hace lo mismo.

Hay que abrirla con un servidor: con doble clic en `index.html` el navegador bloquea los módulos.

**Pruebas:** con Node 22 o más nuevo, `node --test` revisa el cálculo de los circuitos, que cada paso guiado se pueda completar y las calculadoras.

**En el celular:** abre [la página](https://anidroid1184.github.io/electrolingo/) en Chrome y elige **Instalar app** o **Agregar a pantalla principal** en el menú.

## Haz tu propia versión

1. Haz un fork de este repositorio en GitHub.
2. En tu copia, abre **Settings > Pages**, elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`, y guarda.
3. En uno o dos minutos queda en `https://tu-usuario.github.io/electrolingo/`. Desde ahí, cada push a `main` la actualiza.

Para cambiar o agregar lecciones, edita `lessons.js`. Cada parada tiene un `id`, la clase a la que pertenece (`c`), un nombre y sus pasos (`steps`), y los nombres de las clases están en `CLASSES`. En las preguntas, la primera opción es la correcta; la app las mezcla.

Si cambias archivos de la app, sube también el número de la caché en `sw.js` (por ejemplo, de `electrolingo-3` a `electrolingo-4`). Si no, quienes ya la instalaron seguirán viendo la versión anterior.

## Fuentes

Los valores de la simulación salen de documentos públicos:

- 555: [hoja de datos del NE555](https://www.ti.com/lit/gpn/NE555), de Texas Instruments.
- Transistor: [hoja de datos del 2N3904](https://www.onsemi.com/pdf/datasheet/2n3903-d.pdf), de onsemi. La ganancia se fija en 150, dentro del rango de 100 a 300.
- Sensor de luz: [guía de fotoceldas](https://learn.adafruit.com/photocells?view=all), de Adafruit.

La lista completa de recursos para estudiar está en la app, en **Biblioteca > Fuentes**. Las letras son [Baloo 2](https://github.com/EkType/Baloo2) y [Nunito](https://github.com/googlefonts/nunito), con licencia OFL (en `fonts/`).

La simulación es una simplificación para aprender: el LED se trata como 2 V fijos, las piezas no tienen tolerancia y el calor no se calcula.

## Estado

Las ocho clases están en línea. El avance se guarda solo en el navegador. El contenido todavía necesita la revisión de un docente de electrónica.

## Planes a futuro

- [ ] Mejorar el diseño de la app y de las lecciones.
- [ ] Servicio web de registro, para que cada estudiante tenga su cuenta.
- [ ] Seguimiento del progreso desde cualquier equipo.
