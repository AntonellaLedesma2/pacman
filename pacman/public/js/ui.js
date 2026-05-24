const state = {
  theme: 'night',
  gameMode: 'solo',
  players: [],
  currentPlayerIdx: 0,
  scores: [],
  lives: [],
  leaderboard: JSON.parse(localStorage.getItem('pacworld_lb') || '[]'),
  settings: Object.assign(
    { sound: true, music: true, ghostSpeed: 3, ghostMode: 'special' },
    JSON.parse(localStorage.getItem('pacworld_settings') || '{}')
  ),
  charSelections: {},
  currentLevel: 1
};

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
}

function setGhostMode(mode) {
  state.settings.ghostMode = mode === 'special' ? 'special' : 'normal';
  localStorage.setItem('pacworld_settings', JSON.stringify(state.settings));
  syncGhostModeButtons();
  if (typeof map !== 'undefined' && map && ctx) render();
}

function syncGhostModeButtons() {
  const mode = state.settings.ghostMode || 'normal';
  document.querySelectorAll('.ghost-mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
}

function buildPlayerSlots() {
  const container = document.getElementById('playerSlots');
  container.innerHTML = '';
  state.players.forEach((p, i) => {
    const div = document.createElement('div');
    div.className = 'player-slot active-slot';
    const controlsHint = i === 0 ? 'WASD' : 'Flechas ←↑↓→';
    div.innerHTML = `
      <div class="slot-label">JUGADOR ${i + 1}</div>
      <div class="slot-controls">${controlsHint}</div>
      <input class="slot-name-input" type="text" maxlength="10" value="${p.name}" placeholder="NOMBRE..." data-idx="${i}">
      ${state.players.length > 1 ? `<button class="remove-slot-btn" data-idx="${i}">✕ QUITAR</button>` : ''}
    `;
    container.appendChild(div);
  });
  container.querySelectorAll('.slot-name-input').forEach(inp => {
    inp.addEventListener('input', e => {
      const idx = parseInt(e.target.dataset.idx, 10);
      state.players[idx].name = e.target.value || 'P' + (idx + 1);
    });
  });
  container.querySelectorAll('.remove-slot-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const idx = parseInt(e.target.dataset.idx, 10);
      state.players.splice(idx, 1);
      buildPlayerSlots();
    });
  });
}

function updateCharScreenUI() {
  const isSolo = state.gameMode === 'solo';
  const tabs = document.getElementById('charTabs');
  const soloBlock = document.getElementById('soloNameBlock');
  const soloInput = document.getElementById('soloNameInput');
  const screen = document.getElementById('screen-chars');
  const title = document.getElementById('charScreenTitle');

  if (title) title.textContent = isSolo ? 'ELEGÍ TU PERSONAJE' : 'ELEGÍ PERSONAJES';
  const guideSolo = document.getElementById('guideControlsSolo');
  const guideVs = document.getElementById('guideControlsVs');
  if (guideSolo) guideSolo.hidden = !isSolo;
  if (guideVs) guideVs.hidden = isSolo;
  if (tabs) tabs.style.display = isSolo ? 'none' : 'flex';
  if (soloBlock) soloBlock.style.display = isSolo ? 'block' : 'none';
  if (screen) {
    screen.classList.toggle('solo-chars', isSolo);
    screen.classList.toggle('versus-chars', !isSolo);
  }
  if (soloInput && state.players[0]) {
    soloInput.value = state.players[0].name;
    if (!soloInput.dataset.bound) {
      soloInput.dataset.bound = '1';
      soloInput.addEventListener('input', () => {
        state.players[0].name = soloInput.value.trim() || 'JUGADOR 1';
      });
    }
  }
}

function buildCharSelect() {
  updateCharScreenUI();
  syncGhostModeButtons();

  const tabs = document.getElementById('charTabs');
  const grid = document.getElementById('charsGrid');
  tabs.innerHTML = '';
  grid.innerHTML = '';

  state.players.forEach((p, i) => {
    const btn = document.createElement('button');
    btn.className = 'tab-btn' + (state.currentPlayerIdx === i ? ' active' : '');
    btn.textContent = p.name || 'P' + (i + 1);
    btn.addEventListener('click', () => {
      state.currentPlayerIdx = i;
      buildCharSelect();
    });
    tabs.appendChild(btn);
  });

  CHARACTERS.forEach((char, ci) => {
    const card = document.createElement('div');
    card.className = 'char-card' + (state.charSelections[state.currentPlayerIdx] === ci ? ' selected' : '');
    const previewId = `prev-${ci}`;
    const previewSrc = char.selectionPath || '';
    card.innerHTML = `
      <div class="char-preview">
        ${previewSrc
          ? `<img src="${previewSrc}" alt="${char.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='block'">`
          : ''}
        <canvas id="${previewId}" width="88" height="88" style="${previewSrc ? 'display:none' : 'display:block'}"></canvas>
      </div>
      <div class="char-name">${char.name}</div>
      <div class="char-desc">${char.desc.replace(/\n/g, '<br>')}</div>
    `;
    card.addEventListener('click', () => {
      state.charSelections[state.currentPlayerIdx] = ci;
      if (state.gameMode !== 'solo' && state.currentPlayerIdx < state.players.length - 1) {
        state.currentPlayerIdx++;
      }
      buildCharSelect();
    });
    grid.appendChild(card);
    const cvs = document.getElementById(previewId);
    if (cvs) drawCharPreview(cvs, ci);
  });
}

function buildLeaderboard() {
  const body = document.getElementById('lbBody');
  body.innerHTML = '';
  const lb = state.leaderboard;
  if (!lb.length) {
    body.innerHTML = '<tr><td colspan="5" style="color:var(--muted);text-align:center;padding:32px 16px;font-size:8px;">SIN REGISTROS AÚN</td></tr>';
    return;
  }
  lb.slice(0, 10).forEach((entry, i) => {
    const medals = ['🥇', '🥈', '🥉'];
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="lb-medal">${medals[i] || (i + 1)}</span></td>
      <td>${entry.name}</td>
      <td>${entry.char}</td>
      <td style="color:var(--accent)">${entry.score.toLocaleString()}</td>
      <td>${entry.level}</td>
    `;
    body.appendChild(tr);
  });
}

function setupTwoPlayerMode() {
  state.gameMode = 'versus';
  state.players = [
    { name: 'JUGADOR 1', charIndex: 0 },
    { name: 'JUGADOR 2', charIndex: 1 }
  ];
  state.charSelections = { 0: 0, 1: 1 };
  state.currentPlayerIdx = 0;
  buildCharSelect();
  showScreen('chars');
}

function setupSinglePlayer() {
  state.gameMode = 'solo';
  state.players = [{ name: 'JUGADOR 1', charIndex: 0 }];
  state.charSelections = { 0: 0 };
  state.currentPlayerIdx = 0;
  buildCharSelect();
  showScreen('chars');
}

function preparePlayersForGame() {
  state.players.forEach((p, i) => {
    p.charIndex = state.charSelections[i] !== undefined ? state.charSelections[i] : i % CHARACTERS.length;
  });
  state.scores = state.players.map(() => 0);
  state.lives = state.players.map(() => 3);
  state.currentLevel = 1;
}

function imageExists(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

function buildVsCandidates(folderA, folderB) {
  const bases = [`${folderA}_${folderB}`, `${folderB}_${folderA}`];
  if (
    (folderA === 'Joaco' && folderB === 'Cecchi') ||
    (folderA === 'Cecchi' && folderB === 'Joaco')
  ) {
    bases.push('Joaco_Ceccchi');
  }
  const exts = ['.png', '.jpeg', '.jpg', '.PNG', '.JPEG', '.JPG'];
  return bases.flatMap(base => exts.map(ext => `/characters/vs/${base}${ext}`));
}

async function findVsImage(folderA, folderB) {
  const candidates = buildVsCandidates(folderA, folderB);
  for (const src of candidates) {
    if (await imageExists(src)) return src;
  }
  return null;
}

function showVsScreen() {
  preparePlayersForGame();

  const idx0 = state.players[0].charIndex;
  const idx1 = state.players[1].charIndex;
  const c0 = CHARACTERS[idx0];
  const c1 = CHARACTERS[idx1];

  const name1 = document.getElementById('vsPlayer1Name');
  const name2 = document.getElementById('vsPlayer2Name');
  name1.textContent = state.players[0].name;
  name2.textContent = state.players[1].name;
  name1.style.color = c0.color;
  name1.style.borderColor = c0.color;
  name2.style.color = c1.color;
  name2.style.borderColor = c1.color;

  const vsImg = document.getElementById('vsImage');
  const fallback = document.getElementById('vsFallback');
  const fb1 = document.getElementById('vsFallbackP1');
  const fb2 = document.getElementById('vsFallbackP2');

  vsImg.style.display = 'none';
  fallback.style.display = 'none';
  vsImg.src = '';

  if (c0.selectionPath) fb1.style.backgroundImage = `url('${c0.selectionPath}')`;
  if (c1.selectionPath) fb2.style.backgroundImage = `url('${c1.selectionPath}')`;

  showScreen('vs');

  findVsImage(c0.folder, c1.folder).then((src) => {
    if (src) {
      vsImg.src = src;
      vsImg.style.display = 'block';
      fallback.style.display = 'none';
    } else {
      vsImg.style.display = 'none';
      fallback.style.display = 'flex';
    }
  });
}

function onStartFromCharSelect() {
  const soloInput = document.getElementById('soloNameInput');
  if (soloInput && state.gameMode === 'solo') {
    state.players[0].name = soloInput.value.trim() || 'JUGADOR 1';
  }
  preparePlayersForGame();
  if (state.players.length >= 2) {
    showVsScreen();
  } else {
    launchGame();
  }
}

function launchGame() {
  showScreen('game');
  initCanvas();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      resizeCanvas();
      initGame(1);
      startGameLoop();
    });
  });
}

function toggleTheme() {
  state.theme = state.theme === 'night' ? 'day' : 'night';
  document.body.classList.toggle('day-mode', state.theme === 'day');
  document.getElementById('themeBtn').textContent = state.theme === 'day' ? '🌙' : '☀️';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = state.theme === 'day' ? '#f6f7fc' : '#0a0a1a';
  if (map && ctx) render();
}

function updateMobileControlsVisibility() {
  const dual = state.players.length > 1;
  document.body.classList.toggle('two-players', dual);
  const label = document.getElementById('joystickLabelP1');
  if (label) label.textContent = dual ? 'J1' : 'MOVER';
  if (typeof resizeCanvas === 'function') {
    requestAnimationFrame(resizeCanvas);
  }
}
