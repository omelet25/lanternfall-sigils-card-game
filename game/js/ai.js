// ai.js — opponent planning. The keeper telegraphs its whole next turn
// (the intent banner) and then really plays those cards, so the player
// can read the threat and answer it with block, weaken or a kill.

import { CARD_BY_ID } from './cards.js';
import { effectiveHitDamage, playCard } from './rules.js';
import { logLine } from './state.js';

const TEMPERAMENT_WEIGHTS = {
  reckless:   { dmg: 1.5, block: 0.45, heal: 0.4, status: 0.9, draw: 0.7, strength: 0.8 },
  patient:    { dmg: 0.9, block: 1.5, heal: 1.6, status: 1.2, draw: 1.0, strength: 0.9 },
  tricky:     { dmg: 1.05, block: 0.8, heal: 0.7, status: 1.7, draw: 1.6, strength: 1.1 },
  unyielding: { dmg: 1.1, block: 1.35, heal: 1.0, status: 0.9, draw: 0.8, strength: 1.6 },
};

export function scoreCardForAi(state, def) {
  const w = TEMPERAMENT_WEIGHTS[state.enemyDef.temperament];
  const enemy = state.enemy;
  const hurt = 1 - enemy.hp / enemy.maxHp;
  let score = 0;
  if (def.dmg) score += effectiveHitDamage(enemy, def.dmg) * (def.hits || 1) * w.dmg;
  if (def.block) score += def.block * w.block * (0.55 + hurt);
  if (def.heal) score += Math.min(def.heal, enemy.maxHp - enemy.hp) * w.heal;
  if (def.burn) score += def.burn * 1.6 * w.status;
  if (def.poison) score += def.poison * 1.8 * w.status;
  if (def.weak) score += def.weak * 3.2 * w.status;
  if (def.draw) score += def.draw * 2.4 * w.draw;
  if (def.energy) score += def.energy * 2.0;
  if (def.strength) score += def.strength * 3.4 * w.strength;
  // Finishing the player outranks everything.
  if (def.dmg && effectiveHitDamage(enemy, def.dmg) * (def.hits || 1)
      >= state.player.hp + state.player.block) score += 60;
  return score;
}

// Plan the enemy's next turn from its current hand and energy.
// The plan is exact: those uids, in that order, unless the keeper dies first.
export function planIntent(state) {
  const enemy = state.enemy;
  let energy = enemy.maxEnergy;
  const remaining = enemy.hand.slice();
  const planned = [];
  for (;;) {
    let best = null;
    let bestValue = 0.6; // do not bother with near-worthless plays
    for (const card of remaining) {
      const def = CARD_BY_ID[card.id];
      if (def.cost > energy) continue;
      const value = scoreCardForAi(state, def) / (def.cost + 0.45);
      if (value > bestValue) { bestValue = value; best = card; }
    }
    if (!best) break;
    const def = CARD_BY_ID[best.id];
    energy -= def.cost;
    if (def.energy) energy += def.energy;
    planned.push(best.uid);
    remaining.splice(remaining.indexOf(best), 1);
  }
  state.intent = { uids: planned, ...summarizeIntent(state, planned) };
  return state.intent;
}

export function summarizeIntent(state, uids) {
  const enemy = state.enemy;
  const totals = { dmg: 0, block: 0, heal: 0, labels: [] };
  const suitCount = {};
  for (const uid of uids) {
    const card = enemy.hand.find((c) => c.uid === uid);
    if (!card) continue;
    const def = CARD_BY_ID[card.id];
    suitCount[def.suit] = (suitCount[def.suit] || 0) + 1;
    const bonus = suitCount[def.suit] === 2 ? 3 : 0;
    if (def.dmg) totals.dmg += effectiveHitDamage(enemy, def.dmg + bonus) * (def.hits || 1);
    if (def.block) totals.block += def.block + (def.dmg ? 0 : bonus);
    if (def.heal) totals.heal += def.heal;
    if (def.burn) totals.labels.push(`🔥${def.burn}`);
    if (def.poison) totals.labels.push(`☠${def.poison}`);
    if (def.weak) totals.labels.push(`▼${def.weak}`);
    if (def.strength) totals.labels.push(`+${def.strength}STR`);
  }
  return totals;
}

export function intentHeadline(state) {
  const intent = state.intent;
  if (!intent || intent.uids.length === 0) return '💤 gathering strength';
  const parts = [];
  if (intent.dmg) parts.push(`⚔ ${intent.dmg}`);
  if (intent.block) parts.push(`🛡 ${intent.block}`);
  if (intent.heal) parts.push(`✚ ${intent.heal}`);
  parts.push(...intent.labels);
  return parts.join('  ·  ') || '✦ scheming';
}

// Play the next telegraphed card. Returns its events, or null when done.
export function executeNextIntentCard(state) {
  if (!state.intent || state.intent.uids.length === 0) return null;
  const uid = state.intent.uids.shift();
  const events = playCard(state, 'enemy', uid);
  if (!events) return executeNextIntentCard(state);
  Object.assign(state.intent, summarizeIntent(state, state.intent.uids));
  return events;
}

export function applyFury(state) {
  // Long battles tilt: from turn 7 the keeper grows stronger each turn,
  // so no duel can stall forever.
  if (state.turn >= 7 && state.enemy.hp > 0) {
    state.enemy.status.strength += 1;
    logLine(state, `${state.enemyDef.name} burns brighter (+1 strength).`);
    return [{ type: 'status', side: 'enemy', label: '🔥 fury +1 STR' }];
  }
  return [];
}
