// src/utils/mediaType.js

const VIDEO_EXTENSIONS = ['mp4', 'mov', 'webm', 'avi', 'mkv', 'm4v', '3gp', 'ogg', 'ogv']

export function isVideoUrl(url = '') {
  const clean = String(url || '').split('?')[0].split('#')[0]
  const match = clean.match(/\.([a-zA-Z0-9]{2,5})$/)
  const ext = match ? match[1].toLowerCase() : ''
  return VIDEO_EXTENSIONS.includes(ext)
}

export function isVideoItem(item) {
  if (!item) return false
  if (typeof item.mimetype === 'string' && item.mimetype.startsWith('video/')) return true
  const url = item.url || item.base64 || item.src || ''
  return isVideoUrl(url)
}
