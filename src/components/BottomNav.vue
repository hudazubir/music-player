<template>
    <nav class="lg:hidden bg-black border-t border-white/10 px-6 py-3 flex justify-around">
      <button
        v-for="item in navItems"
        :key="item.label"
        @click="$emit('navigate', item.label)"
        :class="active === item.label ? 'text-emerald-400' : 'text-white/50'"
        class="flex flex-col items-center gap-1 transition-colors"
      >
        <span class="text-xl">{{ item.icon }}</span>
        <span class="text-[10px] font-medium">{{ item.label }}</span>
      </button>
    </nav>
  </template>
  
  <script setup>
  defineProps(['active'])
  defineEmits(['navigate'])
  
  const navItems = [
    { label: 'Home', icon: '🏠' },
    { label: 'Categories', icon: '⊞' },
    { label: 'Liked', icon: '❤️' },
  ]
  </script>