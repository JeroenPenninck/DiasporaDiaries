// Small sound effects, synthesised in the browser (no sound files): the voices of Sephardi music
// rather than game beeps.
//   tek   next / continue: the light rim stroke of a frame drum
//   right a right answer: two plucked, oud-like notes a fifth apart (D, then A)
//   wrong a miss: the drum's low, muted "doum", falling a little in pitch
// All three are quiet on purpose. Players can switch them off in the menu.
import { getProgress } from './progress.js';

const VOLUME = 0.5;

let ctx = null;
let master = null;
let noiseBuf = null;
let lastVerdict = 0;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = VOLUME;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function noise(c) {
  if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
  const b = c.createBuffer(1, Math.round(c.sampleRate * 0.2), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  noiseBuf = b;
  return b;
}

/** A gain node with a fast attack and an exponential fall to silence. */
function envelope(c, t, peak, attack, length) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  return g;
}

/** The rim stroke: a short burst of band-passed noise with a faint woody ring. */
export function tek(c, out, t) {
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const band = c.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 3200;
  band.Q.value = 1.4;
  const g = envelope(c, t, 0.35, 0.002, 0.055);
  src.connect(band).connect(g).connect(out);
  src.start(t);
  src.stop(t + 0.07);
  const ring = c.createOscillator();
  ring.frequency.value = 1700;
  const rg = envelope(c, t, 0.05, 0.002, 0.04);
  ring.connect(rg).connect(out);
  ring.start(t);
  ring.stop(t + 0.05);
}

/** One plucked string (Karplus-Strong), dark and short like an oud. */
function pluck(c, out, t, freq, peak) {
  const sr = c.sampleRate;
  const len = Math.round(sr * 0.9);
  const buf = c.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  const n = Math.max(2, Math.round(sr / freq));
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  for (let i = 1; i < n; i++) d[i] = (d[i] + d[i - 1]) / 2; // a softer pluck
  for (let i = n; i < len; i++) d[i] = 0.497 * (d[i - n] + d[i - n + 1]);
  const src = c.createBufferSource();
  src.buffer = buf;
  const low = c.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 2400;
  const g = c.createGain();
  g.gain.setValueAtTime(peak, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
  src.connect(low).connect(g).connect(out);
  src.start(t);
}

export function right(c, out, t) {
  pluck(c, out, t, 293.66, 0.55); // D4
  pluck(c, out, t + 0.09, 440, 0.5); // A4
}

/** The low stroke: a soft drum tone that falls in pitch, with a muffled thump. */
export function wrong(c, out, t) {
  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(130, t);
  osc.frequency.exponentialRampToValueAtTime(68, t + 0.28);
  const g = envelope(c, t, 0.33, 0.006, 0.36);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 0.4);
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const low = c.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 600;
  const ng = envelope(c, t, 0.15, 0.002, 0.05);
  src.connect(low).connect(ng).connect(out);
  src.start(t);
  src.stop(t + 0.06);
}

const SOUNDS = { tek, right, wrong };

/** Play a sound effect, unless the player switched them off. */
export function play(name) {
  if (getProgress().sfx === false) return;
  const c = audio();
  if (!c) return;
  if (name !== 'tek') lastVerdict = performance.now();
  SOUNDS[name](c, master, c.currentTime + 0.005);
}

// Every button the player presses gives a soft "tek", except a press that answered the question:
// that one gets the verdict instead (checked just after the click, once the answer is known).
document.addEventListener('click', (e) => {
  if (!e.isTrusted) return; // the countdown bar's own presses stay silent
  const b = e.target.closest?.('button, [role="button"]');
  if (!b || b.disabled) return;
  const at = performance.now();
  setTimeout(() => { if (lastVerdict < at) play('tek'); }, 0);
});
