// effects.js — floating damage numbers, screen shake, resonance flashes
// and the victory spark shower. Pure presentation over the table.

const layer = () => document.getElementById('fx-layer');
const anchor = (side) => document.getElementById(side === 'player' ? 'player-anchor' : 'enemy-anchor');

export function floatText(side, text, className) {
  const host = layer();
  const target = anchor(side);
  if (!host || !target) return;
  const stage = host.getBoundingClientRect();
  const rect = target.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = `floater ${className}`;
  el.textContent = text;
  const jitter = (Math.random() - 0.5) * 70;
  const x = className === 'resonance'
    ? 640
    : Math.min(1090, Math.max(190, rect.left - stage.left + rect.width / 2 + jitter));
  el.style.left = `${x}px`;
  el.style.top = className === 'resonance'
    ? '338px'
    : `${rect.top - stage.top + rect.height / 2}px`;
  host.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}

export function shakeStage(strong = false) {
  const stage = document.getElementById('stage');
  if (!stage) return;
  stage.classList.remove('shake', 'shake-strong');
  void stage.offsetWidth; // restart the animation
  stage.classList.add(strong ? 'shake-strong' : 'shake');
}

export function flashResonance(suitColor) {
  const el = document.getElementById('resonance-flash');
  if (!el) return;
  el.style.background = `radial-gradient(ellipse at center, ${suitColor}33 0%, transparent 65%)`;
  el.classList.remove('flashing');
  void el.offsetWidth;
  el.classList.add('flashing');
}

export function sparkShower(count = 46) {
  const host = layer();
  if (!host) return;
  const colors = ['#ff7a45', '#39c2d7', '#b8e356', '#f2c14e', '#fff3c4'];
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('div');
    spark.className = 'spark';
    spark.style.left = `${8 + Math.random() * 84}%`;
    spark.style.background = colors[i % colors.length];
    spark.style.animationDelay = `${Math.random() * 0.7}s`;
    spark.style.animationDuration = `${1.6 + Math.random() * 1.4}s`;
    host.appendChild(spark);
    setTimeout(() => spark.remove(), 3600);
  }
}

// Fly a ghost of the played card from the hand toward its target.
export function flyPlayedCard(cardElement, side) {
  const host = layer();
  const target = anchor(side === 'player' ? 'enemy' : 'player');
  if (!host || !cardElement || !target) return;
  const stage = host.getBoundingClientRect();
  const from = cardElement.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const ghost = cardElement.cloneNode(true);
  ghost.classList.add('card-ghost');
  ghost.style.left = `${from.left - stage.left}px`;
  ghost.style.top = `${from.top - stage.top}px`;
  ghost.style.width = `${from.width}px`;
  ghost.style.height = `${from.height}px`;
  host.appendChild(ghost);
  requestAnimationFrame(() => {
    ghost.style.transform = `translate(${to.left + to.width / 2 - (from.left + from.width / 2)}px,`
      + ` ${to.top + to.height / 2 - (from.top + from.height / 2)}px) scale(.55) rotate(${(Math.random() - 0.5) * 24}deg)`;
    ghost.style.opacity = '0';
  });
  setTimeout(() => ghost.remove(), 560);
}
