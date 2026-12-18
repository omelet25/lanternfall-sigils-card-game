// render.js — draws the whole table from state: fighters, hands, intent,
// combo meter, energy and piles. Rebuilt on every change; CSS animates it.

import { CARD_BY_ID, SUITS, cardEffectText, cardHeadline } from './cards.js';
import { intentHeadline } from './ai.js';

const $ = (id) => document.getElementById(id);

export function suitStyle(suitKey) {
  const suit = SUITS[suitKey];
  return `--suit:${suit.color};--suit-deep:${suit.deep};--suit-glow:${suit.glow}`;
}

export function cardHtml(def, options = {}) {
  const suit = SUITS[def.suit];
  const head = cardHeadline(def);
  const classes = ['card'];
  if (options.unaffordable) classes.push('unaffordable');
  if (options.selected) classes.push('selected');
  const delay = options.dealIndex ? `animation-delay:${options.dealIndex * 70}ms;` : '';
  return `<div class="${classes.join(' ')}" data-uid="${options.uid ?? ''}"
      style="${suitStyle(def.suit)};${delay}" title="${def.name} — ${cardEffectText(def)}">
    <div class="cost-gem">${def.cost}</div>
    <div class="suit-band"><div class="suit-shape">${suit.shape}</div>
      <div class="kind-tag">${def.kind.toUpperCase()}</div></div>
    <div class="card-name">${def.name}</div>
    <div class="card-value">${head.icon} ${head.value}</div>
    <div class="card-text">${cardEffectText(def)}</div>
    ${options.keyHint ? `<div class="key-hint">${options.keyHint}</div>` : ''}
  </div>`;
}

function statusChips(fighter) {
  const s = fighter.status;
  const chips = [];
  if (s.poison) chips.push(`<span class="status-chip poison">☠ poison ${s.poison}</span>`);
  if (s.burn) chips.push(`<span class="status-chip burn">🔥 burn ${s.burn}</span>`);
  if (s.weak) chips.push(`<span class="status-chip weak">▼ weak ${s.weak}</span>`);
  if (s.strength) chips.push(`<span class="status-chip strength">💪 +${s.strength} STR</span>`);
  return chips.join('') || '<span class="status-chip" style="opacity:.55">no status</span>';
}

function renderFighter(elementId, fighter, side, subtitle) {
  const el = $(elementId);
  if (!fighter) { el.innerHTML = ''; return; }
  const pct = Math.max(0, Math.round((fighter.hp / fighter.maxHp) * 100));
  const low = pct <= 30 ? ' low' : '';
  el.innerHTML = `
    <div class="fighter-head">
      <div class="fighter-face">${fighter.face}</div>
      <div><div class="fighter-name">${fighter.name}</div>
      <div class="fighter-title">${subtitle}</div></div>
    </div>
    <div class="hp-row"><span class="hp-heart">❤️</span>
      <div class="hp-bar"><div class="hp-fill ${side}${low}" style="width:${pct}%"></div></div>
      <span class="hp-text">${fighter.hp} / ${fighter.maxHp}</span>
    </div>
    ${fighter.block > 0 ? `<span class="block-chip">🛡 block ${fighter.block}</span>` : ''}
    <div class="status-row">${statusChips(fighter)}</div>`;
}

function renderEnemyHand(state) {
  const enemy = state.enemy;
  if (!enemy) { $('enemy-hand').innerHTML = ''; return; }
  const suit = SUITS[enemy.suit];
  const telegraphed = state.intent ? state.intent.uids.length : 0;
  const backs = enemy.hand.map((card, i) => `
    <div class="card-back ${i < telegraphed ? 'telegraphed' : ''}"
         style="${suitStyle(enemy.suit)};animation-delay:${i * 70}ms">
      <div class="back-shape">${suit.shape}</div>
    </div>`).join('');
  $('enemy-hand').innerHTML = backs
    + `<div class="enemy-hand-count">🃏 ${enemy.hand.length} cards<br>deck ${enemy.deck.length}</div>`;
}

function renderPlayerHand(state) {
  const player = state.player;
  $('player-hand').innerHTML = player.hand.map((card, i) => cardHtml(CARD_BY_ID[card.id], {
    uid: card.uid,
    keyHint: i + 1,
    dealIndex: i,
    unaffordable: CARD_BY_ID[card.id].cost > player.energy || state.phase === 'enemy',
    selected: state.selectedUid === card.uid,
  })).join('');
}

function renderIntent(state) {
  const box = $('intent-box');
  if (!state.enemy) { box.innerHTML = ''; return; }
  if (state.phase === 'won' || state.phase === 'lost' || state.phase === 'reward') {
    box.innerHTML = `
      <div class="intent-label">✦ DUEL OVER</div>
      <div class="intent-headline">${state.phase === 'lost' ? '🌑 Your flame is out' : '🏮 Keeper beaten!'}</div>
      <div class="intent-note">Score ${state.score} · Keepers beaten ${state.stats.roundsCleared}/4</div>`;
    return;
  }
  const planned = (state.intent?.uids || [])
    .map((uid) => state.enemy.hand.find((c) => c.uid === uid))
    .filter(Boolean)
    .map((card) => {
      const def = CARD_BY_ID[card.id];
      return `<span class="intent-mini" style="border-color:${SUITS[def.suit].color}">${SUITS[def.suit].shape} ${def.name}</span>`;
    }).join('');
  box.innerHTML = `
    <div class="intent-label">⚠ ${state.enemyDef.name.split(' ')[0].toUpperCase()} WILL PLAY</div>
    <div class="intent-headline">${intentHeadline(state)}</div>
    <div class="intent-cards">${planned || '<span class="intent-mini">— nothing —</span>'}</div>
    <div class="intent-note">Block it, weaken it, or finish the keeper first.</div>`;
}

function renderMidline(state) {
  const played = state.suitsPlayed.player;
  $('combo-meter').innerHTML = '<span>Resonance</span>' + Object.entries(SUITS).map(([key, suit]) => {
    const count = played[key] || 0;
    const lit = count > 0;
    return `<span class="combo-pip ${lit ? 'lit' : ''}" title="${suit.name} × ${count}"
      style="${lit ? `background:${suit.color};color:#141021;border-color:${suit.color}` : ''}">${suit.shape}${count > 1 ? count : ''}</span>`;
  }).join('') + '<span style="font-weight:600;font-size:13px">2nd of a suit +3 · 3rd +1⚡</span>';
  $('log-line').textContent = state.log[state.log.length - 1] || '';
  const phaseText = {
    title: 'Four keepers guard the Great Lantern',
    player: '✦ Your move',
    enemy: `✦ ${state.enemyDef?.name.split(' ')[0] || 'Keeper'} acts…`,
    reward: '✦ Choose a reward',
    won: '🏮 The lantern burns again!',
    lost: '🌑 The lantern is dark…',
  }[state.phase] || '';
  $('turn-banner').textContent = `Round ${state.round + 1}/4 · Turn ${state.turn} — ${phaseText}`;
}

function renderPlayerSide(state) {
  const player = state.player;
  const orbs = [];
  const total = Math.max(player.maxEnergy, player.energy);
  for (let i = 0; i < total; i++) {
    orbs.push(`<span class="energy-orb ${i < player.energy ? '' : 'spent'}">⚡</span>`);
  }
  $('energy-box').innerHTML = `Energy ${orbs.join('')} ${player.energy}/${player.maxEnergy}`;
  $('btn-end-turn').disabled = state.phase !== 'player';
  $('pile-box').textContent = `🂠 Deck ${player.deck.length} · Discard ${player.discard.length} · Hand ${player.hand.length}`;
}

function renderTopBar(state) {
  $('score-value').textContent = state.score;
  $('round-pips').innerHTML = '<span>Keepers</span>' + [0, 1, 2, 3].map((i) => {
    const cls = i < state.stats.roundsCleared ? 'cleared' : i === state.round ? 'current' : '';
    const mark = i < state.stats.roundsCleared ? '✓' : '🏮';
    return `<span class="round-pip ${cls}">${mark}</span>`;
  }).join('');
}

export function renderAll(state) {
  renderTopBar(state);
  renderFighter('enemy-anchor', state.enemy, 'enemy', state.enemyDef?.title || '');
  renderFighter('player-anchor', state.player, 'player', 'Bearer of the last lit lantern');
  renderEnemyHand(state);
  renderPlayerHand(state);
  renderIntent(state);
  renderMidline(state);
  renderPlayerSide(state);
}
