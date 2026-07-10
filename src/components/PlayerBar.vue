<template>
    <div class="bg-black border-t border-white/10 px-4 sm:px-6 py-3 sm:py-4">
      <div class="flex items-center justify-between gap-3 sm:gap-6">
        
        <div class="flex items-center gap-3 w-40 sm:w-64 flex-shrink-0">
          <div class="w-11 h-11 sm:w-14 sm:h-14 rounded-lg flex items-center justify-center text-xl sm:text-2xl flex-shrink-0" :style="{ background: track.color }">
            {{ track.emoji }}
          </div>
          <div class="min-w-0">
            <p class="text-white text-sm font-medium truncate">{{ track.title }}</p>
            <p class="text-white/50 text-xs truncate hidden sm:block">{{ track.artist }}</p>
          </div>
        </div>
  
        <div class="flex-1 max-w-xl hidden sm:block">
          <div class="flex items-center justify-center gap-6 mb-2">
            <button class="text-white/60 hover:text-white transition-colors">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>
            </button>
            <button @click="$emit('toggle')" class="w-9 h-9 bg-white rounded-full flex items-center justify-center">
              <svg v-if="!isPlaying" class="w-4 h-4 text-gray-900 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              <svg v-else class="w-4 h-4 text-gray-900" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
            </button>
            <button class="text-white/60 hover:text-white transition-colors">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
            </button>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-white/40 text-xs w-9 text-right">{{ formatTime(progress) }}</span>
            <input
              type="range" min="0" :max="track.duration" v-model.number="localProgress" @input="$emit('seek', localProgress)"
              class="flex-1 h-1 rounded-full appearance-none cursor-pointer bg-white/20 accent-emerald-400"
            />
            <span class="text-white/40 text-xs w-9">{{ formatTime(track.duration) }}</span>
          </div>
        </div>
  
        <!-- Mobile: play button je -->
        <button @click="$emit('toggle')" class="sm:hidden w-11 h-11 bg-white rounded-full flex items-center justify-center flex-shrink-0">
          <svg v-if="!isPlaying" class="w-4 h-4 text-gray-900 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          <svg v-else class="w-4 h-4 text-gray-900" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
        </button>
  
        <div class="items-center gap-4 w-40 justify-end flex-shrink-0 hidden sm:flex">
          <button class="text-white/60 hover:text-white transition-colors">🤍</button>
          <button class="text-white/60 hover:text-white transition-colors">🔀</button>
          <button class="text-white/60 hover:text-white transition-colors">🔁</button>
          <button class="text-white/60 hover:text-white transition-colors">🔊</button>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, watch } from 'vue'
  
  const props = defineProps(['track', 'isPlaying', 'progress'])
  defineEmits(['toggle', 'seek'])
  
  const localProgress = ref(props.progress)
  watch(() => props.progress, (val) => { localProgress.value = val })
  
  function formatTime(seconds) {
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }
  </script>