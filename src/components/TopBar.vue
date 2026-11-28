<template>
  <header class="topbar">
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
          <form @submit.prevent="saveName">
            <label for="profile-name">Nama paparan</label>
            <div class="name-row"><input id="profile-name" ref="nameInput" v-model.trim="draftName" maxlength="24" placeholder="Nama kamu"><button type="submit">Simpan</button></div>
          </form>
          <p class="menu-note">Tiada login: nama, lagu dan playlist disimpan dalam browser ini sahaja.</p>
          <button class="menu-item danger" @click="run('clear-data')">⌫ Padam semua data</button>
        </div>
      </div>
    </div>
  </header>
</template>
<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
const props = defineProps({ modelValue: String, theme: String, userName: String })
const emit = defineEmits(['update:modelValue', 'toggle-theme', 'add-song', 'rename', 'clear-data'])
const menuOpen = ref(false)
const draftName = ref('')
const nameInput = ref(null)
const initials = computed(() => {
  const parts = (props.userName || '').split(/\s+/).filter(Boolean)
  if (!parts.length) return '👤'
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)).toUpperCase()
})
async function toggleMenu() {
  menuOpen.value = !menuOpen.value
  if (menuOpen.value) { draftName.value = props.userName || ''; await nextTick(); nameInput.value?.focus() }
}
function saveName() { emit('rename', draftName.value); menuOpen.value = false }
function run(action) { menuOpen.value = false; emit(action) }
function onDocClick(e) { if (menuOpen.value && !e.target.closest?.('.profile-wrap')) menuOpen.value = false }
onMounted(() => document.addEventListener('click', onDocClick))
onUnmounted(() => document.removeEventListener('click', onDocClick))
</script>
