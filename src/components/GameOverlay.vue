<template>
  <div class="overlay">
    <h2 :class="{ lose: titleLose }">{{ title }}</h2>
    <p>{{ message }}</p>
    <button class="btn" @click="$emit('action')">{{ buttonText }}</button>
  </div>
</template>

<script setup>
defineProps({
  title:      { type: String,  required: true },
  titleLose:  { type: Boolean, default: false },
  message:    { type: String,  default: '' },
  buttonText: { type: String,  default: 'START' },
});

defineEmits(['action']);
</script>
