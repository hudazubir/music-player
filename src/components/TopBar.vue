<template>
    <div class="flex items-center justify-between px-8 py-6">
      <div class="relative w-96 max-w-full">
        <input
          type="text"
          placeholder="Search for a song"
          class="w-full bg-white/10 text-white placeholder-white/40 rounded-full px-5 py-2.5 text-sm focus:outline-none focus:bg-white/15 transition-colors"
        />
        <span class="absolute right-4 top-1/2 -translate-y-1/2 text-white/40">🔍</span>
      </div>
  
      <div class="flex items-center gap-4">
        <button class="text-white/60 hover:text-white transition-colors">🤍</button>
        <button class="text-white/60 hover:text-white transition-colors">⚙️</button>
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-purple-500"></div>
          <div class="hidden sm:block">
            <p class="text-white text-sm font-medium">wiuzzmie</p>
            <span class="text-emerald-400 text-xs">Premium</span>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  </script>