// rules.js — playing cards, damage, block, statuses, resonance combos,
// turn boundaries, rewards and win/loss detection. No DOM in here.

import { CARD_BY_ID, REWARD_POOL } from './cards.js';
import { drawCards, fighterOf, logLine, opponentOf, startBattle } from './state.js';

export function effectiveHitDamage(fighter, base) {
  let dmg = base + fighter.status.strength;
  if (fighter.status.weak > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

export function applyDamage(state, targetSide, amount, events, sourceLabel) {
  const target = fighterOf(state, targetSide);
  const blocked = Math.min(target.block, amount);
  target.block -= blocked;
  const through = amount - blocked;
  target.hp = Math.max(0, target.hp - through);
  events.push({ type: 'damage', side: targetSide, amount: through, blocked, label: sourceLabel });
  if (targetSide === 'enemy') {
    state.stats.damageDealt += through;
    state.score += through;
  }
  return through;
}

function applyHeal(state, side, amount, events) {
  const fighter = fighterOf(state, side);
  const healed = Math.min(fighter.maxHp - fighter.hp, amount);
  fighter.hp += healed;
  if (healed > 0) events.push({ type: 'heal', side, amount: healed });
  return healed;
}

// Play one card from a fighter's hand. Returns a list of effect events
// for the renderer, or null when the card cannot be played.
export function playCard(state, side, uid) {
  const fighter = fighterOf(state, side);
  const foeSide = side === 'player' ? 'enemy' : 'player';
  const foe = opponentOf(state, side);
  const index = fighter.hand.findIndex((c) => c.uid === uid);
  if (index < 0) return null;
  const def = CARD_BY_ID[fighter.hand[index].id];
  if (def.cost > fighter.energy) return null;

  fighter.energy -= def.cost;
  fighter.hand.splice(index, 1);
  fighter.discard.push(def.id);
  if (side === 'player') state.stats.cardsPlayed++;

  const events = [{ type: 'played', side, cardId: def.id, name: def.name }];

  // Resonance: the 2nd card of a suit in one turn hits harder,
  // the 3rd refunds energy. This is the combo engine of the game.
  const played = state.suitsPlayed[side];
  played[def.suit] = (played[def.suit] || 0) + 1;
  const chain = played[def.suit];
  let bonus = 0;
  if (chain === 2) {
    bonus = 3;
    events.push({ type: 'resonance', side, suit: def.suit, amount: bonus });
    logLine(state, `Resonance! ${def.name} surges with ${def.suit} light (+${bonus}).`);
  } else if (chain >= 3) {
    fighter.energy += 1;
    events.push({ type: 'resonance', side, suit: def.suit, amount: 0, energy: 1 });
    logLine(state, `Triple resonance! ${fighter.name} regains 1 energy.`);
  }

  if (def.dmg) {
    const hits = def.hits || 1;
    for (let h = 0; h < hits; h++) {
      const dmg = effectiveHitDamage(fighter, def.dmg + (h === 0 ? bonus : 0));
      applyDamage(state, foeSide, dmg, events, def.name);
      if (foe.hp <= 0) break;
    }
  }
  if (def.block) {
    const gained = def.block + (def.dmg ? 0 : bonus);
    fighter.block += gained;
    events.push({ type: 'block', side, amount: gained });
  }
  if (def.heal) applyHeal(state, side, def.heal + (def.dmg || def.block ? 0 : bonus), events);
  if (def.draw) {
    const drawn = drawCards(state, fighter, def.draw);
    if (drawn) events.push({ type: 'draw', side, amount: drawn });
  }
  if (def.energy) {
    fighter.energy += def.energy;
    events.push({ type: 'energy', side, amount: def.energy });
  }
  if (def.strength) {
    fighter.status.strength += def.strength;
    events.push({ type: 'status', side, label: `+${def.strength} STR` });
  }
  if (def.burn) {
    foe.status.burn += def.burn;
    events.push({ type: 'status', side: foeSide, label: `🔥 ${def.burn} burn` });
  }
  if (def.poison) {
    foe.status.poison += def.poison;
    events.push({ type: 'status', side: foeSide, label: `☠ ${def.poison} poison` });
  }
  if (def.weak) {
    foe.status.weak += def.weak;
    events.push({ type: 'status', side: foeSide, label: `▼ weak ${def.weak}` });
  }
  logLine(state, `${fighter.name} plays ${def.name}.`);
  return events;
}

// Start-of-turn: block fades, poison and burn bite (ignoring block),
// energy refills, fresh cards are drawn.
export function beginTurn(state, side) {
  const fighter = fighterOf(state, side);
  const events = [];
  fighter.block = 0;
  if (fighter.status.poison > 0) {
    const dmg = fighter.status.poison;
    fighter.hp = Math.max(0, fighter.hp - dmg);
    fighter.status.poison = Math.max(0, fighter.status.poison - 1);
    events.push({ type: 'damage', side, amount: dmg, blocked: 0, label: 'poison' });
    logLine(state, `Poison bites ${fighter.name} for ${dmg}.`);
  }
  if (fighter.status.burn > 0 && fighter.hp > 0) {
    const dmg = fighter.status.burn;
    fighter.hp = Math.max(0, fighter.hp - dmg);
    fighter.status.burn = Math.max(0, fighter.status.burn - 2);
    events.push({ type: 'damage', side, amount: dmg, blocked: 0, label: 'burn' });
    logLine(state, `Burn sears ${fighter.name} for ${dmg}.`);
  }
  fighter.energy = fighter.maxEnergy;
  state.suitsPlayed[side] = {};
  // The player draws 2, the keeper 1: intent stays readable, hands stay live.
  if (fighter.hp > 0) drawCards(state, fighter, side === 'player' ? 2 : 1);
  return events;
}

export function finishTurn(state, side) {
  const fighter = fighterOf(state, side);
  if (fighter.status.weak > 0) fighter.status.weak -= 1;
}

// Returns 'won-battle' | 'lost' | null and moves the phase along.
export function checkBattleEnd(state) {
  if (state.player.hp <= 0) {
    state.phase = 'lost';
    logLine(state, 'Your lantern gutters and goes dark…');
    return 'lost';
  }
  if (state.enemy && state.enemy.hp <= 0) {
    state.stats.roundsCleared++;
    state.score += 100;
    if (state.round >= 3) {
      state.score += state.player.hp * 2;
      state.phase = 'won';
      logLine(state, 'The Great Lantern flares back to life!');
      return 'won';
    }
    state.phase = 'reward';
    state.rewards = rollRewards(state);
    logLine(state, `${state.enemyDef.name} yields. Choose a reward.`);
    return 'won-battle';
  }
  return null;
}

export function rollRewards(state) {
  const pool = state.rng.shuffle(REWARD_POOL);
  return [
    { kind: 'card', cardId: pool[0] },
    { kind: 'card', cardId: pool[1] },
    { kind: 'rest', heal: 18, maxHp: 6 },
  ];
}

export function chooseReward(state, index) {
  const reward = state.rewards[index];
  if (!reward) return null;
  if (reward.kind === 'card') {
    state.deckList.push(reward.cardId);
    logLine(state, `Added ${CARD_BY_ID[reward.cardId].name} to your deck.`);
  } else {
    state.player.maxHp += reward.maxHp;
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + reward.heal);
    logLine(state, `You rest by the lantern: +${reward.maxHp} max HP, healed ${reward.heal}.`);
  }
  state.rewards = [];
  // A short breather between keepers.
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + 8);
  startBattle(state, state.round + 1);
  return reward;
}
