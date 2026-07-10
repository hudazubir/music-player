<template>
    <div class="px-8 mb-10">
      <div class="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
        <div
          v-for="(track, i) in tracks"
          :key="i"
          @click="$emit('play', track)"
          class="flex-shrink-0 w-64 h-72 rounded-2xl relative cursor-pointer group overflow-hidden transition-transform hover:-translate-y-1"
          :style="{ background: track.color }"
        >
          <div class="absolute inset-0 flex items-center justify-center text-7xl opacity-80">
            {{ track.emoji }}
          </div>
          <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-5">
            <h3 class="text-white font-bold text-lg">{{ track.title }}</h3>
            <p class="text-white/70 text-sm">{{ track.artist }}</p>
          </div>
          <button class="absolute bottom-5 right-5 w-11 h-11 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
            <svg class="w-5 h-5 text-gray-900 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          </button>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  defineProps(['tracks'])
  defineEmits(['play'])
  </script>
  
  <style scoped>
  .scrollbar-hide::-webkit-scrollbar { display: none; }
  .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
  </style>