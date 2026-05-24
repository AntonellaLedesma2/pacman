const COLS = 21;
const ROWS = 23;
const CANVAS_W = 700;
const CANVAS_H = 775;

const GHOST_COLORS = ['#ff0000', '#ffb8ff', '#00ffff', '#ffb852'];
const GHOST_NAMES = ['BLINKY', 'PINKY', 'INKY', 'CLYDE'];
const GHOST_IMG_SRC = [
  '/images/ghosts/blinky.svg',
  '/images/ghosts/pinky.svg',
  '/images/ghosts/inky.svg',
  '/images/ghosts/clyde.svg'
];

/** Fantasmas personalizados (Pacman_Imagenes/fantasmas) */
const GHOST_SPECIAL_SRC = [
  '/characters/fantasmas/rojo.png',
  '/characters/fantasmas/rosa.png',
  '/characters/fantasmas/azul.png',
  '/characters/fantasmas/naranja.png'
];

const MAPS = [
  [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1],
    [1,3,1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1,1,3,1],
    [1,0,1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,0,1,1,1,2,1,1,1,2,1,1,1,0,1,1,1,1],
    [2,2,2,1,0,1,2,2,2,2,2,2,2,2,2,1,0,1,2,2,2],
    [1,1,1,1,0,1,2,1,1,5,5,5,1,1,2,1,0,1,1,1,1],
    [2,2,2,2,0,2,2,1,4,4,4,4,4,1,2,2,0,2,2,2,2],
    [1,1,1,1,0,1,2,1,1,1,1,1,1,1,2,1,0,1,1,1,1],
    [2,2,2,1,0,1,2,2,2,2,2,2,2,2,2,1,0,1,2,2,2],
    [1,1,1,1,0,1,2,1,1,1,1,1,1,1,2,1,0,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1,1,0,1],
    [1,3,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,3,1],
    [1,1,0,1,0,1,0,1,1,1,1,1,1,1,0,1,0,1,0,1,1],
    [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
    [1,0,1,1,1,1,1,1,0,1,1,1,0,1,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,0,1,1,1,2,1,1,1,0,1,1,1,1,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ]
];

MAPS.push(MAPS[0].map(row => row.map(c => (c === 0 ? (Math.random() < 0.05 ? 3 : 0) : c))));

const SPRITE_FRAMES = {
  right: [['pacman_derecho'], ['perfil_derecho', 'perdil_derecho']],
  left: [['pacman_izquierdo', 'pacman_izquierdp'], ['perfil_izquierdo']],
  down: [['vista_superior'], ['pacman_derecho']],
  up: [['vista_superior_arriba'], ['vista_superior']]
};

const SELECTION_FILES = ['Seleccion', 'seleccion'];

const CHARACTERS = [
  { folder: 'Agus', name: 'AGUS', desc: 'Rápido y audaz.\nEl clásico amarillo.', color: '#ffe000' },
  { folder: 'Anto', name: 'ANTO', desc: 'Ágil en cada curva.\nNunca se rinde.', color: '#ff6eb4' },
  { folder: 'Cecchi', name: 'CECCHI', desc: 'Estratega del laberinto.\nCome todo a su paso.', color: '#00e5ff' },
  { folder: 'Fran', name: 'FRAN', desc: 'Imparable en los túneles.\nPura velocidad.', color: '#ff8844' },
  { folder: 'Joaco', name: 'JOACO', desc: 'Domina el mapa entero.\nCazador nato.', color: '#88ff44' },
  { folder: 'Tomi', name: 'TOMI', desc: 'Sorpresa en cada esquina.\nMordida letal.', color: '#cc88ff' }
];

const imageCache = { ghosts: [], ghostsSpecial: [] };

function drawCharDefault(ctx, size, dir, animFrame, bodyColor) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.44;
  ctx.save();
  ctx.translate(cx, cy);
  const rotations = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
  ctx.rotate(rotations[dir] || 0);
  const mouthAngle = animFrame === 0 ? 0.28 : 0.04;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, mouthAngle * Math.PI, (2 - mouthAngle) * Math.PI);
  ctx.closePath();
  ctx.fillStyle = bodyColor;
  ctx.fill();
  ctx.restore();
}

CHARACTERS.forEach(c => {
  c.draw = (ctx, s, d, a) => drawCharDefault(ctx, s, d, a, c.color);
  c.sprites = { right: [], left: [], down: [], up: [] };
});

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function loadFirstExisting(folder, basenames) {
  const exts = ['.jpg', '.jpeg', '.png', '.JPG', '.JPEG', '.PNG'];
  for (const base of basenames) {
    for (const ext of exts) {
      const src = `/characters/${folder}/${base}${ext}`;
      const img = await loadImage(src);
      if (img) return { img, src };
    }
  }
  return null;
}

async function loadCharacterSprites(char) {
  for (const dir of Object.keys(SPRITE_FRAMES)) {
    char.sprites[dir] = [];
    for (const frameBases of SPRITE_FRAMES[dir]) {
      const loaded = await loadFirstExisting(char.folder, frameBases);
      if (loaded) char.sprites[dir].push(loaded.img);
    }
    if (!char.sprites[dir].length) {
      const fallback = await loadFirstExisting(char.folder, ['pacman_derecho']);
      if (fallback) char.sprites[dir].push(fallback.img);
    }
  }
  const selection = await loadFirstExisting(char.folder, SELECTION_FILES);
  if (selection) {
    char.selectionImg = selection.img;
    char.selectionPath = selection.src;
  }
  char.previewImg = char.selectionImg || char.sprites.right[0] || null;
}

function getPlayerSprite(char, dir, animFrame) {
  if (!char) return null;
  const frames = char.sprites?.[dir];
  if (frames && frames.length) {
    return frames[animFrame % frames.length] || frames[0];
  }
  const fallback = char.sprites?.right?.[0];
  return fallback || null;
}

async function preloadAssets() {
  await Promise.all(CHARACTERS.map(loadCharacterSprites));

  const ghostImgs = await Promise.all(GHOST_IMG_SRC.map(loadImage));
  ghostImgs.forEach((img, i) => { imageCache.ghosts[i] = img; });

  const specialImgs = await Promise.all(GHOST_SPECIAL_SRC.map(loadImage));
  specialImgs.forEach((img, i) => { imageCache.ghostsSpecial[i] = img; });
}
