import { getAudioContext, resumeAudio } from './audioContext.js';

/**
 * Collection of synthesised sound effects using the Web Audio API.
 * Each method is self-contained and fires-and-forgets its nodes.
 */
export const SoundEffects = {
  /** Soft thud for wall bounces */
  bounce(vol = 0.18) {
    resumeAudio();
    const AC = getAudioContext();
    const t = AC.currentTime;

    const osc = AC.createOscillator();
    const gain = AC.createGain();
    const filter = AC.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 320;
    filter.Q.value = 0.8;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(180, t + 0.06);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(AC.destination);
    osc.start(t);
    osc.stop(t + 0.09);
  },

  /** Slightly brighter hit for paddle bounces */
  paddle() {
    resumeAudio();
    const AC = getAudioContext();
    const t = AC.currentTime;

    const osc = AC.createOscillator();
    const gain = AC.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(260, t + 0.07);
    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    osc.connect(gain);
    gain.connect(AC.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  },

  /** Glass-shatter effect for brick breaks; pitch varies by brick color */
  brick(pitch = 1200) {
    resumeAudio();
    const AC = getAudioContext();
    const t = AC.currentTime;

    // Noise burst (glass body)
    const bufLen = Math.floor(AC.sampleRate * 0.12);
    const buf = AC.createBuffer(1, bufLen, AC.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

    const noise = AC.createBufferSource();
    noise.buffer = buf;
    const noiseFilter = AC.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.value = 3000;
    const noiseGain = AC.createGain();
    noiseGain.gain.setValueAtTime(0.12, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(AC.destination);
    noise.start(t);
    noise.stop(t + 0.12);

    // High glassy ping
    const osc = AC.createOscillator();
    const oscGain = AC.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.5, t + 0.15);
    oscGain.gain.setValueAtTime(0.09, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    osc.connect(oscGain);
    oscGain.connect(AC.destination);
    osc.start(t);
    osc.stop(t + 0.16);
  },

  /** Descending sawtooth for life-lost event */
  death() {
    resumeAudio();
    const AC = getAudioContext();
    const t = AC.currentTime;

    const osc = AC.createOscillator();
    const gain = AC.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, t);
    osc.frequency.exponentialRampToValueAtTime(60, t + 0.5);
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

    osc.connect(gain);
    gain.connect(AC.destination);
    osc.start(t);
    osc.stop(t + 0.55);
  },
};
