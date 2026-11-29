// Ember & Tide: Island Clash — entry point and game loop.
// Screens: title (pick a pair + mode) -> fight (best of 3) -> end (rematch / title).
// ?shot=fight|title|special|ko&pair=N renders one frozen screenshot scene.
// No network: every asset is code in this folder; sound is synthesised.
import { VIEW, PAIRS, GROUND_Y } from './config.js';
import { Input, readPlayerIntent } from './input.js';
import { AudioSys } from './audio.js';
import { Match } from './match.js';
import { stageShot } from './shots.js';
import {
  drawStage, drawFighter, drawHUD, drawBanner, drawTitle, drawEnd,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const input = new Input(canvas);
const audio = new AudioSys();

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let screen = 'title';
let selectedPair = Number(params.get('pair') || 0) || 0;
if (selectedPair < 0 || selectedPair >= PAIRS.length) selectedPair = 0;
let mode = '2p';
let match = null;
let layout = null; // buttons of the current screen, for click hit-testing
let time = 0;
let paused = false;

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function startMatch() {
  match = new Match(PAIRS[selectedPair], mode, audio);
  match.resetMatch();
  screen = 'fight';
  announce(`Round 1. ${match.fighters[0].def.name} versus ${match.fighters[1].def.name}. Fight!`);
}

function drawProjectiles(m) {
  for (const pr of m.projectiles) {
    const grad = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, pr.r + 10);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.4, pr.color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r + 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pr.color;
    ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r * 0.55, 0, Math.PI * 2); ctx.fill();
  }
}

function drawParticles(m) {
  for (const p of m.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFightFrame(m, t) {
  const stage = m.pair.stage;
  ctx.save();
  if (m.shake > 0) {
    ctx.translate((Math.random() - 0.5) * m.shake, (Math.random() - 0.5) * m.shake);
  }
  drawStage(ctx, stage, t);
  drawFighter(ctx, m.fighters[0], t);
  drawFighter(ctx, m.fighters[1], t);
  drawProjectiles(m);
  drawParticles(m);
  ctx.restore();
  drawHUD(ctx, m);
  if (m.phase === 'intro') {
    const showFight = m.phaseT > 1.1;
    drawBanner(ctx, showFight ? 'FIGHT!' : m.banner, showFight ? '' : `${m.pair.a.name} vs ${m.pair.b.name} · ${m.pair.stage.name}`, '#ffd23f');
  } else if (m.phase === 'roundEnd') {
    drawBanner(ctx, m.banner, m.winner === null ? '' : `${m.fighters[m.winner].def.name} takes round ${m.round}`, '#ff5a1f');
  }
}

function drawFrame(t) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (screen === 'title') {
    layout = drawTitle(ctx, PAIRS, selectedPair, mode, t, input.mouse);
  } else if (screen === 'fight' && match) {
    drawFightFrame(match, t);
    if (paused) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      drawBanner(ctx, 'PAUSED', 'P to resume · M to mute · R to restart the round', '#ffffff');
    }
  } else if (screen === 'end' && match) {
    drawFightFrame(match, t);
    layout = drawEnd(ctx, match, input.mouse);
  }
}

function inside(point, rect) {
  return point && point.x >= rect.x && point.x <= rect.x + rect.w
    && point.y >= rect.y && point.y <= rect.y + rect.h;
}

function updateTitle() {
  const click = input.click();
  if (input.pressedAny(['Digit1', 'Numpad1'])) { selectedPair = 0; audio.ensure(); audio.play('select'); }
  if (input.pressedAny(['Digit2', 'Numpad2'])) { selectedPair = 1; audio.ensure(); audio.play('select'); }
  if (input.pressedAny(['Digit3', 'Numpad3'])) { selectedPair = 2; audio.ensure(); audio.play('select'); }
  if (input.pressedAny(['ArrowLeft', 'KeyA'])) { selectedPair = (selectedPair + PAIRS.length - 1) % PAIRS.length; audio.ensure(); audio.play('select'); }
  if (input.pressedAny(['ArrowRight', 'KeyD'])) { selectedPair = (selectedPair + 1) % PAIRS.length; audio.ensure(); audio.play('select'); }
  if (input.pressedAny(['KeyV'])) { mode = mode === '2p' ? 'cpu' : '2p'; audio.ensure(); audio.play('select'); }
  if (click && layout) {
    layout.cards.forEach((rect, i) => {
      if (inside(click, rect)) { selectedPair = i; audio.ensure(); audio.play('select'); }
    });
    layout.modeRects.forEach((rect, i) => {
      if (inside(click, rect)) { mode = i === 0 ? '2p' : 'cpu'; audio.ensure(); audio.play('select'); }
    });
    if (inside(click, layout.fight)) { audio.ensure(); audio.play('select'); startMatch(); return; }
  }
  if (input.pressedAny(['Enter', 'Space'])) { audio.ensure(); audio.play('select'); startMatch(); }
}

function updateEnd() {
  const click = input.click();
  if (click && layout) {
    if (inside(click, layout.again)) { startMatch(); return; }
    if (inside(click, layout.menu)) { screen = 'title'; return; }
  }
  if (input.pressedAny(['KeyR'])) { startMatch(); return; }
  if (input.pressedAny(['KeyT'])) { screen = 'title'; }
}

const STEP = 1 / 60;
let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  time += dt;
  if (screen === 'title') updateTitle();
  else if (screen === 'end') updateEnd();
  else if (screen === 'fight' && match) {
    if (input.pressedAny(['KeyP', 'Escape'])) paused = !paused;
    if (input.pressedAny(['KeyM'])) audio.toggleMute();
    if (input.pressedAny(['KeyR']) && !paused) { match.resetRound(); }
    if (!paused) {
      acc += dt;
      while (acc >= STEP) {
        acc -= STEP;
        match.update(STEP, readPlayerIntent(input, 0), readPlayerIntent(input, 1));
        if (match.phase === 'matchEnd' && screen === 'fight') {
          screen = 'end';
          announce(`${match.fighters[match.winner].def.name} wins the match.`);
        }
      }
    }
    input.click(); // swallow menu clicks during a fight
  }
  drawFrame(time);
  input.endFrame();
  requestAnimationFrame(frame);
}

// Screenshot mode: one frozen frame, no loop, so the capture is deterministic.
const shotName = params.get('shot');
if (shotName) {
  const pair = PAIRS[selectedPair];
  const staged = stageShot(shotName, pair, '2p', audio);
  match = staged.match;
  screen = staged.screen === 'title' ? 'title' : staged.screen === 'end' ? 'end' : 'fight';
  if (staged.screen === 'end') layout = null;
  time = 2.4; // settled ambient + torch flames mid-flicker
  drawFrame(time);
  if (staged.screen === 'title') layout = drawTitle(ctx, PAIRS, selectedPair, mode, time, input.mouse);
  announce(`Screenshot scene: ${shotName}, ${pair.name}.`);
} else {
  announce('Ember and Tide: Island Clash. Pick a fighter pair and a mode, then press Enter.');
  requestAnimationFrame(frame);
}
