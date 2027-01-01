// Sonidos hechos en el momento, sin archivos. El navegador solo deja sonar después de un toque.
let ac = null, mute = false, voice = null, gain = null;
const ctx = () => { if (mute) return null; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; } return ac; };
addEventListener('pointerdown', () => ctx(), { capture: true, passive: true }); addEventListener('keydown', () => ctx(), { capture: true });
function note(f, at, len, type = 'triangle', vol = .09, to) { const c = ac; if (mute || !c || c.state !== 'running') return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + .02); }
function noise(len, vol) { const c = ac; if (mute || !c || c.state !== 'running') return; const n = c.sampleRate * len | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800; g.gain.value = vol; s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start(); }
export const snd = {
  get mute() { return mute; }, set mute(v) { mute = !!v; if (mute) snd.tone(0); },
  leg() { note(900, 0, .05, 'triangle', .05); }, place() { note(420, 0, .07, 'triangle', .1); note(640, .04, .08, 'triangle', .07); }, click() { note(1500, 0, .018, 'square', .03); },
  good() { note(660, 0, .12); note(880, .09, .2); }, bad() { note(260, 0, .18, 'triangle', .08, 180); }, win() { [523, 659, 784, 1047].forEach((f, i) => note(f, i * .1, .28)); }, burn() { noise(.5, .16); note(300, 0, .4, 'sawtooth', .04, 60); },
  // tono continuo del parlante simulado; 0 lo apaga
  tone(f) {
    if (!f || f < 20 || f > 12000 || mute || document.hidden) { if (voice) { const g = gain, v = voice; voice = gain = null; try { g.gain.setTargetAtTime(0, ac.currentTime, .015); v.stop(ac.currentTime + .1); } catch (e) {} } return; }
    if (!ac || ac.state !== 'running') return; if (!voice) { voice = ac.createOscillator(); gain = ac.createGain(); voice.type = 'square'; gain.gain.value = 0; voice.frequency.value = f; voice.connect(gain).connect(ac.destination); voice.start(); }
    voice.frequency.setTargetAtTime(f, ac.currentTime, .02); gain.gain.setTargetAtTime(f > 3000 ? .012 : .03, ac.currentTime, .02);
  }
};
