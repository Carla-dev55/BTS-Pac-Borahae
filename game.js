(() => {
  'use strict';

  const TILE = 20;
  const COLS = 28;
  const ROWS = 31;
  const W = COLS * TILE;
  const H = ROWS * TILE;
  const TAU = Math.PI * 2;
  const TURN_TOL = 0.34;
  const DIRS = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 }
  ];

  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const CHARACTERS = [
    {
      id: 'rm', name: 'RM', role: 'Lider · Mente brillante',
      hair: '#b794f6', hairDark: '#7c3aed', hairLight: '#ddd6fe', longHair: true,
      shirt: '#7c3aed', trail: '#c4b5fd', accessory: 'headphones',
      acc1: '#4c1d95', acc2: '#c4b5fd',
      abilityName: 'Mente Brillante', ability: 'Modo Concierto +2.5s',
      desc: 'El lider del grupo. Su calma hace que las ARMY Bombs brillen mas tiempo.'
    },
    {
      id: 'jin', name: 'Jin', role: 'Worldwide Handsome',
      hair: '#4a2c2a', hairDark: '#2d1b1b', hairLight: '#7a5548', longHair: false,
      shirt: '#fb7185', trail: '#fda4af', accessory: 'crown',
      acc1: '#fbbf24', acc2: '#f9a8d4',
      abilityName: 'Corazon Radiante', ability: 'Empiezas con 1 vida extra',
      desc: 'Su sonrisa ilumina el escenario. Nunca te faltara un corazon.'
    },
    {
      id: 'suga', name: 'Suga', role: 'Genio dormilon',
      hair: '#8fe3c0', hairDark: '#2f9e7a', hairLight: '#d1fae5', longHair: false,
      shirt: '#2dd4bf', trail: '#99f6e4', accessory: 'catbeanie',
      acc1: '#2f6f5e', acc2: '#f9a8d4',
      abilityName: 'Modo Michi', ability: 'Glitches 8% mas lentos',
      desc: 'Con su gorrito de gatito, hasta los glitches se calman.'
    },
    {
      id: 'jhope', name: 'J-Hope', role: 'Sol de esperanza',
      hair: '#8b5a2b', hairDark: '#5c3a1a', hairLight: '#c08a50', longHair: false,
      shirt: '#fb7185', trail: '#fda4af', accessory: 'headband',
      acc1: '#ff7a59', acc2: '#ffd166',
      abilityName: 'Sol de Esperanza', ability: '+8% velocidad en Concierto',
      desc: 'Su energia contagiosa te hace brillar mas rapido.'
    },
    {
      id: 'jimin', name: 'Jimin', role: 'Mochi tierno',
      hair: '#ffe08a', hairDark: '#d4a72c', hairLight: '#fff3c4', longHair: false,
      shirt: '#f9a8d4', trail: '#fbcfe8', accessory: 'chick',
      acc1: '#ffd93d', acc2: '#ff9f1c',
      abilityName: 'Mochi Bounce', ability: '+5% velocidad y giros suaves',
      desc: 'Ligero como un pollito, se cuela por cada esquina.'
    },
    {
      id: 'v', name: 'V', role: 'Artista azul',
      hair: '#2b2b3d', hairDark: '#16161f', hairLight: '#4a4a66', longHair: true, curly: true,
      shirt: '#60a5fa', trail: '#93c5fd', accessory: 'beret',
      acc1: '#3b4cca', acc2: '#93c5fd',
      abilityName: 'Boina Azul', ability: 'Las frutas dan +50% puntos',
      desc: 'Su estilo unico convierte cada recompensa en una obra de arte.'
    },
    {
      id: 'jungkook', name: 'Jungkook', role: 'Bunny golden',
      hair: '#1f1f2e', hairDark: '#0f0f17', hairLight: '#3a3a52', longHair: false,
      shirt: '#a78bfa', trail: '#ddd6fe', accessory: 'bunny',
      acc1: '#f8fafc', acc2: '#f9a8d4',
      abilityName: 'Bunny Hop', ability: '+15% velocidad 4s tras ARMY Bomb',
      desc: 'El conejito dorado no se detiene cuando empieza el concierto.'
    }
  ];

  const LEVELS = [
    {
      name: 'Magic Shop',
      rows: [
        '############################',
        '#o..#.........#.....#....o##',
        '#.#.#.###.#.#.#.#####.#.#.##',
        '#...#...#.#...#.......#.#.##',
        '#.###.#.#.###.#.####.##.####',
        '#.......#...#.#.#.....#...##',
        '###.#.#####.#.###.###.#.#.##',
        '#...#.#...#.#.....#.#.#.#.##',
        '#.###.#.###.#######.#.###.##',
        '#.#.....#...#.......#.....##',
        '#.#######.#.#.###.######..##',
        '#...#.....#.._..#.........##',
        '###.#.#############.########',
        '#...#.....#########.....#.##',
        '#.###.###.#############.#.##',
        '__..#...#_#########_..#...__',
        '#.#.#.#.#.#########.#.###.##',
        '#.#...#.#.#########.#.#.#.##',
        '#.#####.#.#########.#.#.#.##',
        '#.......#...__......#.#...##',
        '#...#####.#.#.###.###.#.#.##',
        '#.#.......#.#.#.#.#.....#.##',
        '#.#.##.##.###.#.#.#######.##',
        '#.#.#.....#.._#.#.....#...##',
        '#.#.#.#####.###.#####.#.#.##',
        '#.#.#.#...#.#.....#.#...#.##',
        '#.#.#.#.#.#.#.#.#.#.#.###.##',
        '#...#.#.#.#.#.#.#.........##',
        '#.###.#...#.###.#########.##',
        '#o......#.......#........o##',
        '############################'
      ],
      player: [23, 13],
      fruit: [19, 12],
      powers: [[1, 1], [1, 25], [29, 1], [29, 25]],
      ghosts: [[11, 13], [19, 13], [15, 9], [15, 19]],
      fruitType: 'whale',
      fruitValue: 200,
      palette: {
        bg1: '#140a2e', bg2: '#2b1055', nebula: 'rgba(168,85,247,0.11)',
        wallA: '#7c3aed', wallA2: '#6d28d9', wallB: '#a855f7', wallC: '#ec4899',
        wallEdge: '#2a1240', wallGlow: 'rgba(168,85,247,0.16)', wallHi: 'rgba(255,255,255,0.34)',
        star1: '#ffffff', star2: '#f9a8d4', accent: '#f0abfc'
      }
    },
    {
      name: 'Dynamite Disco',
      rows: [
        '############################',
        '#o..#...........#........o##',
        '###.#.#########.###.#.#.#.##',
        '#.#.#.#...#...#...#...#...##',
        '#.#.#.#.#.#.#.###.#######.##',
        '#.#.#.#.#...#...#.#.......##',
        '#.#.#.#.######..#.#.#####.##',
        '#.#.#...#.......#.#...#.#.##',
        '#.#.#.###.#.#.###.###.#.#.##',
        '#...#.#...#.....#.....#.#.##',
        '#.###.#.#.##.##.###.###.#.##',
        '#...#...#...._..#.........##',
        '###.#####.#########.#.######',
        '#.......#.#########.....#.##',
        '#.#####.#.#############.#.##',
        '__....#.._#########_..#...__',
        '#.#.#.#############.#.###.##',
        '#...#.#...#########.#...#.##',
        '#.###.#.#.#########.###.#.##',
        '#...#...#...__..#.....#...##',
        '###.#######.#####.###.#..###',
        '#...#.....#.#.....#.#.#...##',
        '#..####.###.#.###.#.#.###.##',
        '#.......#...#_......#...#.##',
        '#####...#.#.#######.###.#.##',
        '#.#...#.#.......#...#...#.##',
        '#.#.###.###.#####.###.###.##',
        '#...#...#...#...#.#.#...#.##',
        '#.#####.#.#.#.#.#.#.###.#.##',
        '#o......#.....#.......#..o##',
        '############################'
      ],
      player: [23, 13],
      fruit: [19, 12],
      powers: [[1, 1], [1, 25], [29, 1], [29, 25]],
      ghosts: [[11, 13], [19, 13], [15, 9], [15, 19]],
      fruitType: 'ramen',
      fruitValue: 400,
      palette: {
        bg1: '#06202a', bg2: '#0d3b4f', nebula: 'rgba(45,212,191,0.10)',
        wallA: '#fbbf24', wallA2: '#f59e0b', wallB: '#2dd4bf', wallC: '#fb7185',
        wallEdge: '#0f172a', wallGlow: 'rgba(45,212,191,0.17)', wallHi: 'rgba(255,255,255,0.4)',
        star1: '#fef3c7', star2: '#99f6e4', accent: '#fde68a'
      }
    },
    {
      name: 'Mikrokosmos',
      rows: [
        '############################',
        '#o#...#.....#............o##',
        '#.#.###.#.###.#####.#.######',
        '#.#.................#.....##',
        '#.#.###.#.#.#.###########.##',
        '#.....#.....#.............##',
        '#####.#.#####.#.###.########',
        '#.#.....#.....#...#.#.....##',
        '#.#.###.#.###.###.#.#.###.##',
        '#.#.#.#.#.#.........#.#.#.##',
        '#.#.#.#.#.#.#########.#.#.##',
        '#...#.....#.._........#.#.##',
        '#.#######.#########.###.#.##',
        '#.#.....#.#########.....#.##',
        '#.#.###.#################.##',
        '__....#.._#########_..#...__',
        '#.###.###.#########.#.#..###',
        '#...#.#...#########.#.#...##',
        '###.#.#..##########.#.#.#.##',
        '#.#.#.#.....#__.....#.....##',
        '#.#.#.#####.#.###.#######.##',
        '#...#.#...#.#...#.#.......##',
        '#.###.#.###.###.#.###.######',
        '#.#...#.#...#_..#...#.....##',
        '#.#.###.#.#########.###.#.##',
        '#...#...#.#.........#.....##',
        '#.###.#...#.#########.######',
        '#...#.#...#.#.......#.....##',
        '#.###.#.#.#.#.#.###.#####.##',
        '#o....#.....#.....#......o##',
        '############################'
      ],
      player: [23, 13],
      fruit: [19, 14],
      powers: [[1, 1], [1, 25], [29, 1], [29, 25]],
      ghosts: [[11, 13], [19, 13], [15, 9], [15, 19]],
      fruitType: 'mic',
      fruitValue: 600,
      palette: {
        bg1: '#050818', bg2: '#1e1b4b', nebula: 'rgba(129,140,248,0.13)',
        wallA: '#818cf8', wallA2: '#6366f1', wallB: '#a78bfa', wallC: '#60a5fa',
        wallEdge: '#1e1b4b', wallGlow: 'rgba(129,140,248,0.2)', wallHi: 'rgba(255,255,255,0.4)',
        star1: '#ffffff', star2: '#c4b5fd', accent: '#c4b5fd'
      }
    }
  ];

  const GHOST_DEFS = [
    { kind: 'chaser', color: '#fb7185', scatter: { x: COLS - 2, y: 1 } },
    { kind: 'ambusher', color: '#38bdf8', scatter: { x: 1, y: 1 } },
    { kind: 'erratic', color: '#a3e635', scatter: { x: COLS - 2, y: ROWS - 2 } },
    { kind: 'patroller', color: '#94a3b8', scatter: { x: 1, y: ROWS - 2 } }
  ];

  const canvas = $('game');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = W;
  bgCanvas.height = H;
  const bgCtx = bgCanvas.getContext('2d');
  bgCtx.imageSmoothingEnabled = false;

  const game = {
    state: 'title',
    levelIndex: 0,
    score: 0,
    highScore: Number(localStorage.getItem('btsPacHigh') || 0) || 0,
    lives: 3,
    character: CHARACTERS[0],
    selectedIndex: clamp(Number(localStorage.getItem('btsPacChar') || 0) || 0, 0, CHARACTERS.length - 1),
    soundOn: localStorage.getItem('btsPacSound') !== '0',
    grid: [],
    pathTiles: [],
    dotsLeft: 0,
    totalDots: 0,
    pelletsEaten: 0,
    player: null,
    ghosts: [],
    fruit: { active: false, timer: 0, x: 0, y: 0, value: 0, thresholds: [0, 0], spawned: [false, false] },
    powerTimer: 0,
    powerDuration: 0,
    ghostCombo: 0,
    ghostMode: 'scatter',
    modeTimer: 5,
    bubbles: [],
    bubbleTimer: 6,
    particles: [],
    floaters: [],
    twinkles: [],
    shake: 0,
    deathTimer: 0,
    anim: 0,
    elapsed: 0,
    trailTimer: 0,
    bunnyTimer: 0,
    nextExtraLife: 10000,
    hudDirty: true,
    lastHighSave: 0
  };

  let pelletSprite = null;
  let powerSprite = null;
  const fruitSprites = {};

  let actx = null;
  let master = null;
  let musicTimer = null;
  let musicStep = 0;
  let eatFlip = 0;
  let lastEatSound = 0;

  const MELODY = [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84, 81, 79, 76, 74, 71, 74, 79, 74, 72, 76, 79, 83, 81, 79, 76, 72, 74, 76, 79, 76];
  const BASS = [48, 48, 55, 55, 53, 53, 50, 50];

  function initAudio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      actx = new AC();
      master = actx.createGain();
      master.gain.value = game.soundOn ? 0.5 : 0;
      master.connect(actx.destination);
    }
    if (actx.state === 'suspended') actx.resume().catch(() => {});
  }

  function tone(freq, dur, type = 'square', vol = 0.1, slideTo = null, delay = 0) {
    if (!actx || !game.soundOn) return;
    const t0 = actx.currentTime + delay;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function playEat() {
    const now = performance.now();
    if (now - lastEatSound < 50) return;
    lastEatSound = now;
    tone(eatFlip++ % 2 ? 1046 : 880, 0.055, 'square', 0.05);
  }

  function playPower() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.09, 'triangle', 0.09, null, i * 0.06));
    tone(1568, 0.2, 'sine', 0.05, null, 0.24);
  }

  function playGhostEat() {
    tone(1200, 0.12, 'square', 0.09, 300);
    tone(1600, 0.08, 'triangle', 0.06, null, 0.1);
  }

  function playFruit() {
    [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.08, 'triangle', 0.08, null, i * 0.05));
  }

  function playFruitSpawn() {
    tone(1318, 0.06, 'sine', 0.05);
    tone(1760, 0.08, 'sine', 0.04, null, 0.06);
  }

  function playDeath() {
    [660, 550, 440, 330, 247, 196].forEach((f, i) => tone(f, 0.12, 'sawtooth', 0.09, null, i * 0.1));
  }

  function playLevelUp() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.1, 'square', 0.08, null, i * 0.09));
  }

  function playWin() {
    const seq = [523, 659, 784, 1046, 1318, 1568, 1318, 1568, 2093];
    seq.forEach((f, i) => tone(f, 0.14, 'triangle', 0.09, null, i * 0.12));
    [523, 659, 784].forEach((f, i) => tone(f, 0.3, 'sine', 0.05, null, 0.9 + i * 0.05));
  }

  function playExtra() {
    [1046, 1318, 1568].forEach((f, i) => tone(f, 0.08, 'sine', 0.07, null, i * 0.06));
  }

  function playGameOver() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.18, 'triangle', 0.07, null, i * 0.14));
  }

  function playClick() {
    tone(740, 0.04, 'square', 0.04);
  }

  function startMusic() {
    if (!game.soundOn || musicTimer) return;
    initAudio();
    if (!actx) return;
    musicStep = 0;
    musicTimer = setInterval(() => {
      if (!game.soundOn) return;
      const i = musicStep % MELODY.length;
      tone(midi(MELODY[i]), 0.13, 'triangle', 0.032);
      if (i % 2 === 0) tone(midi(BASS[(i / 2) % BASS.length]), 0.22, 'sine', 0.038);
      if (i % 8 === 0) tone(midi(MELODY[i] + 12), 0.05, 'square', 0.012);
      musicStep++;
    }, 145);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function updateSoundButtons() {
    document.querySelectorAll('.sound-btn').forEach((b) => {
      b.textContent = game.soundOn ? 'SONIDO ON' : 'SONIDO OFF';
      b.classList.toggle('muted', !game.soundOn);
    });
  }

  function toggleSound() {
    game.soundOn = !game.soundOn;
    localStorage.setItem('btsPacSound', game.soundOn ? '1' : '0');
    if (master) master.gain.value = game.soundOn ? 0.5 : 0;
    if (!game.soundOn) stopMusic();
    else if (game.state === 'playing') startMusic();
    updateSoundButtons();
    if (game.soundOn) playClick();
  }

  function roundRect(c2d, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    c2d.beginPath();
    c2d.moveTo(x + rr, y);
    c2d.arcTo(x + w, y, x + w, y + h, rr);
    c2d.arcTo(x + w, y + h, x, y + h, rr);
    c2d.arcTo(x, y + h, x, y, rr);
    c2d.arcTo(x, y, x + w, y, rr);
    c2d.closePath();
  }

  const HEART7 = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];

  function drawHeartPixels(c2d, cx, cy, color, shadow) {
    const ox = Math.round(cx - 3);
    const oy = Math.round(cy - 3);
    if (shadow) {
      c2d.fillStyle = shadow;
      for (let y = 0; y < HEART7.length; y++) {
        for (let x = 0; x < 7; x++) {
          if (HEART7[y][x] === '1') c2d.fillRect(ox + x + 1, oy + y + 1, 1, 1);
        }
      }
    }
    c2d.fillStyle = color;
    for (let y = 0; y < HEART7.length; y++) {
      for (let x = 0; x < 7; x++) {
        if (HEART7[y][x] === '1') c2d.fillRect(ox + x, oy + y, 1, 1);
      }
    }
    c2d.fillStyle = 'rgba(255,255,255,0.85)';
    c2d.fillRect(ox + 1, oy + 1, 1, 1);
  }

  function drawChibi(c2d, char, dir, walk, scale, ox = 0, oy = 0) {
    const R = (x, y, w, h, col) => {
      c2d.fillStyle = col;
      c2d.fillRect(ox + x * scale, oy + y * scale, w * scale, h * scale);
    };
    const skin = '#ffe3cf';
    const outline = '#2a1240';
    const blush = '#ff9ec7';
    const eye = '#2b1a3d';
    const white = '#ffffff';
    const hair = char.hair;
    const hd = char.hairDark;
    const hl = char.hairLight;
    const dx = dir ? (dir.x > 0 ? 1 : dir.x < 0 ? -1 : 0) : 0;
    const dy = dir ? (dir.y > 0 ? 1 : dir.y < 0 ? -1 : 0) : 0;
    const bob = walk ? Math.round(Math.sin(walk)) : 0;

    R(3, 12, 10, 4, outline);
    R(4, 12, 8, 3, char.shirt);
    R(3, 13, 1, 3, char.shirt);
    R(12, 13, 1, 3, char.shirt);
    R(3, 15, 1, 1, skin);
    R(12, 15, 1, 1, skin);
    R(5, 13, 6, 1, 'rgba(255,255,255,0.16)');

    R(4, 1 + bob, 8, 1, outline);
    R(3, 2 + bob, 10, 1, outline);
    R(2, 3 + bob, 12, 7, outline);
    R(3, 10 + bob, 10, 2, outline);

    R(4, 2 + bob, 8, 1, skin);
    R(3, 3 + bob, 10, 7, skin);
    R(4, 10 + bob, 8, 2, skin);

    R(3, 1 + bob, 10, 3, hair);
    R(2, 3 + bob, 2, char.longHair ? 6 : 4, hair);
    R(12, 3 + bob, 2, char.longHair ? 6 : 4, hair);
    R(4, 4 + bob, 3, 1, hair);
    R(9, 4 + bob, 3, 1, hair);
    R(4, 2 + bob, 3, 1, hl);
    R(3, 4 + bob, 1, 2, hd);
    R(12, 4 + bob, 1, 2, hd);

    if (char.curly) {
      R(2, 0 + bob, 2, 2, hair);
      R(5, 0 + bob, 2, 2, hair);
      R(9, 0 + bob, 2, 2, hair);
      R(12, 0 + bob, 2, 2, hair);
      R(2, 5 + bob, 1, 2, hd);
      R(13, 5 + bob, 1, 2, hd);
    }

    R(4, 7 + bob, 4, 3, white);
    R(9, 7 + bob, 4, 3, white);
    const px1 = 5 + dx;
    const py1 = 8 + dy;
    const px2 = 10 + dx;
    const py2 = 8 + dy;
    R(px1, py1, 2, 2, eye);
    R(px2, py2, 2, 2, eye);
    R(px1, py1, 1, 1, white);
    R(px2, py2, 1, 1, white);

    R(3, 10 + bob, 2, 1, blush);
    R(11, 10 + bob, 2, 1, blush);

    R(7, 11 + bob, 2, 1, '#c2255c');
    if (walk) R(7, 12 + bob, 1, 1, '#ff8fb1');

    if (char.accessory === 'headphones') {
      R(2, 0 + bob, 12, 1, char.acc1);
      R(1, 1 + bob, 1, 1, char.acc1);
      R(14, 1 + bob, 1, 1, char.acc1);
      R(1, 6 + bob, 2, 4, char.acc1);
      R(13, 6 + bob, 2, 4, char.acc1);
      R(2, 7 + bob, 1, 2, char.acc2);
      R(13, 7 + bob, 1, 2, char.acc2);
    } else if (char.accessory === 'crown') {
      R(4, 1 + bob, 8, 1, char.acc1);
      R(4, 0 + bob, 1, 1, char.acc1);
      R(6, 0 + bob, 1, 1, char.acc1);
      R(8, 0 + bob, 1, 1, char.acc1);
      R(10, 0 + bob, 1, 1, char.acc1);
      R(5, 1 + bob, 1, 1, char.acc2);
      R(8, 1 + bob, 1, 1, char.acc2);
      R(11, 1 + bob, 1, 1, char.acc2);
    } else if (char.accessory === 'catbeanie') {
      R(2, 0 + bob, 2, 2, char.acc1);
      R(12, 0 + bob, 2, 2, char.acc1);
      R(2, 0 + bob, 1, 1, char.acc2);
      R(13, 0 + bob, 1, 1, char.acc2);
      R(3, 1 + bob, 10, 2, char.acc1);
      R(2, 2 + bob, 12, 1, char.acc1);
      R(4, 1 + bob, 2, 1, '#4fd1c5');
    } else if (char.accessory === 'headband') {
      R(2, 4 + bob, 12, 1, char.acc1);
      R(12, 1 + bob, 3, 3, char.acc2);
      R(11, 0 + bob, 1, 1, char.acc2);
      R(15, 1 + bob, 1, 1, char.acc2);
      R(13, 2 + bob, 1, 1, '#fff3c4');
    } else if (char.accessory === 'chick') {
      R(6, 0 + bob, 4, 3, char.acc1);
      R(5, 1 + bob, 1, 2, char.acc1);
      R(10, 1 + bob, 1, 2, char.acc1);
      R(7, 1 + bob, 1, 1, eye);
      R(9, 1 + bob, 1, 1, eye);
      R(8, 2 + bob, 1, 1, char.acc2);
    } else if (char.accessory === 'beret') {
      R(2, 0 + bob, 12, 2, char.acc1);
      R(1, 1 + bob, 2, 1, char.acc1);
      R(13, 0 + bob, 2, 1, char.acc1);
      R(8, 0 + bob, 1, 1, char.acc2);
      R(10, 1 + bob, 2, 2, '#93c5fd');
      R(11, 1 + bob, 1, 1, '#3b82f6');
    } else if (char.accessory === 'bunny') {
      R(3, 0 + bob, 2, 5, char.acc1);
      R(11, 0 + bob, 2, 5, char.acc1);
      R(4, 1 + bob, 1, 3, char.acc2);
      R(12, 1 + bob, 1, 3, char.acc2);
    }
  }

  function makePelletSprite() {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    drawHeartPixels(g, 8, 8, '#f3e8ff', '#a855f7');
    return c;
  }

  function makePowerSprite() {
    const c = document.createElement('canvas');
    c.width = 26;
    c.height = 26;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const glow = g.createRadialGradient(13, 10, 2, 13, 10, 13);
    glow.addColorStop(0, 'rgba(244,114,182,0.85)');
    glow.addColorStop(0.55, 'rgba(244,114,182,0.25)');
    glow.addColorStop(1, 'rgba(244,114,182,0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(13, 10, 13, 0, TAU);
    g.fill();
    g.fillStyle = '#4c1d95';
    g.fillRect(10, 11, 6, 12);
    g.fillStyle = '#e9d5ff';
    g.fillRect(11, 12, 4, 10);
    g.fillStyle = '#c084fc';
    g.fillRect(12, 13, 1, 8);
    g.fillStyle = '#f472b6';
    g.fillRect(9, 7, 8, 5);
    g.fillRect(10, 5, 6, 2);
    g.fillRect(11, 4, 4, 1);
    g.fillRect(10, 12, 6, 1);
    g.fillStyle = '#fff';
    g.fillRect(10, 6, 2, 2);
    g.fillStyle = '#fef08a';
    g.fillRect(5, 6, 1, 1);
    g.fillRect(20, 9, 1, 1);
    g.fillRect(17, 19, 1, 1);
    g.fillRect(6, 18, 1, 1);
    return c;
  }

  function makeFruitSprite(type) {
    const c = document.createElement('canvas');
    c.width = 26;
    c.height = 26;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const glow = g.createRadialGradient(13, 13, 2, 13, 13, 13);
    glow.addColorStop(0, 'rgba(249,168,212,0.55)');
    glow.addColorStop(1, 'rgba(249,168,212,0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(13, 13, 13, 0, TAU);
    g.fill();

    if (type === 'whale') {
      g.fillStyle = '#7c3aed';
      g.fillRect(5, 10, 13, 7);
      g.fillRect(6, 9, 11, 1);
      g.fillRect(6, 17, 11, 1);
      g.fillStyle = '#a78bfa';
      g.fillRect(6, 10, 11, 6);
      g.fillStyle = '#ddd6fe';
      g.fillRect(7, 14, 9, 2);
      g.fillStyle = '#7c3aed';
      g.fillRect(17, 9, 3, 3);
      g.fillRect(19, 7, 2, 3);
      g.fillRect(19, 15, 2, 3);
      g.fillRect(17, 14, 3, 3);
      g.fillRect(12, 16, 3, 3);
      g.fillStyle = '#fff';
      g.fillRect(8, 11, 2, 2);
      g.fillStyle = '#2a1240';
      g.fillRect(9, 12, 1, 1);
      g.fillStyle = '#c4b5fd';
      g.fillRect(11, 6, 1, 3);
      drawHeartPixels(g, 11, 5, '#f9a8d4', '#be185d');
    } else if (type === 'ramen') {
      g.fillStyle = '#fb7185';
      g.fillRect(5, 13, 16, 6);
      g.fillRect(6, 19, 14, 1);
      g.fillStyle = '#be123c';
      g.fillRect(7, 19, 12, 1);
      g.fillStyle = '#fef3c7';
      g.fillRect(4, 11, 18, 2);
      g.fillStyle = '#fde68a';
      g.fillRect(7, 7, 12, 4);
      g.fillStyle = '#f59e0b';
      g.fillRect(8, 8, 2, 2);
      g.fillRect(12, 7, 2, 2);
      g.fillRect(15, 9, 2, 2);
      g.fillStyle = '#fff7ed';
      g.fillRect(14, 7, 4, 4);
      g.fillStyle = '#f59e0b';
      g.fillRect(15, 8, 2, 2);
      g.fillStyle = '#4ade80';
      g.fillRect(8, 10, 1, 1);
      g.fillRect(12, 10, 1, 1);
      g.fillRect(17, 10, 1, 1);
      drawHeartPixels(g, 9, 4, '#f9a8d4', null);
      drawHeartPixels(g, 16, 3, '#c4b5fd', null);
    } else {
      g.fillStyle = '#92400e';
      g.fillRect(11, 12, 4, 10);
      g.fillStyle = '#f59e0b';
      g.fillRect(11, 12, 2, 9);
      g.fillStyle = '#fbbf24';
      g.fillRect(10, 20, 6, 2);
      g.fillStyle = '#92400e';
      g.fillRect(9, 5, 8, 8);
      g.fillRect(8, 7, 10, 4);
      g.fillStyle = '#fbbf24';
      g.fillRect(10, 5, 6, 8);
      g.fillRect(9, 7, 8, 4);
      g.fillStyle = '#fde68a';
      g.fillRect(10, 6, 2, 5);
      g.fillStyle = '#92400e';
      g.fillRect(12, 5, 1, 8);
      g.fillRect(9, 9, 8, 1);
      g.fillStyle = '#fff';
      g.fillRect(7, 4, 1, 1);
      g.fillRect(18, 8, 1, 1);
      g.fillRect(17, 18, 1, 1);
      g.fillRect(6, 16, 1, 1);
      g.fillStyle = '#fef08a';
      g.fillRect(8, 3, 1, 2);
      g.fillRect(8, 3, 3, 1);
    }
    return c;
  }

  function drawGhostSprite(c2d, ghost, scale, ox, oy) {
    const R = (x, y, w, h, col) => {
      c2d.fillStyle = col;
      c2d.fillRect(ox + x * scale, oy + y * scale, w * scale, h * scale);
    };
    const fright = isFrightened(ghost);
    const flash = fright && game.powerTimer < 2 && Math.floor(game.anim * 8) % 2 === 0;
    const body = fright ? (flash ? '#f8fafc' : '#7dd3fc') : ghost.color;
    const outline = '#1e1b4b';
    const dx = ghost.dir ? (ghost.dir.x > 0 ? 1 : ghost.dir.x < 0 ? -1 : 0) : 0;
    const dy = ghost.dir ? (ghost.dir.y > 0 ? 1 : ghost.dir.y < 0 ? -1 : 0) : 0;

    if (ghost.state === 'eaten') {
      R(4, 6, 3, 3, '#ffffff');
      R(9, 6, 3, 3, '#ffffff');
      R(5 + dx, 7 + dy, 2, 2, outline);
      R(10 + dx, 7 + dy, 2, 2, outline);
      R(5 + dx, 7 + dy, 1, 1, '#93c5fd');
      R(10 + dx, 7 + dy, 1, 1, '#93c5fd');
      return;
    }

    R(4, 1, 3, 2, outline);
    R(9, 1, 3, 2, outline);
    R(2, 3, 12, 2, outline);
    R(1, 5, 14, 7, outline);
    R(2, 12, 3, 2, outline);
    R(6, 12, 3, 2, outline);
    R(10, 12, 3, 2, outline);

    R(5, 2, 2, 1, body);
    R(10, 2, 2, 1, body);
    R(3, 4, 10, 2, body);
    R(2, 5, 12, 7, body);
    R(3, 12, 2, 1, body);
    R(7, 12, 2, 1, body);
    R(11, 12, 2, 1, body);
    R(3, 3, 3, 1, 'rgba(255,255,255,0.35)');
    R(9, 3, 3, 1, 'rgba(255,255,255,0.35)');

    if (fright) {
      R(4, 7, 2, 2, '#fff');
      R(10, 7, 2, 2, '#fff');
      R(5, 8, 1, 1, outline);
      R(10, 8, 1, 1, outline);
      R(6, 10, 1, 1, outline);
      R(7, 11, 1, 1, outline);
      R(8, 10, 1, 1, outline);
      R(9, 11, 1, 1, outline);
      R(3, 9, 1, 1, '#f9a8d4');
      R(12, 9, 1, 1, '#f9a8d4');
    } else {
      R(4, 6, 3, 3, '#fff');
      R(9, 6, 3, 3, '#fff');
      R(5 + dx, 7 + dy, 2, 2, outline);
      R(10 + dx, 7 + dy, 2, 2, outline);
      R(5 + dx, 7 + dy, 1, 1, '#fff');
      R(10 + dx, 7 + dy, 1, 1, '#fff');
      R(4, 5, 3, 1, outline);
      R(9, 5, 3, 1, outline);
      R(5, 6, 2, 1, outline);
      R(10, 6, 2, 1, outline);
      R(6, 10, 4, 1, outline);
      R(7, 11, 2, 1, outline);
      R(3, 9, 1, 1, '#f9a8d4');
      R(12, 9, 1, 1, '#f9a8d4');
    }
  }

  function drawZzz(c2d, ox, oy, scale) {
    const R = (x, y, w, h, col) => {
      c2d.fillStyle = col;
      c2d.fillRect(ox + x * scale, oy + y * scale, w * scale, h * scale);
    };
    R(11, 2, 3, 1, '#c4b5fd');
    R(13, 3, 1, 1, '#c4b5fd');
    R(12, 4, 1, 1, '#c4b5fd');
    R(11, 5, 3, 1, '#c4b5fd');
    R(14, 0, 2, 1, '#f9a8d4');
    R(15, 1, 1, 1, '#f9a8d4');
    R(14, 2, 2, 1, '#f9a8d4');
  }

  function isWalkable(col, row) {
    if (row < 0 || row >= ROWS) return false;
    let c = ((col % COLS) + COLS) % COLS;
    return game.grid[row][c] !== '#';
  }

  function addScore(n) {
    game.score += n;
    if (game.score > game.highScore) game.highScore = game.score;
    game.hudDirty = true;
  }

  function updateHighScore() {
    if (game.score > game.highScore) game.highScore = game.score;
    localStorage.setItem('btsPacHigh', String(game.highScore));
    $('titleHigh').textContent = String(game.highScore).padStart(6, '0');
  }

  function updateHUD() {
    $('hudScore').textContent = String(game.score).padStart(6, '0');
    $('hudLevel').textContent = (game.levelIndex + 1) + ' · ' + LEVELS[game.levelIndex].name;
    $('hudCharName').textContent = game.character.name;
    const lives = Math.max(0, game.lives);
    $('hudLives').innerHTML = Array.from({ length: lives }, () => '<span class="heart">♥</span>').join('');
    game.hudDirty = false;
  }

  function drawHudChar() {
    const c = $('hudChar');
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, 32, 32);
    drawChibi(g, game.character, { x: 0, y: 0 }, 0, 2, 0, 0);
  }

  function buildCharacterUI() {
    const grid = $('charGrid');
    grid.innerHTML = '';
    CHARACTERS.forEach((ch, i) => {
      const card = document.createElement('button');
      card.className = 'char-card';
      card.dataset.index = String(i);
      card.innerHTML = '<canvas width="96" height="96"></canvas><span class="char-name">' + ch.name + '</span><span class="char-ability">' + ch.abilityName + '</span>';
      const cv = card.querySelector('canvas');
      const g = cv.getContext('2d');
      g.imageSmoothingEnabled = false;
      drawChibi(g, ch, { x: 0, y: 0 }, 0, 6, 0, 0);
      card.addEventListener('click', () => selectCharacter(i));
      grid.appendChild(card);
    });

    const strip = $('titleChibis');
    strip.innerHTML = '';
    CHARACTERS.forEach((ch, i) => {
      const cv = document.createElement('canvas');
      cv.width = 48;
      cv.height = 48;
      cv.className = 'title-chibi';
      cv.style.animationDelay = (i * 0.12) + 's';
      const g = cv.getContext('2d');
      g.imageSmoothingEnabled = false;
      drawChibi(g, ch, { x: 0, y: 0 }, 0, 3, 0, 0);
      strip.appendChild(cv);
    });

    selectCharacter(game.selectedIndex);
    updateSoundButtons();
  }

  function selectCharacter(i) {
    game.selectedIndex = clamp(i, 0, CHARACTERS.length - 1);
    game.character = CHARACTERS[game.selectedIndex];
    localStorage.setItem('btsPacChar', String(game.selectedIndex));
    document.querySelectorAll('.char-card').forEach((card) => {
      card.classList.toggle('selected', Number(card.dataset.index) === game.selectedIndex);
    });
    const ch = CHARACTERS[game.selectedIndex];
    $('charInfo').innerHTML = '<h3>' + ch.name + ' · ' + ch.role + '</h3><p><strong>' + ch.abilityName + ':</strong> ' + ch.ability + '. ' + ch.desc + '</p>';
    $('btnStart').textContent = 'JUGAR COMO ' + ch.name;
    drawHudChar();
  }

  function showScreen(id) {
    document.querySelectorAll('.screen').forEach((s) => {
      s.classList.toggle('active', s.id === id);
    });
  }

  function hideOverlay() {
    $('overlay').classList.add('hidden');
    $('overlayCard').innerHTML = '';
  }

  function showOverlay(html) {
    $('overlayCard').innerHTML = html;
    $('overlay').classList.remove('hidden');
  }

  function goTitle() {
    game.state = 'title';
    stopMusic();
    hideOverlay();
    updateHighScore();
    showScreen('titleScreen');
  }

  function goSelect() {
    game.state = 'select';
    stopMusic();
    hideOverlay();
    showScreen('selectScreen');
    selectCharacter(game.selectedIndex);
  }

  function startGame() {
    initAudio();
    game.character = CHARACTERS[game.selectedIndex];
    game.score = 0;
    game.lives = game.character.id === 'jin' ? 4 : 3;
    game.levelIndex = 0;
    game.nextExtraLife = 10000;
    game.bunnyTimer = 0;
    game.hudDirty = true;
    hideOverlay();
    showScreen('gameScreen');
    loadLevel(0);
    game.state = 'playing';
    updateHUD();
    drawHudChar();
    updateSoundButtons();
    startMusic();
  }

  function loadLevel(index) {
    game.levelIndex = index;
    const def = LEVELS[index];
    game.grid = def.rows.map((row) => row.replace(/_/g, ' ').split(''));
    game.pathTiles = [];
    game.totalDots = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = game.grid[r][c];
        if (t === '.' || t === 'o') game.totalDots++;
        if (t !== '#') game.pathTiles.push([r, c]);
      }
    }
    game.dotsLeft = game.totalDots;
    game.pelletsEaten = 0;
    game.fruit = {
      active: false, timer: 0, x: 0, y: 0, value: def.fruitValue,
      thresholds: [Math.floor(game.totalDots * 0.3), Math.floor(game.totalDots * 0.7)],
      spawned: [false, false]
    };
    game.powerTimer = 0;
    game.powerDuration = 0;
    game.ghostCombo = 0;
    game.ghostMode = 'scatter';
    game.modeTimer = 5;
    game.bubbles = [];
    game.bubbleTimer = 6;
    game.particles = [];
    game.floaters = [];
    game.twinkles = [];
    game.shake = 0;
    game.deathTimer = 0;
    game.trailTimer = 0;
    game.bunnyTimer = 0;
    game.anim = 0;
    game.elapsed = 0;
    spawnPlayer();
    spawnGhosts();
    buildBackground();
    generateTwinkles();
    updateHUD();
    updatePowerBadge();
  }

  function spawnPlayer() {
    const [r, c] = LEVELS[game.levelIndex].player;
    game.player = {
      x: c + 0.5,
      y: r + 0.5,
      dir: { x: 0, y: 0 },
      desired: null,
      face: { x: 0, y: 1 },
      baseSpeed: 5.7,
      speedNow: 5.7,
      alive: true,
      deathAnim: 0
    };
  }

  function spawnGhosts() {
    const spawns = LEVELS[game.levelIndex].ghosts;
    const order = [spawns[0], spawns[2], spawns[3], spawns[1]];
    const base = 4.3 + game.levelIndex * 0.35;
    const delayScale = game.levelIndex === 0 ? 1 : game.levelIndex === 1 ? 0.85 : 0.7;
    const delays = [0.6, 3.4, 6.2, 9.0].map((d) => d * delayScale);
    game.ghosts = GHOST_DEFS.map((def, i) => {
      const [r, c] = order[i];
      return {
        kind: def.kind,
        color: def.color,
        scatter: def.scatter,
        x: c + 0.5,
        y: r + 0.5,
        home: { x: c + 0.5, y: r + 0.5 },
        dir: { x: 0, y: 0 },
        decidedTile: null,
        state: 'sleeping',
        sleepTimer: delays[i],
        baseSpeed: base,
        speedNow: base,
        wobble: Math.random() * TAU
      };
    });
  }

  function isFrightened(g) {
    return game.powerTimer > 0 && g.state === 'normal';
  }

  function ghostSpeed(g) {
    if (g.state === 'eaten') return 9.5;
    let s = g.baseSpeed;
    if (isFrightened(g)) s *= 0.55;
    if (game.character.id === 'suga') s *= 0.92;
    if (Math.floor(g.y) === 15 && (Math.floor(g.x) <= 1 || Math.floor(g.x) >= COLS - 2)) s *= 0.85;
    if (game.dotsLeft < 20) s *= 1.05;
    return s;
  }

  function playerSpeedMul(slow) {
    let mul = 1;
    if (game.character.id === 'jimin') mul *= 1.05;
    if (game.character.id === 'jhope' && game.powerTimer > 0) mul *= 1.08;
    if (game.character.id === 'jungkook' && game.bunnyTimer > 0) mul *= 1.15;
    if (slow) mul *= 0.55;
    return mul;
  }

  function advance(e, dt, isGhost) {
    let remaining = e.speedNow * dt;
    let guard = 0;
    while (remaining > 1e-7 && guard++ < 12) {
      const col = Math.floor(e.x);
      const row = Math.floor(e.y);
      const cx = col + 0.5;
      const cy = row + 0.5;
      const atCenter = Math.abs(e.x - cx) < 1e-6 && Math.abs(e.y - cy) < 1e-6;

      if (atCenter) {
        e.x = cx;
        e.y = cy;
        if (isGhost) {
          const key = row * COLS + col;
          if (e.decidedTile !== key) {
            e.decidedTile = key;
            chooseGhostDir(e, col, row);
          }
        } else {
          playerDecideAtCenter(e, col, row);
        }
        if (!e.dir.x && !e.dir.y) break;
      } else if (!isGhost) {
        playerTryMidTurn(e);
        if (!e.dir.x && !e.dir.y) break;
      }

      let d;
      if (e.dir.x > 0) {
        d = Math.floor(e.x) + 0.5 - e.x;
        if (d <= 1e-9) d += 1;
      } else if (e.dir.x < 0) {
        d = e.x - (Math.floor(e.x) + 0.5);
        if (d <= 1e-9) d += 1;
      } else if (e.dir.y > 0) {
        d = Math.floor(e.y) + 0.5 - e.y;
        if (d <= 1e-9) d += 1;
      } else if (e.dir.y < 0) {
        d = e.y - (Math.floor(e.y) + 0.5);
        if (d <= 1e-9) d += 1;
      } else {
        break;
      }

      const step = Math.min(remaining, d);
      e.x += e.dir.x * step;
      e.y += e.dir.y * step;
      remaining -= step;
      if (e.x < 0) e.x += COLS;
      if (e.x >= COLS) e.x -= COLS;
    }
  }

  function playerDecideAtCenter(p, col, row) {
    if (p.desired) {
      if (p.desired.x === p.dir.x && p.desired.y === p.dir.y) {
        p.desired = null;
      } else if (isWalkable(col + p.desired.x, row + p.desired.y)) {
        p.dir = { x: p.desired.x, y: p.desired.y };
        p.desired = null;
      }
    }
    if (p.dir.x || p.dir.y) {
      if (!isWalkable(col + p.dir.x, row + p.dir.y)) {
        p.dir = { x: 0, y: 0 };
      }
    }
  }

  function turnTolerance() {
    return game.character.id === 'jimin' ? TURN_TOL + 0.08 : TURN_TOL;
  }

  function playerTryMidTurn(p) {
    if (!p.desired) return;
    const col = Math.floor(p.x);
    const row = Math.floor(p.y);
    const cx = col + 0.5;
    const cy = row + 0.5;
    const tol = turnTolerance();
    if (Math.abs(p.x - cx) > tol || Math.abs(p.y - cy) > tol) return;
    const d = p.desired;
    if (d.x === p.dir.x && d.y === p.dir.y) {
      p.desired = null;
      return;
    }
    if (isWalkable(col + d.x, row + d.y)) {
      p.x = cx;
      p.y = cy;
      p.dir = { x: d.x, y: d.y };
      p.desired = null;
    }
  }

  function chooseGhostDir(g, col, row) {
    const opts = [];
    for (const d of DIRS) {
      if (d.x === -g.dir.x && d.y === -g.dir.y) continue;
      if (!isWalkable(col + d.x, row + d.y)) continue;
      opts.push(d);
    }
    if (!opts.length) {
      g.dir = { x: -g.dir.x, y: -g.dir.y };
      return;
    }
    if (isFrightened(g)) {
      g.dir = opts[Math.floor(Math.random() * opts.length)];
      return;
    }
    let target;
    if (g.state === 'eaten') target = g.home;
    else if (game.ghostMode === 'scatter') target = g.scatter;
    else target = getGhostTarget(g);
    let best = opts[0];
    let bestD = Infinity;
    for (const d of opts) {
      const nx = col + 0.5 + d.x;
      const ny = row + 0.5 + d.y;
      const dd = (nx - target.x) * (nx - target.x) + (ny - target.y) * (ny - target.y);
      if (dd < bestD) {
        bestD = dd;
        best = d;
      }
    }
    g.dir = best;
  }

  function getGhostTarget(g) {
    const p = game.player;
    const face = p.face || p.dir;
    if (g.kind === 'chaser') return { x: p.x, y: p.y };
    if (g.kind === 'ambusher') return { x: p.x + face.x * 4, y: p.y + face.y * 4 };
    if (g.kind === 'erratic') {
      const b = game.ghosts[0];
      const ax = p.x + face.x * 2;
      const ay = p.y + face.y * 2;
      return { x: ax * 2 - b.x, y: ay * 2 - b.y };
    }
    const dist = Math.hypot(p.x - g.x, p.y - g.y);
    return dist > 8 ? { x: p.x, y: p.y } : g.scatter;
  }

  function reverseGhosts() {
    for (const g of game.ghosts) {
      if (g.state === 'normal' && (g.dir.x || g.dir.y)) {
        g.dir = { x: -g.dir.x, y: -g.dir.y };
        g.decidedTile = Math.floor(g.y) * COLS + Math.floor(g.x);
      }
    }
  }

  function updateGhostMode(dt) {
    if (game.powerTimer > 0) return;
    game.modeTimer -= dt;
    if (game.modeTimer <= 0) {
      if (game.ghostMode === 'scatter') {
        game.ghostMode = 'chase';
        game.modeTimer = 20;
      } else {
        game.ghostMode = 'scatter';
        game.modeTimer = 7;
      }
      reverseGhosts();
    }
  }

  function activatePower() {
    let dur = [8, 7, 6][game.levelIndex] || 6;
    if (game.character.id === 'rm') dur += 2.5;
    if (game.character.id === 'jungkook') {
      dur += 1.5;
      game.bunnyTimer = 4;
    }
    game.powerTimer = dur;
    game.powerDuration = dur;
    game.ghostCombo = 0;
    reverseGhosts();
    game.shake = Math.max(game.shake, 0.25);
    addFloater('¡CONCIERTO!', game.player.x, game.player.y - 1.4, '#f9a8d4', 12);
    spawnBurst(game.player.x, game.player.y, 28, ['#f9a8d4', '#c4b5fd', '#fef08a', '#fff']);
    playPower();
  }

  function eatAtPlayer() {
    const p = game.player;
    if (!p) return;
    const col = ((Math.floor(p.x) % COLS) + COLS) % COLS;
    const row = Math.floor(p.y);
    if (row < 0 || row >= ROWS) return;
    const t = game.grid[row][col];
    if (t === '.') {
      game.grid[row][col] = ' ';
      addScore(10);
      game.dotsLeft--;
      game.pelletsEaten++;
      playEat();
      spawnBurst(p.x, p.y, 3, [game.character.trail, '#fff']);
      checkFruitSpawn();
    } else if (t === 'o') {
      game.grid[row][col] = ' ';
      addScore(50);
      game.dotsLeft--;
      game.pelletsEaten++;
      activatePower();
      checkFruitSpawn();
    }
    if (game.fruit.active && Math.hypot(p.x - game.fruit.x, p.y - game.fruit.y) < 0.72) {
      collectFruit();
    }
  }

  function checkFruitSpawn() {
    const f = game.fruit;
    if (f.active) return;
    for (let i = 0; i < f.thresholds.length; i++) {
      if (!f.spawned[i] && game.pelletsEaten >= f.thresholds[i]) {
        f.spawned[i] = true;
        f.active = true;
        f.timer = 10;
        const [r, c] = LEVELS[game.levelIndex].fruit;
        f.x = c + 0.5;
        f.y = r + 0.5;
        addFloater('¡BONUS!', f.x, f.y - 1.2, '#fef08a', 11);
        spawnBurst(f.x, f.y, 12, ['#fef08a', '#f9a8d4', '#fff']);
        playFruitSpawn();
        break;
      }
    }
  }

  function collectFruit() {
    const f = game.fruit;
    if (!f.active) return;
    let value = LEVELS[game.levelIndex].fruitValue;
    if (game.character.id === 'v') value = Math.round(value * 1.5);
    addScore(value);
    addFloater('+' + value, f.x, f.y - 0.8, '#fef08a', 12);
    spawnBurst(f.x, f.y, 24, ['#fef08a', '#f9a8d4', '#c4b5fd', '#fff']);
    f.active = false;
    playFruit();
  }

  function updateFruit(dt) {
    const f = game.fruit;
    if (!f.active) return;
    f.timer -= dt;
    if (f.timer <= 0) {
      f.active = false;
      return;
    }
    const p = game.player;
    if (p && Math.hypot(p.x - f.x, p.y - f.y) < 0.72) collectFruit();
  }

  function spawnBubble() {
    const p = game.player;
    if (!p) return;
    const options = game.pathTiles.filter(([r, c]) => {
      if (r === 0 || r === ROWS - 1) return false;
      const x = c + 0.5;
      const y = r + 0.5;
      if (Math.hypot(x - p.x, y - p.y) < 3.5) return false;
      for (const g of game.ghosts) {
        if (Math.hypot(x - g.x, y - g.y) < 2.5) return false;
      }
      if (game.fruit.active && Math.hypot(x - game.fruit.x, y - game.fruit.y) < 1.5) return false;
      return true;
    });
    if (!options.length) return;
    const [r, c] = options[Math.floor(Math.random() * options.length)];
    game.bubbles.push({ x: c + 0.5, y: r + 0.5, life: 6, maxLife: 6, t: 0, hit: false });
  }

  function updateBubbles(dt) {
    game.bubbleTimer -= dt;
    if (game.bubbleTimer <= 0) {
      if (game.bubbles.length < 2) spawnBubble();
      game.bubbleTimer = 7 + Math.random() * 4;
    }
    const p = game.player;
    for (let i = game.bubbles.length - 1; i >= 0; i--) {
      const b = game.bubbles[i];
      b.life -= dt;
      b.t += dt;
      if (b.life <= 0) {
        spawnBurst(b.x, b.y, 10, ['#bae6fd', '#f9a8d4', '#e9d5ff']);
        game.bubbles.splice(i, 1);
        continue;
      }
      if (p && Math.hypot(p.x - b.x, p.y - b.y) < 0.8) {
        b.hit = true;
        b.life -= dt * 0.8;
        if (Math.random() < 0.08) spawnBurst(p.x, p.y, 2, ['#bae6fd', '#e9d5ff']);
      }
    }
  }

  function updatePlayer(dt) {
    const p = game.player;
    if (!p || !p.alive) return;
    if (p.desired && p.dir.x + p.desired.x === 0 && p.dir.y + p.desired.y === 0 && (p.dir.x || p.dir.y)) {
      p.dir = { x: p.desired.x, y: p.desired.y };
      p.desired = null;
      p.face = { x: p.dir.x, y: p.dir.y };
    }
    let slow = false;
    for (const b of game.bubbles) {
      if (Math.hypot(p.x - b.x, p.y - b.y) < 0.8) slow = true;
    }
    p.speedNow = p.baseSpeed * playerSpeedMul(slow);
    advance(p, dt, false);
    eatAtPlayer();
    if (p.dir.x || p.dir.y) {
      p.face = { x: p.dir.x, y: p.dir.y };
      game.trailTimer -= dt;
      if (game.trailTimer <= 0) {
        spawnTrail(p.x, p.y, game.character.trail);
        game.trailTimer = 0.055;
      }
    } else {
      game.trailTimer = 0;
    }
  }

  function updateGhost(g, dt) {
    g.wobble += dt * 6;
    if (g.state === 'sleeping') {
      g.sleepTimer -= dt;
      if (g.sleepTimer <= 0) {
        g.state = 'normal';
        g.dir = { x: 0, y: 0 };
        g.decidedTile = null;
        spawnBurst(g.x, g.y, 8, [g.color, '#fff']);
      }
      return;
    }
    if (g.state === 'eaten') {
      const d = Math.hypot(g.x - g.home.x, g.y - g.home.y);
      if (d < 0.35) {
        g.state = 'normal';
        g.dir = { x: 0, y: 0 };
        g.decidedTile = null;
        g.x = g.home.x;
        g.y = g.home.y;
        spawnBurst(g.x, g.y, 10, [g.color, '#fff']);
        return;
      }
    }
    g.speedNow = ghostSpeed(g);
    advance(g, dt, true);
  }

  function eatGhost(g) {
    const pts = 200 * Math.pow(2, Math.min(game.ghostCombo, 3));
    game.ghostCombo++;
    addScore(pts);
    addFloater('+' + pts, g.x, g.y - 0.5, '#fef08a', 12);
    g.state = 'eaten';
    g.dir = { x: 0, y: 0 };
    g.decidedTile = null;
    spawnBurst(g.x, g.y, 18, ['#f9a8d4', '#c4b5fd', '#fef08a', '#fff']);
    playGhostEat();
    game.shake = Math.max(game.shake, 0.25);
  }

  function checkCollisions() {
    const p = game.player;
    if (!p || !p.alive) return;
    for (const g of game.ghosts) {
      if (g.state === 'sleeping' || g.state === 'eaten') continue;
      if (Math.hypot(g.x - p.x, g.y - p.y) < 0.72) {
        if (isFrightened(g)) {
          eatGhost(g);
        } else {
          loseLife();
          return;
        }
      }
    }
  }

  function loseLife() {
    if (game.state !== 'playing') return;
    game.lives--;
    game.hudDirty = true;
    game.state = 'dying';
    game.deathTimer = 1.8;
    game.player.alive = false;
    game.player.deathAnim = 0;
    game.powerTimer = 0;
    game.ghostCombo = 0;
    game.bubbles = [];
    game.fruit.active = false;
    game.shake = 0.8;
    playDeath();
    stopMusic();
  }

  function respawnAfterDeath() {
    spawnPlayer();
    spawnGhosts();
    game.ghostMode = 'scatter';
    game.modeTimer = 4;
    game.powerTimer = 0;
    game.powerDuration = 0;
    game.ghostCombo = 0;
    game.bunnyTimer = 0;
    game.bubbles = [];
    game.bubbleTimer = 7;
    game.deathTimer = 0;
    game.shake = 0;
    game.state = 'playing';
    updatePowerBadge();
    startMusic();
  }

  function spawnParticle(x, y, vx, vy, life, color, type, layer) {
    if (game.particles.length > 180) game.particles.shift();
    game.particles.push({
      x, y, vx, vy, life, maxLife: life, color, type, layer
    });
  }

  function spawnTrail(x, y, color) {
    spawnParticle(
      x + (Math.random() - 0.5) * 0.3,
      y + (Math.random() - 0.5) * 0.3,
      (Math.random() - 0.5) * 0.5,
      -0.35 - Math.random() * 0.4,
      0.55,
      color,
      Math.random() < 0.4 ? 'heart' : 'star',
      'back'
    );
  }

  function spawnBurst(x, y, n, colors) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const sp = 0.6 + Math.random() * 2.6;
      spawnParticle(
        x + (Math.random() - 0.5) * 0.4,
        y + (Math.random() - 0.5) * 0.4,
        Math.cos(a) * sp,
        Math.sin(a) * sp - 0.3,
        0.5 + Math.random() * 0.8,
        colors[Math.floor(Math.random() * colors.length)],
        Math.random() < 0.3 ? 'heart' : Math.random() < 0.6 ? 'star' : 'dot',
        'front'
      );
    }
  }

  function updateParticles(dt) {
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const p = game.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        game.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 0.9 * dt;
      p.vx *= 0.99;
    }
  }

  function addFloater(text, x, y, color, size) {
    game.floaters.push({ text, x, y, color, size: size || 10, life: 1.4, maxLife: 1.4 });
  }

  function updateFloaters(dt) {
    for (let i = game.floaters.length - 1; i >= 0; i--) {
      const f = game.floaters[i];
      f.life -= dt;
      f.y -= dt * 0.8;
      if (f.life <= 0) game.floaters.splice(i, 1);
    }
  }

  function updatePowerBadge() {
    const badge = $('powerBadge');
    if (game.powerTimer > 0 && game.powerDuration > 0) {
      badge.classList.remove('hidden');
      $('powerFill').style.width = clamp((game.powerTimer / game.powerDuration) * 100, 0, 100) + '%';
    } else {
      badge.classList.add('hidden');
    }
  }

  function update(dt) {
    if (game.state === 'playing') {
      game.anim += dt;
      game.elapsed += dt;
      if (game.powerTimer > 0) {
        game.powerTimer = Math.max(0, game.powerTimer - dt);
        if (game.powerTimer === 0) game.ghostCombo = 0;
      }
      if (game.bunnyTimer > 0) game.bunnyTimer = Math.max(0, game.bunnyTimer - dt);
      updateGhostMode(dt);
      updatePlayer(dt);
      for (const g of game.ghosts) updateGhost(g, dt);
      updateFruit(dt);
      updateBubbles(dt);
      updateParticles(dt);
      updateFloaters(dt);
      updatePowerBadge();
      if (game.dotsLeft <= 0) {
        levelComplete();
        return;
      }
      checkCollisions();
      while (game.score >= game.nextExtraLife) {
        if (game.lives < 5) {
          game.lives++;
          game.hudDirty = true;
          addFloater('¡VIDA EXTRA!', game.player.x, game.player.y - 1.4, '#f9a8d4', 11);
          playExtra();
        }
        game.nextExtraLife += 20000;
      }
      if (game.hudDirty) updateHUD();
    } else if (game.state === 'dying') {
      game.anim += dt;
      game.deathTimer -= dt;
      game.player.deathAnim += dt;
      updateParticles(dt);
      updateFloaters(dt);
      if (game.deathTimer <= 0) {
        if (game.lives <= 0) showGameOver();
        else respawnAfterDeath();
      }
    } else if (game.state === 'levelclear' || game.state === 'gameover' || game.state === 'victory') {
      game.anim += dt;
      updateParticles(dt);
      updateFloaters(dt);
    }
    if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 2.5);
  }

  function levelComplete() {
    if (game.state !== 'playing') return;
    game.state = 'levelclear';
    game.player.dir = { x: 0, y: 0 };
    game.player.desired = null;
    game.powerTimer = 0;
    updatePowerBadge();
    stopMusic();
    spawnBurst(game.player.x, game.player.y, 42, ['#f9a8d4', '#c4b5fd', '#fef08a', '#fff']);
    playLevelUp();
    if (game.levelIndex >= LEVELS.length - 1) {
      showVictory();
      return;
    }
    updateHighScore();
    showOverlay(
      '<h2 class="overlay-title">¡NIVEL COMPLETADO!</h2>' +
      '<p>El escenario brilla gracias a ti.</p>' +
      '<div class="big">PUNTOS ' + String(game.score).padStart(6, '0') + '</div>' +
      '<div class="overlay-actions">' +
      '<button class="btn btn-primary" data-action="next">SIGUIENTE NIVEL</button>' +
      '<button class="btn btn-ghost" data-action="change">CAMBIAR INTEGRANTE</button>' +
      '</div>'
    );
  }

  function showVictory() {
    game.state = 'victory';
    stopMusic();
    updateHighScore();
    playWin();
    showOverlay(
      '<h2 class="overlay-title">¡VICTORIA!</h2>' +
      '<p>¡Lo hiciste increíble! Purple You.</p>' +
      '<p>Los 3 escenarios se llenaron de luz ARMY.</p>' +
      '<div class="big">PUNTOS ' + String(game.score).padStart(6, '0') + '<br>RÉCORD ' + String(game.highScore).padStart(6, '0') + '</div>' +
      '<div class="overlay-actions">' +
      '<button class="btn btn-primary" data-action="again">JUGAR DE NUEVO</button>' +
      '<button class="btn btn-ghost" data-action="change">CAMBIAR INTEGRANTE</button>' +
      '<button class="btn btn-ghost" data-action="menu">MENÚ</button>' +
      '</div>'
    );
  }

  function showGameOver() {
    game.state = 'gameover';
    stopMusic();
    updateHighScore();
    playGameOver();
    showOverlay(
      '<h2 class="overlay-title">GAME OVER</h2>' +
      '<p>No te rindas, ARMY. ¡La próxima es tuya!</p>' +
      '<div class="big">PUNTOS ' + String(game.score).padStart(6, '0') + '<br>RÉCORD ' + String(game.highScore).padStart(6, '0') + '</div>' +
      '<div class="overlay-actions">' +
      '<button class="btn btn-primary" data-action="retry">REINTENTAR</button>' +
      '<button class="btn btn-ghost" data-action="change">CAMBIAR INTEGRANTE</button>' +
      '<button class="btn btn-ghost" data-action="menu">MENÚ</button>' +
      '</div>'
    );
  }

  function togglePause() {
    if (game.state === 'playing') {
      game.state = 'paused';
      stopMusic();
      showOverlay(
        '<h2 class="overlay-title">PAUSA</h2>' +
        '<p>Tómate un respiro, ARMY.</p>' +
        '<div class="overlay-actions">' +
        '<button class="btn btn-primary" data-action="resume">CONTINUAR</button>' +
        '<button class="btn btn-ghost" data-action="change">CAMBIAR INTEGRANTE</button>' +
        '<button class="btn btn-ghost" data-action="menu">MENÚ</button>' +
        '</div>'
      );
    } else if (game.state === 'paused') {
      hideOverlay();
      game.state = 'playing';
      startMusic();
    }
  }

  function nextLevel() {
    hideOverlay();
    game.levelIndex++;
    if (game.levelIndex >= LEVELS.length) {
      showVictory();
      return;
    }
    loadLevel(game.levelIndex);
    game.state = 'playing';
    updateHUD();
    drawHudChar();
    startMusic();
  }

  function buildBackground() {
    const def = LEVELS[game.levelIndex];
    const p = def.palette;
    bgCtx.setTransform(1, 0, 0, 1, 0, 0);
    bgCtx.clearRect(0, 0, W, H);
    const grad = bgCtx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, p.bg1);
    grad.addColorStop(0.55, p.bg2);
    grad.addColorStop(1, p.bg1);
    bgCtx.fillStyle = grad;
    bgCtx.fillRect(0, 0, W, H);

    const rand = mulberry32(1234 + game.levelIndex * 777);
    for (let i = 0; i < 5; i++) {
      const x = rand() * W;
      const y = rand() * H;
      const r = 80 + rand() * 150;
      const g = bgCtx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, p.nebula);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      bgCtx.fillStyle = g;
      bgCtx.beginPath();
      bgCtx.arc(x, y, r, 0, TAU);
      bgCtx.fill();
    }

    for (let i = 0; i < 120; i++) {
      const x = Math.floor(rand() * W);
      const y = Math.floor(rand() * H);
      const s = rand() < 0.14 ? 2 : 1;
      bgCtx.globalAlpha = 0.25 + rand() * 0.7;
      bgCtx.fillStyle = rand() < 0.5 ? p.star1 : p.star2;
      bgCtx.fillRect(x, y, s, s);
    }
    bgCtx.globalAlpha = 1;

    drawBackdrop(bgCtx, p);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (game.grid[r][c] === '#') drawWallTile(bgCtx, c, r, p);
      }
    }

    drawHouse(bgCtx, def, p);
    drawPortal(bgCtx, 0, p);
    drawPortal(bgCtx, W - TILE, p);

    const v = bgCtx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.78);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.45)');
    bgCtx.fillStyle = v;
    bgCtx.fillRect(0, 0, W, H);
  }

  function drawBackdrop(c2d, p) {
    if (game.levelIndex === 0) {
      const g = c2d.createRadialGradient(W - 90, 90, 4, W - 90, 90, 78);
      g.addColorStop(0, 'rgba(249,168,212,0.3)');
      g.addColorStop(1, 'rgba(249,168,212,0)');
      c2d.fillStyle = g;
      c2d.fillRect(W - 190, 0, 190, 190);
      c2d.globalAlpha = 0.7;
      c2d.fillStyle = '#fff';
      [[W - 120, 60, 2], [W - 60, 120, 1], [W - 150, 140, 1], [W - 90, 150, 2]].forEach(([x, y, s]) => c2d.fillRect(x, y, s, s));
      c2d.globalAlpha = 1;
    } else if (game.levelIndex === 1) {
      c2d.save();
      c2d.globalAlpha = 0.08;
      const colors = ['#fbbf24', '#2dd4bf', '#fb7185'];
      for (let i = 0; i < 3; i++) {
        c2d.fillStyle = colors[i];
        c2d.beginPath();
        c2d.moveTo(i * 180 + 40, 0);
        c2d.lineTo(i * 180 + 120, 0);
        c2d.lineTo(i * 180 + 260, H);
        c2d.lineTo(i * 180 + 120, H);
        c2d.closePath();
        c2d.fill();
      }
      c2d.restore();
    } else {
      c2d.save();
      c2d.globalAlpha = 0.13;
      c2d.strokeStyle = '#a78bfa';
      c2d.lineWidth = 18;
      c2d.beginPath();
      c2d.arc(W * 0.7, H * 0.3, 120, 0.2, Math.PI * 1.4);
      c2d.stroke();
      c2d.strokeStyle = '#60a5fa';
      c2d.lineWidth = 10;
      c2d.beginPath();
      c2d.arc(W * 0.3, H * 0.7, 160, Math.PI, Math.PI * 2.2);
      c2d.stroke();
      c2d.restore();
    }
  }

  function drawWallTile(c2d, c, r, p) {
    const x = c * TILE;
    const y = r * TILE;
    const variant = (r * 7 + c * 13) % 5;
    const color = variant === 0 ? p.wallB : variant === 1 ? p.wallC : variant === 2 ? p.wallA2 : p.wallA;
    c2d.fillStyle = p.wallGlow;
    roundRect(c2d, x - 1, y - 1, TILE + 2, TILE + 2, 8);
    c2d.fill();
    c2d.fillStyle = color;
    roundRect(c2d, x + 2, y + 2, TILE - 4, TILE - 4, 5);
    c2d.fill();
    c2d.fillStyle = p.wallHi;
    roundRect(c2d, x + 4, y + 3, TILE - 8, 3, 2);
    c2d.fill();
    c2d.strokeStyle = p.wallEdge;
    c2d.lineWidth = 1.5;
    roundRect(c2d, x + 2, y + 2, TILE - 4, TILE - 4, 5);
    c2d.stroke();
    c2d.fillStyle = 'rgba(255,255,255,0.16)';
    c2d.fillRect(x + 4, y + TILE - 6, 2, 2);
  }

  function drawHouse(c2d, def, p) {
    const x = 10 * TILE;
    const y = 12 * TILE;
    const w = 8 * TILE;
    const h = 6 * TILE;
    c2d.save();
    c2d.fillStyle = 'rgba(8,3,22,0.93)';
    roundRect(c2d, x + 4, y + 4, w - 8, h - 8, 18);
    c2d.fill();
    c2d.strokeStyle = 'rgba(249,168,212,0.55)';
    c2d.lineWidth = 2;
    roundRect(c2d, x + 4, y + 4, w - 8, h - 8, 18);
    c2d.stroke();
    const g = c2d.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, w / 2);
    g.addColorStop(0, 'rgba(249,168,212,0.16)');
    g.addColorStop(1, 'rgba(249,168,212,0)');
    c2d.fillStyle = g;
    roundRect(c2d, x + 4, y + 4, w - 8, h - 8, 18);
    c2d.fill();

    if (game.levelIndex === 0) {
      const stripeW = 18;
      for (let i = 0; i < 8; i++) {
        c2d.fillStyle = i % 2 ? '#f472b6' : '#a855f7';
        c2d.fillRect(x + 12 + i * stripeW, y + 12, stripeW, 18);
      }
      c2d.fillStyle = '#3b0764';
      c2d.fillRect(x + 12, y + 30, 144, 4);
      c2d.fillStyle = '#1a0b2e';
      roundRect(c2d, x + 54, y + 54, 52, 44, 10);
      c2d.fill();
      c2d.strokeStyle = '#f9a8d4';
      c2d.lineWidth = 2;
      roundRect(c2d, x + 54, y + 54, 52, 44, 10);
      c2d.stroke();
      drawHeartPixels(c2d, x + 80, y + 52, '#f9a8d4', '#be185d');
      c2d.fillStyle = '#fbbf24';
      c2d.fillRect(x + 64, y + 74, 3, 3);
      c2d.fillRect(x + 93, y + 74, 3, 3);
      c2d.fillStyle = '#fde68a';
      c2d.font = '8px "Press Start 2P", monospace';
      c2d.textAlign = 'center';
      c2d.fillText('MAGIC', x + 80, y + 46);
      c2d.fillStyle = '#f0abfc';
      c2d.fillRect(x + 20, y + 44, 2, 2);
      c2d.fillRect(x + 138, y + 44, 2, 2);
    } else if (game.levelIndex === 1) {
      c2d.fillStyle = '#0f172a';
      c2d.fillRect(x + 18, y + 70, 124, 6);
      c2d.fillStyle = '#2dd4bf';
      c2d.fillRect(x + 22, y + 76, 116, 2);
      c2d.fillStyle = '#fb7185';
      c2d.fillRect(x + 30, y + 82, 100, 2);
      c2d.strokeStyle = '#fbbf24';
      c2d.lineWidth = 2;
      c2d.beginPath();
      c2d.arc(x + 80, y + 36, 20, 0, TAU);
      c2d.stroke();
      c2d.beginPath();
      c2d.arc(x + 80, y + 36, 20, 0.3, Math.PI - 0.3);
      c2d.stroke();
      c2d.beginPath();
      c2d.arc(x + 80, y + 36, 20, Math.PI + 0.3, TAU - 0.3);
      c2d.stroke();
      c2d.beginPath();
      c2d.moveTo(x + 60, y + 36);
      c2d.lineTo(x + 100, y + 36);
      c2d.stroke();
      c2d.beginPath();
      c2d.moveTo(x + 80, y + 16);
      c2d.lineTo(x + 80, y + 56);
      c2d.stroke();
      c2d.fillStyle = '#fde68a';
      c2d.fillRect(x + 58, y + 14, 2, 2);
      c2d.fillRect(x + 100, y + 20, 2, 2);
      c2d.fillRect(x + 64, y + 58, 2, 2);
      c2d.font = '8px "Press Start 2P", monospace';
      c2d.textAlign = 'center';
      c2d.fillStyle = '#2dd4bf';
      c2d.fillText('DISCO', x + 80, y + 96);
      c2d.fillStyle = 'rgba(45,212,191,0.18)';
      c2d.beginPath();
      c2d.moveTo(x + 80, y + 36);
      c2d.lineTo(x + 24, y + 70);
      c2d.lineTo(x + 136, y + 70);
      c2d.closePath();
      c2d.fill();
    } else {
      c2d.fillStyle = '#4c1d95';
      c2d.beginPath();
      c2d.arc(x + 80, y + 58, 30, 0, TAU);
      c2d.fill();
      c2d.fillStyle = '#818cf8';
      c2d.beginPath();
      c2d.arc(x + 76, y + 54, 26, 0, TAU);
      c2d.fill();
      c2d.fillStyle = '#c4b5fd';
      c2d.beginPath();
      c2d.arc(x + 70, y + 48, 12, 0, TAU);
      c2d.fill();
      c2d.strokeStyle = '#93c5fd';
      c2d.lineWidth = 3;
      c2d.beginPath();
      c2d.ellipse(x + 80, y + 58, 44, 13, -0.25, 0, TAU);
      c2d.stroke();
      c2d.fillStyle = '#fef08a';
      c2d.fillRect(x + 120, y + 26, 2, 2);
      c2d.fillRect(x + 32, y + 28, 2, 2);
      c2d.fillRect(x + 126, y + 78, 2, 2);
      c2d.fillRect(x + 24, y + 86, 2, 2);
      c2d.font = '8px "Press Start 2P", monospace';
      c2d.textAlign = 'center';
      c2d.fillStyle = '#c4b5fd';
      c2d.fillText('MIKRO', x + 80, y + 102);
    }
    c2d.restore();
  }

  function drawPortal(c2d, x, p) {
    const cx = x + TILE / 2;
    const cy = 15 * TILE + TILE / 2;
    const g = c2d.createRadialGradient(cx, cy, 2, cx, cy, 30);
    g.addColorStop(0, 'rgba(249,168,212,0.5)');
    g.addColorStop(0.5, 'rgba(168,85,247,0.22)');
    g.addColorStop(1, 'rgba(168,85,247,0)');
    c2d.fillStyle = g;
    c2d.beginPath();
    c2d.arc(cx, cy, 30, 0, TAU);
    c2d.fill();
    c2d.strokeStyle = 'rgba(196,181,253,0.7)';
    c2d.lineWidth = 2;
    c2d.beginPath();
    c2d.ellipse(cx, cy, 8, 20, 0, 0, TAU);
    c2d.stroke();
    c2d.strokeStyle = 'rgba(249,168,212,0.7)';
    c2d.beginPath();
    c2d.ellipse(cx, cy, 4, 13, 0, 0, TAU);
    c2d.stroke();
  }

  function generateTwinkles() {
    game.twinkles = [];
    const p = LEVELS[game.levelIndex].palette;
    const rand = mulberry32(99 + game.levelIndex * 31);
    for (let i = 0; i < 28; i++) {
      game.twinkles.push({
        x: Math.floor(rand() * W),
        y: Math.floor(rand() * H),
        phase: rand() * TAU,
        speed: 1.5 + rand() * 2.5,
        size: rand() < 0.18 ? 2 : 1,
        color: rand() < 0.5 ? p.star1 : p.star2
      });
    }
  }

  function drawTwinkles(t) {
    for (const s of game.twinkles) {
      const a = 0.2 + 0.8 * Math.abs(Math.sin(t * s.speed + s.phase));
      ctx.globalAlpha = a;
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x, s.y, s.size, s.size);
      if (s.size > 1) {
        ctx.fillRect(s.x - 1, s.y + 0.5, 3, 1);
        ctx.fillRect(s.x + 0.5, s.y - 1, 1, 3);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawPortalGlow(t) {
    for (const side of [0, W]) {
      const cx = side === 0 ? 8 : W - 8;
      const cy = 15 * TILE + TILE / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 1.4 * (side === 0 ? 1 : -1));
      ctx.strokeStyle = 'rgba(249,168,212,' + (0.22 + 0.14 * Math.sin(t * 4)) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 1.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 12, Math.PI, Math.PI * 2.1);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPellets(t) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = game.grid[r][c];
        if (tile === '.') {
          ctx.drawImage(pelletSprite, c * TILE + 2, r * TILE + 2);
        } else if (tile === 'o') {
          const cx = c * TILE + TILE / 2;
          const cy = r * TILE + TILE / 2;
          const s = 1 + 0.08 * Math.sin(t * 5 + cx * 0.2);
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(s, s);
          ctx.drawImage(powerSprite, -13, -13);
          ctx.restore();
        }
      }
    }
  }

  function drawFruit(t) {
    const f = game.fruit;
    if (!f.active) return;
    const bob = Math.sin(t * 3) * 2;
    ctx.save();
    ctx.translate(f.x * TILE, f.y * TILE + bob);
    ctx.globalAlpha = 0.95;
    ctx.drawImage(fruitSprites[LEVELS[game.levelIndex].fruitType], -13, -13);
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(f.timer / 10, 0, 1));
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawBubbles(t) {
    for (const b of game.bubbles) {
      const cx = b.x * TILE;
      const cy = b.y * TILE;
      const wob = Math.sin(t * 4 + b.t) * 1.5;
      ctx.save();
      ctx.translate(cx + wob, cy);
      const g = ctx.createRadialGradient(-2, -3, 1, 0, 0, 11);
      g.addColorStop(0, 'rgba(255,255,255,0.75)');
      g.addColorStop(0.5, 'rgba(186,230,253,0.25)');
      g.addColorStop(1, 'rgba(147,197,253,0.08)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = b.hit ? 'rgba(249,168,212,0.9)' : 'rgba(224,242,254,0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.fillRect(-2, 2, 4, 4);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-2, -3, 4, 4);
      ctx.fillStyle = '#fff';
      ctx.fillRect(-4, -5, 2, 2);
      ctx.restore();
    }
  }

  function drawConcert(t) {
    const p = game.player;
    if (!p) return;
    const px = p.x * TILE;
    const py = p.y * TILE;
    const g = ctx.createRadialGradient(px, py, 10, px, py, 170);
    g.addColorStop(0, 'rgba(249,168,212,0.2)');
    g.addColorStop(0.5, 'rgba(168,85,247,0.08)');
    g.addColorStop(1, 'rgba(168,85,247,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalAlpha = 0.1 + 0.05 * Math.sin(t * 6);
    ctx.fillStyle = '#f9a8d4';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(120, 0);
    ctx.lineTo(300, H);
    ctx.lineTo(150, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c4b5fd';
    ctx.beginPath();
    ctx.moveTo(W, 0);
    ctx.lineTo(W - 110, 0);
    ctx.lineTo(W - 280, H);
    ctx.lineTo(W - 140, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(249,168,212,' + (0.35 + 0.2 * Math.sin(t * 6)) + ')';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, W - 4, H - 4);
  }

  function drawParticles(layer) {
    for (const p of game.particles) {
      if (p.layer !== layer) continue;
      const a = clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = a;
      const x = p.x * TILE;
      const y = p.y * TILE;
      if (p.type === 'heart') {
        drawHeartPixels(ctx, x, y, p.color, null);
      } else if (p.type === 'star') {
        ctx.fillStyle = p.color;
        ctx.fillRect(x - 2, y, 5, 1);
        ctx.fillRect(x, y - 2, 1, 5);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(x - 1, y - 1, 3, 3);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawFloaters() {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of game.floaters) {
      const a = clamp(f.life / f.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.font = f.size + 'px "Press Start 2P", monospace';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#1a0b2e';
      ctx.strokeText(f.text, f.x * TILE, f.y * TILE);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x * TILE, f.y * TILE);
    }
    ctx.globalAlpha = 1;
  }

  function drawPlayer(t) {
    const p = game.player;
    if (!p) return;
    const cx = p.x * TILE;
    const cy = p.y * TILE;
    let scale = 1;
    let rot = 0;
    let alpha = 1;
    if (game.state === 'dying') {
      const prog = clamp(p.deathAnim / 1.5, 0, 1);
      scale = 1 - prog * 0.9;
      rot = prog * Math.PI * 6;
      alpha = 1 - prog;
    }
    if (game.powerTimer > 0) {
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 8);
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 20);
      g.addColorStop(0, '#f9a8d4');
      g.addColorStop(1, 'rgba(249,168,212,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    if (rot) ctx.rotate(rot);
    ctx.scale(scale, scale);
    const walk = (p.dir.x || p.dir.y) ? game.anim * 9 : 0;
    drawChibi(ctx, game.character, p.face, walk, 1, -8, -8);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawGhost(g, t) {
    const cx = g.x * TILE;
    const cy = g.y * TILE;
    const wob = Math.sin(t * 5 + g.wobble) * 1.2;
    ctx.save();
    ctx.translate(cx - 8 + wob, cy - 8);
    if (g.state !== 'eaten') {
      const glowColor = isFrightened(g) ? '#7dd3fc' : g.color;
      const gd = ctx.createRadialGradient(8, 8, 1, 8, 8, 16);
      gd.addColorStop(0, glowColor + '66');
      gd.addColorStop(1, glowColor + '00');
      ctx.fillStyle = gd;
      ctx.beginPath();
      ctx.arc(8, 8, 16, 0, TAU);
      ctx.fill();
    }
    drawGhostSprite(ctx, g, 1, 0, 0);
    if (g.state === 'sleeping') drawZzz(ctx, 0, 0, 1);
    ctx.restore();
  }

  function render(t) {
    if (!['playing', 'paused', 'dying', 'levelclear', 'gameover', 'victory'].includes(game.state)) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#070314';
    ctx.fillRect(0, 0, W, H);
    const shakeX = game.shake > 0 ? Math.sin(t * 90) * game.shake * 9 : 0;
    const shakeY = game.shake > 0 ? Math.cos(t * 110) * game.shake * 9 : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);
    ctx.drawImage(bgCanvas, 0, 0);
    drawTwinkles(t);
    drawPortalGlow(t);
    drawPellets(t);
    drawFruit(t);
    drawBubbles(t);
    if (game.powerTimer > 0) drawConcert(t);
    drawParticles('back');
    for (const g of game.ghosts) drawGhost(g, t);
    drawPlayer(t);
    drawParticles('front');
    drawFloaters();
    ctx.restore();
    if (game.state === 'levelclear' || game.state === 'victory') {
      ctx.fillStyle = 'rgba(7,3,20,0.18)';
      ctx.fillRect(0, 0, W, H);
    }
  }

  function setDesired(d) {
    if (!game.player) return;
    game.player.desired = { x: d.x, y: d.y };
  }

  const KEY_DIRS = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    w: { x: 0, y: -1 },
    s: { x: 0, y: 1 },
    a: { x: -1, y: 0 },
    d: { x: 1, y: 0 },
    W: { x: 0, y: -1 },
    S: { x: 0, y: 1 },
    A: { x: -1, y: 0 },
    D: { x: 1, y: 0 }
  };

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (game.state === 'title') {
      if (e.key === 'Enter' || e.key === ' ') {
        initAudio();
        playClick();
        goSelect();
      }
      return;
    }
    if (game.state === 'select') {
      if (e.key === 'Enter' || e.key === ' ') {
        initAudio();
        playClick();
        startGame();
      } else if (e.key >= '1' && e.key <= '7') {
        selectCharacter(Number(e.key) - 1);
      }
      return;
    }
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
      togglePause();
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      toggleSound();
      return;
    }
    if (game.state === 'playing') {
      const d = KEY_DIRS[e.key];
      if (d) setDesired(d);
    }
    if ((game.state === 'levelclear') && (e.key === 'Enter' || e.key === ' ')) {
      nextLevel();
    }
  });

  document.addEventListener('pointerdown', () => initAudio(), { once: true });

  document.querySelectorAll('.dpad-btn[data-dir]').forEach((btn) => {
    const map = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 }
    };
    const d = map[btn.dataset.dir];
    const press = (e) => {
      e.preventDefault();
      initAudio();
      if (game.state === 'playing') setDesired(d);
      btn.classList.add('pressed');
    };
    const release = () => btn.classList.remove('pressed');
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointerleave', release);
    btn.addEventListener('pointercancel', release);
  });

  let swipeStart = null;
  canvas.addEventListener('pointerdown', (e) => {
    swipeStart = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!swipeStart) return;
    const dx = e.clientX - swipeStart.x;
    const dy = e.clientY - swipeStart.y;
    if (Math.hypot(dx, dy) > 18 && game.state === 'playing') {
      if (Math.abs(dx) > Math.abs(dy)) setDesired({ x: dx > 0 ? 1 : -1, y: 0 });
      else setDesired({ x: 0, y: dy > 0 ? 1 : -1 });
    }
    swipeStart = null;
  });
  canvas.addEventListener('pointercancel', () => {
    swipeStart = null;
  });

  $('btnPlay').addEventListener('click', () => {
    initAudio();
    playClick();
    goSelect();
  });
  $('btnBackTitle').addEventListener('click', () => {
    playClick();
    goTitle();
  });
  $('btnStart').addEventListener('click', () => {
    initAudio();
    playClick();
    startGame();
  });
  $('btnPause').addEventListener('click', () => {
    initAudio();
    playClick();
    togglePause();
  });
  $('btnMute').addEventListener('click', toggleSound);
  document.querySelectorAll('.sound-btn').forEach((btn) => {
    if (btn.id !== 'btnMute') btn.addEventListener('click', toggleSound);
  });

  $('overlayCard').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    initAudio();
    playClick();
    const action = btn.dataset.action;
    if (action === 'resume') {
      hideOverlay();
      game.state = 'playing';
      startMusic();
    } else if (action === 'retry') {
      hideOverlay();
      startGame();
    } else if (action === 'again') {
      hideOverlay();
      startGame();
    } else if (action === 'change') {
      hideOverlay();
      goSelect();
    } else if (action === 'menu') {
      hideOverlay();
      goTitle();
    } else if (action === 'next') {
      nextLevel();
    }
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (game.state === 'playing' || game.state === 'dying' || game.state === 'levelclear' || game.state === 'gameover' || game.state === 'victory') {
      update(dt);
    }
    render(now / 1000);
    requestAnimationFrame(frame);
  }

  function boot() {
    pelletSprite = makePelletSprite();
    powerSprite = makePowerSprite();
    fruitSprites.whale = makeFruitSprite('whale');
    fruitSprites.ramen = makeFruitSprite('ramen');
    fruitSprites.mic = makeFruitSprite('mic');
    buildCharacterUI();
    updateHighScore();
    updateSoundButtons();
    updateHUD();
    requestAnimationFrame(frame);
  }

  boot();
})();
