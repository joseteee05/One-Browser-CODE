'use strict'

const newsURL = 'https://news.google.com/?hl=es&gl=ES&ceid=ES:es'
const feedURL = 'https://news.google.com/rss?hl=es&gl=ES&ceid=ES:es'
const coverFeed = 'https://e00-elmundo.uecdn.es/elmundo/rss/portada.xml'
const maxBytes = 512 * 1024
const refreshInterval = 30 * 60 * 1000
const retryInterval = 5 * 60 * 1000
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

function xmlText(value) {
  return value.replace(/&(amp|lt|gt|quot|apos|#(?:\d+|x[0-9a-fA-F]+));/g, (entity, code) => {
    if (code[0] !== '#') return entities[code]
    const point = code[1] === 'x' ? Number.parseInt(code.slice(2), 16) : Number(code.slice(1))
    return point > 0 && point <= 0x10ffff && !(point >= 0xd800 && point <= 0xdfff) ? String.fromCodePoint(point) : entity
  }).replace(/\s+/g, ' ').trim()
}

function itemText(item, tag) {
  const content = new RegExp('<' + tag + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + tag + '>').exec(item)?.[1] || ''
  const cdata = /^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/.exec(content)
  return cdata ? cdata[1].trim() : xmlText(content)
}

function parseNewsRSS(xml) {
  const stories = []
  for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const title = itemText(item, 'title')
    const source = itemText(item, 'source')
    const link = URL.parse(itemText(item, 'link'))
    if (!title || !source || !link || link.origin !== 'https://news.google.com' ||
        link.username || link.password || !link.pathname.startsWith('/rss/articles/') ||
        stories.some(story => story.url === link.href)) continue
    const suffix = ' - ' + source
    stories.push({ title: (title.endsWith(suffix) ? title.slice(0, -suffix.length) : title).slice(0, 360),
      source: source.slice(0, 100), url: link.href })
    if (stories.length === 16) break
  }
  return stories
}

async function fetchBytes(fetch, url, limit, type) {
  const response = await fetch(url, {
    credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(10000)
  })
  if (!response.ok || !response.body) throw new Error('El feed de noticias no está disponible.')
  if (type && !type.test(response.headers.get('content-type') || '')) {
    await response.body.cancel()
    throw new Error('Tipo de imagen no disponible.')
  }
  const chunks = []
  let bytes = 0
  for await (const chunk of response.body) {
    bytes += chunk.byteLength
    if (bytes > limit) throw new Error('El feed de noticias supera el tamaño permitido.')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

async function fetchNews(fetch) {
  const stories = parseNewsRSS((await fetchBytes(fetch, feedURL, maxBytes)).toString('utf8'))
  if (!stories.length) throw new Error('El feed de noticias no contiene titulares.')
  return stories
}

async function fetchCoverStories(fetch) {
  const xml = (await fetchBytes(fetch, coverFeed, maxBytes)).toString('utf8')
  const candidates = []
  for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const title = itemText(item, 'title')
    const link = URL.parse(itemText(item, 'link'))
    const rawImage = /<media:thumbnail\s[^>]*\burl="([^"]+)"/.exec(item)?.[1]
    const image = rawImage && URL.parse(xmlText(rawImage))
    if (!title || !link || link.origin !== 'https://www.elmundo.es' || link.username || link.password ||
        !image || image.origin !== 'https://e00-elmundo.uecdn.es' || image.username || image.password ||
        !image.pathname.startsWith('/assets/multimedia/imagenes/')) continue
    if (candidates.some(story => story.url === link.href)) continue
    candidates.push({ title: title.slice(0, 360), url: link.href, source: 'El Mundo', image: image.href })
    if (candidates.length === 3) break
  }
  const results = await Promise.allSettled(candidates.map(async ({ image, ...story }) => {
    const photo = await fetchBytes(fetch, image, 128 * 1024, /^image\/jpeg\b/i)
    if (photo[0] !== 0xff || photo[1] !== 0xd8) throw new Error('Imagen de portada no válida.')
    return { ...story, photo: 'data:image/jpeg;base64,' + photo.toString('base64') }
  }))
  const covers = results.filter(result => result.status === 'fulfilled').map(result => result.value)
  if (!covers.length) throw new Error('El feed no contiene fotos de portada disponibles.')
  return covers
}

module.exports = { newsURL, fetchNews, fetchCoverStories, parseNewsRSS, refreshInterval, retryInterval }
