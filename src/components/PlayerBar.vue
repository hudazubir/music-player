<template>
  <footer class="player-bar">
    <div class="now-playing">
      <div class="player-cover" :class="{ spinning: isPlaying }" :style="{ background: track.color }"><img v-if="track.thumbnail" :src="track.thumbnail" alt="">{{ track.thumbnail ? '' : track.art }}</div>
      <div class="track-copy"><b>{{ track.title }}</b><span>{{ track.artist }}</span></div>
      <button class="like-button" :class="{ liked: isLiked }" @click="$emit('like')" aria-label="Like current song">{{ isLiked ? '♥' : '♡' }}</button>
    </div>
    <div class="player-center">
      <div class="transport">
        <button @click="$emit('previous')" aria-label="Previous track">│◀</button>
        <button class="main-play" @click="$emit('toggle')" :aria-label="isPlaying ? 'Pause' : 'Play'">{{ isPlaying ? 'Ⅱ' : '▶' }}</button>
        <button @click="$emit('next')" aria-label="Next track">▶│</button>
      </div>
      <div class="timeline"><span>{{ formatTime(progress) }}</span><input type="range" min="0" :max="duration || 100" :value="progress" :style="{ '--fill': `${duration ? (progress / duration) * 100 : 0}%` }" @input="$emit('seek', $event.target.value)" aria-label="Song progress"><span>{{ formatTime(duration) }}</span></div>
    </div>
    <div class="volume"><button class="show-video" :class="{ active: videoVisible }" @click="$emit('show-video')" :aria-label="videoVisible ? 'Hide video' : 'Show video'" :title="videoVisible ? 'Sorok video' : 'Tunjuk video'">▣ Video</button><span>◖))</span><input type="range" min="0" max="1" step="0.01" :value="volume" :style="{ '--fill': `${volume * 100}%` }" @input="$emit('volume', $event.target.value)" aria-label="Volume"></div>
  </footer>
</template>
<script setup>
defineProps(['track', 'isPlaying', 'progress', 'duration', 'volume', 'isLiked', 'videoVisible'])
defineEmits(['toggle', 'seek', 'previous', 'next', 'volume', 'like', 'show-video'])
function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00'
  return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`
}
</script>
