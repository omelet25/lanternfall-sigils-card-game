// cards.js — the four sigil suits and every card definition (data-driven).
// Suits are told apart by colour AND shape: ember triangle, tide circle,
// gale diamond, stone square.

export const SUITS = {
  ember: { name: 'Ember', shape: '▲', color: '#ff7a45', deep: '#8f2d12', glow: 'rgba(255,122,69,.55)' },
  tide:  { name: 'Tide',  shape: '●', color: '#39c2d7', deep: '#0d4a63', glow: 'rgba(57,194,215,.5)' },
  gale:  { name: 'Gale',  shape: '◆', color: '#b8e356', deep: '#3f6212', glow: 'rgba(184,227,86,.5)' },
  stone: { name: 'Stone', shape: '■', color: '#f2c14e', deep: '#7a5410', glow: 'rgba(242,193,78,.5)' },
};

// kind: attack | guard | spell. Numbers are the whole effect; text is derived.
export const CARDS = [
  // ---- Ember: burn and burst ----
  { id: 'spark-jab',    name: 'Spark Jab',    suit: 'ember', cost: 0, kind: 'attack', dmg: 3 },
  { id: 'cinder-slash', name: 'Cinder Slash', suit: 'ember', cost: 1, kind: 'attack', dmg: 7 },
  { id: 'pyre-brand',   name: 'Pyre Brand',   suit: 'ember', cost: 1, kind: 'attack', dmg: 4, burn: 2 },
  { id: 'flame-arc',    name: 'Flame Arc',    suit: 'ember', cost: 2, kind: 'attack', dmg: 11 },
  { id: 'ember-ward',   name: 'Ember Ward',   suit: 'ember', cost: 1, kind: 'guard',  block: 6, burn: 2 },
  { id: 'stoke',        name: 'Stoke',        suit: 'ember', cost: 0, kind: 'spell',  energy: 1, strength: 1 },
  { id: 'wildfire',     name: 'Wildfire',     suit: 'ember', cost: 3, kind: 'attack', dmg: 9, burn: 4 },
  { id: 'meteor-sigil', name: 'Meteor Sigil', suit: 'ember', cost: 3, kind: 'attack', dmg: 18 },
  // ---- Tide: block, heal, poison ----
  { id: 'mist-veil',     name: 'Mist Veil',     suit: 'tide', cost: 1, kind: 'guard',  block: 8 },
  { id: 'deep-calm',     name: 'Deep Calm',     suit: 'tide', cost: 0, kind: 'guard',  block: 4, draw: 1 },
  { id: 'brine-needle',  name: 'Brine Needle',  suit: 'tide', cost: 1, kind: 'attack', dmg: 3, poison: 3 },
  { id: 'undertow',      name: 'Undertow',      suit: 'tide', cost: 1, kind: 'attack', dmg: 5, weak: 1 },
  { id: 'moonlit-current', name: 'Moonlit Current', suit: 'tide', cost: 1, kind: 'spell', draw: 2 },
  { id: 'healing-rain',  name: 'Healing Rain',  suit: 'tide', cost: 2, kind: 'spell',  heal: 9 },
  { id: 'riptide',       name: 'Riptide',       suit: 'tide', cost: 2, kind: 'attack', dmg: 6, hits: 2 },
  { id: 'tidal-aegis',   name: 'Tidal Aegis',   suit: 'tide', cost: 2, kind: 'guard',  block: 14 },
  // ---- Gale: speed, multi-hit, weaken ----
  { id: 'quick-gust',    name: 'Quick Gust',    suit: 'gale', cost: 0, kind: 'attack', dmg: 2, draw: 1 },
  { id: 'tailwind',      name: 'Tailwind',      suit: 'gale', cost: 0, kind: 'spell',  draw: 1, energy: 1 },
  { id: 'twin-zephyrs',  name: 'Twin Zephyrs',  suit: 'gale', cost: 1, kind: 'attack', dmg: 4, hits: 2 },
  { id: 'cyclone-step',  name: 'Cyclone Step',  suit: 'gale', cost: 1, kind: 'guard',  block: 5, energy: 1 },
  { id: 'sapping-wind',  name: 'Sapping Wind',  suit: 'gale', cost: 1, kind: 'attack', dmg: 3, weak: 2 },
  { id: 'skyfall-lance', name: 'Skyfall Lance', suit: 'gale', cost: 2, kind: 'attack', dmg: 13 },
  { id: 'storm-chorus',  name: 'Storm Chorus',  suit: 'gale', cost: 3, kind: 'attack', dmg: 5, hits: 3 },
  { id: 'gale-dancer',   name: 'Gale Dancer',   suit: 'gale', cost: 2, kind: 'spell',  strength: 2, draw: 1 },
  // ---- Stone: heavy block and slam ----
  { id: 'pebble-guard',  name: 'Pebble Guard',  suit: 'stone', cost: 0, kind: 'guard',  block: 5 },
  { id: 'stonefist',     name: 'Stonefist',     suit: 'stone', cost: 1, kind: 'attack', dmg: 8 },
  { id: 'rooted-stance', name: 'Rooted Stance', suit: 'stone', cost: 1, kind: 'guard',  block: 9 },
  { id: 'granite-slam',  name: 'Granite Slam',  suit: 'stone', cost: 2, kind: 'attack', dmg: 12 },
  { id: 'ironbark',      name: 'Ironbark',      suit: 'stone', cost: 2, kind: 'guard',  block: 16 },
  { id: 'mountain-heart', name: 'Mountain Heart', suit: 'stone', cost: 2, kind: 'spell', heal: 6, block: 8 },
  { id: 'quake-rune',    name: 'Quake Rune',    suit: 'stone', cost: 3, kind: 'attack', dmg: 15, weak: 1 },
  { id: 'heart-of-hill', name: 'Heart of the Hill', suit: 'stone', cost: 3, kind: 'guard', block: 12, strength: 2 },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function cardHeadline(def) {
  if (def.dmg) return { icon: '⚔', value: def.hits ? `${def.dmg}×${def.hits}` : `${def.dmg}` };
  if (def.block) return { icon: '🛡', value: `${def.block}` };
  if (def.heal) return { icon: '✚', value: `${def.heal}` };
  if (def.draw) return { icon: '🃏', value: `+${def.draw}` };
  return { icon: '✦', value: '' };
}

export function cardEffectText(def) {
  const parts = [];
  if (def.dmg) parts.push(`Deal ${def.dmg}${def.hits ? ` × ${def.hits}` : ''} damage`);
  if (def.block) parts.push(`Gain ${def.block} block`);
  if (def.heal) parts.push(`Heal ${def.heal}`);
  if (def.draw) parts.push(`Draw ${def.draw}`);
  if (def.energy) parts.push(`+${def.energy} energy`);
  if (def.strength) parts.push(`+${def.strength} strength`);
  if (def.burn) parts.push(`Apply ${def.burn} burn`);
  if (def.poison) parts.push(`Apply ${def.poison} poison`);
  if (def.weak) parts.push(`Weaken ${def.weak} turn${def.weak > 1 ? 's' : ''}`);
  return parts.join('. ') + '.';
}

export const STARTER_DECK = [
  'spark-jab', 'spark-jab', 'cinder-slash', 'cinder-slash', 'pyre-brand',
  'mist-veil', 'mist-veil', 'undertow', 'moonlit-current',
  'quick-gust', 'quick-gust', 'twin-zephyrs',
  'pebble-guard', 'pebble-guard', 'granite-slam', 'rooted-stance',
];

// Cards offered as between-round rewards (the stronger, rarer half of the pool).
export const REWARD_POOL = [
  'flame-arc', 'wildfire', 'meteor-sigil', 'stoke', 'ember-ward',
  'healing-rain', 'riptide', 'tidal-aegis', 'brine-needle', 'deep-calm',
  'skyfall-lance', 'storm-chorus', 'cyclone-step', 'sapping-wind', 'gale-dancer', 'tailwind',
  'ironbark', 'mountain-heart', 'quake-rune', 'stonefist', 'heart-of-hill',
];
