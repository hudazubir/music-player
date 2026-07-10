<template>
    <aside class="w-64 bg-black h-screen flex flex-col p-6 hidden lg:flex flex-shrink-0">
      <div class="flex items-center gap-2 mb-10">
        <span class="text-2xl">🎵</span>
        <h1 class="text-white font-bold text-lg">RhythmoTune</h1>
      </div>
  
      <nav class="space-y-1 mb-8">
        <a v-for="item in navItems" :key="item.label" href="#"
           :class="item.active ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white hover:bg-white/5'"
           class="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium">
          <span>{{ item.icon }}</span>
          {{ item.label }}
        </a>
      </nav>
  
      <div class="mb-4">
        <p class="text-white/40 text-xs font-semibold uppercase tracking-wide px-3 mb-2">Playlists</p>
        <div class="space-y-1">
          <a v-for="pl in playlists" :key="pl.name" href="#"
             class="flex items-center gap-3 px-3 py-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all text-sm">
            <span class="w-8 h-8 rounded-lg flex items-center justify-center text-sm" :style="{ background: pl.color }">
              {{ pl.emoji }}
            </span>
            {{ pl.name }}
          </a>
        </div>
      </div>
  
      <div class="mt-auto">
        <a href="#" class="flex items-center gap-3 px-3 py-2 rounded-xl text-white/50 hover:text-white hover:bg-white/5 transition-all text-sm">
          <span>↩️</span> Logout
        </a>
      </div>
    </aside>
  </template>
  
  <script setup>
  const navItems = [
    { label: 'Home', icon: '🏠', active: true },
    { label: 'Categories', icon: '⊞', active: false },
    { label: 'Artists', icon: '👤', active: false },
  ]
  
  const playlists = [
    { name: 'Vibes & Chill', emoji: '🌊', color: 'linear-gradient(135deg, #4facfe, #00f2fe)' },
    { name: 'Morning Boost', emoji: '☕', color: 'linear-gradient(135deg, #fa709a, #fee140)' },
    { name: 'Rhythm & Energy', emoji: '⚡', color: 'linear-gradient(135deg, #f093fb, #f5576c)' },
  ]
  </script>