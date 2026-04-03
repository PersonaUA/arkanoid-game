import { getAudioContext, resumeAudio } from './audioContext.js';
import { MENU_NOTES, MENU_NOTE_INTERVAL, MENU_FIRST_NOTE_DELAY } from '../constants/game.js';

/**
 * Ambient arpeggio that plays on the menu/overlay screens.
 * Exported as a singleton so start/stop can be called from anywhere.
 */
class MenuMelody {
  constructor() {
    this._timer = null;
    this._noteIdx = 0;
  }

  start() {
    this.stop();
    this._noteIdx = 0;
    const tick = () => {
      this._playNote();
      this._timer = setTimeout(tick, MENU_NOTE_INTERVAL);
    };
    this._timer = setTimeout(tick, MENU_FIRST_NOTE_DELAY);
  }

  stop() {
    if (this._timer) {
      clearTimeout(this._timer);
      this._timer = null;
    }
  }

  _playNote() {
    resumeAudio();
    const AC = getAudioContext();
    const freq = MENU_NOTES[this._noteIdx % MENU_NOTES.length];
    this._noteIdx++;
    const t = AC.currentTime;

    const osc = AC.createOscillator();
    const gain = AC.createGain();
    const delay = AC.createDelay(0.5);
    delay.delayTime.value = 0.22;
    const delayGain = AC.createGain();
    delayGain.gain.value = 0.25;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0, t);
    gain.gain.linearRampToValueAtTime(0.13, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

    osc.connect(gain);
    gain.connect(AC.destination);
    gain.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(AC.destination);
    osc.start(t);
    osc.stop(t + 0.5);
  }
}

export const menuMelody = new MenuMelody();
