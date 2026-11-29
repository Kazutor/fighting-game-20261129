// The match: rounds, timer, hits, projectiles, particles, hitstop, screen shake
// and the CPU opponent for Ember & Tide. Best of 3 rounds, 60-second timer.
import { Fighter } from './fighter.js';
import {
  GROUND_Y, MOVES, PROJECTILE_SPEED, ROUND_TIME, ROUNDS_TO_WIN, MAX_METER,
} from './config.js';

export class Match {
  constructor(pair, mode, audio) {
    this.pair = pair;
    this.mode = mode; // '2p' or 'cpu'
    this.audio = audio;
    this.fighters = [
      new Fighter(pair.a, 0, 480),
      new Fighter(pair.b, 1, 800),
    ];
    this.projectiles = [];
    this.particles = [];
    this.round = 1;
    this.phase = 'intro'; // intro | fight | roundEnd | matchEnd
    this.phaseT = 0;
    this.timer = ROUND_TIME;
    this.hitstop = 0;
    this.shake = 0;
    this.winner = null;
    this.banner = '';
    this.aiTimer = 0;
    this.aiPlan = { move: 0, block: false, jump: false, jab: false, heavy: false, kick: false, special: false };
    this.time = 0;
  }

  resetRound() {
    this.fighters[0].reset(480);
    this.fighters[1].reset(800);
    this.projectiles = [];
    this.particles = [];
    this.timer = ROUND_TIME;
    this.phase = 'intro';
    this.phaseT = 0;
    this.hitstop = 0;
    this.shake = 0;
    this.winner = null;
    this.banner = `ROUND ${this.round}`;
  }

  resetMatch() {
    this.fighters[0].roundsWon = 0;
    this.fighters[1].roundsWon = 0;
    this.round = 1;
    this.resetRound();
  }

  spawnParticles(x, y, color, count, speed, life, size) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.6);
      this.particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
        life: life * (0.6 + Math.random() * 0.4), maxLife: life,
        size: size * (0.6 + Math.random() * 0.8), color,
      });
    }
  }

  spawnProjectile(owner) {
    const f = this.fighters[owner];
    this.projectiles.push({
      owner, x: f.x + f.facing * (f.width / 2 + 18), y: f.y - f.height * 0.62,
      vx: f.facing * PROJECTILE_SPEED, color: f.def.specialColor, r: 16, life: 2.2,
    });
    this.audio.play('special');
  }

  // Resolve one attack's active frames against the other fighter.
  resolveAttack(attacker, defender) {
    if (!attacker.attackIsActive() || attacker.attackHasHit) return;
    const reach = attacker.attackReach();
    const dx = (defender.x - attacker.x) * attacker.facing;
    const verticalOverlap = Math.abs((defender.y - defender.height / 2) - (attacker.y - attacker.height / 2)) < 130;
    if (dx > -10 && dx < reach && verticalOverlap) {
      attacker.attackHasHit = true;
      const move = attacker.attack;
      const m = MOVES[move];
      const result = defender.takeHit(move, attacker);
      attacker.meter = Math.min(MAX_METER, attacker.meter + m.meterGain);
      this.hitstop = m.hitstop / 1000;
      this.shake = move === 'jab' ? 3 : move === 'kick' ? 6 : 9;
      const hx = defender.x - defender.facing * (defender.width / 2);
      const hy = defender.y - defender.height * 0.6;
      if (result === 'block') {
        this.spawnParticles(hx, hy, '#9fd8ff', 8, 220, 0.35, 4);
        this.audio.play('block');
      } else {
        this.spawnParticles(hx, hy, '#ffd23f', 16, 380, 0.45, 5);
        this.spawnParticles(hx, hy, '#ff5a1f', 8, 260, 0.4, 4);
        this.audio.play(move === 'jab' ? 'jab' : move === 'heavy' ? 'heavy' : 'kick');
        if (result === 'ko') this.endRound(attacker.index);
      }
    }
  }

  endRound(winnerIndex) {
    if (this.phase !== 'fight') return;
    const w = this.fighters[winnerIndex];
    const l = this.fighters[1 - winnerIndex];
    w.roundsWon += 1;
    w.setState('win');
    if (l.state !== 'ko') l.setState('ko');
    this.phase = 'roundEnd';
    this.phaseT = 0;
    this.winner = winnerIndex;
    this.banner = l.hp <= 0 ? 'K.O.!' : 'TIME UP!';
    this.shake = 12;
    this.audio.play('ko');
    this.spawnParticles(l.x, l.y - 60, '#ffd23f', 26, 420, 0.7, 6);
  }

  endMatch() {
    this.phase = 'matchEnd';
    this.phaseT = 0;
    const w = this.fighters[this.winner];
    this.banner = `${w.def.name} WINS!`;
    this.audio.play('win');
  }

  // Simple CPU brain: approach, strike in range, block sometimes, jump rarely.
  aiThink(dt) {
    this.aiTimer -= dt;
    const me = this.fighters[1];
    const foe = this.fighters[0];
    if (this.aiTimer > 0) return this.aiPlan;
    this.aiTimer = 0.14 + Math.random() * 0.1;
    const dist = Math.abs(foe.x - me.x);
    const dir = foe.x > me.x ? 1 : -1;
    const plan = { move: 0, block: false, jump: false, jab: false, heavy: false, kick: false, special: false };
    if (me.state === 'hit' || me.state === 'attack') { this.aiPlan = plan; return plan; }
    if (foe.attack && foe.attackIsActive() && dist < 200 && Math.random() < 0.45) {
      plan.block = true;
    } else if (dist > 150) {
      plan.move = dir;
      if (Math.random() < 0.06) plan.jump = true;
    } else if (dist > 110) {
      plan.move = dir;
      if (Math.random() < 0.25) plan.kick = true;
    } else {
      const r = Math.random();
      if (r < 0.4) plan.jab = true;
      else if (r < 0.62) plan.heavy = true;
      else if (r < 0.82) plan.kick = true;
      else if (me.meter >= 50) plan.special = true;
      else plan.jab = true;
    }
    if (me.meter >= 50 && dist > 260 && Math.random() < 0.5) plan.special = true;
    if (Math.random() < 0.05) plan.move = -dir; // occasional retreat
    this.aiPlan = plan;
    return plan;
  }

  update(dt, intent0, intent1) {
    this.time += dt;
    this.phaseT += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
    // Particles always animate.
    for (const p of this.particles) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt;
      if (p.y > GROUND_Y) { p.y = GROUND_Y; p.vy *= -0.4; }
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    if (this.phase === 'intro') {
      if (this.phaseT > 1.6) { this.phase = 'fight'; this.phaseT = 0; this.audio.play('round'); }
      return;
    }
    if (this.phase === 'roundEnd') {
      if (this.phaseT > 2.2) {
        if (this.fighters[this.winner].roundsWon >= ROUNDS_TO_WIN) this.endMatch();
        else { this.round += 1; this.resetRound(); }
      }
      return;
    }
    if (this.phase === 'matchEnd') return;
    if (this.phase !== 'fight') return;

    // Hitstop freezes the fighters, not the particles.
    if (this.hitstop > 0) {
      this.hitstop -= dt;
      return;
    }
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 0;
      const w = this.fighters[0].hp === this.fighters[1].hp ? 0
        : this.fighters[0].hp > this.fighters[1].hp ? 0 : 1;
      this.endRound(w);
      return;
    }

    const i1 = this.mode === 'cpu' ? this.aiThink(dt) : intent1;
    // Jump sound on take-off.
    for (let i = 0; i < 2; i++) {
      const before = this.fighters[i].onGround;
      const intent = i === 0 ? intent0 : i1;
      this.fighters[i].update(dt, intent, this.fighters[1 - i]);
      if (before && !this.fighters[i].onGround) this.audio.play('jump');
    }
    // Fire projectiles when a special reaches its active frames.
    for (let i = 0; i < 2; i++) {
      const f = this.fighters[i];
      if (f.attack === 'special' && f.attackIsActive() && !f.attackHasHit) {
        f.attackHasHit = true;
        this.spawnProjectile(i);
      }
    }
    this.resolveAttack(this.fighters[0], this.fighters[1]);
    this.resolveAttack(this.fighters[1], this.fighters[0]);
    // Projectiles fly and hit.
    for (const pr of this.projectiles) {
      pr.x += pr.vx * dt;
      pr.life -= dt;
      const target = this.fighters[1 - pr.owner];
      const dx = Math.abs(target.x - pr.x);
      const dy = Math.abs((target.y - target.height / 2) - pr.y);
      if (dx < target.width / 2 + pr.r && dy < target.height / 2 + pr.r && target.state !== 'ko') {
        pr.life = 0;
        const result = target.takeHit('special', this.fighters[pr.owner]);
        this.hitstop = 0.12;
        this.shake = 8;
        this.spawnParticles(pr.x, pr.y, pr.color, 18, 360, 0.5, 5);
        this.audio.play(result === 'block' ? 'block' : 'heavy');
        if (result === 'ko') this.endRound(pr.owner);
      }
    }
    this.projectiles = this.projectiles.filter((p) => p.life > 0 && p.x > -40 && p.x < 1320);
  }
}
