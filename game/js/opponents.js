// opponents.js — the four lantern-keepers you duel, in order.
// Each has a suit, a temperament the AI follows, and a deck recipe.

export const OPPONENTS = [
  {
    id: 'pip',
    name: 'Pip the Cinder Imp',
    title: 'Keeper of the First Lantern',
    suit: 'ember',
    face: '👺',
    hp: 30,
    energy: 2,
    temperament: 'reckless',
    taunt: 'Catch my sparks if you can!',
    deck: [
      'spark-jab', 'spark-jab', 'cinder-slash', 'cinder-slash', 'pyre-brand',
      'ember-ward', 'flame-arc', 'quick-gust', 'pebble-guard', 'cinder-slash',
      'spark-jab', 'pyre-brand', 'mist-veil', 'stoke',
    ],
  },
  {
    id: 'mirelle',
    name: 'Sister Mirelle',
    title: 'Oracle of the Low Tide',
    suit: 'tide',
    face: '🧜',
    hp: 40,
    energy: 3,
    temperament: 'patient',
    taunt: 'The tide always returns. So do I.',
    deck: [
      'mist-veil', 'mist-veil', 'brine-needle', 'brine-needle', 'undertow',
      'healing-rain', 'tidal-aegis', 'riptide', 'deep-calm', 'moonlit-current',
      'undertow', 'brine-needle', 'rooted-stance', 'stonefist', 'mist-veil',
    ],
  },
  {
    id: 'vex',
    name: 'Vex the Gale Trickster',
    title: 'Thief of a Hundred Breezes',
    suit: 'gale',
    face: '🦊',
    hp: 52,
    energy: 3,
    temperament: 'tricky',
    taunt: 'Blink and your hand is empty.',
    deck: [
      'quick-gust', 'quick-gust', 'twin-zephyrs', 'twin-zephyrs', 'sapping-wind',
      'cyclone-step', 'skyfall-lance', 'tailwind', 'sapping-wind', 'gale-dancer',
      'twin-zephyrs', 'quick-gust', 'cinder-slash', 'mist-veil', 'storm-chorus',
    ],
  },
  {
    id: 'hulgar',
    name: 'Warden Hulgar',
    title: 'Last Keeper of the Great Lantern',
    suit: 'stone',
    face: '🗿',
    hp: 72,
    energy: 3,
    temperament: 'unyielding',
    taunt: 'Mountains do not hurry. Neither do I.',
    deck: [
      'pebble-guard', 'stonefist', 'stonefist', 'rooted-stance', 'granite-slam',
      'ironbark', 'mountain-heart', 'quake-rune', 'heart-of-hill', 'granite-slam',
      'rooted-stance', 'flame-arc', 'tidal-aegis', 'stonefist', 'ironbark', 'wildfire',
    ],
  },
];

export const PLAYER_NAME = 'You, the Lanternbearer';
export const PLAYER_MAX_HP = 68;
export const PLAYER_ENERGY = 3;
