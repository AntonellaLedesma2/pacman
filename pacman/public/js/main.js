state.players = [{ name: 'JUGADOR 1', charIndex: 0 }];
state.charSelections[0] = 0;

function bindNavigation() {
  document.getElementById('btn-play').addEventListener('click', setupSinglePlayer);
  document.getElementById('btn-1v1').addEventListener('click', setupTwoPlayerMode);

  document.getElementById('btn-lb-home').addEventListener('click', () => {
    buildLeaderboard();
    showScreen('lb');
  });

  document.getElementById('backFromPlayers').addEventListener('click', () => showScreen('home'));
  document.getElementById('continueToChars').addEventListener('click', () => {
    state.players.forEach((p, i) => {
      if (state.charSelections[i] === undefined) state.charSelections[i] = i % CHARACTERS.length;
    });
    state.currentPlayerIdx = 0;
    buildCharSelect();
    showScreen('chars');
  });

  document.getElementById('backFromChars').addEventListener('click', () => {
    if (state.gameMode === 'versus') showScreen('home');
    else if (state.players.length > 1) showScreen('players');
    else showScreen('home');
  });

  document.getElementById('startGame').addEventListener('click', onStartFromCharSelect);
  document.getElementById('confirmVs').addEventListener('click', launchGame);
  document.getElementById('backFromVs').addEventListener('click', () => showScreen('chars'));

  document.getElementById('addPlayerBtn').addEventListener('click', () => {
    if (state.players.length >= 2) return;
    state.players.push({ name: 'JUGADOR 2', charIndex: 1 });
    state.charSelections[1] = 1;
    buildPlayerSlots();
  });

  document.getElementById('backFromLb').addEventListener('click', () => showScreen('home'));
  document.getElementById('lbBtn').addEventListener('click', () => {
    buildLeaderboard();
    showScreen('lb');
  });

  document.getElementById('settingsBtn').addEventListener('click', () => {
    document.getElementById('toggle-sound').className = 'toggle' + (state.settings.sound ? ' on' : '');
    document.getElementById('toggle-music').className = 'toggle' + (state.settings.music ? ' on' : '');
    document.getElementById('toggle-theme').className = 'toggle' + (state.theme === 'day' ? ' on' : '');
    document.getElementById('ghostSpeed').value = state.settings.ghostSpeed;
    syncGhostModeButtons();
    showScreen('settings');
  });

  document.querySelectorAll('.ghost-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => setGhostMode(btn.dataset.mode));
  });

  document.getElementById('backFromSettings').addEventListener('click', () => showScreen('home'));
  document.getElementById('homeBtn').addEventListener('click', () => {
    if (gameState === 'playing') {
      gameState = 'pause';
      stopGameLoop();
    }
    showScreen('home');
  });

  ['sound', 'music'].forEach(k => {
    document.getElementById('toggle-' + k).addEventListener('click', function () {
      state.settings[k] = !state.settings[k];
      this.className = 'toggle' + (state.settings[k] ? ' on' : '');
      localStorage.setItem('pacworld_settings', JSON.stringify(state.settings));
    });
  });

  document.getElementById('toggle-theme').addEventListener('click', function () {
    toggleTheme();
    this.className = 'toggle' + (state.theme === 'day' ? ' on' : '');
  });

  document.getElementById('ghostSpeed').addEventListener('input', function () {
    state.settings.ghostSpeed = parseInt(this.value, 10);
    localStorage.setItem('pacworld_settings', JSON.stringify(state.settings));
  });

  document.getElementById('themeBtn').addEventListener('click', toggleTheme);

  document.getElementById('overlayBtn').addEventListener('click', () => {
    if (gameState === 'gameover') {
      state.scores = state.players.map(() => 0);
      state.lives = state.players.map(() => 3);
      state.currentLevel = 1;
      showScreen('game');
      initCanvas();
      requestAnimationFrame(() => {
        resizeCanvas();
        initGame(1);
        startGameLoop();
      });
    } else {
      hideOverlay();
      gameState = 'playing';
      if (!animId) startGameLoop();
    }
  });

  document.getElementById('overlayHome').addEventListener('click', () => {
    stopGameLoop();
    showScreen('home');
  });
}

async function initApp() {
  initCanvas();
  await preloadAssets();
  document.body.classList.toggle('day-mode', state.theme === 'day');
  document.getElementById('themeBtn').textContent = state.theme === 'day' ? '🌙' : '☀️';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = state.theme === 'day' ? '#f6f7fc' : '#0a0a1a';
  bindNavigation();
  syncGhostModeButtons();
  initInput();
  animateHome();
  window.addEventListener('resize', () => {
    if (document.getElementById('screen-game').classList.contains('active')) {
      resizeCanvas();
    }
  });

  const gameScreen = document.getElementById('screen-game');
  if (gameScreen && typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      if (gameScreen.classList.contains('active')) resizeCanvas();
    });
    ro.observe(gameScreen);
  }
}

initApp();
