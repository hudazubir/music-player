<template>
  <aside class="sidebar">
    <button class="brand" @click="$emit('navigate','home')"><span>R</span><b>Rhythmo</b></button>
    <nav class="primary-nav">
      <button v-for="item in primary" :key="item.id" :class="{ active: active === item.id }" @click="$emit('navigate',item.id)"><span>{{ item.icon }}</span>{{ item.label }}</button>
    </nav>
    <div class="nav-label">Your music</div>
    <nav class="secondary-nav">
      <button :class="{ active: active === 'liked' }" @click="$emit('navigate','liked')"><span>♥</span> Liked songs <small>{{ likedCount }}</small></button>
      <button :class="{ active: active === 'recent' }" @click="$emit('navigate','recent')"><span>↻</span> Recently played</button>
    </nav>
    <div class="playlist-card"><div class="mini-cover">✦</div><div><small>YOUR COLLECTION</small><b>Personal library</b><span>Saved on this device</span></div></div>
    <div class="sidebar-foot"><span class="status-dot"></span> Audio ready</div>
  </aside>
</template>
<script setup>
defineProps({ likedCount: Number, active: String })
defineEmits(['navigate'])
const primary = [{ id:'home',label:'Home',icon:'⌂' },{ id:'discover',label:'Discover',icon:'◈' },{ id:'library',label:'Your library',icon:'▥' }]
</script>
