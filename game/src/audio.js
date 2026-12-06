// audio.js — tiny synthesized sounds through WebAudio: no audio files, so the
// game loads nothing over the network. Created lazily on the first gesture.
let audioCtx = null;

export function ensureAudio() {
  if (audioCtx === null) {
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctor();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === "suspended") void audioCtx.resume();
  return audioCtx;
}

function blip(freq, delay, length, type = "sine", gain = 0.12) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, ctx.currentTime + delay);
  amp.gain.linearRampToValueAtTime(gain, ctx.currentTime + delay + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + length);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + length + 0.05);
}

export function playClick() {
  blip(660, 0, 0.09, "triangle", 0.06);
}

export function playChime() {
  blip(523.25, 0, 0.35);
  blip(659.25, 0.09, 0.35);
  blip(783.99, 0.18, 0.5);
}

export function playThud() {
  blip(140, 0, 0.18, "sine", 0.16);
}

export function playArpeggio() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25];
  notes.forEach((freq, i) => blip(freq, i * 0.16, 0.5, "sine", 0.1));
  notes.forEach((freq, i) => blip(freq, 1.1 + i * 0.16, 0.5, "sine", 0.08));
}
