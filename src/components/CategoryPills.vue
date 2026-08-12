<template>
  <div class="category-pills" aria-label="Music categories">
    <button v-for="cat in categories" :key="cat" @click="$emit('select', cat)" :class="{ active: active === cat }">{{ cat }}</button>
  </div>
</template>
<script setup>
defineProps(['categories', 'active'])
defineEmits(['select'])
</script>
