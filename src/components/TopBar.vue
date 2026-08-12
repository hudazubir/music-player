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
      <button class="profile" aria-label="Open profile"><span class="avatar">NH</span><span><b>nurhuda</b><small>Premium</small></span></button>
    </div>
  </header>
</template>
<script setup>
defineProps({ modelValue: String, theme: String })
defineEmits(['update:modelValue', 'toggle-theme', 'add-song'])
</script>
