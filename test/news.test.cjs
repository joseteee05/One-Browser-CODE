'use strict'

const assert = require('node:assert/strict')
const test = require('node:test')
const { parseNewsRSS } = require('../browser-news')

test('lee el titular, el medio y el enlace oficial sin repetir el medio', () => {
  const url = 'https://news.google.com/rss/articles/fixture?hl=es&gl=ES'
  const story = '<item><title>Ciencia &amp; oc&#233;anos - El Diario</title>' +
    '<link>' + url.replace('&', '&amp;') + '</link><source url="https://example.com">El Diario</source></item>'
  assert.deepEqual(parseNewsRSS('<rss><channel>' + story.repeat(2) + '</channel></rss>'), [
    { title: 'Ciencia & océanos', source: 'El Diario', url }
  ])
})

test('descarta enlaces ajenos al RSS y limita el número de titulares', () => {
  const item = url => '<item><title>Una noticia</title><link>' + url + '</link><source>Un medio</source></item>'
  const invalid = ['https://news.google.com.ejemplo.com/rss/articles/a',
    'https://foo@news.google.com/rss/articles/a', 'http://news.google.com/rss/articles/a',
    'https://news.google.com/other/a']
  const valid = Array.from({ length: 18 }, (_, i) => 'https://news.google.com/rss/articles/' + i)
  assert.deepEqual(parseNewsRSS([...invalid, ...valid].map(item).join('')).map(story => story.url), valid.slice(0, 16))
})
