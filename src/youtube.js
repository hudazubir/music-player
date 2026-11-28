// Keyless YouTube helpers: titles via YouTube oEmbed, playlist contents via the IFrame player.
const decode = text => { const el = document.createElement('textarea'); el.innerHTML = text; return el.value }
const clean = text => text
  .replace(/\s*[([【][^)\]】]*(official|lyric|video|audio|mv|m\/v|hd|4k|visuali[sz]er|live)[^)\]】]*[)\]】]/gi, '')
  .replace(/\s*\|.*$/, '')
  .replace(/\s+(official\s+)?(music\s+)?video\s*$/i, '')
  .trim()

// Turn "Artist - Song (Official Video)" + channel name into { title, artist }.
export function parseTitle(rawTitle, channel = '') {
  const title = clean(decode(rawTitle))
  const channelName = decode(channel).replace(/\s*-\s*Topic$/i, '').replace(/VEVO$/i, '').trim()
  const parts = title.split(/\s+[-–—]\s+/)
  if (parts.length >= 2) return { artist: parts[0].trim(), title: parts.slice(1).join(' - ').trim() }
  return { title, artist: channelName || 'YouTube' }
}

export function toTrack(videoId, title, artist, extra = {}) {
  return {
    id: `yt-${videoId}`, videoId, title, artist,
    category: 'Pop', art: artist.slice(0, 2).toUpperCase(),
    color: 'linear-gradient(145deg,#1db954,#0d3d22)',
    thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
    ...extra
  }
}

export function extractVideoId(url) {
  try {
    const parsed = new URL(url)
    if (parsed.hostname === 'youtu.be') return parsed.pathname.slice(1).split('/')[0]
    if (parsed.hostname.includes('youtube.com')) {
      if (/^\/(shorts|embed|live)\//.test(parsed.pathname)) return parsed.pathname.split('/')[2]
      return parsed.searchParams.get('v') || ''
    }
  } catch { return '' }
  return ''
}
export function extractPlaylistId(url) {
  try {
    const parsed = new URL(url)
    return parsed.hostname.includes('youtu') ? parsed.searchParams.get('list') || '' : ''
  } catch { return '' }
}

// Title + channel for one video. Returns null if the video is private, removed or not embeddable.
export async function fetchVideoInfo(videoId) {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}`)
    if (!res.ok) return null
    const data = await res.json()
    return parseTitle(data.title || '', data.author_name || '')
  } catch { return null }
}

// Read the video IDs of a public playlist using a temporary hidden YouTube player.
export function fetchPlaylistIds(playlistId, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    if (!window.YT?.Player) return reject(new Error('Player YouTube belum sedia. Cuba lagi sebentar.'))
    const host = document.createElement('div')
    host.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;height:200px'
    const mount = document.createElement('div')
    host.appendChild(mount)
    document.body.appendChild(host)
    let player, poll, done = false
    const finish = (err, ids) => {
      if (done) return
      done = true
      clearInterval(poll); clearTimeout(timer)
      try { player?.destroy() } catch {}
      host.remove()
      err ? reject(err) : resolve(ids)
    }
    const timer = setTimeout(() => finish(new Error('Playlist tidak dapat dibaca. Pastikan ia public atau unlisted.')), timeoutMs)
    player = new window.YT.Player(mount, {
      width: 200, height: 200,
      playerVars: { listType: 'playlist', list: playlistId, autoplay: 0, mute: 1 },
      events: {
        onReady() { poll = setInterval(() => { const ids = player.getPlaylist?.(); if (ids?.length) finish(null, [...new Set(ids)]) }, 400) },
        onError() { finish(new Error('Playlist tidak dijumpai atau ia private.')) }
      }
    })
  })
}

// Fetch titles for many videos, a few at a time. Unavailable videos are skipped.
export async function fetchManyInfo(videoIds, onProgress, concurrency = 6) {
  const results = new Array(videoIds.length)
  let next = 0, done = 0
  async function worker() {
    while (next < videoIds.length) {
      const i = next++
      results[i] = await fetchVideoInfo(videoIds[i])
      onProgress?.(++done, videoIds.length)
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, videoIds.length) }, worker))
  return videoIds.map((videoId, i) => results[i] && { videoId, ...results[i] }).filter(Boolean)
}
