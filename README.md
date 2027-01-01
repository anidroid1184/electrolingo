# Electrolingo

App web para aprender electrónica desde cero, en español, armando circuitos en una protoboard 3D.

**Ábrela aquí:** https://anidroid1184.github.io/electrolingo/

Desde el navegador del celular se puede instalar como app, y funciona sin internet.

![Portada de Electrolingo](docs/captura.jpg)

## Por qué existe

Empezar en electrónica suele exigir comprar piezas y entender teoría antes de ver algo funcionar. Electrolingo lo hace al revés: es para alguien que no sabe nada, y desde la primera clase arma circuitos en 3D, los ve encender y puede equivocarse sin dañar nada.

## Qué hace

- **Ruta de clases:** 24 clases con 99 paradas en dos secciones. La primera cubre electrónica básica en 20 clases; la segunda empieza a experimentar con Arduino.
- **Protoboard 3D:** colocas las piezas y ves pasar la corriente.
- **Simulación:** calcula tensiones y corrientes; si la resistencia es muy baja, el LED se quema. Incluye voltímetro, corriente alterna, motores, relés, chips lógicos y sonido.
- **Arduino simulado:** escribes el programa, tocas Ejecutar y la placa lo corre contra el circuito que armaste. Los errores salen en español y con su línea.
- **Práctica:** repaso de lo que fallaste, reto del día, preguntas contra el reloj y averías al azar para reparar.
- **Biblioteca:** glosario, fichas de piezas en 3D, calculadoras, lista para armarlo con piezas reales, seguridad y fuentes con enlaces.
- **Talleres:** uno libre y otro con Arduino, para armar tus propios proyectos, guardarlos y compartirlos con un enlace.
- **Perfil:** nivel, racha, insignias y un código para pasar el avance a otro equipo.

**Sección 1: electrónica básica**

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
| 9 | Leyes de Kirchhoff, resistencias combinadas y divisor de voltaje |
| 10 | Potencia, calor y duración de una batería |
| 11 | Diodo, zener y colores de LED |
| 12 | Corriente alterna, puente de diodos, filtro y regulador 7805 |
| 13 | Bobinas, relés y diodo de protección |
| 14 | Transistor PNP, sensor de tacto y MOSFET |
| 15 | Motores, PWM y puente H |
| 16 | Sensor de temperatura, comparador e histéresis |
| 17 | Amplificador operacional: seguidor y ganancia |
| 18 | Binario y compuertas lógicas |
| 19 | Memoria, contador 4017 y contar en binario |
| 20 | Leer planos, soldar, encontrar fallas, proyecto y examen |

**Sección 2: experimentar con Arduino**

| Clase | Tema |
| --- | --- |
| 21 | La placa, el primer programa y un LED en un pin |
| 22 | Botones, monitor serie y estados |
| 23 | Entradas analógicas, brillo con PWM y luz nocturna programada |
| 24 | Semáforo, instrumento, termómetro con alarma y lámpara inteligente |

## Recorrido

Cada parada de la ruta es una lección corta. Así se ven sus secciones:

<table>
<tr>
<td width="50%" valign="top"><img src="docs/ruta.jpg" alt="La ruta: la sección 2, Experimentar con Arduino, con sus primeras paradas"><br><b>La ruta</b><br>Las clases en orden, parada por parada. Aquí empieza la sección 2.</td>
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
<td width="50%" valign="top"><img src="docs/clases.jpg" alt="Índice de clases: Para saltar a cualquiera de las 24."><br><b>Índice de clases</b><br>Para saltar a cualquiera de las 24.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/arduino.jpg" alt="Taller de Arduino: Un programa corriendo en la placa: un semáforo de tres luces."><br><b>Taller de Arduino</b><br>Un programa corriendo en la placa: un semáforo de tres luces.</td>
<td width="50%" valign="top"><img src="docs/logica.jpg" alt="Chips lógicos: Dos botones y una compuerta AND: solo enciende con los dos."><br><b>Chips lógicos</b><br>Dos botones y una compuerta AND: solo enciende con los dos.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/rizado.jpg" alt="Gráficas que responden: Cambias el condensador y ves cómo se alisa la corriente alterna."><br><b>Gráficas que responden</b><br>Cambias el condensador y ves cómo se alisa la corriente alterna.</td>
</tr>
</table>

## Cómo está hecho

JavaScript puro y [three.js](https://threejs.org) 0.170.0 (licencia MIT, en `lib/`), sin compilación. El avance se guarda en el navegador.

| Archivo | Qué hace |
| --- | --- |
| `lessons.js` | Clases 1 a 8 y la lista completa de la ruta |
| `basica.js` | Clases 9 a 20 |
| `placa.js` | Clases 21 a 24 y ejemplos de Arduino |
| `pasos.js`, `figuras.js` | Piezas para escribir lecciones, y sus dibujos |
| `sketch.js` | Arduino simulado: lee y ejecuta los programas; se puede probar sin navegador |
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

**Pruebas:** con Node 22 o más nuevo, `node --test` revisa el cálculo de los circuitos, que cada paso guiado se pueda completar, que los programas de Arduino hagan lo que pide cada paso y las calculadoras.

**En el celular:** abre [la página](https://anidroid1184.github.io/electrolingo/) en Chrome y elige **Instalar app** o **Agregar a pantalla principal** en el menú.

## Haz tu propia versión

1. Haz un fork de este repositorio en GitHub.
2. En tu copia, abre **Settings > Pages**, elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`, y guarda.
3. En uno o dos minutos queda en `https://tu-usuario.github.io/electrolingo/`. Desde ahí, cada push a `main` la actualiza.

Para cambiar o agregar lecciones, edita `lessons.js`, `basica.js` o `placa.js`. Cada parada tiene un `id`, la clase a la que pertenece (`c`), un nombre y sus pasos (`steps`), y los nombres de las clases están en `CLASSES` y las secciones en `SECTIONS`, en `lessons.js`. En las preguntas, la primera opción es la correcta; la app las mezcla.

Si cambias archivos de la app, sube también el número de la caché en `sw.js` (por ejemplo, de `electrolingo-4` a `electrolingo-5`). Si no, quienes ya la instalaron seguirán viendo la versión anterior.

## Fuentes

Los valores de la simulación salen de documentos públicos:

- 555: [hoja de datos del NE555](https://www.ti.com/lit/gpn/NE555), de Texas Instruments.
- Transistor: [hoja de datos del 2N3904](https://www.onsemi.com/pdf/datasheet/2n3903-d.pdf), de onsemi. La ganancia se fija en 150, dentro del rango de 100 a 300.
- Las demás piezas: hojas de datos del [1N4148](https://www.vishay.com/docs/81857/1n4148.pdf), [2N3906](https://www.onsemi.com/download/data-sheet/pdf/2n3906-d.pdf), [2N7000](https://www.onsemi.com/download/data-sheet/pdf/nds7002a-d.pdf), [7805](https://www.ti.com/lit/ds/symlink/lm340.pdf), [LM358](https://www.ti.com/lit/ds/symlink/lm358.pdf), [CD4081](https://www.ti.com/product/CD4081B) y [CD4017](https://www.ti.com/product/CD4017B).
- Sensor de luz: [guía de fotoceldas](https://learn.adafruit.com/photocells?view=all), de Adafruit.

La lista completa de recursos para estudiar está en la app, en **Biblioteca > Fuentes**. Las letras son [Baloo 2](https://github.com/EkType/Baloo2) y [Nunito](https://github.com/googlefonts/nunito), con licencia OFL (en `fonts/`).

La simulación es una simplificación para aprender: cada color de LED tiene un voltaje fijo, las piezas no tienen tolerancia y el motor y el relé usan valores típicos. El Arduino entiende lo que se usa en las clases (pines, tiempo, sonido, monitor serie, variables, funciones, listas y ciclos), pero todavía no las librerías con `#include`.

## Estado

Las 24 clases están en línea. El avance se guarda solo en el navegador. El contenido todavía necesita la revisión de un docente de electrónica.

## Planes a futuro

- [ ] Más clases de Arduino: pantallas, servos y librerías.
- [ ] Robots e internet con ESP32.
- [ ] Mejorar el diseño de la app y de las lecciones.
- [ ] Servicio web de registro, para que cada estudiante tenga su cuenta.
- [ ] Seguimiento del progreso desde cualquier equipo.
