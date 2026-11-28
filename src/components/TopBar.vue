<template>
  <header class="topbar" :class="{ scrolled }">
    <div class="mobile-brand"><span>R</span> Rhythmo</div>
    <label class="search-box">
      <span>⌕</span>
      <input :value="modelValue" @input="$emit('update:modelValue', $event.target.value)" type="search" placeholder="Search songs or artists" aria-label="Search songs or artists">
      <kbd>⌘ K</kbd>
    </label>
    <div class="top-actions">
      <button class="add-song-button" @click="$emit('add-song')"><span>＋</span> Add song</button>
      <button class="icon-button theme-toggle" @click="$emit('toggle-theme')" :aria-label="theme === 'dark' ? 'Use light mode' : 'Use dark mode'">
        {{ theme === 'dark' ? '☀' : '☾' }}
      </button>
      <div class="profile-wrap">
        <button class="profile" @click="toggleMenu" :aria-expanded="menuOpen" aria-label="Buka menu profil">
          <span class="avatar" :class="{ guest: !userName }">{{ initials }}</span>
          <span><b>{{ userName || 'Tetamu' }}</b><small>{{ userName ? 'Profil tempatan' : 'Klik untuk set nama' }}</small></span>
        </button>
        <div v-if="menuOpen" class="profile-menu" @keydown.esc="menuOpen = false">
          <form v-if="editing" class="name-edit" @submit.prevent="saveName">
            <input ref="nameInput" v-model.trim="draftName" maxlength="24" placeholder="Nama kamu" aria-label="Nama paparan" @keydown.esc.stop="editing = false">
            <button type="submit" aria-label="Simpan nama">✓</button>
          </form>
          <button v-else class="menu-item" @click="startEdit"><span>✎</span>{{ userName ? 'Tukar nama' : 'Set nama' }}</button>
          <button class="menu-item" @click="run('clear-history')"><span>↺</span>Padam sejarah</button>
        </div>
      </div>
    </div>
  </header>
</template>
<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
const props = defineProps({ modelValue: String, theme: String, userName: String })
const emit = defineEmits(['update:modelValue', 'toggle-theme', 'add-song', 'rename', 'clear-history'])
const menuOpen = ref(false)
const draftName = ref('')
const nameInput = ref(null)
const initials = computed(() => {
  const parts = (props.userName || '').split(/\s+/).filter(Boolean)
  if (!parts.length) return '👤'
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)).toUpperCase()
})
const editing = ref(false)
function toggleMenu() { menuOpen.value = !menuOpen.value; editing.value = false }
async function startEdit() { draftName.value = props.userName || ''; editing.value = true; await nextTick(); nameInput.value?.focus() }
function saveName() { emit('rename', draftName.value); editing.value = false; menuOpen.value = false }
function run(action) { menuOpen.value = false; emit(action) }
// composedPath() is captured when the click starts, so it still works if the clicked button was replaced (e.g. "Tukar nama" → input).
function onDocClick(e) { if (menuOpen.value && !e.composedPath().some(el => el.classList?.contains('profile-wrap'))) menuOpen.value = false }
const scrolled = ref(false)
function onScroll() { scrolled.value = window.scrollY > 8 }
onMounted(() => { document.addEventListener('click', onDocClick); window.addEventListener('scroll', onScroll, { passive: true }); onScroll() })
onUnmounted(() => { document.removeEventListener('click', onDocClick); window.removeEventListener('scroll', onScroll) })
</script>
