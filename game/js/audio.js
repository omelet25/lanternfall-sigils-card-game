// audio.js — tiny WebAudio synth: card snaps, hits, heals, fanfares.
// No audio files, created lazily on the first user gesture.

let context = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!context) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    context = new AC();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, start, length, type = 'sine', volume = 0.12) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

function noiseBurst(start, length, volume = 0.08) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(gain).connect(ctx.destination);
  source.start(ctx.currentTime + start);
}

export const sfx = {
  playCard() { noiseBurst(0, 0.09, 0.06); tone(520, 0, 0.12, 'triangle', 0.07); },
  hit() { noiseBurst(0, 0.16, 0.12); tone(140, 0, 0.2, 'sawtooth', 0.08); },
  block() { tone(240, 0, 0.14, 'square', 0.05); tone(360, 0.05, 0.12, 'square', 0.04); },
  heal() { tone(523, 0, 0.22, 'sine', 0.08); tone(784, 0.12, 0.3, 'sine', 0.08); },
  resonance() { tone(659, 0, 0.18, 'triangle', 0.09); tone(988, 0.09, 0.26, 'triangle', 0.09); },
  draw() { noiseBurst(0, 0.07, 0.04); },
  turn() { tone(392, 0, 0.14, 'triangle', 0.06); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.42, 'triangle', 0.1)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.45, 'sine', 0.09)); },
};
