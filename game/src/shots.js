// Deterministic screenshot scenes for Ember & Tide, behind ?shot=.
// Each scene sets up a real match state and renders one frozen frame, so the
// screenshots are renders of the game's own code, not composites.
//   ?shot=fight&pair=N   mid-fight: a heavy punch landing, hit spark, HP 62 vs 47
//   ?shot=title&pair=N   title screen with pair N highlighted
//   ?shot=special&pair=N both spirit blasts crossing mid-air
//   ?shot=ko&pair=N      K.O. — loser down, winner posing, 2–0
import { Match } from './match.js';
import { MOVES } from './config.js';

function stageHeavyHit(match) {
  const [a, b] = match.fighters;
  match.phase = 'fight';
  match.phaseT = 1;
  match.timer = 41;
  a.hp = 62; b.hp = 47;
  a.meter = 80; b.meter = 35;
  a.x = 560; b.x = 640;
  a.y = 600; b.y = 600;
  a.facing = 1; b.facing = -1;
  a.startAttack('heavy');
  a.stateT = (MOVES.heavy.startup + 1) / 60; // inside the active window
  b.setState('hit');
  b.stateT = 0.05;
  b.flash = 0.12;
  match.hitstop = 0.06;
  match.shake = 6;
  match.spawnParticles(640 - 30, 600 - 100, '#ffd23f', 16, 380, 0.45, 5);
  match.spawnParticles(640 - 30, 600 - 100, '#ff5a1f', 8, 260, 0.4, 4);
}

function stageSpecials(match) {
  const [a, b] = match.fighters;
  match.phase = 'fight';
  match.phaseT = 1;
  match.timer = 52;
  a.hp = 84; b.hp = 79;
  a.meter = 12; b.meter = 8;
  a.x = 420; b.x = 860;
  a.facing = 1; b.facing = -1;
  a.setState('attack'); a.attack = 'special'; a.stateT = 0.3;
  b.setState('attack'); b.attack = 'special'; b.stateT = 0.3;
  match.projectiles = [
    { owner: 0, x: 600, y: 600 - 100, vx: 560, color: a.def.specialColor, r: 16, life: 2 },
    { owner: 1, x: 680, y: 600 - 100, vx: -560, color: b.def.specialColor, r: 16, life: 2 },
  ];
  match.spawnParticles(640, 600 - 100, '#ffffff', 10, 300, 0.4, 4);
}

function stageKO(match) {
  const [a, b] = match.fighters;
  match.phase = 'matchEnd'; // end screen: no round banner under the winner overlay
  match.phaseT = 0.6;
  match.round = 3;
  match.timer = 23;
  a.hp = 41; b.hp = 0;
  a.meter = 64; b.meter = 20;
  a.roundsWon = 2; b.roundsWon = 0;
  a.x = 540; b.x = 700;
  a.setState('win');
  b.setState('ko');
  match.winner = 0;
  match.banner = 'K.O.!';
  match.spawnParticles(700, 600 - 60, '#ffd23f', 26, 420, 0.7, 6);
}

// Build the match for a named shot; returns { match, screen } where screen is
// 'title' | 'fight' | 'end' for the frame to draw.
export function stageShot(name, pair, mode, audio) {
  const match = new Match(pair, mode, audio);
  if (name === 'title') return { match, screen: 'title' };
  if (name === 'special') { stageSpecials(match); return { match, screen: 'fight' }; }
  if (name === 'ko') { stageKO(match); return { match, screen: 'end' }; }
  stageHeavyHit(match);
  return { match, screen: 'fight' };
}
