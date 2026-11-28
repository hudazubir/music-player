<template>
  <div class="app-shell" :data-theme="theme">
    <div class="aurora" aria-hidden="true"><span></span><span></span><span></span></div>
    <Sidebar :liked-count="likedSongs.length" :recent-count="recentIds.length" :active="activeView" :playlists="playlists" :is-playing="isPlaying" @navigate="navigate" @add-song="openAddSong" />
    <main class="main-content">
      <TopBar v-model="searchQuery" :theme="theme" :user-name="userName" @toggle-theme="toggleTheme" @add-song="openAddSong" @rename="setUserName" @clear-history="clearHistory" />
      <template v-if="activeView === 'home'">
      <YoutubeResults v-if="isSearching" class="content-section" v-bind="ytProps" @play-link="playLink" @add-link="addLink" @import-link="importLink" />
      <section v-else class="hero">
        <div class="hero-copy">
          <span class="eyebrow">{{ greeting }}</span>
          <span class="hero-kicker">Lagu pilihan hari ini</span>
          <h1 :title="featuredTrack.title">{{ featuredTrack.title }}</h1>
          <p class="hero-meta"><b>{{ featuredTrack.artist }}</b><span>•</span>{{ featuredTrack.category }}</p>
          <div class="hero-actions">
            <button class="primary-cta" @click="playFeatured"><span>{{ isFeaturedPlaying ? 'Ⅱ' : '▶' }}</span> {{ isFeaturedPlaying ? 'Pause' : 'Play' }}</button>
            <button class="hero-icon" :class="{ liked: isFeaturedLiked }" @click="toggleLike(featuredTrack)" :aria-label="isFeaturedLiked ? 'Unlike' : 'Like'" :title="isFeaturedLiked ? 'Buang dari Liked songs' : 'Simpan ke Liked songs'">{{ isFeaturedLiked ? '♥' : '♡' }}</button>
            <button class="hero-icon" @click="featuredOffset++" aria-label="Pilih lagu lain" title="Tunjuk lagu pilihan lain">⟳</button>
          </div>
        </div>
        <button class="hero-art" :aria-label="`Play ${featuredTrack.title}`" @click="playFeatured">
          <span class="orb orb-one"></span><span class="orb orb-two"></span>
          <span class="vinyl" :class="{ spinning: isPlaying }"><img :src="featuredTrack.thumbnail" alt=""><i></i></span>
          <span class="hero-sleeve"><img :src="featuredTrack.thumbnail" alt=""></span>
          <span class="hero-label"><b>{{ featuredTrack.title }}</b><small>{{ featuredTrack.artist }}</small></span>
        </button>
      </section>
      <section v-if="!isSearching || filteredTracks.length" class="content-section">
        <div class="section-heading">
          <div><span class="eyebrow">{{ isSearching ? 'Dalam library kamu' : 'Pilihan untuk kamu' }}</span><h2>{{ isSearching ? 'Lagu tersimpan' : 'Find your frequency' }}</h2></div>
          <span class="result-count">{{ filteredTracks.length }} tracks</span>
        </div>
        <CategoryPills :categories="categories" :active="activeCategory" @select="activeCategory = $event" />
        <SongGrid :tracks="filteredTracks" :liked-songs="likedSongs" :current-track="currentTrack" :is-playing="isPlaying" @play="t => playTrack(t, filteredTracks)" @like="toggleLike" @delete="deleteCustomTrack" />
      </section>
      </template>
      <template v-else-if="activeView === 'discover'">
        <section class="page-content">
          <div class="page-title"><span class="eyebrow">Explore new sounds</span><h1>Discover</h1><p>Browse the whole collection by mood and genre, or search any song on YouTube.</p></div>
          <YoutubeResults v-if="isSearching" class="discover-yt" v-bind="ytProps" @play-link="playLink" @add-link="addLink" @import-link="importLink" />
          <CategoryPills :categories="categories" :active="activeCategory" @select="activeCategory = $event" />
          <SongGrid :tracks="filteredTracks" :liked-songs="likedSongs" :current-track="currentTrack" :is-playing="isPlaying" @play="t => playTrack(t, filteredTracks)" @like="toggleLike" @delete="deleteCustomTrack" />
        </section>
      </template>
      <template v-else>
        <section class="page-content library-page">
          <div class="library-title-row"><div class="page-title"><span class="eyebrow">{{ viewMeta.eyebrow }}</span><h1>{{ viewMeta.title }}</h1><p>{{ viewMeta.description }}</p></div><button v-if="activeView === 'library'" class="primary-cta" @click="openAddSong">＋ Add song</button></div>
          <div class="list-toolbar"><span>{{ listTracks.length }} songs</span><button @click="playTrack(listTracks[0], listTracks)" :disabled="!listTracks.length">▶ Play all</button></div>
          <TrackList :tracks="listTracks" :liked-songs="likedSongs" :current-track="currentTrack" :is-playing="isPlaying" :empty-title="viewMeta.emptyTitle" :empty-text="viewMeta.emptyText" @play="t => playTrack(t, listTracks)" @like="toggleLike" @delete="deleteCustomTrack" />
        </section>
      </template>
    </main>

    <div v-if="showAddSong" class="modal-backdrop" @click.self="closeAddSong">
      <form class="add-song-modal" @submit.prevent="addMode === 'single' ? addCustomTrack() : importPlaylist()">
        <div class="modal-head"><div><span class="eyebrow">Your library</span><h2>{{ addMode === 'single' ? 'Add a YouTube song' : 'Import YouTube playlist' }}</h2></div><button type="button" @click="closeAddSong" aria-label="Close">×</button></div>
        <div class="mode-tabs" role="tablist"><button type="button" :class="{ active: addMode === 'single' }" @click="addMode = 'single'; formError = ''">Satu lagu</button><button type="button" :class="{ active: addMode === 'playlist' }" @click="addMode = 'playlist'; formError = ''">Import playlist</button></div>
        <template v-if="addMode === 'single'">
          <p class="modal-intro">Tampal link video YouTube. Lagu ini hanya disimpan pada browser dan peranti ini.</p>
          <label><span>YouTube URL</span><input v-model.trim="songForm.url" @input="updatePreview" type="url" placeholder="https://youtube.com/watch?v=..." required></label>
          <div v-if="previewVideoId" class="song-preview"><img :src="`https://i.ytimg.com/vi/${previewVideoId}/mqdefault.jpg`" alt="YouTube video preview"><span>{{ previewNote }}</span></div>
          <div class="form-row">
            <label><span>Song title</span><input v-model.trim="songForm.title" placeholder="Contoh: Pulang" maxlength="70" required></label>
            <label><span>Artist</span><input v-model.trim="songForm.artist" placeholder="Nama artis" maxlength="60" required></label>
          </div>
          <label><span>Category</span><select v-model="songForm.category"><option v-for="cat in addableCategories" :key="cat">{{ cat }}</option></select></label>
        </template>
        <template v-else>
          <p class="modal-intro">Tampal link playlist YouTube yang public atau unlisted. Semua lagu dalamnya, sehingga 200, akan dimasukkan ke library. Tak perlu API key.</p>
          <label><span>Playlist URL</span><input v-model.trim="playlistForm.url" type="url" placeholder="https://youtube.com/playlist?list=..." required></label>
          <label><span>Category</span><select v-model="playlistForm.category"><option v-for="cat in addableCategories" :key="cat">{{ cat }}</option></select></label>
        </template>
        <p v-if="formError" class="form-error">{{ formError }}</p>
        <div class="modal-actions"><button type="button" @click="closeAddSong">Cancel</button><button class="save-song" type="submit" :disabled="importing">{{ addMode === 'single' ? '＋ Add to library' : importing ? importProgress || 'Membaca playlist…' : '⇩ Import lagu' }}</button></div>
      </form>
    </div>

    <aside class="video-dock" :class="{ visible: videoVisible && (playerReady || playerStatus === 'loading'), compact: videoMinimized }" aria-label="YouTube video player">
      <div class="video-dock-head"><span><i></i> {{ playerStatusText }}</span><div><a :href="currentTrack.youtubeUrl" target="_blank" rel="noreferrer">YouTube ↗</a><button class="minimize-video" @click="toggleVideo" aria-label="Hide video" title="Sorok video">×</button></div></div>
      <div id="youtube-player"></div>
      <div v-if="playerError" class="player-error"><b>Video tak dapat dimainkan</b><span>{{ playerError }}</span><button @click="nextTrack">Main lagu seterusnya</button></div>
    </aside>

    <PlayerBar :track="currentTrack" :is-playing="isPlaying" :progress="progress" :duration="duration" :volume="volume" :is-liked="isCurrentLiked" :video-visible="videoVisible" @toggle="togglePlay" @seek="seek" @previous="previousTrack" @next="nextTrack" @volume="setVolume" @like="toggleLike(currentTrack)" @show-video="toggleVideo" />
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
import YoutubeResults from './components/YoutubeResults.vue'
import { extractVideoId, extractPlaylistId, fetchVideoInfo, fetchPlaylistIds, fetchManyInfo, toTrack } from './youtube.js'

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
const userName = ref('')
const greeting = computed(() => {
  const h = new Date().getHours()
  const part = h < 12 ? 'Selamat pagi' : h < 15 ? 'Selamat tengah hari' : h < 19 ? 'Selamat petang' : 'Selamat malam'
  return userName.value ? `${part}, ${userName.value}` : part
})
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
const addMode = ref('single')
const playlistForm = reactive({ url: '', category: 'Pop' })
const importing = ref(false)
const importProgress = ref('')
const previewNote = ref('')
const linkInfo = ref(null)
const linkLoading = ref(false)
const queue = ref([])
let linkSeq = 0
const songForm = reactive({ url: '', title: '', artist: '', category: 'Pop' })
let youtubePlayer = null
let progressTimer = null
let pendingTrack = null

const featuredOffset = ref(0)
const featuredTrack = computed(() => {
  const pool = tracks.filter(t => !t.external)
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000)
  return pool[(day + featuredOffset.value) % pool.length] || tracks[0]
})
const isFeaturedPlaying = computed(() => isPlaying.value && currentTrack.value?.id === featuredTrack.value.id)
const isFeaturedLiked = computed(() => likedSongs.value.some(t => t.id === featuredTrack.value.id))
function playFeatured() {
  if (currentTrack.value?.id === featuredTrack.value.id && playerReady.value) togglePlay()
  else playTrack(featuredTrack.value, filteredTracks.value)
}
const currentTrack = computed(() => tracks[currentIndex.value])
const isCurrentLiked = computed(() => likedSongs.value.some(track => track.id === currentTrack.value.id))
const playerStatusText = computed(() => ({ loading: 'Menyediakan player', ready: 'Sedia dimainkan', playing: 'Sedang dimainkan', paused: 'Dijeda', error: 'Playback error' }[playerStatus.value]))
const isSearching = computed(() => searchQuery.value.trim().length >= 2 && ['home', 'discover'].includes(activeView.value))
const pastedVideoId = computed(() => { const id = extractVideoId(searchQuery.value.trim()); return /^[\w-]{11}$/.test(id) ? id : '' })
const pastedPlaylistId = computed(() => pastedVideoId.value ? '' : extractPlaylistId(searchQuery.value.trim()))
const ytProps = computed(() => ({ query: searchQuery.value.trim(), videoId: pastedVideoId.value, playlistId: pastedPlaylistId.value, info: linkInfo.value, loading: linkLoading.value, inLibrary: tracks.some(t => t.videoId === pastedVideoId.value && !t.external) }))
const filteredTracks = computed(() => tracks.filter(track => {
  if (track.external) return false
  const matchesCategory = activeCategory.value === 'All' || track.category === activeCategory.value
  const query = searchQuery.value.trim().toLowerCase()
  return matchesCategory && (!query || `${track.title} ${track.artist}`.toLowerCase().includes(query))
}))
const playlistDefs = [
  { id: 'playlist:custom', title: 'Ditambah oleh kamu', match: t => t.custom, description: 'Lagu dan playlist YouTube yang kamu tambah sendiri.' },
  ...['Pop', 'Chill', 'Indie', 'Ballad', 'International'].map(cat => ({ id: `playlist:${cat}`, title: `${cat} Mix`, match: t => t.category === cat, description: `Semua lagu ${cat} dalam library kamu.` }))
]
const playlists = computed(() => playlistDefs.map(def => {
  const list = tracks.filter(t => !t.external && def.match(t))
  return { id: def.id, title: def.title, count: list.length, covers: list.slice(0, 4).map(t => t.thumbnail), hasCurrent: list.some(t => t.id === currentTrack.value?.id) }
}).filter(list => list.count))
const listTracks = computed(() => {
  const def = playlistDefs.find(d => d.id === activeView.value)
  if (def) return tracks.filter(t => !t.external && def.match(t))
  if (activeView.value === 'liked') return likedSongs.value
  if (activeView.value === 'recent') return recentIds.value.map(id => tracks.find(track => track.id === id)).filter(Boolean)
  return filteredTracks.value
})
const viewMeta = computed(() => ({
  library: { eyebrow:'All in one place',title:'Your Library',description:'Every Rhythmo pick and song you added, arranged as a clean list.',emptyTitle:'Your library is empty',emptyText:'Add a YouTube song to start your collection.' },
  liked: { eyebrow:'Your favourites',title:'Liked Songs',description:'The tracks you keep coming back to.',emptyTitle:'No liked songs yet',emptyText:'Tap the heart on a song to save it here.' },
  recent: { eyebrow:'Listening history',title:'Recently Played',description:'Pick up where you left off on this device.',emptyTitle:'Nothing played yet',emptyText:'Play a song and it will appear here.' }
}[activeView.value] || (() => {
  const def = playlistDefs.find(d => d.id === activeView.value)
  return def ? { eyebrow: 'Playlist', title: def.title, description: def.description, emptyTitle: 'Playlist ini kosong', emptyText: 'Tambah lagu untuk mengisinya.' } : {}
})()))

function ensureTrack(track) {
  const existing = tracks.find(item => item.id === track.id || item.videoId === track.videoId)
  if (existing) return existing
  tracks.push({ ...track })
  return tracks[tracks.length - 1]
}
function saveExternalTracks() {
  const keep = new Set([...likedSongs.value.map(t => t.id), ...recentIds.value])
  try { localStorage.setItem('rhythmo-external-tracks', JSON.stringify(tracks.filter(t => t.external && keep.has(t.id)))) } catch {}
}
function playTrack(input, context) {
  if (!input) return
  const track = ensureTrack(input)
  if (context?.length) queue.value = context.map(item => ensureTrack(item).id)
  else if (!queue.value.includes(track.id)) queue.value = []
  currentIndex.value = tracks.indexOf(track)
  progress.value = 0
  playerError.value = ''
  recentIds.value = [track.id, ...recentIds.value.filter(id => id !== track.id)].slice(0, 20)
  localStorage.setItem('rhythmo-recent', JSON.stringify(recentIds.value))
  saveExternalTracks()
  if (!playerReady.value) { pendingTrack = track; return }
  youtubePlayer.loadVideoById(track.videoId)
}
function togglePlay() {
  if (!playerReady.value) { pendingTrack = currentTrack.value; return }
  if (isPlaying.value) youtubePlayer.pauseVideo()
  else youtubePlayer.playVideo()
}
function toggleVideo() { videoVisible.value = !videoVisible.value; videoMinimized.value = false }
function seek(value) { youtubePlayer?.seekTo(Number(value), true); progress.value = Number(value) }
function setVolume(value) { volume.value = Number(value); youtubePlayer?.setVolume(volume.value * 100) }
function stepTrack(step) {
  const list = queue.value.length ? queue.value.map(id => tracks.find(t => t.id === id)).filter(Boolean) : tracks.filter(t => !t.external)
  if (!list.length) return
  const index = list.findIndex(t => t.id === currentTrack.value.id)
  playTrack(list[(index + step + list.length) % list.length])
}
function previousTrack() { stepTrack(-1) }
function nextTrack() { stepTrack(1) }
function toggleLike(input) {
  const track = ensureTrack(input)
  const index = likedSongs.value.findIndex(item => item.id === track.id)
  if (index >= 0) likedSongs.value.splice(index, 1)
  else likedSongs.value.push(track)
  saveExternalTracks()
}
function linkTrack() {
  return linkInfo.value && toTrack(pastedVideoId.value, linkInfo.value.title, linkInfo.value.artist, { external: true })
}
function playLink() { const track = linkTrack(); if (track) playTrack(track) }
function addLink() {
  const track = linkTrack()
  if (!track) return
  const existing = tracks.find(t => t.videoId === track.videoId)
  if (existing) Object.assign(existing, { external: false, custom: true })
  else tracks.push({ ...track, external: false, custom: true })
  saveCustomTracks()
  saveExternalTracks()
}
function importLink() {
  Object.assign(playlistForm, { url: searchQuery.value.trim() })
  showAddSong.value = true
  addMode.value = 'playlist'
  formError.value = ''
}
async function importPlaylist() {
  const playlistId = extractPlaylistId(playlistForm.url)
  if (!playlistId) { formError.value = 'Link playlist tidak sah. Pastikan ada “list=” dalam URL.'; return }
  importing.value = true
  importProgress.value = ''
  formError.value = ''
  try {
    const ids = (await fetchPlaylistIds(playlistId)).slice(0, 200)
    const fresh = ids.filter(id => !tracks.some(t => t.videoId === id && !t.external))
    if (!fresh.length) { formError.value = ids.length ? 'Semua lagu dalam playlist ini sudah ada dalam library.' : 'Playlist ini kosong.'; return }
    const items = await fetchManyInfo(fresh, (done, total) => { importProgress.value = `Mengimport ${done}/${total}…` })
    for (const item of items) {
      const existing = tracks.find(t => t.videoId === item.videoId)
      if (existing) Object.assign(existing, { external: false, custom: true, category: playlistForm.category })
      else tracks.push(toTrack(item.videoId, item.title, item.artist, { custom: true, category: playlistForm.category }))
    }
    saveCustomTracks()
    saveExternalTracks()
    if (!items.length) { formError.value = 'Lagu dalam playlist ini tidak membenarkan dimainkan di luar YouTube.'; return }
    const skipped = fresh.length - items.length
    playlistForm.url = ''
    closeAddSong()
    navigate('library')
    window.setTimeout(() => window.alert(`${items.length} lagu berjaya diimport ke library ✓${skipped ? `\n${skipped} lagu dilangkau (private atau tidak boleh di-embed).` : ''}`), 50)
  } catch (error) {
    formError.value = error.message
  } finally { importing.value = false; importProgress.value = '' }
}
function setUserName(name) {
  userName.value = (name || '').slice(0, 24)
  try { userName.value ? localStorage.setItem('rhythmo-name', userName.value) : localStorage.removeItem('rhythmo-name') } catch {}
}
function clearHistory() {
  if (!recentIds.value.length) return window.alert('Sejarah sudah kosong.')
  if (!window.confirm('Padam senarai Recently played? Lagu dalam library dan Liked songs tidak terjejas.')) return
  recentIds.value = []
  try { localStorage.removeItem('rhythmo-recent') } catch {}
  saveExternalTracks()
  if (activeView.value === 'recent') window.scrollTo({ top: 0 })
}
function toggleTheme() { theme.value = theme.value === 'dark' ? 'light' : 'dark' }
function navigate(view) { activeView.value = view; searchQuery.value = ''; activeCategory.value = 'All'; window.scrollTo({ top:0, behavior:'smooth' }) }
async function updatePreview() {
  const id = extractVideoId(songForm.url)
  previewVideoId.value = id
  formError.value = ''
  if (!/^[\w-]{11}$/.test(id)) return
  previewNote.value = 'Membaca maklumat video…'
  const info = await fetchVideoInfo(id)
  if (previewVideoId.value !== id) return
  if (!info) { previewNote.value = 'Video dijumpai, tetapi mungkin tidak boleh dimainkan di luar YouTube.'; return }
  songForm.title ||= info.title.slice(0, 70)
  songForm.artist ||= info.artist.slice(0, 60)
  previewNote.value = 'Tajuk & artis diisi automatik ✓'
}
function openAddSong() { showAddSong.value = true; addMode.value = 'single'; formError.value = ''; setTimeout(() => document.querySelector('.add-song-modal input')?.focus(), 0) }
function closeAddSong() { showAddSong.value = false }
function saveCustomTracks() { localStorage.setItem('rhythmo-custom-tracks', JSON.stringify(tracks.filter(track => track.custom))) }
function addCustomTrack() {
  const videoId = extractVideoId(songForm.url)
  if (!videoId || !/^[\w-]{11}$/.test(videoId)) { formError.value = 'Link YouTube tidak sah. Cuba salin URL video sekali lagi.'; return }
  const existing = tracks.find(track => track.videoId === videoId)
  if (existing && !existing.external) { formError.value = 'Lagu ini sudah ada dalam library.'; return }
  if (existing) { likedSongs.value = likedSongs.value.filter(t => t.id !== existing.id); tracks.splice(tracks.indexOf(existing), 1) }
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
  const removingCurrent = currentTrack.value.id === track.id
  const currentId = currentTrack.value.id
  tracks.splice(index, 1)
  if (removingCurrent) { currentIndex.value = Math.max(0, tracks.indexOf(featuredTrack.value)); youtubePlayer?.cueVideoById(featuredTrack.value.videoId); isPlaying.value = false }
  else currentIndex.value = tracks.findIndex(t => t.id === currentId)
  saveCustomTracks()
  likedSongs.value = likedSongs.value.filter(item => item.id !== track.id)
}

function createYoutubePlayer() {
  youtubePlayer = new window.YT.Player('youtube-player', {
    width: '100%', height: '100%', videoId: featuredTrack.value.videoId,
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
        if (state === window.YT.PlayerState.PLAYING) {
          playerStatus.value = 'playing'
          if (youtubePlayer.isMuted?.()) youtubePlayer.unMute()
          youtubePlayer.setVolume(volume.value * 100)
        }
        if (state === window.YT.PlayerState.PAUSED) playerStatus.value = 'paused'
        if (state === window.YT.PlayerState.CUED) playerStatus.value = 'ready'
        if (state === window.YT.PlayerState.ENDED) nextTrack()
        duration.value = youtubePlayer.getDuration() || 0
      },
      onError(event) {
        isPlaying.value = false
        playerStatus.value = 'error'
        videoVisible.value = true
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

watch(pastedVideoId, async id => {
  const seq = ++linkSeq
  linkInfo.value = null
  linkLoading.value = !!id
  if (!id) return
  const info = await fetchVideoInfo(id)
  if (seq === linkSeq) { linkInfo.value = info; linkLoading.value = false }
})
watch(theme, value => { localStorage.setItem('rhythmo-theme', value); document.documentElement.dataset.theme = value })
watch(likedSongs, value => localStorage.setItem('rhythmo-likes', JSON.stringify(value.map(track => track.id))), { deep: true })
onMounted(() => {
  try { userName.value = localStorage.getItem('rhythmo-name') || '' } catch {}
  theme.value = localStorage.getItem('rhythmo-theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
  document.documentElement.dataset.theme = theme.value
  try {
    const savedCustom = JSON.parse(localStorage.getItem('rhythmo-custom-tracks') || '[]')
    if (Array.isArray(savedCustom)) tracks.push(...savedCustom.filter(track => track?.videoId && track?.title))
  } catch { localStorage.removeItem('rhythmo-custom-tracks') }
  try {
    const savedExternal = JSON.parse(localStorage.getItem('rhythmo-external-tracks') || '[]')
    if (Array.isArray(savedExternal)) savedExternal.forEach(track => { if (track?.videoId && !tracks.some(t => t.videoId === track.videoId)) tracks.push(track) })
  } catch {}
  try { recentIds.value = JSON.parse(localStorage.getItem('rhythmo-recent') || '[]') } catch { recentIds.value = [] }
  const savedLikes = JSON.parse(localStorage.getItem('rhythmo-likes') || '[]')
  likedSongs.value = tracks.filter(track => savedLikes.includes(track.id))
  currentIndex.value = Math.max(0, tracks.indexOf(featuredTrack.value))
  loadYoutubeApi()
  progressTimer = window.setInterval(() => {
    if (!playerReady.value || !youtubePlayer?.getCurrentTime) return
    progress.value = youtubePlayer.getCurrentTime() || 0
    duration.value = youtubePlayer.getDuration() || 0
  }, 500)
})
onUnmounted(() => { window.clearInterval(progressTimer); youtubePlayer?.destroy() })
</script>
