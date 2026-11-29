// Ember & Tide: Island Clash — game configuration.
// Every number the fight runs on lives here: the arena, the clock, the move table
// and the three fighter pairs (the duel-test candidates) with their stages.
// All names, colours and stages are original.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const GRAVITY = 2400;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const MAX_METER = 100;
export const SPECIAL_COST = 50;
export const PROJECTILE_SPEED = 560;

// Move table: reach in px, damage in HP, frames at 60fps, knockback in px/s,
// meter gained on landing the hit, and the hitstop freeze in milliseconds.
export const MOVES = {
  jab: {
    label: 'Jab', range: 82, damage: 5, startup: 6, active: 4, recovery: 10,
    knockback: 90, meterGain: 8, hitstop: 70, reach: 'short, fast',
  },
  heavy: {
    label: 'Heavy Punch', range: 104, damage: 12, startup: 14, active: 5, recovery: 22,
    knockback: 320, meterGain: 12, hitstop: 110, reach: 'long, slow, big knockback',
  },
  kick: {
    label: 'Roundhouse Kick', range: 122, damage: 8, startup: 10, active: 5, recovery: 16,
    knockback: 200, meterGain: 10, hitstop: 90, reach: 'longest, mid speed',
  },
  special: {
    label: 'Spirit Blast', range: 0, damage: 13, startup: 16, active: 2, recovery: 24,
    knockback: 260, meterGain: 0, hitstop: 120, reach: 'full-screen projectile',
  },
};

// One fighter's identity: silhouette (build 0 = slim, 1 = bulky), palette,
// speed, jump power and the name of their spirit blast.
function fighterDef(o) {
  return {
    name: o.name, title: o.title, color: o.color, dark: o.dark, skin: o.skin,
    accent: o.accent, build: o.build, speed: o.speed, jump: o.jump,
    specialName: o.specialName, specialColor: o.specialColor, trait: o.trait,
    head: o.head, // 'band' | 'horns' | 'mohawk' | 'topknot' | 'hood' | 'leaf'
  };
}

// Stage art direction: sky gradient, sun, far silhouette, ground and ambience.
function stageDef(o) {
  return {
    id: o.id, name: o.name, skyTop: o.skyTop, skyMid: o.skyMid, skyLow: o.skyLow,
    sun: o.sun, sunColor: o.sunColor, far: o.far, farColor: o.farColor,
    ground: o.ground, groundLine: o.groundLine, ambient: o.ambient,
    decor: o.decor, // 'torches' | 'pillars' | 'bamboo'
  };
}

// The three candidate pairs. Pair 0 is the default; the duel test picks the cover.
export const PAIRS = [
  {
    id: 'ember-tide',
    name: 'Ember vs Tide',
    stage: stageDef({
      id: 'volcano-beach', name: 'Volcano Beach', skyTop: '#2b1055', skyMid: '#c94b4b',
      skyLow: '#f7b733', sun: '#ffd76a', sunColor: '#ff9a3d', far: 'volcano',
      farColor: '#3d1e4d', ground: '#5a3a28', groundLine: '#8a5a3a', ambient: 'embers',
      decor: 'torches',
    }),
    a: fighterDef({
      name: 'RAKA', title: 'Ember Brawler', color: '#e8491d', dark: '#8f1d0b',
      skin: '#c98a5a', accent: '#ffb347', build: 0.85, speed: 300, jump: 860,
      specialName: 'Ember Burst', specialColor: '#ff7a1a', trait: 'Slow, heavy, huge knockback',
      head: 'band',
    }),
    b: fighterDef({
      name: 'DEWI', title: 'Tide Striker', color: '#1d9bf0', dark: '#0b4d8f',
      skin: '#e8b98a', accent: '#7fe7ff', build: 0.25, speed: 360, jump: 920,
      specialName: 'Tide Surge', specialColor: '#29c7ff', trait: 'Fast, long reach, quick jumps',
      head: 'topknot',
    }),
  },
  {
    id: 'shadow-storm',
    name: 'Shadow vs Storm',
    stage: stageDef({
      id: 'storm-temple', name: 'Storm Temple', skyTop: '#0f2027', skyMid: '#3a4a6b',
      skyLow: '#8e7cc3', sun: '#f4f1de', sunColor: '#c9d6ff', far: 'temple',
      farColor: '#1d2a44', ground: '#4a4a55', groundLine: '#6e6e7d', ambient: 'rain',
      decor: 'pillars',
    }),
    a: fighterDef({
      name: 'KALA', title: 'Shadow Panther', color: '#6b21a8', dark: '#2e0a4d',
      skin: '#3a2b4d', accent: '#c084fc', build: 0.45, speed: 390, jump: 950,
      specialName: 'Umbra Claw', specialColor: '#a855f7', trait: 'Fastest feet, lowest health trade',
      head: 'horns',
    }),
    b: fighterDef({
      name: 'SARI', title: 'Storm Dancer', color: '#facc15', dark: '#92600a',
      skin: '#8a5a3b', accent: '#fef08a', build: 0.3, speed: 350, jump: 900,
      specialName: 'Gale Fan', specialColor: '#fde047', trait: 'Floaty jumps, tricky kick range',
      head: 'mohawk',
    }),
  },
  {
    id: 'stone-wind',
    name: 'Stone vs Wind',
    stage: stageDef({
      id: 'bamboo-grove', name: 'Bamboo Grove', skyTop: '#134e4a', skyMid: '#3f7d5a',
      skyLow: '#d9f99d', sun: '#fef9c3', sunColor: '#bef264', far: 'hills',
      farColor: '#14532d', ground: '#3f6212', groundLine: '#65a30d', ambient: 'leaves',
      decor: 'bamboo',
    }),
    a: fighterDef({
      name: 'BIMA', title: 'Stone Golem', color: '#78716c', dark: '#44403c',
      skin: '#a8a29e', accent: '#fbbf24', build: 1.0, speed: 260, jump: 780,
      specialName: 'Quake Slam', specialColor: '#d6d3d1', trait: 'Slowest, hardest hits, eats damage',
      head: 'hood',
    }),
    b: fighterDef({
      name: 'KIRANA', title: 'Wind Sprite', color: '#22c55e', dark: '#14532d',
      skin: '#f0c8a0', accent: '#bbf7d0', build: 0.15, speed: 380, jump: 980,
      specialName: 'Zephyr Dart', specialColor: '#4ade80', trait: 'Quickest jumps, lightest touch',
      head: 'leaf',
    }),
  },
];

// Deterministic RNG for screenshot scenes (mulberry32).
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
