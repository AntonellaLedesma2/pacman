# Documentación del Juego PAC-WORLD

Esta documentación explica la estructura del proyecto y la lógica principal del juego: menú, personajes, modo solitario, modo 1 vs 1, fantasmas, frutas, sonido, tema, efectos especiales y servidor.

## Índice

1. [Estructura del proyecto](#estructura-del-proyecto)
2. [Servidor](#servidor)
3. [HTML: estructura de pantallas](#html-estructura-de-pantallas)
4. [CSS: diseño e interfaz](#css-diseño-e-interfaz)
5. [Configuración del juego](#configuración-del-juego)
6. [Engine: lógica principal](#engine-lógica-principal)
7. [Modo solitario](#modo-solitario)
8. [Modo 1 vs 1](#modo-1-vs-1)
9. [Fantasmas e IA](#fantasmas-e-ia)
10. [Frutas y power-ups](#frutas-y-power-ups)
11. [Personajes y skins](#personajes-y-skins)
12. [Sonido y música](#sonido-y-música)
13. [Controles e input](#controles-e-input)
14. [Tema claro/oscuro](#tema-clarooscuro)
15. [Datos guardados](#datos-guardados)
16. [Sistema de niveles](#sistema-de-niveles)

---

## Estructura del proyecto

```text
pacman/
├── server.js
├── package.json
├── DOCUMENTACION.md
├── public/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── config.js          (configuración, mapas, personajes)
│   │   ├── main.js            (inicialización e interfaz)
│   │   ├── ui.js              (lógica de pantallas)
│   │   ├── engine.js          (motor de juego, colisiones)
│   │   ├── render.js          (dibujo en canvas)
│   │   ├── audio.js           (sonidos con Web Audio API)
│   │   ├── input.js           (teclado y controles táctiles)
│   │   └── images/
│   │       └── ghosts/        (sprites de fantasmas)
│   └── images/
│       └── (ícono del tema)
├── Pacman_Imagenes/
│   ├── Agus/                  (personaje 1)
│   ├── Anto/                  (personaje 2)
│   ├── Cecchi/                (personaje 3)
│   ├── Fran/                  (personaje 4)
│   ├── Joaco/                 (personaje 5)
│   ├── Tomi/                  (personaje 6)
│   ├── fantasmas/             (sprites de fantasmas especiales)
│   ├── vs/                    (imágenes de 1 vs 1)
│   ├── guaymallen.png         (imagen de fruta especial)
│   └── (otros recursos)
└── node_modules/
    └── express/
```

El frontend vive en `public/`. 
Las imágenes del juego están en `Pacman_Imagenes/`, 
pero `server.js` las expone como rutas estáticas `/characters`.

---

## Servidor

Archivo: `server.js`

Usa Express para levantar el juego localmente.

### Flujo

1. Importa `express` y `path`.
2. Define el puerto con `process.env.PORT || 3001`.
3. Expone rutas estáticas:
   - `/` → carpeta `public/`
   - `/characters` → carpeta `Pacman_Imagenes/`
4. Devuelve `public/index.html` como fallback.
5. Escucha en `0.0.0.0`, así el juego puede abrirse desde otros dispositivos en la red.

### Comando para iniciar

```bash
npm start
```

### URL local

```text
http://localhost:3001
```

---

## HTML: estructura de pantallas

Archivo: `public/index.html`

Define todo el DOM del juego. La estructura principal contiene varias secciones que se muestran u ocultan según el estado del juego.

### Barra superior (topbar)

```html
<header class="topbar">
  <div class="topbar-title">PAC-WORLD</div>
  <div class="topbar-right">
    <!-- Botones de tema, ranking, ajustes, inicio -->
  </div>
</header>
```

Contiene:
- Botón de tema claro/noche (🌙).
- Botón de ranking (🏆).
- Botón de ajustes (⚙️).
- Botón de inicio (🏠).

### Pantalla de inicio

Sección ID: `#screen-home`

Contiene:
- Logo "PAC-WORLD".
- Canvas animado con visualización previa de personajes.
- Tres botones principales:
  - "▶ UN JUGADOR" → modo solitario.
  - "⚔ 1 VS 1" → modo versus.
  - "🏆 RANKING" → tabla de puntuaciones.

### Pantalla de selección de jugadores

Sección ID: `#screen-players`

Permite agregar hasta 2 jugadores para el modo versus. Muestra:
- Nombres personalizables.
- Botón para agregar jugador.
- Controles indicados (WASD para J1, flechas para J2).

### Pantalla de selección de niveles

Sección ID: `#screen-level`

Los jugadores eligen el nivel en el que quieren jugar (máximo 10 niveles).

Contiene:
- Grilla de 10 tarjetas de nivel.
- Cada tarjeta muestra:
  - Número del nivel (1-10).
  - Tipo de nivel (CLÁSICO, FRENÉTICO, POTENCIADO, LABERINTO, FRUTAL).
  - Dificultad (bonus de velocidad de fantasmas).
- Efecto hover y selección visual.
- Botón para comenzar con el nivel seleccionado.

### Pantalla de selección de personajes

Sección ID: `#screen-chars`

Los jugadores eligen su personaje (Agus, Anto, Cecchi, Fran, Joaco, Tomi).

Contiene:
- Selector de fantasmas (clásicos o especiales).
- Grilla de personajes con vista previa.
- Guía de juego con controles.

### Pantalla de enfrentamiento (1 vs 1)

Sección ID: `#screen-vs`

Muestra una imagen VS entre los dos personajes seleccionados.

### Pantalla de juego

Sección ID: `#screen-game`

Contiene:
- Canvas principal (`#gameCanvas`).
- HUD con puntajes y vidas.
- Overlay de pausa.
- Controles táctiles (joysticks).
- Panel de controles (pausa, audio, tema, menú).

### Pantalla de ranking

Sección ID: `#screen-lb`

Tabla con los 10 mejores puntajes.

### Pantalla de ajustes

Sección ID: `#screen-settings`

Controles para:
- Sonido activado/desactivado.
- Música activada/desactivada.
- Velocidad de fantasmas (1-5).
- Sensibilidad del jugador (1-5).
- Modo día/noche.
- Selector de fantasmas (clásicos/especiales).

---

## CSS: diseño e interfaz

Archivo: `public/css/styles.css`

### Variables principales

Se definen en `:root`:

```css
--topbar-h: 56px;
--bg: #0a0a1a;
--panel: #1a1a3a;
--accent: #ffe000;
--text: #ffffff;
--muted: #8888aa;
--wall-light: #4488ff;
```

En `body.day-mode` se sobrescriben para tema claro:

```css
.day-mode {
  --bg: #f2f3fa;
  --text: #252840;
  --accent: #b8941a;
}
```

### Pantallas

La clase `.screen` oculta pantallas por defecto:

```css
.screen {
  display: none;
}

.screen.active {
  display: flex;
}
```

El cambio de pantalla lo maneja `showScreen(id)` en `ui.js`.

### Canvas

El canvas del juego tiene:
- Tamaño interno: 700 × 775 píxeles.
- Escala visual responsiva.
- Borde de brillo.
- Sombra neon.

### Responsive

Media queries para:
- Dispositivos móviles: canvas grande, controles táctiles prioritarios.
- Tablets: layout intermedio.
- Escritorio: paneles laterales de información.

En móvil se prioriza el área de juego y se minimizan los botones.

---

## Configuración del juego

Archivo: `public/js/config.js`

Define toda la configuración estática del juego.

### Dimensiones del tablero

```js
const COLS = 21;
const ROWS = 23;
const CANVAS_W = 700;
const CANVAS_H = 775;
```

El tablero es de 21 × 23 celdas. El canvas tiene 700 × 775 píxeles internos.

### Fantasmas

```js
const GHOST_COLORS = ['#ff0000', '#ffb8ff', '#00ffff', '#ffb852'];
const GHOST_NAMES = ['BLINKY', 'PINKY', 'INKY', 'CLYDE'];
const GHOST_IMG_SRC = [
  '/images/ghosts/blinky.svg',
  '/images/ghosts/pinky.svg',
  '/images/ghosts/inky.svg',
  '/images/ghosts/clyde.svg'
];

const GHOST_SPECIAL_SRC = [
  '/characters/fantasmas/rojo.png',
  '/characters/fantasmas/rosa.png',
  '/characters/fantasmas/azul.png',
  '/characters/fantasmas/naranja.png'
];
```

Hay cuatro fantasmas con nombres clásicos. Cada uno tiene:
- Color distintivo.
- Sprite SVG estándar.
- Sprite PNG "especial" desde `Pacman_Imagenes/fantasmas/`.

### Frutas

```js
const GUAYMALLEN_SRC = '/characters/guaymallen.png';
const FRUIT_SYMBOL = 6;
const FRUIT_SCORE = 200;
const FRUIT_APPEAR_MS = 8000;
const FRUIT_LIFE_MS = 10000;
const FRUIT_LOCATION = { row: 8, col: 10 };
```

- La fruta especial (Guaymallen) aparece en una ubicación fija del mapa.
- Vale 200 puntos.
- Aparece 8 segundos después de comenzar un nivel.
- Desaparece después de 10 segundos si no es comida.

### Mapas

```js
const MAPS = [
  [
    [1,1,1,1,1,...],
    [1,0,0,0,0,...],
    ...
  ]
];
```

- `0`: punto normal.
- `1`: pared.
- `2`: área neutral (fuera del laberinto).
- `3`: punto de poder.
- `4`: punto de poder grande (parte del laberinto interior).
- `5`: área restringida (no entran jugadores).
- `6`: símbolo de fruta.

### Personajes

```js
const CHARACTERS = [
  { folder: 'Agus', name: 'AGUS', color: '#ffe000' },
  { folder: 'Anto', name: 'ANTO', color: '#ff6eb4' },
  { folder: 'Cecchi', name: 'CECCHI', color: '#00e5ff' },
  { folder: 'Fran', name: 'FRAN', color: '#ff8844' },
  { folder: 'Joaco', name: 'JOACO', color: '#88ff44' },
  { folder: 'Tomi', name: 'TOMI', color: '#cc88ff' }
];
```

Cada personaje tiene:
- Una carpeta con sus sprites.
- Un nombre único.
- Un color distintivo.

Los sprites se cargan desde `Pacman_Imagenes/{folder}/`:
- `pacman_derecho.jpg`, `pacman_izquierdo.jpg`
- `perfil_derecho.jpg`, `perfil_izquierdo.jpg`
- `vista_superior.jpg`, `vista_superior_arriba.jpg`
- `Seleccion.png` o `seleccion.png`

### Niveles

```js
const LEVEL_TYPES = [
  { id: 'classic', label: 'CLÁSICO', ghostBonus: 0 },
  { id: 'fast', label: 'FRENÉTICO', ghostBonus: 1 },
  { id: 'power', label: 'POTENCIADO', ghostBonus: 0 },
  { id: 'maze', label: 'LABERINTO', ghostBonus: 0 },
  { id: 'fruta', label: 'FRUTAL', ghostBonus: 0 }
];
```

Los tipos de nivel se repiten cíclicamente. Cada tipo tiene diferentes dificultades.

---

## Engine: lógica principal

Archivo: `public/js/engine.js`

Contiene el motor de juego, incluyendo el loop principal, colisiones, movimientos de fantasmas y control de frutas.

### Variables globales

```js
let map;                    // tablero actual
let players_state;          // estado de los jugadores
let ghosts;                 // estado de los fantasmas
let gameRunning;            // si el juego está corriendo
let animId;                 // ID de requestAnimationFrame
let msElapsed = 0;          // ms transcurridos desde inicio
let scaredTimer = 0;        // duración del estado "asustado"
let fruitTimer = 0;         // temporizador de la fruta
let fruitActive = false;    // si la fruta está activa
```

### Inicialización

Función: `initGame(level)`

Flujo:
1. Obtiene la configuración del nivel.
2. Carga el mapa correspondiente.
3. Inicializa el estado de todos los jugadores.
4. Crea los cuatro fantasmas con posiciones iniciales.
5. Reinicia temporizadores.
6. Establece el estado del juego en `ready`.

### Game loop

Función: `startGameLoop()`

Usa `requestAnimationFrame` para ejecutar el loop.

Flujo:
1. Incrementa `msElapsed`.
2. Si el estado es `ready` y se presiona Enter, cambia a `playing`.
3. Actualiza temporizadores (fantasmas, fruta, asustado).
4. Ejecuta lógica de movimiento:
   - `movePlayer(i)` para cada jugador.
   - `moveGhosts()` para los fantasmas.
5. Detecta colisiones y come frutas/puntos.
6. Dibuja el juego con `render()`.
7. Pide el siguiente frame.

### Tick del juego

Función: `tick()`

Mueve la serpiente/jugador en la dirección indicada:
1. Calcula la próxima posición.
2. Verifica colisiones (pared, cuerpo, fantasma, ladrillo).
3. Si no hay colisión, mueve al jugador.
4. Si come un punto normal, suma 10 puntos.
5. Si come un punto de poder, activa modo "asustado" por 8 segundos.
6. Si come la fruta especial, suma 200 puntos.

---

## Modo solitario

El modo solitario permite jugar con un personaje controlado por el jugador contra cuatro fantasmas.

### Inicio

Función: `setupSinglePlayer()` en `ui.js`

Flujo:
1. Establece el estado del juego en modo solitario.
2. Crea un jugador con el personaje seleccionado.
3. Muestra la pantalla de selección de personajes.

### Características

- **Un solo jugador**: el usuario controla con WASD.
- **Controles alternativos**: también acepta flechas.
- **Vidas**: comienza con 3 vidas; cada choque con un fantasma descontador una.
- **Puntuación**: suma puntos por cada punto comido (10 pts), puntos de poder (50 pts) y fantasmas comidos (200 pts).
- **Niveles**: al comer todos los puntos, sube de nivel (los fantasmas se aceleran).
- **Modo asustado**: los fantasmas se vuelven azules y pueden ser comidos.

---

## Modo 1 vs 1

El modo versus permite competir contra otro jugador en el mismo tablero.

### Inicio

Función: `setupTwoPlayerMode()` en `ui.js`

Flujo:
1. Crea dos jugadores con sus personajes seleccionados.
2. Los posiciona en lados opuestos del tablero.
3. Genera el hueso (punto de competencia).

### Características

- **Dos jugadores**: J1 usa WASD, J2 usa flechas.
- **Mismo tablero**: ambos comparten los puntos.
- **Objetivos**: comer puntos y evitar a los fantasmas.
- **Competencia**: el jugador con mayor puntaje al final gana.
- **Fantasmas**: actúan normalmente; cualquiera puede comerlos en modo asustado.

### Posiciones iniciales

- Jugador 1: columna 9, fila 16.
- Jugador 2: columna 11, fila 16.

---

## Fantasmas e IA

Los fantasmas tienen comportamientos inteligentes usando la lógica de distancia Manhattan.

### Estructura de un fantasma

```js
{
  name: 'BLINKY',
  i: 0,
  col: 9,
  row: 10,
  dir: 'left',
  scared: false,
  dead: false,
  inHouse: true,
  releaseTimer: 0,
  color: '#ff0000',
  animFrame: 0
}
```

### Estados

- **Normal**: persiguen al jugador.
- **Asustado**: huyen durante 8 segundos (azul).
- **Muerto**: regresan a la jaula.
- **En la jaula**: salen después de cierto tiempo.

### IA (persecución)

Función: `moveGhosts()`

Cada fantasma calcula la distancia Manhattan a todos los jugadores vivos y elige la dirección que minimiza esa distancia:

```
distance = |ghostCol - playerCol| + |ghostRow - playerRow|
```

Prioridades de fantasmas:
- **BLINKY (rojo)**: persigue al jugador más cercano.
- **PINKY (rosa)**: persigue con anticipación (4 celdas adelante).
- **INKY (azul)**: persigue en forma indirecta (refleja posición).
- **CLYDE (naranja)**: alterna entre perseguir y alejarse.

### Liberación

Cada fantasma tiene un `releaseTimer`:
- BLINKY: sale inmediatamente (0 ms).
- PINKY: sale después de 3 segundos.
- INKY: sale después de 6 segundos.
- CLYDE: sale después de 9 segundos.

---

## Frutas y power-ups

### Puntos normales (símbolo 0)

- Valen 10 puntos.
- El objetivo es comer todos para pasar de nivel.
- Dibujados como círculos pequeños.

### Puntos de poder (símbolo 3)

- Valen 50 puntos.
- Activan modo "asustado" por 8 segundos.
- Los fantasmas se vuelven azules y pueden ser comidos.
- Dibujados como círculos más grandes.

### Fruta especial (Guaymallen)

- Vale 200 puntos.
- Aparece en posición fija: fila 8, columna 10.
- Solo se muestra si el jugador aún no ha comido muchos puntos.
- Permanece visible por 10 segundos.

### Temporizadores

```js
const scaredDuration = 8000;        // 8 segundos de modo asustado
const FRUIT_APPEAR_MS = 8000;       // fruta aparece después de 8 segundos
const FRUIT_LIFE_MS = 10000;        // fruta dura 10 segundos
```

---

## Personajes y skins

Archivo: `public/js/config.js` y carga de assets

### Sistema de sprites

Cada personaje tiene 4 direcciones de movimiento:
- `right`: movimiento hacia la derecha.
- `left`: movimiento hacia la izquierda.
- `down`: movimiento hacia abajo.
- `up`: movimiento hacia arriba.

Para cada dirección hay uno o dos frames de animación.

### Archivos esperados

En `Pacman_Imagenes/{personaje}/`:
- `pacman_derecho.jpg` - cabeza derecha.
- `pacman_izquierdo.jpg` - cabeza izquierda.
- `perfil_derecho.jpg` - cuerpo derecha.
- `perfil_izquierdo.jpg` - cuerpo izquierda.
- `vista_superior.jpg` - cabeza arriba.
- `vista_superior_arriba.jpg` - cabeza arriba (alt).
- `Seleccion.png` - imagen de selección.

### Colores

Cada personaje tiene un color distintivo que se muestra:
- En el HUD (nombres).
- En los nombres sobre la cabeza en el tablero.
- En la pantalla VS.

---

## Sonido y música

Archivo: `public/js/audio.js`

El juego usa Web Audio API para generar sonidos sintetizados.

### Sonidos

```js
playSound(type)
```

Tipos de sonidos:

| Tipo | Duración | Efecto |
|---|---|---|
| `eat` | 100 ms | Sonido de comer punto |
| `power` | 300 ms | Sonido de punto de poder |
| `death` | 500 ms | Sonido de muerte |
| `eat_ghost` | 200 ms | Sonido de comer fantasma |

### Control de sonido

En los ajustes se puede:
- Activar/desactivar sonidos.
- Ajustar volumen de música.
- Ajustar volumen de efectos.

Preferencias guardadas en `localStorage`:
- `pacworld_settings.sound`
- `pacworld_settings.music`

---

## Controles e input

Archivo: `public/js/input.js`

### Teclado

#### Jugador 1
- `W`: arriba
- `A`: izquierda
- `S`: abajo
- `D`: derecha

#### Jugador 2
- Flecha arriba: arriba
- Flecha izquierda: izquierda
- Flecha abajo: abajo
- Flecha derecha: derecha

### Controles táctiles

En dispositivos móviles aparecen dos joysticks virtuales:

Función: `bindJoystick(joystickEl, playerIndex)`

Características:
- Dead zone de 10 píxeles (se ignora si está muy cerca del centro).
- Detección de dirección por mayor desplazamiento (eje X vs eje Y).
- Máximo radio definido para prevenir salidas del área.

### Pausa

- Presionar `P` o hacer clic en el botón de pausa.
- Congelá el juego hasta presionar nuevamente.

---

## Tema claro/oscuro

Archivo: `public/js/ui.js`

### Sistema

Función: `toggleTheme()`

Flujo:
1. Lee el tema actual del estado.
2. Cambia entre `night` y `day`.
3. Aplica la clase `day-mode` al body.
4. Cambia el ícono del botón.
5. Actualiza el meta theme-color.
6. Redibuja el canvas.

### Variables CSS dinámicas

En `public/css/styles.css`:

```css
:root {
  --bg: #0a0a1a;          /* fondo oscuro */
  --text: #ffffff;        /* texto claro */
}

.day-mode {
  --bg: #f2f3fa;          /* fondo claro */
  --text: #252840;        /* texto oscuro */
}
```

---

## Datos guardados

El juego usa `localStorage` para persistir datos.

### Claves principales

| Clave | Tipo | Uso |
|---|---|---|
| `pacworld_lb` | JSON | Tabla de ranking (top 10) |
| `pacworld_settings` | JSON | Preferencias (sonido, música, sensibilidad) |

### Estructura de ranking

```js
{
  name: "JUGADOR",
  char: "AGUS",
  score: 5000,
  level: 3,
  date: "2026-05-28"
}
```

### Estructura de ajustes

```js
{
  sound: true,
  music: true,
  ghostSpeed: 3,
  playerSensitivity: 3,
  ghostMode: 'special'
}
```

---

## Resumen del flujo completo

1. El servidor entrega `index.html` desde `public/`.
2. El navegador carga CSS, config.js, main.js, ui.js, engine.js, render.js, audio.js e input.js.
3. Al cargar la página, `main.js` inicializa:
   - Controles de teclado y táctiles.
   - Listeners de botones.
   - Tema visual.
   - Audio.
4. El usuario elige modo (solitario o 1 vs 1) y personajes.
5. Al presionar comenzar:
   - Solitario usa `startGame()`.
   - 1 vs 1 usa `Versus1v1.start()` (si existe) o modo solitario con 2 jugadores.
6. El loop `startGameLoop()` ejecuta:
   - Movimiento de jugadores.
   - Movimiento de fantasmas (IA).
   - Detección de colisiones.
   - Renderizado con `render()`.
7. Si hay colisión con fantasma, el jugador pierde una vida.
8. Si se comen todos los puntos, sube de nivel.
9. Si pierden todas las vidas, aparece modal de fin de juego.
10. El usuario puede reintentar, volver al menú o ver el ranking.

---

## Sistema de niveles

El juego ofrece 10 niveles diferentes que el jugador puede elegir al iniciar una partida en modo solitario.

### Selección de niveles

Pantalla: `#screen-level`

Función: `setupLevelSelection()`

Los niveles se muestran en una grilla de tarjetas interactivas donde el jugador puede:
1. Ver todos los 10 niveles disponibles.
2. Hacer clic en una tarjeta para seleccionar ese nivel.
3. Presionar "JUGAR" para comenzar con el nivel seleccionado.

### Los 10 niveles

Los niveles se repiten según un ciclo de 5 tipos base, con dificultad incrementada:

| # | Tipo | Descripción | Dificultad | Velocidad Fantasmas |
|---|---|---|---|---|
| 1 | CLÁSICO | Modo tradicional. Juega con reglas básicas. | Fácil | +0 |
| 2 | FRENÉTICO | Fantasmas más rápidos desde el inicio. | Medio | +1 |
| 3 | POTENCIADO | Tablero con más puntos de poder estratégicos. | Medio | +0 |
| 4 | LABERINTO | Tablero modificado con paredes adicionales. | Medio-Difícil | +0 |
| 5 | FRUTAL | La fruta aparece más rápido y dura más tiempo. | Difícil | +0 |
| 6 | CLÁSICO+ | Repetición de clásico con dificultad aumentada. | Difícil | +0 |
| 7 | FRENÉTICO+ | Fantasmas muy rápidos en tablero estándar. | Muy Difícil | +2 |
| 8 | POTENCIADO+ | Muchos puntos de poder con velocidad alta. | Muy Difícil | +1 |
| 9 | LABERINTO+ | Laberinto complejo con fantasmas acelerados. | Insano | +1 |
| 10 | FRUTAL+ | Frutas constantes con máxima dificultad. | Insano | +1 |

### Características por tipo de nivel

#### CLÁSICO
- Tablero estándar sin modificaciones.
- Velocidad normal de fantasmas.
- Frutas con temporizadores normales.
- **Ideal para**: Principiantes.

#### FRENÉTICO
- Mismo tablero que clásico.
- Fantasmas 1 velocidad más rápidos.
- **Ideal para**: Jugadores intermedios.

#### POTENCIADO
- Tablero con 8 puntos de poder adicionales distribuidos estratégicamente.
- Permite jugar más tiempo en modo "asustado".
- **Ideal para**: Estrategia defensiva.

#### LABERINTO
- Tablero modificado con 10 paredes extras que restringen el movimiento.
- Crea nuevos corredores y pasillos.
- Requiere mejor planificación de rutas.
- **Ideal para**: Desafío táctico.

#### FRUTAL
- Fruta aparece 3 segundos antes (5 segundos en lugar de 8).
- Fruta dura 2 segundos más (12 segundos en lugar de 10).
- Mayor recompensa por comer frutas.
- **Ideal para**: Jugadores que buscan bonus.

### Progresión de dificultad

La dificultad aumenta según tres factores:

1. **Velocidad de fantasmas** (`ghostBonus`):
   - Nivel 1-5: Entre 0 y 0.
   - Nivel 6-10: Entre 1 y 2.

2. **Modificaciones del tablero**:
   - Niveles con laberinto tienen más paredes.
   - Niveles potenciados tienen más puntos de poder.

3. **Temporizadores de frutas**:
   - Niveles FRUTAL tienen frutas más frecuentes y duraderas.

### Cálculo de dificultad

```js
function getLevelConfig(level) {
  const type = getLevelType(level);
  const difficulty = Math.floor((level - 1) / LEVEL_TYPES.length);
  return {
    label: type.label,
    ghostBonus: type.ghostBonus + Math.floor(difficulty / 2),
    fruitAppearMs: FRUIT_APPEAR_MS + type.fruitAppearBonus,
    fruitLifeMs: FRUIT_LIFE_MS + type.fruitLifeBonus,
    useExtraPowerPellets: type.id === 'power',
    useMaze: type.id === 'maze'
  };
}
```

### Selección de nivel en código

Función en `ui.js`: `buildLevelGrid()`

Genera 10 tarjetas de nivel con:
- Número del nivel.
- Tipo de nivel (label).
- Indicador de dificultad (⚡ + bonus).

Cada tarjeta es clickeable y muestra estado `selected` cuando se selecciona.

---

## Notas de desarrollo

### Agregar un nuevo personaje

1. Crear carpeta en `Pacman_Imagenes/{NombrePersonaje}/`.
2. Agregar sprites con nombres esperados (ver sección "Personajes y skins").
3. Agregar entrada a `CHARACTERS` en `config.js`:
   ```js
   { folder: 'NombrePersonaje', name: 'NOMBRE', desc: 'Descripción...', color: '#RRGGBB' }
   ```

### Modificar dificultad de fantasmas

En `config.js`, ajustar `ghostBonus`:
```js
{ id: 'fast', label: 'FRENÉTICO', ghostBonus: 1 }
```

Mayor `ghostBonus` = fantasmas más rápidos.

### Cambiar tamaño del tablero

En `config.js`:
```js
const COLS = 21;  // número de columnas
const ROWS = 23;  // número de filas
```

---

**Versión**: 1.0  
**Última actualización**: 2026-05-28
