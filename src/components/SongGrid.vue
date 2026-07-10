<template>
    <div class="px-8 mb-32">
      <h2 class="text-white font-bold text-xl mb-4">Popular songs</h2>
      
      <div v-if="tracks.length === 0" class="text-white/40 text-sm py-12 text-center">
        No songs in this category yet.
      </div>
  
      <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div
          v-for="(track, i) in tracks"
          :key="i"
          class="group"
        >
          <div
            @click="$emit('play', track)"
            class="aspect-square rounded-xl mb-2 flex items-center justify-center text-4xl relative overflow-hidden transition-transform group-hover:-translate-y-1 cursor-pointer"
            :style="{ background: track.color }"
          >
            {{ track.emoji }}
            <button 
              @click.stop="$emit('like', track)"
              class="absolute top-2 right-2 w-7 h-7 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              {{ isLiked(track) ? '❤️' : '🤍' }}
            </button>
            <button 
              @click="$emit('play', track)"
              class="absolute bottom-2 right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <svg class="w-3.5 h-3.5 text-gray-900 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </button>
          </div>
          <p class="text-white text-sm font-medium truncate">{{ track.title }}</p>
          <p class="text-white/50 text-xs truncate">{{ track.artist }}</p>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  const props = defineProps(['tracks', 'likedSongs'])
  defineEmits(['play', 'like'])
  
  function isLiked(track) {
    return props.likedSongs.some(t => t.title === track.title)
  }
  </script>