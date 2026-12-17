# BTS-Pac-Borahae

Juego arcade estilo Pac-Man con temática BTS, hecho con HTML5 Canvas, CSS3 y JavaScript puro. Elige a tu integrante favorito, recorre Magic Shop, Dynamite Disco y Mikrokosmos, come notas y corazones, activa las ARMY Bombs y escapa de los Glitches de Silencio.

## Tabla de contenido

- [Tecnologías](#tecnologías)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Cómo jugar](#cómo-jugar)
- [Personajes y habilidades](#personajes-y-habilidades)
- [Niveles](#niveles)
- [Enemigos e inteligencia artificial](#enemigos-e-inteligencia-artificial)
- [Mecánicas y puntuación](#mecánicas-y-puntuación)
- [Flujo de la aplicación](#flujo-de-la-aplicación)
- [Detalles técnicos](#detalles-técnicos)
- [Integraciones y APIs del navegador](#integraciones-y-apis-del-navegador)
- [Pruebas y verificación](#pruebas-y-verificación)
- [Autor](#autor)
- [Costo de creación (estimado por tokens)](#costo-de-creación-estimado-por-tokens)

## Tecnologías

| Capa | Tecnología | Uso |
| --- | --- | --- |
| Estructura | HTML5 | Semántica de pantallas, HUD, botones y canvas |
| Estilos | CSS3 | Variables, gradientes, animaciones, grid/flex y diseño responsive (breakpoints en 640 px y 400 px) |
| Lógica | JavaScript vanilla (ES6+) | IIFE con `'use strict'`, sin frameworks ni dependencias de runtime |
| Render | Canvas 2D | Juego principal de 560×620 px (28×31 tiles de 20 px), fondo pre-renderizado y sprites cacheados |
| Audio | Web Audio API | Efectos y música chiptune sintetizados en tiempo real (osciladores + envolventes de ganancia) |
| Persistencia | `localStorage` | Récord, integrante seleccionado y estado de sonido |
| Tipografías | Google Fonts | `Press Start 2P` (pixel) y `Baloo 2` (cuerpo), con fallback a `Courier New` / `Trebuchet MS` |

- **Sin build, sin npm, sin backend**: no hay paso de compilación ni peticiones de red más allá de las fuentes (opcionales).
- **Sin recursos gráficos externos**: todos los personajes, fantasmas, frutas, corazones y burbujas se dibujan por código pixel a pixel.
- **Funciona con `file://`** y también servido como sitio estático.

## Estructura del proyecto

```text
BTS-Pac-Borahae/
├── index.html   # Pantallas (título, selección, juego), HUD, canvas y controles
├── style.css    # Tema visual kawaii 8-bit, animaciones y responsive
├── game.js      # Toda la lógica del juego (datos, audio, render, IA, input)
└── README.md    # Este documento
```

## Instalación y ejecución

### Requisitos

- Un navegador moderno con soporte de Canvas 2D, Web Audio API y ES6 (Chrome, Edge, Firefox o Safari actuales).
- No se requiere instalar nada para jugar.
- Opcional: Python 3 o Node.js si prefieres servir la carpeta con un servidor local.

### Opción A: abrir directamente (más rápido)

1. Descarga o clona el repositorio.
2. Entra en la carpeta `BTS-Pac-Borahae`.
3. Abre `index.html` con doble clic o arrástralo a tu navegador.

En Windows también puedes ejecutar:

```powershell
Start-Process .\index.html
```

### Opción B: servidor local

```bash
# Desde la carpeta del proyecto
python -m http.server 8080
```

Luego abre `http://localhost:8080` en el navegador.

Con Node.js también puedes usar:

```bash
npx serve .
```

### Opción C: móvil en la misma red

1. Sirve la carpeta con `python -m http.server 8080 --bind 0.0.0.0`.
2. Abre `http://IP-DE-TU-PC:8080` en el navegador del móvil.
3. El juego muestra D-pad táctil y admite gestos de deslizamiento sobre el tablero.

### Notas de ejecución

- El audio solo se activa tras la primera interacción (política de autoplay de los navegadores).
- Sin conexión a Internet el juego funciona igual; las fuentes usan tipografías de reemplazo.
- El récord y las preferencias se guardan por navegador y origen (`localStorage`).

## Cómo jugar

- **Mover:** flechas del teclado o `WASD`; también D-pad en pantalla o deslizando el dedo sobre el canvas.
- **Pausa:** tecla `P` o `Esc`, o botón `PAUSA`.
- **Sonido:** botón `SONIDO` en cualquier pantalla, o tecla `M` durante el juego.
- **Elegir integrante:** clic/tap en la tarjeta o teclas `1`-`7` en la pantalla de selección.
- **Confirmar:** `Enter` o `Espacio` avanza en título/selección y pasa al siguiente nivel tras completar uno.
- **Objetivo:** recoger todos los corazones de nota del laberinto, usar las ARMY Bombs para comer fantasmas, sumar puntos con las frutas y sobrevivir a los 3 niveles.

## Personajes y habilidades

Cada integrante tiene un sprite chibi procedural, un color de estela propio y una habilidad pasiva:

| Integrante | Habilidad | Efecto real en el juego |
| --- | --- | --- |
| **RM** | Mente Brillante | El modo Concierto (ARMY Bomb) dura +2.5 s |
| **Jin** | Corazón Radiante | Empieza con 4 vidas en lugar de 3 |
| **Suga** | Modo Michi | Los fantasmas se mueven 8 % más lentos |
| **J-Hope** | Sol de Esperanza | +8 % de velocidad mientras el modo Concierto está activo |
| **Jimin** | Mochi Bounce | +5 % de velocidad y tolerancia de giro más amplia (0.42 en vez de 0.34 tiles) |
| **V** | Boina Azul | Las frutas otorgan +50 % de puntos |
| **Jungkook** | Bunny Hop | +15 % de velocidad durante 4 s tras activar una ARMY Bomb, y el modo Concierto dura +1.5 s |

La selección se guarda en `localStorage` y se mantiene entre sesiones.

## Niveles

Los tres niveles comparten rejilla de 28 columnas × 31 filas y 377 corazones de nota cada uno, con 4 ARMY Bombs en las esquinas y túneles/portales laterales en la fila 15.

| # | Nivel | Paleta | Fruta bonus | Puntos fruta | Duración ARMY Bomb | Velocidad base de fantasmas | Escala de aparición de fantasmas |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **Magic Shop** | Morado, lila y rosa noche | Ballena | +200 | 8 s | 4.30 tiles/s | ×1.00 |
| 2 | **Dynamite Disco** | Turquesa, dorado y coral | Ramen | +400 | 7 s | 4.65 tiles/s | ×0.85 |
| 3 | **Mikrokosmos** | Índigo, azul y lila | Micrófono dorado | +600 | 6 s | 5.00 tiles/s | ×0.70 |

- Cada nivel tiene su propio laberinto, casa de fantasmas decorada (`MAGIC`, `DISCO`, `MIKRO`), fondo temático (luna, luces de discoteca, anillos cósmicos) y paleta de muros y estrellas.
- **Mapa:** `#` muro, `.` corazón de nota, `o` ARMY Bomb, `_` se convierte en celda transitable.
- **Inicio del jugador:** fila 23, columna 13. **Frutas:** fila 19, columnas 12 (niveles 1 y 2) y 14 (nivel 3). **ARMY Bombs:** (1,1), (1,25), (29,1) y (29,25).
- **Túneles:** las columnas 0 y 27 de la fila 15 son transitables y conectan por wrap horizontal; los fantasmas reducen su velocidad un 15 % en esa zona.

## Enemigos e inteligencia artificial

Cuatro "Glitches de Silencio" con IA clásica de persecución por tiles:

| Fantasma | Color | Comportamiento | Esquina de dispersión |
| --- | --- | --- | --- |
| Chaser | Coral `#fb7185` | Persigue directamente la posición del jugador | (26, 1) |
| Ambusher | Azul frío `#38bdf8` | Apunta 4 tiles delante de la dirección del jugador | (1, 1) |
| Erratic | Verde ácido `#a3e635` | Vector duplicado desde el jugador (2 tiles delante) respecto al Chaser | (26, 29) |
| Patroller | Gris `#94a3b8` | Persigue si el jugador está a menos de 8 tiles; si no, patrulla su esquina | (1, 29) |

- **Estados:** `sleeping` (espera inicial con Zzz) → `normal` → asustado mientras dura el modo Concierto → `eaten` (vuelve a casa a 9.5 tiles/s) → `normal`.
- **Ciclo de modos:** dispersión 5 s al inicio (4 s tras reaparecer) → persecución 20 s → dispersión 7 s, alternándose. Al cambiar de modo los fantasmas invierten su dirección. El temporizador se pausa durante el modo Concierto.
- **Aparición:** salen escalonadamente a los 0.6 s, 3.4 s, 6.2 s y 9.0 s (multiplicado por la escala del nivel).
- **Decisiones:** eligen dirección solo al llegar al centro de cada tile, sin dar marcha atrás salvo en callejones sin salida, cambio de modo o al ser comidos. Asustados se mueven al azar y se ralentizan al 55 %; parpadean en los últimos 2 s.
- **Velocidades:** base 4.3 + 0.35 × nivel; ×0.92 si juegas con Suga; ×1.05 cuando quedan menos de 20 corazones.
- **Colisión:** distancia menor a 0.72 tiles. Con poder activo se come al fantasma; si no, pierdes una vida.

## Mecánicas y puntuación

| Acción | Efecto |
| --- | --- |
| Comer corazón de nota (`.`) | +10 puntos |
| Comer ARMY Bomb (`o`) | +50 puntos y activa el modo Concierto |
| Comer fantasma asustado | +200, +400, +800 y +1600 (combo que se reinicia al acabar el poder o perder una vida) |
| Ballena / Ramen / Micrófono | +200 / +400 / +600 (×1.5 con V) |
| Vida extra | Cada 10 000 puntos, hasta un máximo de 5 vidas (después el umbral sube de 20 000 en 20 000) |

- **Frutas bonus:** aparecen al comer el 30 % y el 70 % de los corazones del nivel (113 y 263), duran 10 s y muestran un anillo de cuenta regresiva.
- **Burbujas de micrófono:** obstáculo dinámico; aparecen cada 7–11 s (máx. 2 simultáneas), duran 6 s y reducen la velocidad del jugador al 55 % mientras esté dentro de su radio. No aparecen cerca del jugador, fantasmas ni fruta.
- **Vidas:** 3 (4 con Jin). Al perder una vida: animación de muerte de 1.8 s, se conservan el mapa comido y los puntos, y se reinician jugador, fantasmas, burbujas y temporizadores. Con 0 vidas se muestra **Game Over**.
- **Victoria:** al completar el tercer nivel se muestra la pantalla **¡Victoria!** con mensaje motivacional, puntos y récord.
- **Modo Concierto:** luces rosas/lila, aura en el jugador, insignia con barra de tiempo restante y fantasmas vulnerables.
- **Efectos:** estela de corazones/estrellas del color del personaje, partículas, textos flotantes, parpadeo de estrellas y sacudida de pantalla en eventos importantes.

## Flujo de la aplicación

### Máquina de estados

```text
title ──(JUGAR / Enter)──► select ──(JUGAR COMO X / Enter)──► playing
  ▲                          │  ▲                               │
  └────(volver / menú)───────┘  └──(cambiar integrante)─────────┤
                                                                ├──(P / Esc / PAUSA)──► paused
                                                                │                         │
                                                                │◄──(CONTINUAR / P / Esc)─┘
                                                                ├──(vida = 0)──► dying ──► gameover
                                                                │                  │
                                                                │◄─(vidas > 0)─────┘ (reaparece)
                                                                └──(0 corazones)──► levelclear
                                                                                      │
                                                                        (nivel < 3)──► siguiente nivel ──► playing
                                                                        (nivel 3)───► victory
```

### Pantallas y transiciones

1. **Título (`title`):** logo, récord guardado, botón `JUGAR`, botón de sonido y tira animada con los 7 chibis. `Enter`/`Espacio` o el botón llevan a la selección.
2. **Selección (`select`):** rejilla con las 7 tarjetas (canvas 96×96, nombre y habilidad), panel descriptivo, botón `JUGAR COMO <NOMBRE>`, botón de volver y botón de sonido. Teclas `1`-`7` seleccionan; `Enter`/`Espacio` inician partida.
3. **Juego (`playing`):** HUD con puntos, nivel, vidas (corazones) y personaje; canvas del laberinto; insignia `CONCIERTO`; D-pad táctil; botones `PAUSA` y `SONIDO`.
4. **Pausa (`paused`):** superposición con `CONTINUAR`, `CAMBIAR INTEGRANTE` y `MENÚ`; congela el bucle y detiene la música.
5. **Muerte (`dying`):** 1.8 s de animación; después reaparece o muestra Game Over.
6. **Nivel completado (`levelclear`):** superposición con puntos y botones `SIGUIENTE NIVEL` (también `Enter`/`Espacio`) y `CAMBIAR INTEGRANTE`.
7. **Game Over (`gameover`):** mensaje motivacional, puntos, récord y botones `REINTENTAR`, `CAMBIAR INTEGRANTE` y `MENÚ`.
8. **Victoria (`victory`):** mensaje final "Purple You", puntos, récord y botones `JUGAR DE NUEVO`, `CAMBIAR INTEGRANTE` y `MENÚ`.

Las acciones de las superposiciones se resuelven por delegación de eventos con `data-action` (`resume`, `retry`, `again`, `change`, `menu`, `next`).

### Ciclo de juego por fotograma

1. `requestAnimationFrame` calcula `dt` limitado a 50 ms para evitar saltos.
2. `update(dt)` solo se ejecuta en `playing`, `dying`, `levelclear`, `gameover` y `victory` (en `paused` el mundo queda congelado).
3. En `playing`: temporizadores de poder y bonus → modo de fantasmas → jugador (avance, giros, comer, estela) → fantasmas → fruta → burbujas → partículas → textos flotantes → insignia → fin de nivel → colisiones → vidas extra → HUD.
4. `render(t)` redibuja fondo cacheado, estrellas, portales, pellets, fruta, burbujas, modo Concierto, partículas, fantasmas, jugador y textos; aplica sacudida de cámara y atenuación en fin de nivel/victoria.

## Detalles técnicos

### `index.html`
- Contiene tres `<section class="screen">` (`titleScreen`, `selectScreen`, `gameScreen`) de las que solo una tiene la clase `active`.
- Canvas: `#game` (560×620), `#hudChar` (32×32) y canvas creados dinámicamente para tarjetas (96×96) y tira del título (48×48).
- Controles: `#btnPlay`, `#btnStart`, `#btnBackTitle`, `#btnPause`, `#btnMute`, botones `.sound-btn`, `.dpad-btn[data-dir]` y `#overlayCard`.
- Se carga `style.css` y al final `game.js` (sin módulos, compatible con `file://`).

### `style.css`
- Variables CSS para paleta (`--night`, `--purple`, `--lilac`, `--pink`, `--hot`, `--blue`, `--gold`), tipografías y efectos.
- Fondo con gradientes radiales y estrellas animadas (`starDrift`); estilos pixel para botones, HUD, tarjetas y overlays.
- Responsive: `@media (max-width: 640px)` y `@media (max-width: 400px)` reorganizan HUD, controles y selección; el canvas se escala manteniendo proporción.
- `touch-action: none` en los controles táctiles para evitar gestos del navegador; `user-select: none` para que los toques no seleccionen texto.

### `game.js` (IIFE, sin dependencias)
- **Constantes:** `TILE = 20`, `COLS = 28`, `ROWS = 31`, `TURN_TOL = 0.34`.
- **Datos:** `CHARACTERS` (7), `LEVELS` (3, con filas del mapa, spawns, fruta, poderes y paleta), `GHOST_DEFS` (4).
- **Sprites procedurales:** `drawChibi`, `drawGhostSprite`, `drawHeartPixels`, `makePelletSprite`, `makePowerSprite`, `makeFruitSprite`.
- **Fondo cacheado:** `buildBackground` pinta en un canvas fuera de pantalla el degradado, nebulosas, estrellas, muros, casa y portales para no recalcularlos cada fotograma.
- **Movimiento:** `advance` mueve por tiles con paso fraccional y wrap horizontal; el jugador puede girar en el centro del tile o a mitad de camino dentro de la tolerancia (se ajusta al centro); `playerDecideAtCenter` y `playerTryMidTurn` gestionan la dirección deseada y la inversión inmediata.
- **Audio:** `initAudio`, `tone`, `playEat`, `playPower`, `playGhostEat`, `playFruit`, `playFruitSpawn`, `playDeath`, `playLevelUp`, `playWin`, `playExtra`, `playGameOver`, `playClick`, `startMusic`, `stopMusic`. Melodía de 32 notas y bajo de 8 notas con `setInterval` de 145 ms.
- **Aleatoriedad:** `mulberry32` para fondos/estrellas deterministas por nivel; `Math.random` para IA asustada, burbujas y partículas.
- **Utilidades:** `roundRect`, `clamp`, `midi`, `addScore`, `updateHUD`, `updateHighScore`, `showOverlay`, `hideOverlay`, `showScreen`.

### Persistencia (`localStorage`)

| Clave | Valores | Uso |
| --- | --- | --- |
| `btsPacHigh` | número como texto | Récord mostrado en título, Game Over y Victoria |
| `btsPacChar` | `0`–`6` | Integrante seleccionado (índice en `CHARACTERS`) |
| `btsPacSound` | `'1'` / `'0'` | Sonido activado o silenciado (por defecto activado) |

### Entrada

- **Teclado:** `ArrowUp/Down/Left/Right`, `W/A/S/D` (mayúsculas y minúsculas), `Enter`, `Espacio`, `P`, `Esc`, `M` y dígitos `1`-`7`. Se llama a `preventDefault` en flechas y espacio.
- **D-pad táctil:** `pointerdown` fija la dirección deseada; `pointerup`, `pointerleave` y `pointercancel` quitan el estado pulsado.
- **Deslizamiento:** en el canvas, un arrastre de más de 18 px elige la dirección dominante.
- **Cambio de dirección:** la dirección deseada se aplica en la inversión exacta, en el centro del siguiente tile o en un giro suave dentro de la tolerancia.

## Integraciones y APIs del navegador

| API / Recurso | Tipo de interacción | Notas |
| --- | --- | --- |
| Canvas 2D | Render principal y de sprites | Sin librerías externas; `imageSmoothingEnabled = false` para look pixel |
| Web Audio API | Efectos y música | Se inicializa con el primer gesto del usuario; `AudioContext` con `GainNode` maestro |
| `localStorage` | Lectura/escritura de récord, personaje y sonido | Sin cookies ni almacenamiento remoto |
| Keyboard Events | Controles de teclado | Listener global en `window` |
| Pointer Events | D-pad, botones y gestos sobre canvas | Compatible con ratón y táctil |
| `requestAnimationFrame` | Bucle de juego y render | `dt` acotado a 0.05 s |
| Google Fonts | Carga de `Press Start 2P` y `Baloo 2` | Única petición externa; el juego funciona sin ella |
| `Start-Process` / servidor estático | Formas de abrir la app | No hay backend ni API propia |

La aplicación no usa backend, base de datos, autenticación, analítica, cookies, Service Worker ni dependencias npm en tiempo de ejecución.

## Pruebas y verificación

Durante el desarrollo se validó con pruebas automatizadas en Chrome (Playwright) y revisión visual:

- Los 3 niveles tienen 31 filas de 28 columnas, 377 corazones alcanzables cada uno, spawns transitables, casa sólida y túneles abiertos.
- Flujo completo: título → selección (7 tarjetas) → partida → comer → ARMY Bomb → comer fantasma → fruta → nivel completado → nivel 2 → nivel 3 → victoria.
- Pausa, reanudación, silencio, Game Over, reintento y cambio de integrante.
- Vista móvil 390×844 sin desbordamiento horizontal y con D-pad funcional; sin errores de consola.

## Autor

**Carla-dev55** — idea, requisitos, diseño del juego y dirección del proyecto.

## Costo de creación (estimado por tokens)

- **Herramienta:** opencode con modelo DeepSeek V4.1 Flash Free.
- **Tokens estimados:** ≈ 250,000 tokens en total (≈ 200,000 de entrada acumulada y ≈ 50,000 de salida), contando código, pruebas, mapas y documentación.
- **Costo estimado:** **$0.00 USD** (modelo gratuito). Equivalente aproximado con una API de pago de gama económica: ≈ $0.02–$0.05 USD.

> Nota: las cifras son una aproximación, ya que el consumo exacto depende de la plataforma y del historial de conversación.
