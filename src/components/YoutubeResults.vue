<template>
  <section class="yt-results">
    <!-- A YouTube song link was pasted into the search bar -->
    <div v-if="videoId" class="paste-card">
      <img :src="`https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`" alt="">
      <div class="paste-body">
        <span class="hero-kicker">Link lagu YouTube</span>
        <b>{{ info ? info.title : loading ? 'Membaca link…' : 'Video tidak dapat dibaca' }}</b>
        <small v-if="info">{{ info.artist }}</small>
        <small v-else-if="!loading">Video mungkin private, dipadam atau tidak membenarkan embed.</small>
      </div>
      <div v-if="info" class="paste-actions">
        <button class="primary-cta" @click="$emit('play-link')"><span>▶</span> Main</button>
        <button class="ghost-btn" @click="$emit('add-link')" :disabled="inLibrary">{{ inLibrary ? '✓ Dalam library' : '＋ Simpan' }}</button>
      </div>
    </div>

    <!-- A YouTube playlist link was pasted -->
    <div v-else-if="playlistId" class="paste-card">
      <div class="paste-icon">≡</div>
      <div class="paste-body">
        <span class="hero-kicker">Link playlist YouTube</span>
        <b>Import semua lagu dalam playlist ini?</b>
        <small>Sehingga 200 lagu akan ditambah ke library kamu.</small>
      </div>
      <div class="paste-actions"><button class="primary-cta" @click="$emit('import-link')"><span>⇩</span> Import</button></div>
    </div>

    <!-- Normal text search: point to YouTube -->
    <div v-else class="find-card">
      <div class="paste-icon">⌕</div>
      <div class="paste-body">
        <b>Nak lagu yang tiada dalam library?</b>
        <small>Cari di YouTube, salin link lagu atau playlist, kemudian tampal di search bar ini.</small>
      </div>
      <a class="ghost-btn" :href="`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`" target="_blank" rel="noreferrer">Cari “{{ query }}” di YouTube ↗</a>
    </div>
  </section>
</template>

<script setup>
defineProps(['query', 'videoId', 'playlistId', 'info', 'loading', 'inLibrary'])
defineEmits(['play-link', 'add-link', 'import-link'])
</script>
