'use strict'

const { httpURL } = require('./browser-core')
const restoredTabLimit = 32

function savedSessions(entries, spaces) {
  if (!Array.isArray(entries)) return []
  const knownSpaces = new Set(spaces.map(space => space.id))
  const seen = new Set()
  return entries.flatMap(entry => {
    if (typeof entry?.id !== 'string' || seen.has(entry.id) || typeof entry.name !== 'string' ||
        !entry.name.trim() || !Array.isArray(entry.tabs)) return []
    let active = false
    const tabs = entry.tabs.slice(0, restoredTabLimit).flatMap(tab => {
      const url = typeof tab?.url === 'string' && httpURL(tab.url)
      if (!url) return []
      const selected = !active && tab.active === true
      active ||= selected
      return [{
        url: url.href,
        title: typeof tab.title === 'string' ? tab.title.slice(0, 250) : url.hostname,
        space: knownSpaces.has(tab.space) ? tab.space : '',
        pinned: tab.pinned === true,
        active: selected
      }]
    })
    if (!tabs.length) return []
    seen.add(entry.id)
    if (!active) tabs[0].active = true
    return [{ id: entry.id, name: entry.name.trim().slice(0, 70), tabs,
      savedAt: Number.isSafeInteger(entry.savedAt) && entry.savedAt > 0 && entry.savedAt <= Date.now() ? entry.savedAt : 0 }]
  })
}

function readerContent(origin) {
  if (location.origin !== origin) return null
  const normalize = (value, max) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max)
  const scope = document.querySelector('article') || document.querySelector('main,[role=main]') || document.body
  if (!scope) return null
  const ignored = 'nav,aside,footer,dialog,form,header[role=banner],[role=navigation],[aria-hidden=true],[hidden]'
  const blocks = [...scope.querySelectorAll('h2,h3,p,blockquote,ul > li,ol > li')]
    .filter(item => !item.closest(ignored) && !item.parentElement?.closest('blockquote,p'))
    .slice(0, 180).map(item => ({ kind: item.localName, text: normalize(item.innerText, 1600) }))
    .filter(item => item.text.length >= (item.kind === 'p' ? 22 : 4))
  if (!blocks.length) {
    const fallback = normalize(scope.innerText, 6500)
    if (!fallback) return null
    blocks.push({ kind: 'p', text: fallback })
  }
  return {
    title: normalize(scope.querySelector('h1')?.innerText || document.title, 220),
    author: normalize(document.querySelector('meta[name=author]')?.content, 120),
    blocks
  }
}

function focusDomains(value) {
  if (typeof value !== 'string') return []
  return [...new Set(value.slice(0, 2500).split(/[\s,;]+/).map(item => {
    const raw = item.trim().toLowerCase()
    if (!raw) return ''
    const url = httpURL(raw.includes('://') ? raw : 'https://' + raw)
    if (!url || !url.hostname.includes('.')) return ''
    return url.hostname.replace(/^www\./, '')
  }).filter(Boolean))].slice(0, 32)
}

function focusedHost(site, rules) {
  const host = site?.hostname.replace(/^www\./, '')
  return Boolean(host && rules.some(rule => host === rule || host.endsWith('.' + rule)))
}

function localDate(timestamp = Date.now()) {
  const date = new Date(timestamp)
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

function modelEndpoint(value) {
  const site = typeof value === 'string' && value.length <= 2000 && httpURL(value.trim())
  if (!site || site.hash || site.search ||
      (site.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(site.hostname))) return null
  return site
}

module.exports = { readerContent, focusDomains, focusedHost, localDate, modelEndpoint, savedSessions, restoredTabLimit }
