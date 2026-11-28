<template>
  <div v-if="tracks.length" class="track-list">
    <div class="track-list-head"><span>#</span><span>Title</span><span>Category</span><span>Source</span><span></span></div>
    <div v-for="(track, index) in tracks" :key="track.id" class="track-row" :class="{ playing: currentTrack?.id === track.id }">
      <button class="row-index" @click="$emit('play', track)" :aria-label="`Play ${track.title}`"><span>{{ index + 1 }}</span><b>{{ currentTrack?.id === track.id && isPlaying ? 'Ⅱ' : '▶' }}</b></button>
      <button class="row-title" @click="$emit('play', track)"><img :src="track.thumbnail" alt=""><span><b>{{ track.title }}</b><small>{{ track.artist }}</small></span></button>
      <span class="row-category">{{ track.category }}</span>
      <span class="source-pill" :class="{ custom: track.custom, external: track.external }">{{ track.custom ? 'Added by you' : track.external ? 'YouTube' : 'Rhythmo pick' }}</span>
      <div class="row-actions"><button @click="$emit('like', track)" :class="{ liked: isLiked(track) }">{{ isLiked(track) ? '♥' : '♡' }}</button><button v-if="track.custom" @click="$emit('delete', track)" aria-label="Delete song">×</button><a :href="track.youtubeUrl" target="_blank" rel="noreferrer">↗</a></div>
    </div>
  </div>
  <div v-else class="empty-library"><span>♫</span><h3>{{ emptyTitle }}</h3><p>{{ emptyText }}</p></div>
</template>
<script setup>
const props = defineProps(['tracks', 'likedSongs', 'currentTrack', 'isPlaying', 'emptyTitle', 'emptyText'])
defineEmits(['play', 'like', 'delete'])
const isLiked = track => props.likedSongs.some(item => item.id === track.id)
</script>
