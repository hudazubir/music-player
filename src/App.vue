<template>
  <div class="h-screen bg-gray-950 flex overflow-hidden">
    <Sidebar />

    <div class="flex-1 overflow-y-auto pb-40 lg:pb-24">
      <TopBar />
      <FeaturedCarousel :tracks="tracks" @play="playTrack" />
      <CategoryPills :categories="categories" :active="activeCategory" @select="activeCategory = $event" />
      <SongGrid :tracks="filteredTracks" :liked-songs="likedSongs" @play="playTrack" @like="toggleLike" />
    </div>

    <div class="fixed bottom-0 left-0 right-0 z-50">
      <PlayerBar
        :track="currentTrack"
        :is-playing="isPlaying"
        :progress="progress"
        @toggle="togglePlay"
        @seek="progress = $event"
      />
      <BottomNav active="Home" class="lg:hidden" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Sidebar from './components/Sidebar.vue'
import TopBar from './components/TopBar.vue'
import FeaturedCarousel from './components/FeaturedCarousel.vue'
import CategoryPills from './components/CategoryPills.vue'
import SongGrid from './components/SongGrid.vue'
import PlayerBar from './components/PlayerBar.vue'
import BottomNav from './components/BottomNav.vue'

const tracks = [
  { title: "Midnight Drive", artist: "Luna Waves", duration: 214, emoji: "🌙", color: "linear-gradient(135deg, #667eea, #764ba2)", category: "Relax" },
  { title: "Golden Hour", artist: "Solar Flare", duration: 187, emoji: "🌅", color: "linear-gradient(135deg, #fa709a, #fee140)", category: "Energetic" },
  { title: "Ocean Breeze", artist: "Coastal Mind", duration: 201, emoji: "🌊", color: "linear-gradient(135deg, #4facfe, #00f2fe)", category: "Relax" },
  { title: "City Lights", artist: "Neon Pulse", duration: 176, emoji: "🌃", color: "linear-gradient(135deg, #43e97b, #38f9d7)", category: "Party" },
  { title: "Autumn Leaves", artist: "Woodland Echo", duration: 229, emoji: "🍂", color: "linear-gradient(135deg, #f093fb, #f5576c)", category: "Sad" },
  { title: "Stardust", artist: "Cosmic Drift", duration: 195, emoji: "✨", color: "linear-gradient(135deg, #30cfd0, #330867)", category: "Romance" },
]

const categories = ['All', 'Relax', 'Sad', 'Party', 'Romance', 'Energetic', 'Jazz']
const activeCategory = ref('All')

const filteredTracks = computed(() => {
  if (activeCategory.value === 'All') return tracks
  return tracks.filter(t => t.category === activeCategory.value)
})

const currentIndex = ref(0)
const isPlaying = ref(false)
const progress = ref(0)
const likedSongs = ref([])

const currentTrack = computed(() => tracks[currentIndex.value])

function playTrack(track) {
  const idx = tracks.findIndex(t => t.title === track.title)
  currentIndex.value = idx
  progress.value = 0
  isPlaying.value = true
}

function togglePlay() {
  isPlaying.value = !isPlaying.value
}

function toggleLike(track) {
  const index = likedSongs.value.findIndex(t => t.title === track.title)
  if (index >= 0) {
    likedSongs.value.splice(index, 1)
  } else {
    likedSongs.value.push(track)
  }
}

let interval = null
onMounted(() => {
  interval = setInterval(() => {
    if (isPlaying.value && progress.value < currentTrack.value.duration) {
      progress.value += 1
    }
  }, 1000)
})
onUnmounted(() => { if (interval) clearInterval(interval) })
</script>