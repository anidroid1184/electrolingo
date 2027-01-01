# Electrolingo

A web app to learn electronics from scratch, in Spanish, by building circuits on a 3D breadboard.

**Open it here:** https://anidroid1184.github.io/electrolingo/

You can install it as an app from your phone's browser, and it works offline.

![Electrolingo home](docs/captura.jpg)

## Why it exists

Getting started in electronics usually means buying parts and understanding theory before you see anything work. Electrolingo does it the other way around: it is for someone who knows nothing, and from the first class they build circuits in 3D, watch them light up and can make mistakes without damaging anything.

## What it does

- **Learning path:** 24 classes with 99 stops in two sections. The first covers basic electronics in 20 classes; the second starts experimenting with Arduino.
- **3D breadboard:** you place the parts and watch the current flow.
- **Simulation:** it calculates voltages and currents; if the resistor is too low, the LED burns out. It includes a voltmeter, alternating current, motors, relays, logic chips and sound.
- **Simulated Arduino:** you write the program, tap Ejecutar (Run) and the board runs it against the circuit you built. Errors are explained in Spanish, with their line.
- **Practice:** a review of what you got wrong, a daily challenge, questions against the clock and random faults to repair.
- **Library:** glossary, 3D part sheets, calculators, a shopping list to build it with real parts, safety, and sources with links.
- **Workshops:** a free one and another with Arduino, to build your own projects, save them and share them with a link.
- **Profile:** level, streak, badges and a code to move your progress to another device.

**Section 1: basic electronics**

| Class | Topic |
| --- | --- |
| 1 | Electricity, Ohm's law, the breadboard and your first LED |
| 2 | Series and parallel circuits |
| 3 | Push button and potentiometer |
| 4 | Capacitor and RC time |
| 5 | How the 555 chip works |
| 6 | A 555 oscillator that turns an LED on and off |
| 7 | Voltmeter, transistor, light sensor and an automatic night light |
| 8 | Sound: the 555 with a speaker, a light theremin and a doorbell |
| 9 | Kirchhoff's laws, combined resistors and voltage divider |
| 10 | Power, heat and battery life |
| 11 | Diode, zener and LED colors |
| 12 | Alternating current, diode bridge, filter and 7805 regulator |
| 13 | Coils, relays and flyback diode |
| 14 | PNP transistor, touch sensor and MOSFET |
| 15 | Motors, PWM and H-bridge |
| 16 | Temperature sensor, comparator and hysteresis |
| 17 | Operational amplifier: follower and gain |
| 18 | Binary and logic gates |
| 19 | Memory, 4017 counter and counting in binary |
| 20 | Reading schematics, soldering, finding faults, project and exam |

**Section 2: experimenting with Arduino**

| Class | Topic |
| --- | --- |
| 21 | The board, the first program and an LED on a pin |
| 22 | Buttons, serial monitor and states |
| 23 | Analog inputs, brightness with PWM and a programmed night light |
| 24 | Traffic light, instrument, thermometer with alarm and smart lamp |

## Tour

Each stop on the path is a short lesson. This is what the sections look like:

<table>
<tr>
<td width="50%" valign="top"><img src="docs/ruta.jpg" alt="The path: section 2, Experimenting with Arduino, with its first stops"><br><b>The path</b><br>The classes in order, stop by stop. Section 2 starts here.</td>
<td width="50%" valign="top"><img src="docs/ohm.jpg" alt="Lessons with controls: you move the voltage and the resistance, and the current changes instantly"><br><b>Lessons with controls</b><br>You move the voltage and the resistance, and the current changes instantly.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/piezas.jpg" alt="Parts up close: you set the colors of a resistor until you reach 470 Ω"><br><b>Parts up close</b><br>You set the colors of a resistor until you reach 470 Ω.</td>
<td width="50%" valign="top"><img src="docs/proto.jpg" alt="Inside the breadboard: you can see the metal strips that connect the holes"><br><b>Inside the breadboard</b><br>You can see the metal strips that connect the holes.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/oscilador.jpg" alt="The 555 oscillator: the finished circuit, with the capacitor voltage live"><br><b>The 555 oscillator</b><br>The finished circuit, with the capacitor voltage live.</td>
<td width="50%" valign="top"><img src="docs/libre.jpg" alt="Free workshop: an empty breadboard and all the parts"><br><b>Free workshop</b><br>An empty breadboard and all the parts.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/nocturna.jpg" alt="Night light: a transistor and a sensor turn on the LED when the room gets dark"><br><b>Night light</b><br>A transistor and a sensor turn on the LED when the room gets dark.</td>
<td width="50%" valign="top"><img src="docs/teremin.jpg" alt="Light theremin: light changes the pitch of the 555, and you can hear it"><br><b>Light theremin</b><br>Light changes the pitch of the 555, and you can hear it.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/practica.jpg" alt="Practice: daily challenge, review, lightning round and faults"><br><b>Practice</b><br>Daily challenge, review, lightning round and faults.</td>
<td width="50%" valign="top"><img src="docs/calculadoras.jpg" alt="Library: calculators, glossary, parts, shopping list and sources"><br><b>Library</b><br>Calculators, glossary, parts, shopping list and sources.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/perfil.jpg" alt="Profile: level, streak, days practiced and badges"><br><b>Profile</b><br>Level, streak, days practiced and badges.</td>
<td width="50%" valign="top"><img src="docs/clases.jpg" alt="Class index: jump to any of the 24"><br><b>Class index</b><br>Jump to any of the 24.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/arduino.jpg" alt="Arduino workshop: a program running on the board, a traffic light with three lights"><br><b>Arduino workshop</b><br>A program running on the board: a traffic light with three lights.</td>
<td width="50%" valign="top"><img src="docs/logica.jpg" alt="Logic chips: two buttons and an AND gate, it only lights up with both"><br><b>Logic chips</b><br>Two buttons and an AND gate: it only lights up with both.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/rizado.jpg" alt="Charts that respond: you change the capacitor and see how the alternating current is smoothed"><br><b>Charts that respond</b><br>You change the capacitor and see how the alternating current is smoothed.</td>
</tr>
</table>

## How it is made

Plain JavaScript and [three.js](https://threejs.org) 0.170.0 (MIT license, in `lib/`), with no build step. Progress is saved in the browser.

| File | What it does |
| --- | --- |
| `lessons.js` | Classes 1 to 8 and the full list of the path |
| `basica.js` | Classes 9 to 20 |
| `placa.js` | Classes 21 to 24 and Arduino examples |
| `pasos.js`, `figuras.js` | Building blocks for writing lessons, and their drawings |
| `sketch.js` | Simulated Arduino: reads and runs the programs; can be tested without a browser |
| `library.js` | Glossary, parts, calculators, shopping list and sources |
| `practice.js` | Random questions and faults, and circuits in a link |
| `circuit.js` | Breadboard and simulation of the circuit over time; can be tested without a browser |
| `models.js`, `stage.js` | 3D parts, camera and scenes |
| `main.js` | Path, lessons and progress |
| `pages.js` | Practice, library and profile screens |
| `sound.js` | Sounds, generated on the fly |
| `test/` | Automated tests |
| `sw.js`, `manifest.webmanifest` | Installation and offline use |

## Install and run

You need [Git](https://git-scm.com) and [Node.js](https://nodejs.org) for the local server. There are no dependencies to install and no build step.

```sh
git clone https://github.com/anidroid1184/electrolingo.git
cd electrolingo
npx http-server . -c-1
```

Open http://localhost:8080. If you do not have Node, `python3 -m http.server 8080` does the same.

It has to be opened through a server: if you double-click `index.html`, the browser blocks the modules.

**Tests:** with Node 22 or later, `node --test` checks the circuit calculations, that every guided step can be completed, that the Arduino programs do what each step asks, and the calculators.

**On your phone:** open [the page](https://anidroid1184.github.io/electrolingo/) in Chrome and choose **Install app** or **Add to Home screen** in the menu.

## Make your own version

1. Fork this repository on GitHub.
2. In your copy, open **Settings > Pages**, choose **Deploy from a branch**, the `main` branch and the `/ (root)` folder, and save.
3. In a minute or two it will be at `https://your-username.github.io/electrolingo/`. From then on, every push to `main` updates it.

To change or add lessons, edit `lessons.js`, `basica.js` or `placa.js`. Each stop has an `id`, the class it belongs to (`c`), a name and its steps (`steps`). The class names are in `CLASSES` and the sections in `SECTIONS`, in `lessons.js`. In the questions, the first option is the correct one; the app shuffles them.

If you change files of the app, also raise the cache number in `sw.js` (for example, from `electrolingo-4` to `electrolingo-5`). Otherwise, people who already installed it will keep seeing the previous version.

## Sources

The values in the simulation come from public documents:

- 555: [NE555 data sheet](https://www.ti.com/lit/gpn/NE555), by Texas Instruments.
- Transistor: [2N3904 data sheet](https://www.onsemi.com/pdf/datasheet/2n3903-d.pdf), by onsemi. The gain is set to 150, within the range of 100 to 300.
- The other parts: data sheets of the [1N4148](https://www.vishay.com/docs/81857/1n4148.pdf), [2N3906](https://www.onsemi.com/download/data-sheet/pdf/2n3906-d.pdf), [2N7000](https://www.onsemi.com/download/data-sheet/pdf/nds7002a-d.pdf), [7805](https://www.ti.com/lit/ds/symlink/lm340.pdf), [LM358](https://www.ti.com/lit/ds/symlink/lm358.pdf), [CD4081](https://www.ti.com/product/CD4081B) and [CD4017](https://www.ti.com/product/CD4017B).
- Light sensor: [photocell guide](https://learn.adafruit.com/photocells?view=all), by Adafruit.

The full list of study resources is in the app, under **Biblioteca > Fuentes** (Library > Sources). The typefaces are [Baloo 2](https://github.com/EkType/Baloo2) and [Nunito](https://github.com/googlefonts/nunito), under the OFL license (in `fonts/`).

The simulation is a simplification for learning: each LED color has a fixed voltage, parts have no tolerance, and the motor and the relay use typical values. The Arduino understands what the classes use (pins, time, sound, serial monitor, variables, functions, arrays and loops), but not libraries with `#include` yet.

## Status

All 24 classes are online. Progress is saved only in the browser. The content still needs to be reviewed by an electronics teacher.

## Contributing and security

Every change goes through a pull request with automatic checks: commit messages, versions, secrets, vulnerable packages and code analysis. [CONTRIBUTING.md](CONTRIBUTING.md) explains the rules and [SECURITY.md](SECURITY.md) how to report a vulnerability.

## Roadmap

- [ ] More Arduino classes: displays, servos and libraries.
- [ ] Robots and the internet with ESP32.
- [ ] Improve the design of the app and the lessons.
- [ ] A web service with sign-up, so each student has an account.
- [ ] Progress tracking from any device.
