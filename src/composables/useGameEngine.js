import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { GameEngine, GAME_STATE } from '../game/GameEngine.js';
import { MAX_LIVES } from '../constants/game.js';

/**
 * Composable that owns the GameEngine instance and exposes reactive state.
 *
 * Follows the Dependency Inversion Principle: components depend on this
 * abstraction rather than on GameEngine directly.
 *
 * @param {Ref<HTMLCanvasElement|null>} canvasRef
 */
export function useGameEngine(canvasRef) {
  const score     = ref(0);
  const lives     = ref(MAX_LIVES);
  const level     = ref(1);       // 1-indexed display value
  const gameState = ref(GAME_STATE.IDLE);

  const overlay = reactive({
    visible:    true,
    title:      'NEON BREACH',
    titleLose:  false,
    message:    'MOVE CURSOR TO CONTROL PADDLE\nCLICK OR PRESS SPACE TO LAUNCH',
    buttonText: 'INITIALIZE',
    isReset:    false,
  });

  /** @type {GameEngine|null} */
  let engine = null;

  // ── Overlay content mapping ──────────────────────────────────────────────

  function _syncOverlay({ state, ...payload }) {
    switch (state) {
      case GAME_STATE.DEAD:
        Object.assign(overlay, {
          visible:    true,
          title:      'LIFE LOST',
          titleLose:  false,
          message:    `${payload.lives} LIVES REMAINING\nSCORE: ${payload.score}`,
          buttonText: 'CONTINUE',
          isReset:    false,
        });
        break;

      case GAME_STATE.GAMEOVER:
        Object.assign(overlay, {
          visible:    true,
          title:      'GAME OVER',
          titleLose:  true,
          message:    `FINAL SCORE: ${payload.score}`,
          buttonText: 'RETRY',
          isReset:    true,
        });
        break;

      case GAME_STATE.LEVEL_COMPLETE:
        Object.assign(overlay, {
          visible:    true,
          title:      `LEVEL ${payload.clearedLevel} CLEAR`,
          titleLose:  false,
          message:    `SCORE: ${payload.score}\nPREPARE FOR LEVEL ${payload.nextLevel}`,
          buttonText: 'NEXT LEVEL',
          isReset:    false,
        });
        break;

      case GAME_STATE.WIN:
        Object.assign(overlay, {
          visible:    true,
          title:      'YOU WIN!',
          titleLose:  true,
          message:    `ALL LEVELS CLEARED!\nFINAL SCORE: ${payload.score}`,
          buttonText: 'PLAY AGAIN',
          isReset:    true,
        });
        break;

      case GAME_STATE.PLAYING:
        overlay.visible = false;
        break;
    }
  }

  // ── Lifecycle ────────────────────────────────────────────────────────────

  /** Must be called once the canvas element is mounted. */
  function init() {
    engine = new GameEngine(canvasRef.value, {
      onScore:       val => { score.value = val; },
      onLives:       val => { lives.value = val; },
      onLevel:       val => { level.value = val; },
      onStateChange: event => {
        gameState.value = event.state;
        _syncOverlay(event);
      },
    });
  }

  function _handleResize() {
    if (!engine) return;
    const wasPlaying = gameState.value === GAME_STATE.PLAYING;
    engine.stop();
    engine.resize();
    engine.initLevel();
    if (wasPlaying) engine.start();
    else            engine.draw();
  }

  onMounted(() => window.addEventListener('resize', _handleResize));
  onUnmounted(() => {
    engine?.stop();
    window.removeEventListener('resize', _handleResize);
  });

  // ── Public actions ───────────────────────────────────────────────────────

  /** Called when the player presses the overlay button. */
  function handleAction() {
    if (!engine) return;
    if (overlay.isReset) {
      engine.reset(); // emits onScore/onLives/onLevel callbacks internally
    } else {
      const state = gameState.value;
      if (state === GAME_STATE.DEAD || state === GAME_STATE.LEVEL_COMPLETE) {
        engine.initLevel();
      }
    }
    engine.start();
  }

  /** Detach ball from paddle (Space / click). */
  function launch() {
    if (engine && gameState.value === GAME_STATE.PLAYING) engine.launch();
  }

  /**
   * Update paddle target position.
   * @param {number} clientX  pointer X in viewport coordinates
   * @param {DOMRect} rect    canvas bounding rect
   */
  function setTargetX(clientX, rect) {
    if (engine && gameState.value === GAME_STATE.PLAYING) {
      engine.setTargetX(clientX - rect.left);
    }
  }

  return {
    score, lives, level, gameState, overlay,
    init, handleAction, launch, setTargetX,
  };
}
