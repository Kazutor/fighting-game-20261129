// All drawing for Ember & Tide: stages, procedural fighters, HUD, particles,
// title / select / end screens. Canvas 2D only, no images, no network.
// Fighters are drawn from their config (silhouette, palette, head feature),
// so each pair reads differently at a glance.
import { VIEW, GROUND_Y, MAX_METER } from './config.js';

function hash(i) {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---- stage ----
export function drawStage(ctx, stage, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(0.55, stage.skyMid);
  sky.addColorStop(1, stage.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 120);
  // Sun / moon.
  ctx.fillStyle = stage.sunColor;
  ctx.beginPath();
  ctx.arc(1040, 130, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = stage.sun;
  ctx.beginPath();
  ctx.arc(1040, 130, 40, 0, Math.PI * 2);
  ctx.fill();
  // Far silhouette.
  ctx.fillStyle = stage.farColor;
  if (stage.far === 'volcano') {
    ctx.beginPath();
    ctx.moveTo(60, GROUND_Y); ctx.lineTo(330, 300); ctx.lineTo(430, 300);
    ctx.lineTo(700, GROUND_Y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff6a00';
    ctx.beginPath();
    ctx.moveTo(330, 300); ctx.lineTo(430, 300); ctx.lineTo(400, 350); ctx.lineTo(360, 350);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.ellipse(380, 260, 60, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(380, 220, 40, 12, 0, 0, Math.PI * 2); ctx.fill();
  } else if (stage.far === 'temple') {
    ctx.fillRect(180, 380, 920, 220);
    ctx.beginPath();
    ctx.moveTo(140, 380); ctx.lineTo(640, 250); ctx.lineTo(1140, 380); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(220 + i * 130, 420, 44, 180);
    }
    ctx.fillStyle = '#f4f1de';
    ctx.beginPath(); ctx.arc(300, 140, 34, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y); ctx.quadraticCurveTo(320, 420, 640, GROUND_Y);
    ctx.quadraticCurveTo(960, 460, 1280, GROUND_Y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = stage.farColor;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y); ctx.quadraticCurveTo(400, 500, 800, GROUND_Y);
    ctx.quadraticCurveTo(1080, 540, 1280, GROUND_Y); ctx.closePath(); ctx.fill();
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.groundLine;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 140 + hash(i) * 40;
    ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 60 + hash(i + 20) * 40, 46, 8, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Decor.
  if (stage.decor === 'torches') {
    for (const x of [120, 1160]) {
      ctx.fillStyle = '#3d2314';
      ctx.fillRect(x - 5, GROUND_Y - 120, 10, 120);
      const fl = 14 + Math.sin(time * 9 + x) * 4;
      ctx.fillStyle = '#ff9a3d';
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y - 120 - fl - 12);
      ctx.quadraticCurveTo(x + 12, GROUND_Y - 120 - fl, x, GROUND_Y - 120);
      ctx.quadraticCurveTo(x - 12, GROUND_Y - 120 - fl, x, GROUND_Y - 120 - fl - 12);
      ctx.fill();
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath(); ctx.arc(x, GROUND_Y - 128, 6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage.decor === 'pillars') {
    for (const x of [90, 1190]) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(x - 26, GROUND_Y - 260, 52, 260);
      ctx.fillStyle = '#475569';
      ctx.fillRect(x - 34, GROUND_Y - 272, 68, 18);
      ctx.fillRect(x - 34, GROUND_Y - 14, 68, 14);
    }
  } else {
    for (let i = 0; i < 7; i++) {
      const x = 40 + i * 200 + hash(i + 5) * 60;
      const h = 300 + hash(i + 9) * 120;
      ctx.fillStyle = i % 2 ? '#15803d' : '#16a34a';
      ctx.fillRect(x, GROUND_Y - h, 16, h);
      ctx.fillStyle = '#166534';
      for (let s = 0; s < 4; s++) ctx.fillRect(x - 2, GROUND_Y - h + s * (h / 4), 20, 5);
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.ellipse(x + 30, GROUND_Y - h + 10, 34, 10, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - 14, GROUND_Y - h + 40, 28, 9, 0.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Ambient particles: embers rise, rain falls, leaves drift.
  if (stage.ambient === 'embers') {
    for (let i = 0; i < 26; i++) {
      const y = GROUND_Y - ((time * 40 + hash(i) * 500) % 520);
      const x = (hash(i + 40) * 1280 + Math.sin(time * 2 + i) * 20 + 1280) % 1280;
      ctx.fillStyle = i % 3 ? 'rgba(255,150,50,0.8)' : 'rgba(255,220,120,0.9)';
      ctx.beginPath(); ctx.arc(x, y, 2 + hash(i + 7) * 2.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage.ambient === 'rain') {
    ctx.strokeStyle = 'rgba(200,220,255,0.5)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const x = (hash(i + 80) * 1280 + time * 60) % 1280;
      const y = (hash(i + 90) * 720 + time * 700) % 720;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 22); ctx.stroke();
    }
  } else {
    for (let i = 0; i < 18; i++) {
      const x = (hash(i + 120) * 1280 + Math.sin(time * 0.7 + i) * 60 + 1280) % 1280;
      const y = (hash(i + 130) * 500 + time * 26 + i * 13) % 520 + 40;
      ctx.fillStyle = i % 2 ? 'rgba(134,239,172,0.8)' : 'rgba(74,222,128,0.8)';
      ctx.beginPath(); ctx.ellipse(x, y, 7, 4, Math.sin(time + i) * 0.8, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// ---- fighters ----
function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

export function drawFighter(ctx, f, time) {
  const def = f.def;
  const w = f.width;
  const h = f.height;
  const bulk = def.build;
  const bob = f.state === 'idle' ? Math.sin(time * 3 + f.index * 2) * 3 : 0;
  const groundY = f.y;
  ctx.save();
  ctx.translate(f.x, groundY);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 6, w * 0.62, 9, 0, 0, Math.PI * 2); ctx.fill();
  if (f.state === 'ko') {
    // Lying flat, stars circling.
    ctx.scale(f.facing, 1);
    ctx.rotate(-Math.PI / 2 * 0.94);
    ctx.translate(0, -h * 0.32);
    drawBody(ctx, f, def, w, h, bulk, 0, time, true);
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const a = time * 3 + (i * Math.PI * 2) / 3;
      const sx = f.x + Math.cos(a) * 34;
      const sy = f.y - h - 6 + Math.sin(a) * 8;
      ctx.fillStyle = '#ffd23f';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', sx, sy);
    }
    drawTag(ctx, f, time);
    return;
  }
  ctx.scale(f.facing, 1);
  const lean = f.state === 'hit' ? -0.28 : f.state === 'attack' && f.attack === 'heavy' ? 0.22
    : f.state === 'walk' ? 0.08 : f.state === 'block' ? -0.08 : 0.05;
  ctx.rotate(lean);
  ctx.translate(0, -bob);
  drawBody(ctx, f, def, w, h, bulk, lean, time, false);
  ctx.restore();
  drawTag(ctx, f, time);
}

// Body drawn facing +x, feet at y=0, head up to -h.
function drawBody(ctx, f, def, w, h, bulk, lean, time, lying) {
  const legW = 9 + bulk * 7;
  const torsoW = w * (0.62 + bulk * 0.18);
  const hipY = -h * 0.42;
  const shoulderY = -h * 0.78;
  const headR = 15 + bulk * 5;
  const headY = -h + headR + 2;
  const crouch = f.state === 'block' || f.state === 'crouch' ? 12 : 0;
  const flash = f.flash > 0;
  const skin = flash ? '#ffffff' : def.skin;
  const cloth = flash ? '#ffffff' : def.color;
  const dark = flash ? '#ffffff' : def.dark;
  const accent = flash ? '#ffffff' : def.accent;

  // Legs.
  const walkSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 16 : 0;
  if (f.state === 'jump') {
    limb(ctx, 0, hipY, -14, -h * 0.16, legW, dark);
    limb(ctx, 0, hipY, 16, -h * 0.2, legW, dark);
  } else if (f.state === 'attack' && f.attack === 'kick') {
    const prog = attackProgress(f);
    const ext = 10 + prog * (34 + bulk * 10);
    limb(ctx, 0, hipY, -12, 0, legW, dark);
    limb(ctx, 0, hipY + crouch * 0.4, ext, hipY - 14, legW + 2, skin);
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(ext + 8, hipY - 14, 8, 0, Math.PI * 2); ctx.fill();
  } else {
    limb(ctx, 0, hipY, -12 + walkSwing * 0.4, 0, legW, dark);
    limb(ctx, 0, hipY, 14 - walkSwing * 0.4, legW, dark);
  }
  // Torso.
  ctx.fillStyle = cloth;
  ctx.beginPath();
  ctx.moveTo(-torsoW / 2, hipY + crouch * 0.4);
  ctx.lineTo(torsoW / 2, hipY + crouch * 0.4);
  ctx.lineTo(torsoW * 0.42, shoulderY + crouch);
  ctx.lineTo(-torsoW * 0.42, shoulderY + crouch);
  ctx.closePath(); ctx.fill();
  // Belt + chest stripe.
  ctx.fillStyle = accent;
  ctx.fillRect(-torsoW / 2, hipY - 8 + crouch * 0.4, torsoW, 7);
  ctx.fillStyle = dark;
  ctx.fillRect(-torsoW * 0.3, shoulderY + 8 + crouch, torsoW * 0.6, 5);
  // Arms.
  const armY = shoulderY + 12 + crouch;
  if (f.state === 'win') {
    limb(ctx, 0, armY, -16, armY - 26, 9, skin);
    limb(ctx, 0, armY, 14, armY - 52, 10, skin);
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(14, armY - 58, 9, 0, Math.PI * 2); ctx.fill();
  } else if (f.state === 'attack' && (f.attack === 'jab' || f.attack === 'heavy')) {
    const prog = attackProgress(f);
    const reach = f.attack === 'heavy' ? 62 + bulk * 14 : 46;
    const ext = 12 + prog * reach;
    limb(ctx, 0, armY, -14, armY + 20, 9, skin); // rear arm guards
    limb(ctx, 0, armY, ext, armY - 2, 10 + bulk * 3, skin);
    ctx.fillStyle = f.attack === 'heavy' ? accent : skin;
    ctx.beginPath(); ctx.arc(ext + 6, armY - 2, 10 + bulk * 3, 0, Math.PI * 2); ctx.fill();
  } else if (f.state === 'attack' && f.attack === 'special') {
    const glow = 0.6 + Math.sin(time * 14) * 0.3;
    ctx.fillStyle = def.specialColor;
    ctx.globalAlpha = glow;
    ctx.beginPath(); ctx.arc(30, armY + 4, 16, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    limb(ctx, 0, armY, 24, armY + 6, 10, skin);
    limb(ctx, 0, armY, -10, armY + 22, 9, skin);
  } else if (f.state === 'block') {
    limb(ctx, 0, armY, 22, armY - 6, 10, skin);
    limb(ctx, 0, armY, 20, armY + 18, 9, skin);
    ctx.strokeStyle = 'rgba(159,216,255,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(26, armY + 6, 26, -1.2, 1.2); ctx.stroke();
  } else if (f.state === 'hit') {
    limb(ctx, 0, armY, -20, armY - 18, 9, skin);
    limb(ctx, 0, armY, 12, armY - 26, 9, skin);
  } else {
    const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 6 : Math.sin(time * 3 + f.index) * 2;
    limb(ctx, 0, armY, 16, armY + 26 + swing, 9, skin);
    limb(ctx, 0, armY, -12, armY + 24 - swing, 9, skin);
  }
  // Head.
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(4, headY + crouch, headR, 0, Math.PI * 2); ctx.fill();
  // Eyes (angry, facing +x).
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(10, headY - 2 + crouch, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(6, headY - 8 + crouch, 10, 2.5);
  // Head feature.
  ctx.fillStyle = accent;
  if (def.head === 'band') {
    ctx.fillRect(-headR - 1, headY - headR + 4 + crouch, headR * 2 + 4, 6);
    ctx.fillRect(-headR - 8, headY - headR + 6 + crouch, 8, 4);
  } else if (def.head === 'horns') {
    ctx.beginPath();
    ctx.moveTo(-6, headY - headR + 6); ctx.lineTo(-14, headY - headR - 10); ctx.lineTo(-2, headY - headR + 2);
    ctx.moveTo(10, headY - headR + 6); ctx.lineTo(18, headY - headR - 10); ctx.lineTo(14, headY - headR + 2);
    ctx.fill();
  } else if (def.head === 'mohawk') {
    ctx.beginPath();
    ctx.moveTo(-8, headY - headR + 4); ctx.lineTo(0, headY - headR - 14); ctx.lineTo(10, headY - headR + 4);
    ctx.closePath(); ctx.fill();
  } else if (def.head === 'topknot') {
    ctx.beginPath(); ctx.arc(2, headY - headR - 6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-headR, headY - headR + 2, headR * 2, 5);
  } else if (def.head === 'hood') {
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(2, headY - 2 + crouch, headR + 5, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(12, headY - headR - 2, 4, 0, Math.PI * 2); ctx.fill();
  } else if (def.head === 'leaf') {
    ctx.beginPath(); ctx.ellipse(2, headY - headR - 4, 12, 5, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, headY - headR - 8, 9, 4, -0.9, 0, Math.PI * 2); ctx.fill();
  }
  // Meter-full glow on the fists.
  if (f.meter >= 50 && f.state !== 'ko') {
    ctx.fillStyle = def.specialColor;
    ctx.globalAlpha = 0.35 + Math.sin(time * 6) * 0.15;
    ctx.beginPath(); ctx.arc(20, armY + 24, 8, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  void lying; void lean;
}

// 0..1 progress through an attack's active window (for limb extension).
function attackProgress(f) {
  const m = { jab: 10, heavy: 19, kick: 15, special: 18 }[f.attack] || 10;
  const frame = f.attackFrame();
  if (frame < m) return frame / m;
  return Math.max(0, 1 - (frame - m) / 8);
}

function drawTag(ctx, f, time) {
  void time;
  const label = `${f.index === 0 ? 'P1' : 'P2'} · ${f.def.name}`;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  const tw = ctx.measureText(label).width + 16;
  const x = f.x - tw / 2;
  const y = f.y - f.height - 34;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x, y, tw, 22, 11);
  ctx.fill();
  ctx.fillStyle = f.def.accent;
  ctx.fillText(label, f.x, y + 16);
}

// ---- HUD ----
export function drawHUD(ctx, match) {
  const [a, b] = match.fighters;
  // Health bars.
  drawHealthBar(ctx, 40, 34, 500, 30, a.hp, true, a.def);
  drawHealthBar(ctx, 740, 34, 500, 30, b.hp, false, b.def);
  // Names above the bars.
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${a.def.name} — ${a.def.title}`, 40, 26);
  ctx.textAlign = 'right';
  ctx.fillText(`${b.def.name} — ${b.def.title}`, 1240, 26);
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = a.roundsWon > i ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(60 + i * 28, 82, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = b.roundsWon > i ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(1220 - i * 28, 82, 9, 0, Math.PI * 2); ctx.fill();
  }
  // Timer.
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath(); ctx.arc(640, 58, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(640, 58, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.ceil(match.timer)), 640, 68);
  // Meters (bottom corners).
  drawMeter(ctx, 40, 676, 300, a, true);
  drawMeter(ctx, 940, 676, 300, b, false);
  // Controls hint.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G heavy · H special', 400, 700);
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · , jab · . heavy · / special', 880, 700);
}

function drawHealthBar(ctx, x, y, w, h, hp, leftToRight, def) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 8);
  ctx.fill();
  ctx.fillStyle = '#3a0d0d';
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  const frac = Math.max(0, hp / 100);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, def.color);
  grad.addColorStop(1, def.accent);
  ctx.fillStyle = grad;
  if (frac > 0) {
    if (leftToRight) { roundRect(ctx, x, y, w * frac, h, 6); ctx.fill(); }
    else { roundRect(ctx, x + w * (1 - frac), y, w * frac, h, 6); ctx.fill(); }
  }
  if (hp <= 25 && hp > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LOW', x + w / 2, y + h - 7);
  }
}

function drawMeter(ctx, x, y, w, f, left) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x - 2, y - 2, w + 4, 14, 7);
  ctx.fill();
  const frac = f.meter / MAX_METER;
  ctx.fillStyle = f.def.specialColor;
  if (frac > 0) {
    if (left) { roundRect(ctx, x, y, w * frac, 10, 5); ctx.fill(); }
    else { roundRect(ctx, x + w * (1 - frac), y, w * frac, 10, 5); ctx.fill(); }
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = left ? 'left' : 'right';
  ctx.fillText(`METER ${Math.floor(f.meter)}${f.meter >= 50 ? ' — SPECIAL READY (H / /)' : ''}`, left ? x : x + w, y - 6);
}

// ---- screens ----
export function drawBanner(ctx, text, sub, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 92px "Arial Black", sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = 'rgba(0,0,0,0.75)';
  ctx.strokeText(text, 640, 330);
  ctx.fillStyle = color;
  ctx.fillText(text, 640, 330);
  if (sub) {
    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeText(sub, 640, 380);
    ctx.fillText(sub, 640, 380);
  }
  ctx.restore();
}

export function drawButton(ctx, rect, label, sub, active, hover) {
  ctx.save();
  ctx.fillStyle = active ? '#ffd23f' : hover ? '#3a3f4d' : 'rgba(0,0,0,0.6)';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = active ? '#7c2d12' : 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = active ? '#1a1a1a' : '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + 32);
  if (sub) {
    ctx.font = '15px sans-serif';
    ctx.fillStyle = active ? '#3f3f3f' : 'rgba(255,255,255,0.8)';
    ctx.fillText(sub, rect.x + rect.w / 2, rect.y + 56);
  }
  ctx.restore();
}

export function drawTitle(ctx, pairs, selected, mode, time, mouse) {
  const stage = pairs[selected].stage;
  drawStage(ctx, stage, time);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px "Arial Black", sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(0,0,0,0.8)';
  ctx.strokeText('EMBER & TIDE', 640, 150);
  const grad = ctx.createLinearGradient(0, 90, 0, 160);
  grad.addColorStop(0, '#ffd23f');
  grad.addColorStop(1, '#ff5a1f');
  ctx.fillStyle = grad;
  ctx.fillText('EMBER & TIDE', 640, 150);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('— ISLAND CLASH —', 640, 195);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('3 fighter pairs · 6 moves each · best of 3 rounds · 60-second timer', 640, 228);
  ctx.fillText('Two players, one keyboard — or fight the CPU. First to 2 round wins takes the island.', 640, 256);
  // Pair cards.
  const cards = [];
  pairs.forEach((p, i) => {
    const rect = { x: 190 + i * 310, y: 300, w: 280, h: 150 };
    cards.push(rect);
    const hover = mouse.x >= rect.x && mouse.x <= rect.x + rect.w && mouse.y >= rect.y && mouse.y <= rect.y + rect.h;
    drawButton(ctx, rect, p.name, `${p.a.name} vs ${p.b.name} · ${p.stage.name}`, i === selected, hover);
    // Swatches.
    ctx.fillStyle = p.a.color;
    ctx.beginPath(); ctx.arc(rect.x + 70, rect.y + 118, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.b.color;
    ctx.beginPath(); ctx.arc(rect.x + 210, rect.y + 118, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('VS', rect.x + 140, rect.y + 123);
  });
  // Mode buttons.
  const modeRects = [
    { x: 340, y: 480, w: 280, h: 70 },
    { x: 660, y: 480, w: 280, h: 70 },
  ];
  const modes = [['2 PLAYERS', 'P1 left keys · P2 arrow keys'], ['VS CPU', 'You are P1 — the CPU is P2']];
  modeRects.forEach((rect, i) => {
    const hover = mouse.x >= rect.x && mouse.x <= rect.x + rect.w && mouse.y >= rect.y && mouse.y <= rect.y + rect.h;
    drawButton(ctx, rect, modes[i][0], modes[i][1], (mode === '2p') === (i === 0), hover);
  });
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('CLICK A PAIR, PICK A MODE, THEN PRESS ENTER OR CLICK FIGHT', 640, 590);
  const fight = { x: 490, y: 610, w: 300, h: 64 };
  const fhover = mouse.x >= fight.x && mouse.x <= fight.x + fight.w && mouse.y >= fight.y && mouse.y <= fight.y + fight.h;
  drawButton(ctx, fight, '⚔ FIGHT!', 'best of 3 · first to 2 rounds', false, fhover);
  return { cards, modeRects, fight };
}

export function drawEnd(ctx, match, mouse) {
  const w = match.fighters[match.winner];
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawBanner(ctx, `${w.def.name} WINS!`, `${w.def.name} — ${w.def.title} takes the island · ${match.fighters[0].roundsWon}–${match.fighters[1].roundsWon}`, '#ffd23f');
  const again = { x: 390, y: 430, w: 220, h: 64 };
  const menu = { x: 670, y: 430, w: 220, h: 64 };
  const hover = (r) => mouse.x >= r.x && mouse.x <= r.x + r.w && mouse.y >= r.y && mouse.y <= r.y + r.h;
  drawButton(ctx, again, 'REMATCH', 'same pair, fresh rounds', false, hover(again));
  drawButton(ctx, menu, 'CHANGE PAIR', 'back to the title screen', false, hover(menu));
  ctx.font = '16px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.textAlign = 'center';
  ctx.fillText('Press R for rematch · T for title screen', 640, 540);
  return { again, menu };
}
