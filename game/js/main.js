// main.js — boot, turn orchestration, effect playback and screenshot setups.
// Rules live in rules.js/ai.js; this file only sequences them for humans.

import { createRun, startBattle, logLine } from './state.js';
import { playCard, beginTurn, finishTurn, checkBattleEnd, chooseReward } from './rules.js';
import { planIntent, executeNextIntentCard, applyFury } from './ai.js';
import { renderAll } from './render.js';
import { showTitle, showHelp, showReward, showEnd, hideOverlay } from './screens.js';
import { bindInput } from './input.js';
import { floatText, shakeStage, flashResonance, sparkShower, flyPlayedCard } from './effects.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { SUITS } from './cards.js';
import { seedFromQuery } from './rng.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const params = new URLSearchParams(location.search);
const fixedSeed = seedFromQuery(location.search);

let state = null;
let helpOpen = false;
let busy = false;

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);

function playEvents(events) {
  for (const event of events || []) {
    if (event.type === 'damage') {
      if (event.amount > 0) {
        floatText(event.side, `-${event.amount}`, 'dmg');
        shakeStage(event.amount >= 12);
        sfx.hit();
      } else if (event.blocked > 0) {
        floatText(event.side, `🛡 blocked ${event.blocked}`, 'blocked');
        sfx.block();
      }
    } else if (event.type === 'heal') {
      floatText(event.side, `+${event.amount} ❤️`, 'heal');
      sfx.heal();
    } else if (event.type === 'block') {
      floatText(event.side, `🛡 +${event.amount}`, 'blocked');
      sfx.block();
    } else if (event.type === 'status') {
      floatText(event.side, event.label, 'status');
    } else if (event.type === 'resonance') {
      floatText(event.side, event.energy ? 'RESONANCE +1⚡' : `RESONANCE +${event.amount}`, 'resonance');
      flashResonance(SUITS[event.suit].color);
      sfx.resonance();
    } else if (event.type === 'draw') {
      sfx.draw();
    }
  }
}

function settleBattle() {
  const result = checkBattleEnd(state);
  if (!result) return false;
  renderAll(state);
  if (result === 'won-battle') {
    sfx.victory();
    sparkShower(26);
    setTimeout(() => { if (state.phase === 'reward') showReward(state, onChooseReward); }, 650);
  } else if (result === 'won') {
    sfx.victory();
    sparkShower(60);
    setTimeout(() => { if (state.phase === 'won') showEnd(state, onRetry); }, 800);
  } else if (result === 'lost') {
    sfx.defeat();
    setTimeout(() => { if (state.phase === 'lost') showEnd(state, onRetry); }, 800);
  }
  return true;
}

function onCardClick(uid, cardElement) {
  if (busy || helpOpen || state.phase !== 'player') return;
  flyPlayedCard(cardElement, 'player');
  const events = playCard(state, 'player', uid);
  if (!events) { shakeStage(false); return; }
  sfx.playCard();
  state.selectedUid = null;
  renderAll(state);
  playEvents(events);
  settleBattle();
}

async function runEnemyTurn() {
  busy = true;
  state.phase = 'enemy';
  renderAll(state);
  await sleep(700);
  playEvents(beginTurn(state, 'enemy'));
  renderAll(state);
  if (settleBattle()) { busy = false; return; }
  let events;
  while ((events = executeNextIntentCard(state)) !== null) {
    sfx.playCard();
    renderAll(state);
    playEvents(events);
    if (settleBattle()) { busy = false; return; }
    await sleep(780);
  }
  finishTurn(state, 'enemy');
  state.turn++;
  playEvents(applyFury(state));
  playEvents(beginTurn(state, 'player'));
  if (settleBattle()) { busy = false; return; }
  state.phase = 'player';
  planIntent(state);
  logLine(state, `Turn ${state.turn}: read the intent, then answer it.`);
  sfx.turn();
  busy = false;
  renderAll(state);
}

function onEndTurn() {
  if (busy || helpOpen || state.phase !== 'player') return;
  finishTurn(state, 'player');
  state.selectedUid = null;
  runEnemyTurn();
}

function onChooseReward(index) {
  if (state.phase !== 'reward') return;
  chooseReward(state, index);
  planIntent(state);
  hideOverlay();
  sfx.heal();
  renderAll(state);
}

function newRun(showTitleScreen) {
  const seed = fixedSeed ?? Math.floor(Math.random() * 2 ** 31);
  state = createRun(seed);
  startBattle(state, 0);
  planIntent(state);
  busy = false;
  helpOpen = false;
  window.__lanternfall = { state };
  renderAll(state);
  if (showTitleScreen) {
    state.phase = 'title';
    renderAll(state);
    showTitle(onStart, onHelp);
  } else {
    hideOverlay();
  }
}

function onStart() {
  state.phase = 'player';
  hideOverlay();
  sfx.turn();
  renderAll(state);
}

function onRetry() { newRun(false); }

function onHelp() {
  if (helpOpen) return;
  helpOpen = true;
  showHelp(closeHelp);
}

function closeHelp() {
  helpOpen = false;
  if (state.phase === 'title') showTitle(onStart, onHelp);
  else if (state.phase === 'reward') showReward(state, onChooseReward);
  else if (state.phase === 'won' || state.phase === 'lost') showEnd(state, onRetry);
  else hideOverlay();
}

function selectIndex(index) {
  if (state.phase === 'reward') { onChooseReward(index); return; }
  if (state.phase !== 'player') return;
  const card = state.player.hand[index];
  if (card) { state.selectedUid = card.uid; renderAll(state); }
}

function moveSelection(delta) {
  if (state.phase !== 'player' || state.player.hand.length === 0) return;
  const current = state.player.hand.findIndex((c) => c.uid === state.selectedUid);
  const next = (current + delta + state.player.hand.length) % state.player.hand.length;
  state.selectedUid = state.player.hand[next].uid;
  renderAll(state);
}

function onConfirm() {
  if (helpOpen) { closeHelp(); return; }
  if (state.phase === 'title') { onStart(); return; }
  if (state.phase === 'won' || state.phase === 'lost') { onRetry(); return; }
  if (state.phase === 'player' && state.selectedUid !== null) {
    const el = document.querySelector(`#player-hand .card[data-uid="${state.selectedUid}"]`);
    onCardClick(state.selectedUid, el);
  }
}

// ---- deterministic screenshot setups (?shot=…) ----
// Each setup is an ordinary mid-duel state reachable in real play; the
// screenshot script then plays real cards through the real UI.
function setHand(fighter, cardIds) {
  fighter.hand = cardIds.map((id) => ({ uid: state.nextUid++, id }));
}

function applyShotSetup(shot) {
  if (shot === 'battle') {
    startBattle(state, 2);
    state.turn = 4;
    state.score = 386;
    state.stats.roundsCleared = 2;
    state.player.hp = 41;
    state.player.block = 9;
    state.player.status.strength = 1;
    state.enemy.hp = 27;
    state.enemy.status.burn = 3;
    state.enemy.status.weak = 1;
    setHand(state.player, ['cinder-slash', 'flame-arc', 'mist-veil', 'twin-zephyrs', 'pyre-brand']);
    setHand(state.enemy, ['skyfall-lance', 'twin-zephyrs', 'sapping-wind', 'quick-gust']);
    state.suitsPlayed.player = { ember: 1 };
    logLine(state, 'Vex circles in the lamplight — one more Ember card will resonate!');
    planIntent(state);
  } else if (shot === 'victory') {
    startBattle(state, 3);
    state.turn = 6;
    state.score = 812;
    state.stats.roundsCleared = 3;
    state.stats.cardsPlayed = 23;
    state.stats.damageDealt = 168;
    state.player.hp = 38;
    state.player.block = 6;
    state.enemy.hp = 5;
    state.enemy.status.burn = 2;
    setHand(state.player, ['meteor-sigil', 'mist-veil', 'quick-gust', 'pebble-guard', 'cinder-slash']);
    setHand(state.enemy, ['ironbark', 'stonefist', 'rooted-stance']);
    logLine(state, 'The Warden staggers — one clean hit ends it!');
    planIntent(state);
  } else if (shot === 'defeat') {
    startBattle(state, 1);
    state.turn = 5;
    state.score = 214;
    state.stats.roundsCleared = 1;
    state.stats.cardsPlayed = 14;
    state.stats.damageDealt = 96;
    state.player.hp = 4;
    state.player.status.poison = 2;
    state.enemy.hp = 31;
    setHand(state.player, ['spark-jab', 'mist-veil', 'quick-gust', 'pebble-guard']);
    setHand(state.enemy, ['riptide', 'undertow', 'brine-needle', 'mist-veil']);
    logLine(state, 'The tide is rising and your flame is nearly out…');
    planIntent(state);
  }
  state.phase = 'player';
  renderAll(state);
}

bindInput({
  onCardClick,
  onEndTurn,
  onHelp,
  onMute() {
    setMuted(!isMuted());
    document.getElementById('btn-mute').textContent = isMuted() ? '🔇 Muted' : '🔊 Sound';
  },
  onRestart() { newRun(true); },
  onSelectIndex: selectIndex,
  onConfirm,
  onEscape() { if (helpOpen) closeHelp(); },
  onMoveSelection: moveSelection,
});

fitStage();
const shot = params.get('shot');
newRun(!shot || shot === 'cover');
if (shot && shot !== 'cover') applyShotSetup(shot);
