// state.js — run and battle state: fighters, decks, hands, drawing.
// Pure data plus small helpers; rules.js decides what playing a card does.

import { createRng } from './rng.js';
import { STARTER_DECK } from './cards.js';
import { OPPONENTS, PLAYER_NAME, PLAYER_MAX_HP, PLAYER_ENERGY } from './opponents.js';

export function makeFighter(name, face, suit, maxHp, maxEnergy) {
  return {
    name, face, suit,
    hp: maxHp, maxHp,
    block: 0,
    energy: maxEnergy, maxEnergy,
    hand: [], deck: [], discard: [],
    status: { poison: 0, burn: 0, weak: 0, strength: 0 },
  };
}

export function createRun(seed) {
  const rng = createRng(seed);
  const player = makeFighter(PLAYER_NAME, '🏮', 'ember', PLAYER_MAX_HP, PLAYER_ENERGY);
  return {
    seed, rng,
    round: 0,
    turn: 1,
    phase: 'title', // title | player | enemy | reward | won | lost | help-return handled in UI
    player,
    enemy: null,
    enemyDef: null,
    intent: null,
    suitsPlayed: { player: {}, enemy: {} },
    deckList: STARTER_DECK.slice(),
    rewards: [],
    score: 0,
    log: [],
    selectedUid: null,
    nextUid: 1,
    stats: { cardsPlayed: 0, damageDealt: 0, roundsCleared: 0 },
  };
}

export function logLine(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
}

function dealInto(state, fighter, cardIds) {
  fighter.deck = state.rng.shuffle(cardIds);
  fighter.discard = [];
  fighter.hand = [];
}

export function startBattle(state, roundIndex) {
  const def = OPPONENTS[roundIndex];
  state.round = roundIndex;
  state.enemyDef = def;
  state.turn = 1;
  state.suitsPlayed = { player: {}, enemy: {} };
  state.selectedUid = null;

  const p = state.player;
  p.block = 0;
  p.energy = p.maxEnergy;
  p.status = { poison: 0, burn: 0, weak: 0, strength: 0 };
  dealInto(state, p, state.deckList);

  state.enemy = makeFighter(def.name, def.face, def.suit, def.hp, def.energy);
  dealInto(state, state.enemy, def.deck);

  drawCards(state, p, 5);
  drawCards(state, state.enemy, 4);
  state.phase = 'player';
  logLine(state, `Round ${roundIndex + 1}: ${def.name} — “${def.taunt}”`);
}

export function drawCards(state, fighter, count) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (fighter.hand.length >= 8) break;
    if (fighter.deck.length === 0) {
      if (fighter.discard.length === 0) break;
      fighter.deck = state.rng.shuffle(fighter.discard);
      fighter.discard = [];
      logLine(state, `${fighter.name} reshuffles the discard pile.`);
    }
    const id = fighter.deck.pop();
    fighter.hand.push({ uid: state.nextUid++, id });
    drawn++;
  }
  return drawn;
}

export function opponentOf(state, side) {
  return side === 'player' ? state.enemy : state.player;
}

export function fighterOf(state, side) {
  return side === 'player' ? state.player : state.enemy;
}
