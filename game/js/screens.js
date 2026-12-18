// screens.js — title, help, reward choice, victory and defeat panels.
// Every panel floats over the live table so the duel stays in view.

import { CARD_BY_ID, SUITS } from './cards.js';
import { cardHtml } from './render.js';

const overlay = () => document.getElementById('overlay');

export function hideOverlay() {
  overlay().innerHTML = '';
}

function suitLegend() {
  return '<div class="suit-legend">' + Object.values(SUITS).map((suit) =>
    `<span class="suit-chip" style="background:${suit.color}">${suit.shape} ${suit.name}</span>`).join('') + '</div>';
}

export function showTitle(onStart, onHelp) {
  overlay().innerHTML = `
  <div class="panel-wrap title-wrap"><div class="panel title-panel">
    <div class="lantern-row">🏮 🏮 🏮</div>
    <h1>Lanternfall Sigils</h1>
    <p class="subtitle">Four keepers guard the darkened Great Lantern. Duel them with
    sigil cards: read each telegraphed intent, chain suits into <b>resonance</b>, relight the sky.</p>
    ${suitLegend()}
    <button class="big-btn" id="btn-start">▶ Begin the duels</button>
    <button class="ghost-btn" id="btn-title-help">How to play</button>
  </div></div>`;
  document.getElementById('btn-start').addEventListener('click', onStart);
  document.getElementById('btn-title-help').addEventListener('click', onHelp);
}

export function showHelp(onClose) {
  overlay().innerHTML = `
  <div class="panel-wrap"><div class="panel">
    <h2>How to play</h2>
    <div class="help-grid">
      <p><b>Goal.</b> Beat four lantern-keepers in a row. Your HP carries between
      duels; after each win you pick a reward card or a rest.</p>
      <p><b>Your turn.</b> You have 3 ⚡ energy. Click a card (or press its number,
      then Enter) to play it. The blue gem is its cost; the big number is its
      damage ⚔, block 🛡 or healing ✚. Press <b>E</b> or End Turn when done —
      you draw 2 fresh cards each turn.</p>
      <p><b>Read the intent.</b> The red banner shows exactly what the keeper will
      play next, total damage included. Block it, weaken it (▼), or kill first.</p>
      <p><b>Resonance combos.</b> The 2nd card of the same suit in one turn gains
      +3 power; the 3rd refunds 1 ⚡. Chain ▲ Ember, ● Tide, ◆ Gale, ■ Stone.</p>
      <p><b>Status.</b> 🔥 burn and ☠ poison bite at the start of the victim's turn,
      ignoring block. ▼ weak cuts attack damage by a quarter. 💪 strength adds
      damage to every hit. Block absorbs damage, then fades at your next turn.</p>
      <p><b>Keys.</b> 1–8 select · ←/→ move · Enter play · E end turn · H help · M mute · Esc close.</p>
    </div>
    <button class="big-btn" id="btn-help-close">Back to the duel</button>
  </div></div>`;
  document.getElementById('btn-help-close').addEventListener('click', onClose);
}

export function showReward(state, onChoose) {
  const choices = state.rewards.map((reward, i) => {
    if (reward.kind === 'card') {
      return `<button class="reward-choice" data-reward="${i}">${cardHtml(CARD_BY_ID[reward.cardId])}</button>`;
    }
    return `<button class="reward-choice" data-reward="${i}">
      <div class="reward-rest"><div class="rest-icon">🏮</div>
      <div>Rest by the lantern</div><div>+${reward.maxHp} max HP<br>heal ${reward.heal}</div></div>
    </button>`;
  }).join('');
  overlay().innerHTML = `
  <div class="panel-wrap"><div class="panel" style="width:700px">
    <div class="lantern-row">✦ 🏮 ✦</div>
    <h2>${state.enemyDef.name} yields!</h2>
    <p class="subtitle">Round ${state.round + 1} cleared · Score ${state.score} ·
    You carry ${state.player.hp}/${state.player.maxHp} HP into the next duel.
    Choose one reward:</p>
    <div class="reward-row">${choices}</div>
    <p class="controls-line">Keys 1–3 choose too</p>
  </div></div>`;
  overlay().querySelectorAll('[data-reward]').forEach((el) => {
    el.addEventListener('click', () => onChoose(Number(el.dataset.reward)));
  });
}

export function showEnd(state, onRetry) {
  const won = state.phase === 'won';
  overlay().innerHTML = `
  <div class="panel-wrap end-wrap"><div class="panel end-panel">
    <div class="lantern-row">${won ? '🏮 ✨ 🏮 ✨ 🏮' : '🌑 🏮 🌑'}</div>
    <h2 class="${won ? '' : 'defeat'}">${won ? '🏆 VICTORY!' : '💀 DEFEAT'}</h2>
    <p class="subtitle">${won
      ? 'The Great Lantern burns again — all four keepers bow as light spills across the valley.'
      : `Your lantern goes dark: ${state.enemyDef.name} snuffs your flame in round ${state.round + 1}.`}</p>
    <div class="final-score">Final score: ${state.score}</div>
    <div class="run-stats">
      Keepers beaten: ${state.stats.roundsCleared}/4 · Cards played: ${state.stats.cardsPlayed}<br>
      Damage dealt: ${state.stats.damageDealt} · HP remaining: ${state.player.hp}/${state.player.maxHp}
    </div>
    <button class="big-btn" id="btn-retry">${won ? '▶ Play again' : '↻ Try again'}</button>
  </div></div>`;
  document.getElementById('btn-retry').addEventListener('click', onRetry);
}
