let map;
let dots;
let players_state;
let ghosts;
let gameRunning;
let animId;
let gameState;
let levelNum;
let totalDots;
let eatenDots;
let msElapsed = 0;
let scaredTimer = 0;
const scaredDuration = 8000;
const ghostReleaseTimers = [0, 3000, 6000, 9000];
let lastTime = 0;

let canvas;
let ctx;
const CELL_W = CANVAS_W / COLS;
const CELL_H = CANVAS_H / ROWS;

function initCanvas() {
  canvas = document.getElementById('gameCanvas');
  if (!canvas) return false;
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  ctx = canvas.getContext('2d');
  return !!ctx;
}

function initGame(level) {
  levelNum = level || 1;
  const mapIdx = Math.min(levelNum - 1, MAPS.length - 1);
  map = MAPS[mapIdx].map(r => [...r]);

  totalDots = 0;
  eatenDots = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (map[r][c] === 0 || map[r][c] === 3) totalDots++;
    }
  }

  const startCols = [9, 11];
  players_state = state.players.map((p, i) => ({
    name: p.name,
    charIdx: p.charIndex,
    col: startCols[i] || 10 + i,
    row: 16,
    dir: 'right',
    nextDir: 'right',
    score: state.scores[i] || 0,
    lives: state.lives[i] !== undefined ? state.lives[i] : 3,
    dead: false,
    respawnTimer: 0,
    animFrame: 0,
    animTimer: 0
  }));

  ghosts = GHOST_NAMES.map((name, i) => ({
    name,
    i,
    col: 9 + i,
    row: 10,
    dir: i % 2 === 0 ? 'left' : 'right',
    scared: false,
    dead: false,
    inHouse: true,
    releaseTimer: ghostReleaseTimers[i],
    color: GHOST_COLORS[i],
    animFrame: 0
  }));

  gameState = 'ready';
  msElapsed = 0;
  scaredTimer = 0;

  const p1Keys = 'WASD';
  const p2Keys = state.players.length > 1 ? 'flechas ←↑↓→' : '';
  showOverlay('READY!', `J1: ${p1Keys}${p2Keys ? ' · J2: ' + p2Keys : ''}`, 'JUGAR!');
  updateMobileControlsVisibility();
  resizeCanvas();
  render();
}

function showOverlay(title, sub, btnText) {
  const ol = document.getElementById('gameOverlay');
  document.getElementById('overlayTitle').textContent = title;
  document.getElementById('overlaySub').textContent = sub;
  document.getElementById('overlayBtn').textContent = btnText;
  ol.style.display = 'flex';
}

function hideOverlay() {
  document.getElementById('gameOverlay').style.display = 'none';
}

function canMove(col, row, dir) {
  let nc = col;
  let nr = row;
  if (dir === 'left') nc--;
  else if (dir === 'right') nc++;
  else if (dir === 'up') nr--;
  else if (dir === 'down') nr++;
  if (nc < 0) nc = COLS - 1;
  if (nc >= COLS) nc = 0;
  if (nr < 0 || nr >= ROWS) return false;
  return map[nr][nc] !== 1 && map[nr][nc] !== 5;
}

function move(obj) {
  if (obj.nextDir && obj.nextDir !== obj.dir && canMove(obj.col, obj.row, obj.nextDir)) {
    obj.dir = obj.nextDir;
  }
  if (canMove(obj.col, obj.row, obj.dir)) {
    if (obj.dir === 'left') obj.col = (obj.col - 1 + COLS) % COLS;
    else if (obj.dir === 'right') obj.col = (obj.col + 1) % COLS;
    else if (obj.dir === 'up') obj.row = Math.max(0, obj.row - 1);
    else if (obj.dir === 'down') obj.row = Math.min(ROWS - 1, obj.row + 1);
  }
}

function ghostAI(ghost, dt) {
  if (ghost.dead) return;
  if (ghost.inHouse) {
    ghost.releaseTimer -= dt;
    if (ghost.releaseTimer <= 0) {
      ghost.inHouse = false;
      ghost.row = 8;
      ghost.col = 10;
      ghost.dir = 'left';
    }
    return;
  }

  const spd = state.settings.ghostSpeed || 3;
  ghost._moveTimer = (ghost._moveTimer || 0) + dt;
  const moveEvery = 320 - spd * 40;
  if (ghost._moveTimer < moveEvery) return;
  ghost._moveTimer = 0;

  const target = players_state.find(p => !p.dead) || players_state[0];

  if (ghost.scared) {
    const dirs = ['left', 'right', 'up', 'down'].filter(d => canMove(ghost.col, ghost.row, d));
    if (dirs.length) ghost.dir = dirs[Math.floor(Math.random() * dirs.length)];
  } else {
    const dirs = ['left', 'right', 'up', 'down'];
    let best = ghost.dir;
    let bestDist = Infinity;
    dirs.forEach(d => {
      if (!canMove(ghost.col, ghost.row, d)) return;
      const opp = { left: 'right', right: 'left', up: 'down', down: 'up' };
      if (d === opp[ghost.dir] && dirs.filter(x => canMove(ghost.col, ghost.row, x)).length > 1) return;
      let nc = ghost.col;
      let nr = ghost.row;
      if (d === 'left') nc--;
      else if (d === 'right') nc++;
      else if (d === 'up') nr--;
      else if (d === 'down') nr++;
      nc = (nc + COLS) % COLS;
      let tc = target.col;
      let tr = target.row;
      if (ghost.i === 3 && Math.random() < 0.3) {
        tc = Math.floor(Math.random() * COLS);
        tr = Math.floor(Math.random() * ROWS);
      }
      const dist = Math.abs(nc - tc) + Math.abs(nr - tr);
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    });
    ghost.dir = best;
  }
  move(ghost);
  ghost.animFrame = 1 - (ghost.animFrame || 0);
}

function gameLoop(ts) {
  const dt = Math.min(ts - lastTime, 50);
  lastTime = ts;

  if (gameState !== 'playing') {
    if (map && ctx) render();
    animId = requestAnimationFrame(gameLoop);
    return;
  }
  msElapsed += dt;

  players_state.forEach((p) => {
    if (p.dead) {
      p.respawnTimer -= dt;
      if (p.respawnTimer <= 0) {
        p.dead = false;
        const idx = players_state.indexOf(p);
        p.col = idx === 0 ? 9 : 11;
        p.row = 16;
      }
      return;
    }
    p.animTimer += dt;
    if (p.animTimer > 120) {
      p.animTimer = 0;
      p.animFrame = 1 - p.animFrame;
    }
    p._moveTimer = (p._moveTimer || 0) + dt;
    if (p._moveTimer < 140) return;
    p._moveTimer = 0;
    move(p);

    const cell = map[p.row][p.col];
    if (cell === 0) {
      map[p.row][p.col] = 2;
      p.score += 10;
      eatenDots++;
      playSound('eat');
    }
    if (cell === 3) {
      map[p.row][p.col] = 2;
      p.score += 50;
      eatenDots++;
      scaredTimer = scaredDuration;
      ghosts.forEach(g => {
        if (!g.dead) g.scared = true;
      });
      playSound('power');
    }
  });

  if (scaredTimer > 0) {
    scaredTimer -= dt;
    if (scaredTimer <= 0) ghosts.forEach(g => { g.scared = false; });
  }

  ghosts.forEach(g => ghostAI(g, dt));

  players_state.forEach(p => {
    if (p.dead) return;
    ghosts.forEach(g => {
      if (g.dead || g.inHouse) return;
      if (g.col === p.col && g.row === p.row) {
        if (g.scared) {
          g.dead = true;
          g.scared = false;
          p.score += 200;
          setTimeout(() => {
            g.dead = false;
            g.inHouse = true;
            g.releaseTimer = 3000;
          }, 3000);
          playSound('eat_ghost');
        } else {
          p.lives--;
          p.dead = true;
          p.respawnTimer = 2000;
          playSound('death');
        }
      }
    });
  });

  if (eatenDots >= totalDots) {
    nextLevel();
    return;
  }
  if (players_state.every(p => p.lives <= 0)) {
    gameOver();
    return;
  }

  render();
  updateHUD();
  animId = requestAnimationFrame(gameLoop);
}

function nextLevel() {
  gameState = 'pause';
  players_state.forEach((p, i) => {
    state.scores[i] = p.score;
    state.lives[i] = p.lives;
  });
  state.currentLevel++;
  setTimeout(() => {
    initGame(state.currentLevel);
    setTimeout(() => {
      hideOverlay();
      gameState = 'playing';
    }, 1500);
  }, 1000);
  showOverlay('NIVEL ' + state.currentLevel + '!', 'Preparate...', '');
}

function gameOver() {
  gameState = 'gameover';
  cancelAnimationFrame(animId);
  animId = null;
  players_state.forEach(p => {
    state.leaderboard.push({
      name: p.name,
      char: CHARACTERS[p.charIdx].name,
      score: p.score,
      level: levelNum,
      date: new Date().toLocaleDateString('es-AR')
    });
  });
  state.leaderboard.sort((a, b) => b.score - a.score);
  state.leaderboard = state.leaderboard.slice(0, 20);
  localStorage.setItem('pacworld_lb', JSON.stringify(state.leaderboard));

  const winner = [...players_state].sort((a, b) => b.score - a.score)[0];
  let msg = 'Mejor puntaje: ' + Math.max(...players_state.map(pl => pl.score));
  if (state.players.length > 1 && winner) {
    msg = 'Ganador: ' + winner.name + ' (' + winner.score + ' pts)';
  }
  showOverlay('GAME OVER', msg, 'REINTENTAR');
}

function startGameLoop() {
  lastTime = performance.now();
  if (animId) cancelAnimationFrame(animId);
  animId = requestAnimationFrame(gameLoop);
}

function stopGameLoop() {
  if (animId) cancelAnimationFrame(animId);
  animId = null;
}

function setPlayerDirection(playerIndex, dir) {
  if (!players_state || !players_state[playerIndex]) return;
  players_state[playerIndex].nextDir = dir;
  if (gameState === 'ready') {
    hideOverlay();
    gameState = 'playing';
  }
}
