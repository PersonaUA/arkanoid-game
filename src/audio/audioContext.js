/**
 * Singleton Web Audio API context.
 * Created lazily on first access to comply with browser autoplay policy.
 */
let _ac = null;

export function getAudioContext() {
  if (!_ac) {
    _ac = new (window.AudioContext || window.webkitAudioContext)();
  }
  return _ac;
}

export function resumeAudio() {
  const ctx = getAudioContext();
  if (ctx.state === 'suspended') ctx.resume();
}
