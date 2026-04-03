<template>
  <div class="hud">
    <div>SCORE: <span class="score-val">{{ scoreFormatted }}</span></div>
    <div class="level-badge">LVL {{ levelFormatted }}</div>
    <div>
      LIVES:
      <span class="lives">
        <span
          v-for="i in maxLives"
          :key="i"
          class="life-dot"
          :class="{ dead: i > lives }"
        />
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  score:    { type: Number, default: 0 },
  level:    { type: Number, default: 1 },
  lives:    { type: Number, default: 3 },
  maxLives: { type: Number, default: 3 },
});

const scoreFormatted = computed(() => String(props.score).padStart(6, '0'));
const levelFormatted = computed(() => String(props.level).padStart(2, '0'));
</script>
