// One fighter: physics, states and moves for Ember & Tide.
// States: idle, walk, jump, crouch, block, attack, hit, ko, win.
// Attacks run on frames (60fps): startup -> active (the hit lands here) -> recovery.
// Facing is always toward the opponent; x is the fighter's centre on the ground.
import { GRAVITY, GROUND_Y, MOVES, MAX_METER, SPECIAL_COST } from './config.js';

const FRAME = 1 / 60;

export class Fighter {
  constructor(def, index, x) {
    this.def = def;
    this.index = index;
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = index === 0 ? 1 : -1;
    this.hp = 100;
    this.meter = 0;
    this.roundsWon = 0;
    this.state = 'idle';
    this.stateT = 0; // seconds in this state
    this.attack = null; // move key while attacking
    this.attackHasHit = false;
    this.onGround = true;
    this.walkPhase = 0;
    this.flash = 0; // white flash timer after being hit
    this.blocking = false;
  }

  get width() { return 46 + this.def.build * 34; }
  get height() { return 132 + this.def.build * 34; }
  get busy() { return this.state === 'attack' || this.state === 'hit' || this.state === 'ko'; }

  reset(x) {
    this.x = x; this.y = GROUND_Y; this.vx = 0; this.vy = 0;
    this.hp = 100; this.meter = 0;
    this.state = 'idle'; this.stateT = 0;
    this.attack = null; this.attackHasHit = false;
    this.onGround = true; this.flash = 0; this.blocking = false;
    this.facing = this.index === 0 ? 1 : -1;
  }

  setState(state) {
    this.state = state;
    this.stateT = 0;
  }

  startAttack(moveKey) {
    this.attack = moveKey;
    this.attackHasHit = false;
    this.setState('attack');
    if (moveKey === 'special') this.meter -= SPECIAL_COST;
  }

  // Current attack's frame within its total length (startup+active+recovery).
  attackFrame() {
    if (!this.attack) return 0;
    return this.stateT / FRAME;
  }

  attackIsActive() {
    if (!this.attack) return false;
    const m = MOVES[this.attack];
    const f = this.attackFrame();
    return f >= m.startup && f < m.startup + m.active;
  }

  // Reach of the current attack's hurtbox, from the fighter's centre.
  attackReach() {
    if (!this.attack) return 0;
    const m = MOVES[this.attack];
    return m.range + this.width / 2;
  }

  takeHit(move, attacker) {
    const m = MOVES[move];
    if (this.state === 'ko') return 0;
    const blocked = this.blocking && this.onGround && this.facing === -attacker.facing;
    if (blocked) {
      this.hp = Math.max(0, this.hp - 1); // chip damage only
      this.meter = Math.min(MAX_METER, this.meter + 4);
      this.vx = attacker.facing * 60;
      return 'block';
    }
    this.hp = Math.max(0, this.hp - m.damage);
    this.meter = Math.min(MAX_METER, this.meter + 6);
    this.flash = 0.12;
    this.vx = attacker.facing * m.knockback;
    if (this.hp <= 0) {
      this.setState('ko');
      this.attack = null;
      return 'ko';
    }
    this.attack = null;
    this.setState('hit');
    return 'hit';
  }

  update(dt, intent, opponent) {
    this.stateT += dt;
    if (this.flash > 0) this.flash -= dt;
    // Face the opponent while standing on the ground.
    if (this.onGround && this.state !== 'ko' && this.state !== 'win') {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }
    if (this.state === 'ko' || this.state === 'win') {
      this.vx *= 0.8;
    } else if (this.state === 'hit') {
      // Stagger: 0.28s of recoil, then back to idle.
      if (this.stateT > 0.28) this.setState('idle');
    } else if (this.state === 'attack') {
      const m = MOVES[this.attack];
      const total = (m.startup + m.active + m.recovery) * FRAME;
      // Attacks root the fighter, except a small lunge on heavy/kick.
      this.vx = 0;
      if (this.attack === 'heavy' && this.attackFrame() < m.startup) this.vx = this.facing * 60;
      if (this.stateT >= total) { this.attack = null; this.setState('idle'); }
    } else {
      // Free control.
      this.blocking = false;
      if (intent.block && this.onGround) {
        this.blocking = true;
        this.setState('block');
        this.vx = 0;
      } else if (intent.jump && this.onGround) {
        this.vy = -this.def.jump;
        this.onGround = false;
        this.setState('jump');
      } else if (intent.jab || intent.heavy || intent.kick || intent.special) {
        const move = intent.special && this.meter >= SPECIAL_COST ? 'special'
          : intent.heavy ? 'heavy' : intent.kick ? 'kick' : 'jab';
        this.startAttack(move);
      } else if (intent.move !== 0 && this.onGround) {
        this.setState('walk');
        this.vx = intent.move * this.def.speed;
        this.walkPhase += dt * 10;
      } else if (this.onGround) {
        this.setState('idle');
        this.vx = 0;
      }
    }
    // Leaving block when the key is released.
    if (this.state === 'block' && !intent.block) this.setState('idle');
    // Gravity and ground.
    if (!this.onGround) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y; this.vy = 0; this.onGround = true;
        if (this.state === 'jump') this.setState('idle');
      }
    }
    this.x += this.vx * dt;
    // Keep inside the arena and out of the opponent's body.
    const half = this.width / 2;
    this.x = Math.max(50 + half, Math.min(1230 - half, this.x));
    const gap = (this.width + opponent.width) / 2 + 4;
    if (this.onGround && opponent.onGround && Math.abs(this.x - opponent.x) < gap) {
      const push = (gap - Math.abs(this.x - opponent.x)) / 2;
      const dir = this.x < opponent.x ? -1 : 1;
      this.x += dir * push;
      opponent.x -= dir * push;
    }
  }
}
