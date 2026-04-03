<template>
  <div class="title">ARKΛNOID // NEON BREACH</div>

  <HUD
    :score="score"
    :level="level"
    :lives="lives"
    :max-lives="MAX_LIVES"
  />

  <div class="canvas-wrap" @mousemove="onMouseMove">
    <canvas
      ref="canvasRef"
      @click="onCanvasClick"
      @touchstart="onTouchStart"
    />
    <div class="scanline" />
    <GameOverlay
      v-if="overlay.visible"
      :title="overlay.title"
      :title-lose="overlay.titleLose"
      :message="overlay.message"
      :button-text="overlay.buttonText"
      @action="handleAction"
    />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue';
import HUD         from './components/HUD.vue';
import GameOverlay from './components/GameOverlay.vue';
import { useGameEngine } from './composables/useGameEngine.js';
import { menuMelody }    from './audio/menuMelody.js';
import { GAME_STATE }    from './game/GameEngine.js';
import { MAX_LIVES }     from './constants/game.js';

const canvasRef = ref(null);

const {
  score, lives, level, gameState, overlay,
  init, handleAction, launch, setTargetX,
} = useGameEngine(canvasRef);

// ── Melody control ───────────────────────────────────────────────────────────

watch(gameState, state => {
  if (state === GAME_STATE.PLAYING) {
    document.body.classList.add('playing');
    menuMelody.stop();
  } else {
    document.body.classList.remove('playing');
    menuMelody.start();
  }
});

// ── Input handlers ───────────────────────────────────────────────────────────

function onMouseMove(e) {
  setTargetX(e.clientX, canvasRef.value.getBoundingClientRect());
}

function onCanvasClick() {
  launch();
}

function onTouchStart() {
  launch();
}

function onTouchMove(e) {
  e.preventDefault();
  const t = e.touches[0];
  setTargetX(t.clientX, canvasRef.value.getBoundingClientRect());
}

function onKeyDown(e) {
  if (e.code === 'Space' || e.key === ' ') {
    e.preventDefault();
    launch();
  }
}

// ── Lifecycle ────────────────────────────────────────────────────────────────

onMounted(() => {
  init();

  document.addEventListener('keydown', onKeyDown);

  // touchmove needs { passive: false } to call preventDefault()
  canvasRef.value.addEventListener('touchmove', onTouchMove, { passive: false });

  // Start melody on first user interaction (browser autoplay policy)
  const startMelody = () => menuMelody.start();
  window.addEventListener('mousemove', startMelody, { once: true });
  window.addEventListener('click',     startMelody, { once: true });
});

onUnmounted(() => {
  document.removeEventListener('keydown', onKeyDown);
  canvasRef.value?.removeEventListener('touchmove', onTouchMove);
  document.body.classList.remove('playing');
  menuMelody.stop();
});
</script>
