const keyMapP1 = {
  a: 'left', d: 'right', w: 'up', s: 'down',
  A: 'left', D: 'right', W: 'up', S: 'down'
};

const keyMapP2 = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down'
};

document.addEventListener('keydown', e => {
  if (gameState === 'playing' && players_state) {
    if (keyMapP1[e.key] && players_state[0]) {
      players_state[0].nextDir = keyMapP1[e.key];
      e.preventDefault();
    }
    if (players_state[1] && keyMapP2[e.key]) {
      players_state[1].nextDir = keyMapP2[e.key];
      e.preventDefault();
    }
  }
  if (gameState === 'ready' && ['Enter', ' '].includes(e.key)) {
    hideOverlay();
    gameState = 'playing';
  }
});

function bindJoystick(joystickEl, playerIndex) {
  const knob = joystickEl.querySelector('.joystick-knob');
  if (!knob) return;

  const maxRadius = Math.max(28, joystickEl.clientWidth * 0.36 || 40);
  const deadZone = 10;
  let pointerId = null;

  function setKnob(dx, dy) {
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  function resetKnob() {
    setKnob(0, 0);
    pointerId = null;
  }

  function applyDirection(dx, dy) {
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < deadZone) return;
    let dir;
    if (Math.abs(dx) > Math.abs(dy)) dir = dx > 0 ? 'right' : 'left';
    else dir = dy > 0 ? 'down' : 'up';
    setPlayerDirection(playerIndex, dir);
  }

  function onPointerDown(e) {
    if (pointerId !== null) return;
    pointerId = e.pointerId;
    joystickEl.setPointerCapture(e.pointerId);
    e.preventDefault();
    onPointerMove(e);
  }

  function onPointerMove(e) {
    if (e.pointerId !== pointerId) return;
    const rect = joystickEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob(dx, dy);
    applyDirection(dx, dy);
  }

  function onPointerUp(e) {
    if (e.pointerId !== pointerId) return;
    try {
      joystickEl.releasePointerCapture(e.pointerId);
    } catch (_) { /* noop */ }
    resetKnob();
  }

  joystickEl.addEventListener('pointerdown', onPointerDown);
  joystickEl.addEventListener('pointermove', onPointerMove);
  joystickEl.addEventListener('pointerup', onPointerUp);
  joystickEl.addEventListener('pointercancel', onPointerUp);
  joystickEl.addEventListener('lostpointercapture', resetKnob);
}

function initInput() {
  const j1 = document.getElementById('joystickP1');
  const j2 = document.getElementById('joystickP2');
  if (j1) bindJoystick(j1, 0);
  if (j2) bindJoystick(j2, 1);
}
