<template>
  <div class="app-shell" :data-theme="theme">
    <Sidebar :liked-count="likedSongs.length" :active="activeView" @navigate="navigate" />
    <main class="main-content">
      <TopBar v-model="searchQuery" :theme="theme" @toggle-theme="toggleTheme" @add-song="openAddSong" />
      <template v-if="activeView === 'home'">
      <section class="hero">
        <div class="hero-copy">
          <span class="eyebrow">Lagu sebenar · powered by YouTube</span>
          <h1>Teman untuk setiap<br><em>cerita kamu.</em></h1>
          <p>Dengarkan pilihan lagu tempatan dan antarabangsa melalui pemain YouTube rasmi.</p>
          <button class="primary-cta" @click="playTrack(featuredTrack)"><span>▶</span> Play featured</button>
        </div>
        <button class="hero-art" :aria-label="`Play ${featuredTrack.title}`" @click="playTrack(featuredTrack)">
          <span class="orb orb-one"></span><span class="orb orb-two"></span><span class="hero-note">♪</span>
          <span class="hero-label"><b>{{ featuredTrack.title }}</b><small>{{ featuredTrack.artist }}</small></span>
        </button>
      </section>
      <section class="content-section">
        <div class="section-heading">
          <div><span class="eyebrow">Pilihan untuk kamu</span><h2>Find your frequency</h2></div>
          <span class="result-count">{{ filteredTracks.length }} tracks</span>
        </div>
        <CategoryPills :categories="categories" :active="activeCategory" @select="activeCategory = $event" />
        <SongGrid :tracks="filteredTracks" :liked-songs="likedSongs" :current-track="currentTrack" :is-playing="isPlaying" @play="playTrack" @like="toggleLike" @delete="deleteCustomTrack" />
      </section>
      </template>
      <template v-else-if="activeView === 'discover'">
        <section class="page-content">
          <div class="page-title"><span class="eyebrow">Explore new sounds</span><h1>Discover</h1><p>Browse the whole collection by mood and genre.</p></div>
          <CategoryPills :categories="categories" :active="activeCategory" @select="activeCategory = $event" />
          <SongGrid :tracks="filteredTracks" :liked-songs="likedSongs" :current-track="currentTrack" :is-playing="isPlaying" @play="playTrack" @like="toggleLike" @delete="deleteCustomTrack" />
        </section>
      </template>
      <template v-else>
        <section class="page-content library-page">
          <div class="library-title-row"><div class="page-title"><span class="eyebrow">{{ viewMeta.eyebrow }}</span><h1>{{ viewMeta.title }}</h1><p>{{ viewMeta.description }}</p></div><button v-if="activeView === 'library'" class="primary-cta" @click="openAddSong">＋ Add song</button></div>
          <div class="list-toolbar"><span>{{ listTracks.length }} songs</span><button @click="playTrack(listTracks[0])" :disabled="!listTracks.length">▶ Play all</button></div>
          <TrackList :tracks="listTracks" :liked-songs="likedSongs" :current-track="currentTrack" :is-playing="isPlaying" :empty-title="viewMeta.emptyTitle" :empty-text="viewMeta.emptyText" @play="playTrack" @like="toggleLike" @delete="deleteCustomTrack" />
        </section>
      </template>
    </main>

    <div v-if="showAddSong" class="modal-backdrop" @click.self="closeAddSong">
      <form class="add-song-modal" @submit.prevent="addCustomTrack">
        <div class="modal-head"><div><span class="eyebrow">Your library</span><h2>Add a YouTube song</h2></div><button type="button" @click="closeAddSong" aria-label="Close">×</button></div>
        <p class="modal-intro">Tampal link video YouTube. Lagu ini hanya disimpan pada browser dan peranti ini.</p>
        <label><span>YouTube URL</span><input v-model.trim="songForm.url" @input="updatePreview" type="url" placeholder="https://youtube.com/watch?v=..." required></label>
        <div v-if="previewVideoId" class="song-preview"><img :src="`https://i.ytimg.com/vi/${previewVideoId}/mqdefault.jpg`" alt="YouTube video preview"><span>Preview video dijumpai ✓</span></div>
        <div class="form-row">
          <label><span>Song title</span><input v-model.trim="songForm.title" placeholder="Contoh: Pulang" maxlength="70" required></label>
          <label><span>Artist</span><input v-model.trim="songForm.artist" placeholder="Nama artis" maxlength="60" required></label>
        </div>
        <label><span>Category</span><select v-model="songForm.category"><option v-for="cat in addableCategories" :key="cat">{{ cat }}</option></select></label>
        <p v-if="formError" class="form-error">{{ formError }}</p>
        <div class="modal-actions"><button type="button" @click="closeAddSong">Cancel</button><button class="save-song" type="submit">＋ Add to library</button></div>
      </form>
    </div>

    <aside class="video-dock" :class="{ visible: videoVisible && (playerReady || playerStatus === 'loading'), compact: videoMinimized }" aria-label="YouTube video player">
      <div class="video-dock-head"><span><i></i> {{ playerStatusText }}</span><div><a :href="currentTrack.youtubeUrl" target="_blank" rel="noreferrer">YouTube ↗</a><button class="minimize-video" @click="toggleVideoSize" :aria-label="videoMinimized ? 'Expand video' : 'Minimize video'" :title="videoMinimized ? 'Expand video' : 'Minimize video'">{{ videoMinimized ? '↗' : '−' }}</button></div></div>
      <div id="youtube-player"></div>
      <div v-if="playerError" class="player-error"><b>Video tak dapat dimainkan</b><span>{{ playerError }}</span><button @click="nextTrack">Main lagu seterusnya</button></div>
    </aside>

    <PlayerBar :track="currentTrack" :is-playing="isPlaying" :progress="progress" :duration="duration" :volume="volume" :is-liked="isCurrentLiked" :video-visible="videoVisible" @toggle="togglePlay" @seek="seek" @previous="previousTrack" @next="nextTrack" @volume="setVolume" @like="toggleLike(currentTrack)" @show-video="restoreVideo" />
    <BottomNav :active="activeView" @navigate="navigate" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue'
import Sidebar from './components/Sidebar.vue'
import TopBar from './components/TopBar.vue'
import CategoryPills from './components/CategoryPills.vue'
import SongGrid from './components/SongGrid.vue'
import PlayerBar from './components/PlayerBar.vue'
import BottomNav from './components/BottomNav.vue'
import TrackList from './components/TrackList.vue'

const tracks = reactive([
  { id: 1, title: 'Pulang', artist: 'Insomniacks', category: 'Pop', color: 'linear-gradient(145deg,#ff7a55,#712cff)', art: 'IN', videoId: 'j4ckkzbbETk' },
  { id: 2, title: 'Terukir Di Bintang', artist: 'Yuna', category: 'Chill', color: 'linear-gradient(145deg,#ffbf5f,#e84c78)', art: 'YU', videoId: 'TimC5_2sMKk' },
  { id: 3, title: 'Angin Kencang', artist: 'Noh Salleh', category: 'Indie', color: 'linear-gradient(145deg,#55b8e9,#2651a7)', art: 'NS', videoId: '0A76RGMVRpg' },
  { id: 4, title: 'Sumpah', artist: 'Naim Daniel', category: 'Pop', color: 'linear-gradient(145deg,#e45bdb,#5225ba)', art: 'ND', videoId: '1Us6UaLARPY' },
  { id: 5, title: 'Bayang', artist: 'Khai Bahar', category: 'Ballad', color: 'linear-gradient(145deg,#69c486,#184d46)', art: 'KB', videoId: '-O0LBmOTuRA' },
  { id: 6, title: 'Yellow', artist: 'Coldplay', category: 'International', color: 'linear-gradient(145deg,#e6b649,#6f5927)', art: 'CP', videoId: 'yKNxeF4KMsY' },
  { id: 7, title: 'Situasi', artist: 'Bunkface', category: 'Indie', color: 'linear-gradient(145deg,#e35d5b,#713561)', art: 'BF', videoId: 'oxC0fxCrygg' },
  { id: 8, title: 'Gemuruh', artist: 'Faizal Tahir', category: 'Pop', color: 'linear-gradient(145deg,#f39b3d,#b73546)', art: 'FT', videoId: 'rsK9lj69SRQ' },
  { id: 9, title: 'Pokok', artist: 'Meet Uncle Hussain ft. Hazama', category: 'Indie', color: 'linear-gradient(145deg,#78b96b,#285c56)', art: 'MU', videoId: 'uIqwZQ8Fnrk' },
  { id: 10, title: 'Sampai Ke Hari Tua', artist: 'Aizat Amdan', category: 'Ballad', color: 'linear-gradient(145deg,#bd7ed6,#51428c)', art: 'AA', videoId: 'QcYd_RDao94' },
  { id: 11, title: 'Oh Malaysiaku', artist: 'Masya Masyitah', category: 'Pop', color: 'linear-gradient(145deg,#ed626c,#3356a5)', art: 'MM', videoId: 'oXonU1u0fMI' },
  { id: 12, title: 'Photograph', artist: 'Ed Sheeran', category: 'International', color: 'linear-gradient(145deg,#7ca5bd,#374f68)', art: 'ES', videoId: 'nSDgHBxUbVQ' },
  { id: 13, title: 'Easy On Me', artist: 'Adele', category: 'International', color: 'linear-gradient(145deg,#8e776c,#342b32)', art: 'AD', videoId: 'U3ASj1L6_sY' },
  { id: 14, title: 'Just The Way You Are', artist: 'Bruno Mars', category: 'International', color: 'linear-gradient(145deg,#e7a660,#743e32)', art: 'BM', videoId: 'LjhCEhWiKXk' },
  { id: 15, title: 'Counting Stars', artist: 'OneRepublic', category: 'International', color: 'linear-gradient(145deg,#647f9e,#202c47)', art: 'OR', videoId: 'hT_nvWreIhg' },
  { id: 16, title: 'Let Her Go', artist: 'Passenger', category: 'International', color: 'linear-gradient(145deg,#d29265,#584138)', art: 'PA', videoId: 'RBumgq5yVrA' },
].map(track => ({ ...track, thumbnail: `https://i.ytimg.com/vi/${track.videoId}/hqdefault.jpg`, youtubeUrl: `https://www.youtube.com/watch?v=${track.videoId}` })))

const categories = ['All', 'Pop', 'Chill', 'Indie', 'Ballad', 'International']
const activeCategory = ref('All')
const searchQuery = ref('')
const activeView = ref('home')
const recentIds = ref([])
const currentIndex = ref(0)
const isPlaying = ref(false)
const progress = ref(0)
const duration = ref(0)
const volume = ref(0.8)
const likedSongs = ref([])
const theme = ref('dark')
const playerReady = ref(false)
const playerStatus = ref('loading')
const playerError = ref('')
const videoVisible = ref(false)
const videoMinimized = ref(false)
const showAddSong = ref(false)
const previewVideoId = ref('')
const formError = ref('')
const addableCategories = ['Pop', 'Chill', 'Indie', 'Ballad', 'International']
const songForm = reactive({ url: '', title: '', artist: '', category: 'Pop' })
let youtubePlayer = null
let progressTimer = null
let pendingTrack = null

const featuredTrack = tracks[0]
const currentTrack = computed(() => tracks[currentIndex.value])
const isCurrentLiked = computed(() => likedSongs.value.some(track => track.id === currentTrack.value.id))
const playerStatusText = computed(() => ({ loading: 'Menyediakan player', ready: 'Sedia dimainkan', playing: 'Sedang dimainkan', paused: 'Dijeda', error: 'Playback error' }[playerStatus.value]))
const filteredTracks = computed(() => tracks.filter(track => {
  const matchesCategory = activeCategory.value === 'All' || track.category === activeCategory.value
  const query = searchQuery.value.trim().toLowerCase()
  return matchesCategory && (!query || `${track.title} ${track.artist}`.toLowerCase().includes(query))
}))
const listTracks = computed(() => {
  if (activeView.value === 'liked') return likedSongs.value
  if (activeView.value === 'recent') return recentIds.value.map(id => tracks.find(track => track.id === id)).filter(Boolean)
  return filteredTracks.value
})
const viewMeta = computed(() => ({
  library: { eyebrow:'All in one place',title:'Your Library',description:'Every Rhythmo pick and song you added, arranged as a clean list.',emptyTitle:'Your library is empty',emptyText:'Add a YouTube song to start your collection.' },
  liked: { eyebrow:'Your favourites',title:'Liked Songs',description:'The tracks you keep coming back to.',emptyTitle:'No liked songs yet',emptyText:'Tap the heart on a song to save it here.' },
  recent: { eyebrow:'Listening history',title:'Recently Played',description:'Pick up where you left off on this device.',emptyTitle:'Nothing played yet',emptyText:'Play a song and it will appear here.' }
}[activeView.value] || {}))

function playTrack(track) {
  if (!track) return
  videoVisible.value = true
  videoMinimized.value = false
  currentIndex.value = tracks.findIndex(item => item.id === track.id)
  progress.value = 0
  playerError.value = ''
  recentIds.value = [track.id, ...recentIds.value.filter(id => id !== track.id)].slice(0, 20)
  localStorage.setItem('rhythmo-recent', JSON.stringify(recentIds.value))
  if (!playerReady.value) { pendingTrack = track; return }
  youtubePlayer.loadVideoById(track.videoId)
}
function togglePlay() {
  if (!playerReady.value) { pendingTrack = currentTrack.value; return }
  if (isPlaying.value) youtubePlayer.pauseVideo()
  else { videoVisible.value = true; youtubePlayer.playVideo() }
}
function toggleVideoSize() { videoMinimized.value = !videoMinimized.value }
function restoreVideo() { videoVisible.value = true; videoMinimized.value = false }
function seek(value) { youtubePlayer?.seekTo(Number(value), true); progress.value = Number(value) }
function setVolume(value) { volume.value = Number(value); youtubePlayer?.setVolume(volume.value * 100) }
function previousTrack() { playTrack(tracks[(currentIndex.value - 1 + tracks.length) % tracks.length]) }
function nextTrack() { playTrack(tracks[(currentIndex.value + 1) % tracks.length]) }
function toggleLike(track) {
  const index = likedSongs.value.findIndex(item => item.id === track.id)
  if (index >= 0) likedSongs.value.splice(index, 1)
  else likedSongs.value.push(track)
}
function toggleTheme() { theme.value = theme.value === 'dark' ? 'light' : 'dark' }
function navigate(view) { activeView.value = view; searchQuery.value = ''; activeCategory.value = 'All'; window.scrollTo({ top:0, behavior:'smooth' }) }
function extractYoutubeId(url) {
  try {
    const parsed = new URL(url)
    if (parsed.hostname === 'youtu.be') return parsed.pathname.slice(1).split('/')[0]
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/shorts/') || parsed.pathname.startsWith('/embed/')) return parsed.pathname.split('/')[2]
      return parsed.searchParams.get('v') || ''
    }
  } catch { return '' }
  return ''
}
function updatePreview() { previewVideoId.value = extractYoutubeId(songForm.url); formError.value = '' }
function openAddSong() { showAddSong.value = true; formError.value = ''; setTimeout(() => document.querySelector('.add-song-modal input')?.focus(), 0) }
function closeAddSong() { showAddSong.value = false }
function saveCustomTracks() { localStorage.setItem('rhythmo-custom-tracks', JSON.stringify(tracks.filter(track => track.custom))) }
function addCustomTrack() {
  const videoId = extractYoutubeId(songForm.url)
  if (!videoId || !/^[\w-]{11}$/.test(videoId)) { formError.value = 'Link YouTube tidak sah. Cuba salin URL video sekali lagi.'; return }
  if (tracks.some(track => track.videoId === videoId)) { formError.value = 'Lagu ini sudah ada dalam library.'; return }
  const track = { id: `custom-${Date.now()}`, title: songForm.title, artist: songForm.artist, category: songForm.category, color: 'linear-gradient(145deg,#ff7a55,#712cff)', art: songForm.artist.slice(0, 2).toUpperCase(), videoId, thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`, youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`, custom: true }
  tracks.push(track)
  saveCustomTracks()
  Object.assign(songForm, { url: '', title: '', artist: '', category: 'Pop' })
  previewVideoId.value = ''
  activeCategory.value = 'All'
  closeAddSong()
  playTrack(track)
}
function deleteCustomTrack(track) {
  if (!window.confirm(`Buang “${track.title}” daripada library?`)) return
  const index = tracks.findIndex(item => item.id === track.id)
  if (index < 0) return
  if (currentTrack.value.id === track.id) { currentIndex.value = 0; youtubePlayer?.cueVideoById(featuredTrack.videoId); isPlaying.value = false }
  tracks.splice(index, 1)
  saveCustomTracks()
  likedSongs.value = likedSongs.value.filter(item => item.id !== track.id)
}

function createYoutubePlayer() {
  youtubePlayer = new window.YT.Player('youtube-player', {
    width: '100%', height: '100%', videoId: featuredTrack.videoId,
    playerVars: { playsinline: 1, rel: 0, origin: window.location.origin },
    events: {
      onReady(event) {
        playerReady.value = true
        playerStatus.value = 'ready'
        event.target.setVolume(volume.value * 100)
        duration.value = event.target.getDuration() || 0
        if (pendingTrack) { const track = pendingTrack; pendingTrack = null; playTrack(track) }
      },
      onStateChange(event) {
        const state = event.data
        isPlaying.value = state === window.YT.PlayerState.PLAYING
        if (state === window.YT.PlayerState.PLAYING) playerStatus.value = 'playing'
        if (state === window.YT.PlayerState.PAUSED) playerStatus.value = 'paused'
        if (state === window.YT.PlayerState.CUED) playerStatus.value = 'ready'
        if (state === window.YT.PlayerState.ENDED) nextTrack()
        duration.value = youtubePlayer.getDuration() || 0
      },
      onError(event) {
        isPlaying.value = false
        playerStatus.value = 'error'
        playerError.value = event.data === 101 || event.data === 150 ? 'Pemilik video tidak membenarkan embed.' : 'Cuba lagu lain atau buka terus di YouTube.'
      }
    }
  })
}
function loadYoutubeApi() {
  if (window.YT?.Player) return createYoutubePlayer()
  const previousCallback = window.onYouTubeIframeAPIReady
  window.onYouTubeIframeAPIReady = () => { previousCallback?.(); createYoutubePlayer() }
  if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    document.head.appendChild(script)
  }
}

watch(theme, value => localStorage.setItem('rhythmo-theme', value))
watch(likedSongs, value => localStorage.setItem('rhythmo-likes', JSON.stringify(value.map(track => track.id))), { deep: true })
onMounted(() => {
  theme.value = localStorage.getItem('rhythmo-theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
  try {
    const savedCustom = JSON.parse(localStorage.getItem('rhythmo-custom-tracks') || '[]')
    if (Array.isArray(savedCustom)) tracks.push(...savedCustom.filter(track => track?.videoId && track?.title))
  } catch { localStorage.removeItem('rhythmo-custom-tracks') }
  try { recentIds.value = JSON.parse(localStorage.getItem('rhythmo-recent') || '[]') } catch { recentIds.value = [] }
  const savedLikes = JSON.parse(localStorage.getItem('rhythmo-likes') || '[]')
  likedSongs.value = tracks.filter(track => savedLikes.includes(track.id))
  loadYoutubeApi()
  progressTimer = window.setInterval(() => {
    if (!playerReady.value || !youtubePlayer?.getCurrentTime) return
    progress.value = youtubePlayer.getCurrentTime() || 0
    duration.value = youtubePlayer.getDuration() || 0
  }, 500)
})
onUnmounted(() => { window.clearInterval(progressTimer); youtubePlayer?.destroy() })
</script>
