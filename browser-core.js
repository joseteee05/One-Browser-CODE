'use strict'

const path = require('node:path')
const { fileURLToPath, pathToFileURL } = require('node:url')

const engines = Object.freeze({
  Google: 'https://www.google.com/search?q=%s',
  DuckDuckGo: 'https://duckduckgo.com/?q=%s',
  Bing: 'https://www.bing.com/search?q=%s',
  'Brave Search': 'https://search.brave.com/search?q=%s',
  Ecosia: 'https://www.ecosia.org/search?q=%s',
  Yahoo: 'https://search.yahoo.com/search?p=%s'
})
const localEngine = 'One Search'
const routes = new Set(['home', 'newtab', 'news', 'bookmarks', 'history', 'reading-list',
  'downloads', 'spaces', 'sessions', 'settings', 'shield', 'about', 'version', 'help', 'profiles', 'passwords', 'extensions', 'clear-data', 'tasks', 'toolbox', 'widgets', 'calendar', 'search', 'updates'])
const { defaultShortcutIds } = require('./ui/app-catalog')
const priorShortcuts = [
  { id: 'ione', title: 'iOne', url: 'one://about', icon: 'ione' },
  { id: 'youtube', title: 'YouTube', url: 'https://www.youtube.com/', icon: 'youtube' },
  { id: 'github', title: 'GitHub', url: 'https://github.com/', icon: 'github' },
  { id: 'x', title: 'X', url: 'https://x.com/', icon: 'x' },
  { id: 'reddit', title: 'Reddit', url: 'https://www.reddit.com/', icon: 'reddit' },
  { id: 'wikipedia', title: 'Wikipedia', url: 'https://es.wikipedia.org/', icon: 'wikipedia' },
  { id: 'spotify', title: 'Spotify', url: 'https://open.spotify.com/', icon: 'spotify' },
  { id: 'netflix', title: 'Netflix', url: 'https://www.netflix.com/', icon: 'netflix' },
  { id: 'amazon', title: 'Amazon', url: 'https://www.amazon.es/', icon: 'amazon' },
  { id: 'gemini', title: 'Gemini', url: 'https://gemini.google.com/', icon: 'googlegemini' },
  { id: 'instagram', title: 'Instagram', url: 'https://www.instagram.com/', icon: 'instagram' },
  { id: 'tiktok', title: 'TikTok', url: 'https://www.tiktok.com/', icon: 'tiktok' },
  { id: 'gmail', title: 'Gmail', url: 'https://mail.google.com/', icon: 'gmail' },
  { id: 'drive', title: 'Drive', url: 'https://drive.google.com/', icon: 'drive' }
]
const defaultsShortcuts = defaultShortcutIds.map(id => priorShortcuts.find(item => item.id === id))

function usesDefaultShortcuts(shortcuts) {
  const older = priorShortcuts.filter(item => !['gmail', 'drive'].includes(item.id))
  return [priorShortcuts, older].some(previous =>
    shortcuts.length === previous.length && previous.every((item, index) =>
      item.id === shortcuts[index]?.id && item.title === shortcuts[index].title &&
      item.url === shortcuts[index].url && item.icon === shortcuts[index].icon))
}

const trackers = ['doubleclick.net', 'googlesyndication.com', 'google-analytics.com',
  'scorecardresearch.com', 'adnxs.com', 'taboola.com', 'outbrain.com', 'adsrvr.org',
  'criteo.com', 'criteo.net', 'quantserve.com', 'hotjar.com']

function httpURL(input) {
  try {
    const url = new URL(input)
    if (['http:', 'https:'].includes(url.protocol) && !url.username && !url.password) {
      return url
    }
  } catch {}
  return null
}

function systemOpenTarget(input) {
  if (typeof input !== 'string' || input.length > 8192) return null
  const web = httpURL(input)
  if (web) return { url: web.href }
  let file = input
  try {
    if (/^file:/i.test(input)) file = fileURLToPath(input)
  } catch {
    return null
  }
  if (!path.isAbsolute(file) || !/\.(?:html?|pdf)$/i.test(file) || file.includes('\0')) return null
  if (process.platform === 'win32' && (!/^[a-z]:[\\/]/i.test(file) || file.slice(2).includes(':'))) return null
  return { url: pathToFileURL(file).href, file }
}

function navigationTarget(value, engine) {
  const input = String(value ?? '').trim().slice(0, 8192)
  if (!input) return { route: 'home' }
  const internal = /^one:\/\/([a-z-]+)\/?$/i.exec(input)
  if (internal && routes.has(internal[1].toLowerCase())) {
    return { route: internal[1].toLowerCase() }
  }
  const direct = httpURL(input)
  if (direct) return { url: direct.href }
  const host = /^(?:localhost|(?:[^\s./:@]+\.)+[^\s./:@]+|\[[\da-f:]+\])(?::\d+)?(?:[/?#][^\s]*)?$/i
  if (host.test(input)) {
    const lower = input.toLowerCase()
    const local = /^(localhost|127\.0\.0\.1|\[::1\])(?=[:/?#]|$)/.test(lower)
    const url = httpURL((local ? 'http://' : 'https://') + input)
    if (url) return { url: url.href }
  }
  if (/^[\w+.-]+:\/\/|^(?:javascript|data|file|blob|about|chrome|mailto):/i.test(input)) {
    return { error: 'Esta dirección o protocolo no se admite.' }
  }
  if (engine === localEngine) return { route: 'search', query: searchQuery(input) }
  return { url: webSearchURL(input, engine) }
}

function searchQuery(input) {
  return typeof input === 'string' ? input.trim().slice(0, 512).trimEnd() : ''
}

function webSearchURL(query, engine) {
  const template = Object.hasOwn(engines, engine) ? engines[engine] : engines.DuckDuckGo
  return template.replace('%s', encodeURIComponent(query.toWellFormed()))
}

function localSearch(query, sources, limit = 40) {
  const fold = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es')
  const phrase = fold(searchQuery(query)).replace(/\s+/g, ' ')
  if (!phrase) return []
  const terms = [...new Set(phrase.split(' '))]
  const results = new Map()
  for (const { kind, entries, weight } of sources) {
    for (const entry of entries) {
      const url = httpURL(entry.url)
      if (!url) continue
      const title = typeof entry.title === 'string' && entry.title.trim() ? entry.title : url.hostname
      const label = fold(title)
      let address = url.href
      try { address = decodeURI(address) } catch {}
      address = fold(address)
      if (!terms.every(term => label.includes(term) || address.includes(term))) continue
      const relevance = (label === phrase ? 24 : label.startsWith(phrase) ? 16 : label.includes(phrase) ? 10 : 0) +
        terms.filter(term => label.includes(term)).length * 4 + weight
      const previous = results.get(url.href)
      if (!previous || relevance > previous.relevance) {
        results.set(url.href, { kind, title, url: url.href, relevance, time: entry.lastActive || entry.time || 0 })
      }
    }
  }
  return [...results.values()].sort((first, second) => second.relevance - first.relevance || second.time - first.time)
    .slice(0, limit).map(({ kind, title, url }) => ({ kind, title, url }))
}

function shortcutURL(input) {
  const value = String(input || '').trim().slice(0, 8192)
  if (/^one:\/\/about\/?$/i.test(value)) return 'one://about'
  const direct = httpURL(value)
  if (direct) return direct.href
  if (/^[^\s./:@]+(?:\.[^\s./:@]+)+(?::\d+)?(?:[/?#][^\s]*)?$/.test(value)) {
    return httpURL('https://' + value)?.href || ''
  }
  return ''
}

function cleanURL(input) {
  const url = httpURL(input)
  if (!url) return ''
  for (const key of [...url.searchParams.keys()]) {
    if (/^(?:utm_.+|fbclid|gclid|msclkid|dclid|mc_eid|igshid)$/i.test(key)) {
      url.searchParams.delete(key)
    }
  }
  return url.href
}

function isTracker(request, firstParty) {
  const target = httpURL(request)
  const origin = httpURL(firstParty)
  return Boolean(target && origin && trackers.some(domain =>
    (target.hostname === domain || target.hostname.endsWith('.' + domain)) &&
    origin.hostname !== domain && !origin.hostname.endsWith('.' + domain)))
}

module.exports = { engines, routes, defaultsShortcuts, usesDefaultShortcuts, httpURL, systemOpenTarget, navigationTarget, searchQuery, webSearchURL, localSearch, shortcutURL, cleanURL, isTracker }
