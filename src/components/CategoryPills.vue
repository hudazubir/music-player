<template>
    <div class="px-8 mb-10">
      <h2 class="text-white font-bold text-xl mb-4">Select categories</h2>
      <div class="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        <button
          v-for="cat in categories"
          :key="cat"
          @click="$emit('select', cat)"
          :class="active === cat ? 'bg-emerald-400 text-gray-900' : 'bg-white/10 text-white/70 hover:bg-white/15'"
          class="flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-medium transition-all"
        >
          {{ cat }}
        </button>
      </div>
    </div>
  </template>
  
  <script setup>
  defineProps(['categories', 'active'])
  defineEmits(['select'])
  </script>
  
  <style scoped>
  .scrollbar-hide::-webkit-scrollbar { display: none; }
  .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
  </style>