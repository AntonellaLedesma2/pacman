function render() {
  if (!ctx || !map) return;
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  /* Tablero siempre oscuro: foco visual en día y noche */
  ctx.fillStyle = '#04040e';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = c * CELL_W;
      const y = r * CELL_H;
      const cell = map[r][c];

      if (cell === 1) {
        ctx.fillStyle = '#1a2a88';
        ctx.fillRect(x, y, CELL_W, CELL_H);
        ctx.fillStyle = '#2244cc';
        ctx.fillRect(x + 1, y + 1, CELL_W - 2, 2);
        ctx.fillRect(x + 1, y + 1, 2, CELL_H - 2);
      } else if (cell === 5) {
        ctx.fillStyle = '#ff88ff';
        ctx.fillRect(x + 2, y + CELL_H / 2 - 2, CELL_W - 4, 4);
      } else if (cell === 0) {
        ctx.beginPath();
        ctx.arc(x + CELL_W / 2, y + CELL_H / 2, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffccaa';
        ctx.fill();
      } else if (cell === 3) {
        const pulse = Math.sin(msElapsed / 250) * 1 + 4;
        ctx.beginPath();
        ctx.arc(x + CELL_W / 2, y + CELL_H / 2, pulse, 0, Math.PI * 2);
        ctx.fillStyle = '#ff88ff';
        ctx.shadowColor = '#ff88ff';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
  }

  ghosts.forEach(g => drawGhost(g));
  players_state.forEach(p => drawPlayer(p));
}

function drawPlayer(p) {
  if (p.dead) return;
  const px = p.col * CELL_W + CELL_W / 2;
  const py = p.row * CELL_H + CELL_H / 2;
  const size = Math.min(CELL_W, CELL_H) * 1.1;
  const char = CHARACTERS[p.charIdx];
  if (!char) return;

  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.ellipse(px, py + size * 0.4, size * 0.35, size * 0.12, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#000';
  ctx.fill();
  ctx.restore();

  const sprite = getPlayerSprite(char, p.dir, p.animFrame);
  if (sprite) {
    ctx.drawImage(sprite, px - size / 2, py - size / 2, size, size);
  } else {
    const offCanvas = document.createElement('canvas');
    offCanvas.width = offCanvas.height = Math.ceil(size);
    const offCtx = offCanvas.getContext('2d');
    char.draw(offCtx, Math.ceil(size), p.dir, p.animFrame);
    ctx.drawImage(offCanvas, px - size / 2, py - size / 2, size, size);
  }

  if (players_state.length > 1) {
    ctx.save();
    ctx.font = `${Math.max(6, CELL_W * 0.4)}px "Press Start 2P"`;
    ctx.fillStyle = char.color;
    ctx.textAlign = 'center';
    ctx.fillText(p.name.substring(0, 3), px, py - size / 2 - 3);
    ctx.restore();
  }
}

function getGhostSprite(i) {
  const specialMode = typeof state === 'undefined' || state.settings?.ghostMode !== 'normal';
  if (specialMode && imageCache.ghostsSpecial[i]) return imageCache.ghostsSpecial[i];
  return imageCache.ghosts[i] || imageCache.ghostsSpecial[i] || null;
}

function drawGhostScaredFallback(gx, gy, w, h, color) {
  ctx.save();
  ctx.translate(gx + w / 2, gy + h / 2);
  ctx.beginPath();
  ctx.arc(0, -h * 0.05, w * 0.42, Math.PI, 0, false);
  const waves = 3;
  const segW = (w * 0.84) / waves;
  ctx.lineTo(w * 0.42, h * 0.42);
  for (let i = waves; i >= 0; i--) {
    const wx = -w * 0.42 + i * segW;
    const wy = h * 0.42 - (i % 2 === 0 ? h * 0.14 : 0);
    ctx.lineTo(wx, wy);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `${w * 0.35}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('×', -w * 0.12, -h * 0.06);
  ctx.fillText('×', w * 0.12, -h * 0.06);
  ctx.restore();
}

function drawGhost(g) {
  if (g.dead) return;

  const gx = g.col * CELL_W;
  const gy = g.row * CELL_H;
  const w = g.inHouse && !g.scared ? CELL_W - 2 : CELL_W;
  const h = g.inHouse && !g.scared ? CELL_H - 2 : CELL_H;
  const x = g.inHouse && !g.scared ? gx + 1 : gx;
  const y = g.inHouse && !g.scared ? gy + 1 : gy;
  const scared = g.scared;
  const flash = scared && scaredTimer < 2000 && Math.floor(msElapsed / 200) % 2 === 0;
  const color = scared ? (flash ? '#ffffff' : '#2121de') : g.color;
  const ghostImg = getGhostSprite(g.i);

  if (ghostImg && !scared) {
    ctx.save();
    if (g.inHouse) ctx.globalAlpha = 0.55;
    ctx.drawImage(ghostImg, x, y, w, h);
    ctx.restore();
    return;
  }

  if (!scared && g.inHouse) {
    ctx.fillStyle = g.color + '88';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  drawGhostScaredFallback(gx, gy, CELL_W, CELL_H, color);
}

function updateHUD() {
  const header = document.getElementById('gameHeader');
  header.innerHTML = '';
  players_state.forEach((p) => {
    const char = CHARACTERS[p.charIdx];
    const div = document.createElement('div');
    div.className = 'score-block';
    div.innerHTML = `
      <div class="score-label" style="color:${char.color}">${p.name}</div>
      <div class="score-val" style="color:${char.color}">${p.score.toString().padStart(6, '0')}</div>
      <div class="lives-block">${'●'.repeat(Math.max(0, p.lives))}<span style="font-size:7px;color:var(--muted)"> VIDAS</span></div>
    `;
    header.appendChild(div);
  });

  const ld = document.createElement('div');
  ld.className = 'score-block';
  ld.style.textAlign = 'right';
  ld.innerHTML = `<div class="score-label">NIVEL</div><div class="score-val">${levelNum}</div>`;
  header.appendChild(ld);
}

function drawCharPreview(canvasEl, charIdx) {
  const c = canvasEl.getContext('2d');
  const size = canvasEl.width || 88;
  c.clearRect(0, 0, size, size);
  const char = CHARACTERS[charIdx];
  const img = char.previewImg || getPlayerSprite(char, 'right', 0);
  if (img) {
    c.drawImage(img, 0, 0, size, size);
  } else {
    char.draw(c, size, 'right', 0);
  }
}

function animateHome() {
  const hc = document.getElementById('homeCanvas');
  const hctx = hc.getContext('2d');
  let t = 0;
  const demoGhosts = [
    { color: '#ff0000' },
    { color: '#ffb8ff' },
    { color: '#00ffff' },
    { color: '#ffb852' }
  ];

  function frame() {
    hctx.clearRect(0, 0, 300, 80);
    t++;
    const cx = (t % 290) + 5;
    const img = CHARACTERS[0].previewImg || getPlayerSprite(CHARACTERS[0], 'right', 0);
    if (img) {
      hctx.drawImage(img, cx - 16, 24, 32, 32);
    } else {
      hctx.save();
      hctx.beginPath();
      const mo = Math.sin(t * 0.3) * 0.2 + 0.2;
      hctx.moveTo(cx, 40);
      hctx.arc(cx, 40, 16, mo * Math.PI, (2 - mo) * Math.PI);
      hctx.closePath();
      hctx.fillStyle = '#ffe000';
      hctx.fill();
      hctx.restore();
    }
    for (let i = 1; i <= 5; i++) {
      const dx = cx + i * 28;
      if (dx < 290) {
        hctx.beginPath();
        hctx.arc(dx, 40, 2.5, 0, Math.PI * 2);
        hctx.fillStyle = '#ffccaa';
        hctx.fill();
      }
    }
    demoGhosts.forEach((g, i) => {
      const gx = cx - 28 - i * 26;
      const img = imageCache.ghostsSpecial[i];
      if (gx > 5) {
        if (img) {
          hctx.drawImage(img, gx - 11, 28, 22, 22);
        } else {
          hctx.beginPath();
          hctx.arc(gx, 40, 10, 0, Math.PI * 2);
          hctx.fillStyle = g.color;
          hctx.fill();
        }
      }
    });
    requestAnimationFrame(frame);
  }
  frame();
}

function isMobileGameLayout() {
  return window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;
}

function getGameViewportSize() {
  const topbarH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) || 56;
  const header = document.getElementById('gameHeader');
  const mobile = document.getElementById('mobileControlsWrap');
  const headerH = header ? header.offsetHeight : 0;
  const mobileH = mobile && getComputedStyle(mobile).display !== 'none' ? mobile.offsetHeight : 0;
  const pad = isMobileGameLayout() ? 4 : 16;
  return {
    w: window.innerWidth - pad,
    h: Math.max(120, window.innerHeight - topbarH - headerH - mobileH - pad)
  };
}

function resizeCanvas() {
  const wrap = document.querySelector('.canvas-wrap');
  const screen = document.getElementById('screen-game');
  if (!wrap || !screen?.classList.contains('active')) return;
  if (!canvas) initCanvas();
  if (!canvas) return;

  const vp = getGameViewportSize();
  let availW = wrap.clientWidth > 80 ? wrap.clientWidth : vp.w;
  let availH = wrap.clientHeight > 80 ? wrap.clientHeight : vp.h;
  if (availW < 80 || availH < 80) {
    availW = vp.w;
    availH = vp.h;
  }

  const scale = Math.min(availW / CANVAS_W, availH / CANVAS_H);
  const w = Math.max(1, Math.floor(CANVAS_W * scale));
  const h = Math.max(1, Math.floor(CANVAS_H * scale));

  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';

  if (canvas.width !== CANVAS_W || canvas.height !== CANVAS_H) {
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
  }
}
