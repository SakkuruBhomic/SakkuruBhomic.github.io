'use strict';

const $ = id => document.getElementById(id);
const canvas = $('world');
const ctx = canvas.getContext('2d');
const screen = $('screen');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const face = new Image();
face.src = '../assets/avatar.svg';
const floor = 179;
const runnerX = 36;
const storageKey = 'bhomic.coast-run.best.v1';
const obstacles = [];
let state = 'ready';
let distance = 0;
let altitude = 0;
let velocity = 0;
let nextObstacle = 70;
let worldWidth = 600;
let frameId = 0;
let lastFrame = 0;
let best = 0;

try {
  const saved = Number(localStorage.getItem(storageKey));
  if (Number.isSafeInteger(saved) && saved > 0) best = saved;
} catch { /* Storage is optional for play. */ }
const metres = () => Math.floor(distance / 9);
const formatScore = value => String(value).padStart(3, '0');
const announce = message => { $('announcer').textContent = message; };
$('best').textContent = formatScore(best);

function rect(x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function drawPromenade() {
  const offset = motion.matches ? 0 : Math.floor(distance);
  // A railing behind the action leaves the bright silhouettes unobstructed.
  rect(0, floor - 21, worldWidth, 2, '#4f425d');
  rect(0, floor - 19, worldWidth, 2, '#221e34');
  for (let x = -(Math.floor(offset / 2) % 44); x < worldWidth; x += 44) {
    rect(x, floor - 23, 4, 23, '#342c45');
    rect(x, floor - 23, 2, 21, '#766077');
  }
  rect(0, floor, worldWidth, 4, '#fed092');
  rect(0, floor + 4, worldWidth, 3, '#bb846f');
  rect(0, floor + 7, worldWidth, 33, '#42354b');
  rect(0, floor + 24, worldWidth, 2, '#392b43');
  for (let x = -(offset % 42); x < worldWidth; x += 42) {
    rect(x, floor + 4, 2, 3, '#825c62');
    rect(x + 7, floor + 12, 9, 2, '#695064');
    rect(x + 24, floor + 30, 5, 2, '#776070');
  }
}

function drawRunner() {
  const y = Math.round(floor - altitude);
  const shadow = Math.max(7, Math.round(17 - altitude / 9));
  rect(runnerX + 9 - shadow / 2, floor - 2, shadow, 2, '#171026b0');
  const stride = !motion.matches && state === 'running' && altitude === 0 && Math.floor(distance / 11) % 2;
  const front = altitude > 0 ? 1 : stride ? 3 : 0;
  const rear = altitude > 0 ? -2 : stride ? -2 : 0;
  rect(runnerX + 1, y - 16, 10, 8, '#ef7556');
  rect(runnerX + 3, y - 17, 8, 6, '#ff9967');
  rect(runnerX - 2, y - 16, 4, 8, '#9a81c4');
  rect(runnerX + 9, y - 13, 6, 3, '#ffd29c');
  rect(runnerX + 2 + rear, y - 8, 4, 6, '#595375');
  rect(runnerX + 7 + front, y - 8, 4, 6, '#34334e');
  rect(runnerX + 1 + rear, y - 3, 6, 3, '#b2a6d3');
  rect(runnerX + 7 + front, y - 3, 7, 3, '#f2dfc5');
  if (face.complete && face.naturalWidth) {
    ctx.drawImage(face, runnerX - 4, y - 35, 24, 24);
  } else {
    rect(runnerX + 2, y - 29, 11, 12, '#ffd29c');
    rect(runnerX, y - 32, 14, 5, '#30233d');
    rect(runnerX + 10, y - 25, 2, 2, '#30233d');
  }
}

function drawObstacle(hazard) {
  const x = Math.round(hazard.x);
  if (hazard.cone) {
    rect(x + 7, floor - 17, 3, 5, '#ffc996');
    rect(x + 5, floor - 13, 7, 5, '#ef825f');
    rect(x + 4, floor - 9, 9, 3, '#fff0d0');
    rect(x + 2, floor - 6, 13, 4, '#ea7958');
    rect(x, floor - 2, 17, 2, '#513547');
  } else {
    rect(x + 2, floor - 24, 9, 3, '#faf0d6');
    rect(x + 1, floor - 21, 11, 18, '#665976');
    rect(x + 1, floor - 18, 11, 4, '#ffd488');
    rect(x + 1, floor - 12, 11, 3, '#ff9e73');
    rect(x + 2, floor - 6, 9, 4, '#aea4c9');
    rect(x, floor - 2, 13, 2, '#493d54');
  }
}

function draw() {
  ctx.clearRect(0, 0, worldWidth, canvas.height);
  drawPromenade();
  for (const hazard of obstacles) drawObstacle(hazard);
  drawRunner();
}

function resize() {
  const bounds = screen.getBoundingClientRect();
  if (!bounds.height) return;
  worldWidth = Math.max(180, Math.round(bounds.width / bounds.height * 220));
  canvas.width = worldWidth;
  canvas.height = 220;
  ctx.imageSmoothingEnabled = false;
  draw();
}

function stopFrame() {
  cancelAnimationFrame(frameId);
  frameId = 0;
  lastFrame = 0;
}

function updateState(next) {
  state = next;
  const running = state === 'running';
  $('panel').hidden = running;
  $('jump').disabled = !running;
  $('pause').disabled = state !== 'running' && state !== 'paused';
  $('pause').textContent = state === 'paused' ? 'Resume' : 'Pause';
  $('restart').disabled = state === 'ready';
}

function focusPanel() { $('panel-action').focus({ preventScroll: true }); }

function play() {
  updateState('running');
  lastFrame = 0;
  $('jump').focus({ preventScroll: true });
  frameId = requestAnimationFrame(tick);
}

function start() {
  stopFrame();
  distance = 0;
  altitude = 0;
  velocity = 0;
  obstacles.length = 0;
  nextObstacle = 5;
  $('score').textContent = '000';
  announce('Run started. Jump with the up arrow, space bar or Jump button.');
  draw();
  play();
}

function showPanel(caption, title, action) {
  $('eyebrow').textContent = caption;
  $('panel-title').textContent = title;
  $('panel-button-text').textContent = action;
}

function pause(focus = true) {
  if (state !== 'running') return;
  stopFrame();
  updateState('paused');
  showPanel('Run paused', metres() + ' metres', 'Resume');
  announce('Run paused at ' + metres() + ' metres.');
  if (focus) focusPanel();
}

function resume() {
  if (state !== 'paused') return;
  announce('Run resumed.');
  play();
}

function finish() {
  const score = metres();
  stopFrame();
  updateState('ended');
  const record = score > best;
  if (record) {
    best = score;
    $('best').textContent = formatScore(best);
    try { localStorage.setItem(storageKey, String(best)); } catch { /* Private browsing may disable storage. */ }
  }
  showPanel(record ? 'New personal best' : 'Run complete', score + ' metres', 'Run again');
  announce('Run complete. ' + score + ' metres.' + (record ? ' New personal best.' : ''));
  focusPanel();
}

function jump() {
  if (state === 'running' && altitude === 0) velocity = 330;
}

function advance(dt) {
  const speed = Math.min(209, 135 + metres() * .13);
  const travel = speed * dt;
  distance += travel;
  if (altitude > 0 || velocity > 0) {
    velocity -= 780 * dt;
    altitude = Math.max(0, altitude + velocity * dt);
  }
  nextObstacle -= travel;
  if (nextObstacle <= 0) {
    const cone = Math.random() < .55;
    obstacles.push({ x: worldWidth, cone, width: cone ? 17 : 13, height: cone ? 17 : 24 });
    nextObstacle = speed * (1.1 + Math.random() * .62);
  }
  for (const hazard of obstacles) {
    hazard.x -= travel;
    // A forgiving body hitbox keeps the edges of the artwork decorative.
    if (runnerX + 3 < hazard.x + hazard.width - 2 && runnerX + 12 > hazard.x + 2 && altitude + 2 < hazard.height) {
      finish();
      break;
    }
  }
  if (obstacles[0]?.x < -24) obstacles.shift();
  $('score').textContent = formatScore(metres());
}

function tick(now) {
  if (state !== 'running') return;
  const elapsed = lastFrame ? Math.min((now - lastFrame) / 1000, .05) : 0;
  lastFrame = now;
  // Substeps keep collision and jump timing stable on lower frame rate displays.
  let remaining = elapsed;
  while (remaining > 0 && state === 'running') {
    const step = Math.min(remaining, 1 / 120);
    advance(step);
    remaining -= step;
  }
  draw();
  if (state === 'running') frameId = requestAnimationFrame(tick);
}

$('panel-action').addEventListener('click', () => state === 'paused' ? resume() : start());
$('restart').addEventListener('click', start);
$('pause').addEventListener('click', () => state === 'running' ? pause() : resume());
$('jump').addEventListener('click', jump);
screen.addEventListener('pointerdown', event => {
  if (event.button === 0 && state === 'running') jump();
});
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === 'KeyP' || event.code === 'Escape') {
    if (event.repeat || (state !== 'running' && state !== 'paused')) return;
    event.preventDefault();
    if (state === 'running') pause();
    else resume();
    return;
  }
  if (!['Space', 'ArrowUp'].includes(event.code)) return;
  if (event.code === 'Space' && event.target.closest('a, button') && event.target !== $('jump')) return;
  event.preventDefault();
  if (event.repeat) return;
  if (state === 'running') jump();
  else if (state === 'paused') resume();
  else start();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(false); });
window.addEventListener('blur', () => pause(false));
document.addEventListener('focusin', event => {
  if (state === 'running' && !event.target.closest('.machine')) pause(false);
});
face.addEventListener('load', draw);
motion.addEventListener('change', draw);
new ResizeObserver(resize).observe(screen);
resize();
