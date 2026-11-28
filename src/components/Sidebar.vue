<template>
  <aside class="sidebar">
    <button class="brand" @click="$emit('navigate','home')"><span>R</span><b>Rhythmo</b></button>
    <nav class="primary-nav">
      <button v-for="item in primary" :key="item.id" :class="{ active: active === item.id }" @click="$emit('navigate',item.id)"><span>{{ item.icon }}</span>{{ item.label }}</button>
    </nav>
    <div class="nav-label"><span>Your music</span><button class="nav-add" @click="$emit('add-song')" aria-label="Add song" title="Tambah lagu / import playlist">＋</button></div>
    <div class="side-library">
      <button class="lib-item" :class="{ active: active === 'liked' }" @click="$emit('navigate','liked')">
        <span class="lib-cover liked-cover">♥</span>
        <span class="lib-text"><b>Liked songs</b><small>Playlist · {{ likedCount }} lagu</small></span>
      </button>
      <button class="lib-item" :class="{ active: active === 'recent' }" @click="$emit('navigate','recent')">
        <span class="lib-cover recent-cover">↻</span>
        <span class="lib-text"><b>Recently played</b><small>Sejarah · {{ recentCount }} lagu</small></span>
      </button>
      <div class="lib-divider"></div>
      <button v-for="list in playlists" :key="list.id" class="lib-item" :class="{ active: active === list.id }" @click="$emit('navigate', list.id)">
        <span class="lib-cover mosaic" :class="{ single: list.covers.length < 4 }"><img v-for="src in list.covers.slice(0, list.covers.length < 4 ? 1 : 4)" :key="src" :src="src" alt="" loading="lazy"></span>
        <span class="lib-text"><b>{{ list.title }}</b><small>Playlist · {{ list.count }} lagu</small></span>
        <i v-if="list.hasCurrent && isPlaying" class="lib-playing" aria-label="Sedang dimainkan">♫</i>
      </button>
    </div>
    <div class="sidebar-foot"><span class="status-dot"></span> Disimpan dalam peranti ini<small>Lagu dimainkan melalui YouTube</small></div>
  </aside>
</template>
<script setup>
defineProps({ likedCount: Number, recentCount: Number, active: String, playlists: Array, isPlaying: Boolean })
defineEmits(['navigate', 'add-song'])
const primary = [{ id:'home',label:'Home',icon:'⌂' },{ id:'discover',label:'Discover',icon:'◈' },{ id:'library',label:'Your library',icon:'▥' }]
</script>
