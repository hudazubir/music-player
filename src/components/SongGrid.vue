<template>
  <div v-if="tracks.length" class="song-grid">
    <article v-for="track in tracks" :key="track.id" class="song-card" :class="{ playing: currentTrack?.id === track.id }">
      <button class="cover" :style="{ background: track.color }" @click="$emit('play', track)" :aria-label="`Play ${track.title}`">
        <img :src="track.thumbnail" :alt="`${track.title} official video thumbnail`" loading="lazy">
        <span class="cover-monogram">{{ track.art }}</span>
        <span class="cover-ring"></span>
        <span v-if="currentTrack?.id === track.id && isPlaying" class="eq"><i></i><i></i><i></i><i></i></span>
        <span class="play-fab">{{ currentTrack?.id === track.id && isPlaying ? 'Ⅱ' : '▶' }}</span>
      </button>
      <div class="song-meta">
        <div><b>{{ track.title }}</b><span>{{ track.artist }}</span></div>
        <div class="song-actions">
          <button v-if="track.custom" class="delete-song" @click="$emit('delete', track)" :aria-label="`Delete ${track.title}`">×</button>
          <button class="like-button" @click="$emit('like', track)" :class="{ liked: isLiked(track) }" :aria-label="`Like ${track.title}`">{{ isLiked(track) ? '♥' : '♡' }}</button>
        </div>
      </div>
    </article>
  </div>
  <div v-else class="empty-state"><b>No tracks found</b><span>Try another category or search phrase.</span></div>
</template>
<script setup>
const props = defineProps(['tracks', 'likedSongs', 'currentTrack', 'isPlaying'])
defineEmits(['play', 'like', 'delete'])
const isLiked = track => props.likedSongs.some(item => item.id === track.id)
</script>
