'use strict'

const { createHash } = require('node:crypto')
const { cleanURL, httpURL } = require('./browser-core')

const inputTools = new Map()
function inputs(group, definitions) {
  for (const [id, label, transform] of definitions) inputTools.set(id, { id, label, group, scope: 'input', transform })
}

const lines = text => text.replace(/\r\n?/g, '\n').split('\n')
const words = text => [...text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)].map(match => match[0])
const uniqueMatches = (text, expression) => [...new Set(text.match(expression) || [])]
const plain = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').normalize('NFC')
const separatedWords = text => words(plain(text).replace(/([\p{Ll}\d])(\p{Lu})/gu, '$1 $2').replace(/[-_]/g, ' '))
const distinct = list => [...new Set(list)]
const factor = n => Math.max(1, Math.ceil(n))
const frequencies = values => {
  const counts = new Map()
  for (const value of values) counts.set(value, (counts.get(value) || 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 300).map(([value, count]) => ({ value, count }))
}

inputs('Texto y lectura', [
  ['count-words', 'Contar palabras', value => words(value).length],
  ['count-characters', 'Contar caracteres Unicode', value => [...value].length],
  ['count-lines', 'Contar líneas', value => value ? lines(value).length : 0],
  ['count-paragraphs', 'Contar párrafos', value => value.trim().split(/\n\s*\n/u).filter(Boolean).length],
  ['count-sentences', 'Contar oraciones en español', value =>
    [...new Intl.Segmenter('es', { granularity: 'sentence' }).segment(value.trim())].length],
  ['reading-time', 'Estimar la duración de lectura', value => factor(words(value).length / 230) + ' min'],
  ['speaking-time', 'Estimar la duración al leer en voz alta', value => factor(words(value).length / 145) + ' min'],
  ['uppercase', 'Convertir a mayúsculas', value => value.toLocaleUpperCase('es')],
  ['lowercase', 'Convertir a minúsculas', value => value.toLocaleLowerCase('es')],
  ['title-case', 'Capitalizar el comienzo de cada palabra', value =>
    value.toLocaleLowerCase('es').replace(/(^|[^\p{L}])(\p{L})/gu, (_, boundary, letter) => boundary + letter.toLocaleUpperCase('es'))],
  ['trim-lines', 'Quitar espacio al inicio y al final de cada línea', value => lines(value).map(line => line.trim()).join('\n')],
  ['fold-spaces', 'Unificar espacios repetidos', value => lines(value).map(line => line.replace(/[^\S\r\n]+/gu, ' ')).join('\n')],
  ['remove-empty-lines', 'Eliminar líneas vacías', value => lines(value).filter(line => line.trim()).join('\n')],
  ['unique-lines', 'Eliminar líneas duplicadas', value => distinct(lines(value)).join('\n')],
  ['sort-lines', 'Ordenar líneas alfabéticamente', value =>
    lines(value).sort(new Intl.Collator('es', { numeric: true }).compare).join('\n')],
  ['reverse-lines', 'Invertir el orden de las líneas', value => lines(value).reverse().join('\n')],
  ['number-lines', 'Numerar líneas', value => lines(value).map((line, index) => (index + 1) + '. ' + line).join('\n')],
  ['unnumber-lines', 'Quitar numeración de listas', value => lines(value).map(line => line.replace(/^\s*\d{1,7}[.)]\s+/u, '')).join('\n')],
  ['bullets', 'Convertir líneas en una lista Markdown', value => lines(value).filter(line => line.trim()).map(line => '- ' + line).join('\n')],
  ['quote-lines', 'Citar texto en Markdown', value => lines(value).map(line => '> ' + line).join('\n')],
  ['strip-diacritics', 'Quitar tildes y diacríticos', plain],
  ['extract-email', 'Extraer direcciones de correo', value => uniqueMatches(value, /[\w.%+-]+@[\w.-]+\.[a-z]{2,63}/gi)],
  ['extract-url', 'Extraer enlaces escritos', value => uniqueMatches(value, /https?:\/\/[^\s<>"')\]]+/gi)],
  ['extract-hashtags', 'Extraer etiquetas #', value => uniqueMatches(value, /#[\p{L}\p{N}_]+/gu)],
  ['extract-mentions', 'Extraer menciones @', value => uniqueMatches(value, /@[\p{L}\p{N}_-]+/gu)],
  ['extract-numbers', 'Extraer números escritos', value => uniqueMatches(value, /[-+]?\d+(?:[.,]\d+)?/g)],
  ['word-frequency', 'Ver frecuencia de palabras', value => frequencies(words(value.toLocaleLowerCase('es')))],
  ['line-frequency', 'Ver frecuencia de líneas', value => frequencies(lines(value).filter(Boolean))],
  ['initials', 'Obtener iniciales', value => words(value).map(word => [...word][0].toUpperCase()).join('')],
  ['slug', 'Crear un nombre corto para una URL', value => plain(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')],
  ['camel-case', 'Convertir un nombre a camelCase', value => separatedWords(value).map((word, i) =>
    i ? word[0].toUpperCase() + word.slice(1).toLowerCase() : word.toLowerCase()).join('')],
  ['snake-case', 'Convertir un nombre a snake_case', value => separatedWords(value).map(word => word.toLowerCase()).join('_')],
  ['unicode-points', 'Listar códigos Unicode', value => [...value].slice(0, 1000).map(char =>
    'U+' + char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')).join(' ')],
])

function parseCsv(value) {
  const rows = []
  let row = [], field = '', quoted = false
  const text = value.replace(/\r\n?/g, '\n').replace(/^\uFEFF/, '')
  if (!text) return []
  for (let i = 0; i < text.length; i++) {
    const current = text[i]
    if (current === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++ }
      else if (quoted || !field) quoted = !quoted
      else throw Error('Comillas inválidas en el CSV.')
    } else if (!quoted && (current === ',' || current === '\n')) {
      row.push(field)
      field = ''
      if (current === '\n') { rows.push(row); row = [] }
    } else field += current
  }
  if (quoted) throw Error('Hay un campo CSV sin cerrar.')
  if (row.length || field || !text.endsWith('\n')) rows.push([...row, field])
  return rows
}

const quoteCsv = value => {
  const field = String(value ?? '')
  return /[,"\r\n]/.test(field) ? '"' + field.replace(/"/g, '""') + '"' : field
}
function jsonRecords(value) {
  const rows = JSON.parse(value)
  if (!Array.isArray(rows) || rows.some(row => !row || typeof row !== 'object' || Array.isArray(row))) {
    throw Error('Introduce una lista JSON de objetos.')
  }
  return rows
}

function csvObjects(value) {
  const [headers = [], ...rows] = parseCsv(value)
  if (!headers.length || headers.some(header => !header) || new Set(headers).size !== headers.length) {
    throw Error('El CSV debe tener encabezados únicos.')
  }
  return rows.map(row => Object.fromEntries(headers.map((key, index) => [key, row[index] ?? ''])))
}

function jsonToCSV(value) {
  const rows = jsonRecords(value)
  const fields = distinct(rows.flatMap(Object.keys))
  return [fields, ...rows.map(row => fields.map(key => {
    const item = Object.hasOwn(row, key) ? row[key] : ''
    return item !== null && typeof item === 'object' ? JSON.stringify(item) : item
  }))].map(row => row.map(quoteCsv).join(',')).join('\n')
}

function sortJson(value) {
  if (Array.isArray(value)) return value.map(sortJson)
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, sortJson(value[key])]))
  return value
}

function hexColor(value) {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim())
  if (!match) throw Error('Usa un color como #8cc129.')
  return (match[1].length === 3 ? [...match[1]].map(part => part.repeat(2)).join('') : match[1]).match(/../g).map(part => parseInt(part, 16))
}

function rgbColor(value) {
  const match = /^(?:rgb\(\s*)?(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)?$/i.exec(value.trim())
  if (!match || match.slice(1).some(part => Number(part) > 255)) throw Error('Usa un color RGB entre 0 y 255 por canal.')
  return '#' + match.slice(1).map(part => Number(part).toString(16).padStart(2, '0')).join('')
}

inputs('Formatos y datos', [
  ['pretty-json', 'Formatear JSON', value => JSON.stringify(JSON.parse(value), null, 2)],
  ['compact-json', 'Comprimir JSON', value => JSON.stringify(JSON.parse(value))],
  ['check-json', 'Validar sintaxis JSON', value => { JSON.parse(value); return 'JSON válido.' }],
  ['json-keys', 'Listar claves de un objeto JSON', value => Object.keys(JSON.parse(value) ?? {})],
  ['sort-json', 'Ordenar claves de JSON', value => sortJson(JSON.parse(value))],
  ['csv-json', 'Convertir CSV a JSON', csvObjects],
  ['json-csv', 'Convertir registros JSON a CSV', jsonToCSV],
  ['csv-shape', 'Obtener dimensiones y regularidad de un CSV', value => {
    const rows = parseCsv(value)
    const columns = rows[0]?.length || 0
    return { filas: rows.length, columnas: columns, filasIrregulares: rows.filter(row => row.length !== columns).length }
  }],
  ['csv-tsv', 'Convertir CSV en texto tabulado', value =>
    parseCsv(value).map(row => row.map(field => field.replace(/\t/g, ' ')).join('\t')).join('\n')],
  ['tsv-csv', 'Convertir texto tabulado a CSV', value => lines(value).map(line => line.split('\t').map(quoteCsv).join(',')).join('\n')],
  ['json-to-ndjson', 'Convertir una lista JSON a JSON por líneas', value => jsonRecords(value).map(row => JSON.stringify(row)).join('\n')],
  ['ndjson-to-json', 'Convertir JSON por líneas a lista JSON', value => lines(value).filter(line => line.trim()).map(line => JSON.parse(line))],
  ['encode-base64', 'Codificar texto UTF-8 a Base64', value => Buffer.from(value).toString('base64')],
  ['decode-base64', 'Decodificar Base64 a texto', value => {
    const text = value.replace(/\s/g, '')
    if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(text)) throw Error('Base64 inválido.')
    return new TextDecoder('utf-8', { fatal: true }).decode(Buffer.from(text, 'base64'))
  }],
  ['encode-hex', 'Convertir texto UTF-8 a hexadecimal', value => Buffer.from(value).toString('hex')],
  ['decode-hex', 'Convertir hexadecimal a texto UTF-8', value => {
    const text = value.replace(/\s/g, '')
    if (!/^(?:[0-9a-f]{2})*$/i.test(text)) throw Error('Hexadecimal inválido.')
    return new TextDecoder('utf-8', { fatal: true }).decode(Buffer.from(text, 'hex'))
  }],
  ['escape-html', 'Escapar caracteres para HTML', value => value.replace(/[&<>"']/g, char =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])],
  ['decode-html', 'Decodificar entidades HTML comunes', value =>
    value.replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/gi, (_, key) =>
      ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', '#39': "'" })[key.toLowerCase()])],
  ['sha256', 'Calcular SHA-256 del texto', value => createHash('sha256').update(value).digest('hex')],
  ['sha512', 'Calcular SHA-512 del texto', value => createHash('sha512').update(value).digest('hex')],
  ['hex-to-rgb', 'Convertir color HEX a RGB', value => 'rgb(' + hexColor(value).join(', ') + ')'],
  ['rgb-to-hex', 'Convertir color RGB a HEX', rgbColor],
  ['epoch-to-date', 'Convertir una marca Unix a fecha UTC', value => {
    if (!/^[+-]?\d{1,15}$/.test(value.trim())) throw Error('Indica una marca Unix numérica.')
    const timestamp = Number(value)
    return new Date(Math.abs(timestamp) < 1e11 ? timestamp * 1000 : timestamp).toISOString()
  }],
  ['date-to-epoch', 'Convertir una fecha ISO a segundos Unix', value => {
    if (!/^\d{4}-\d{2}-\d{2}/.test(value.trim()) || Number.isNaN(Date.parse(value))) throw Error('Indica una fecha ISO válida.')
    return Math.floor(Date.parse(value.trim()) / 1000)
  }],
])

function requireURL(text) {
  const url = httpURL(text.trim())
  if (!url) throw Error('Introduce una dirección HTTP o HTTPS completa.')
  return url
}
const withURL = transform => value => transform(requireURL(value))
inputs('Enlaces y privacidad', [
  ['url-encode', 'Codificar texto para un parámetro URL', encodeURIComponent],
  ['url-decode', 'Decodificar caracteres porcentuales de una URL', decodeURIComponent],
  ['remove-tracking', 'Quitar parámetros de seguimiento de un enlace', withURL(url => cleanURL(url.href))],
  ['url-origin', 'Obtener el origen de un enlace', withURL(url => url.origin)],
  ['url-host', 'Obtener el nombre de dominio de un enlace', withURL(url => url.hostname)],
  ['url-structure', 'Ver los componentes de una URL', withURL(url =>
    ({ protocolo: url.protocol, dominio: url.hostname, puerto: url.port, ruta: url.pathname, consulta: url.search, fragmento: url.hash }))],
  ['url-params', 'Leer parámetros de la consulta', withURL(url => [...url.searchParams.entries()])],
  ['sort-params', 'Ordenar parámetros de una URL', withURL(url => { url.searchParams.sort(); return url.href })],
  ['clear-params', 'Quitar todos los parámetros de la consulta', withURL(url => { url.search = ''; return url.href })],
  ['clear-fragment', 'Quitar el fragmento de un enlace', withURL(url => { url.hash = ''; return url.href })],
  ['as-https', 'Generar la versión HTTPS de un enlace', withURL(url => { url.protocol = 'https:'; return url.href })],
  ['merge-relative', 'Resolver enlace relativo con una base en la primera línea', value => {
    const [base, relative] = lines(value).map(line => line.trim()).filter(Boolean)
    if (!base || !relative) throw Error('Introduce la URL base en la primera línea y la ruta en la segunda.')
    return requireURL(new URL(relative, requireURL(base)).href).href
  }],
  ['compare-origins', 'Comparar el origen de dos URL en dos líneas', value => {
    const [first, second] = lines(value).filter(line => line.trim())
    if (!first || !second) throw Error('Introduce una URL por línea.')
    return requireURL(first).origin === requireURL(second).origin ? 'Mismo origen.' : 'Orígenes distintos.'
  }],
  ['url-list-hosts', 'Agrupar enlaces por dominio', value =>
    frequencies(uniqueMatches(value, /https?:\/\/[^\s<>"')\]]+/gi).map(url => httpURL(url)?.hostname).filter(Boolean))],
  ['insecure-links', 'Detectar enlaces HTTP en texto', value => uniqueMatches(value, /http:\/\/[^\s<>"')\]]+/gi)],
  ['unique-origins', 'Extraer orígenes únicos de una lista de enlaces', value =>
    distinct(uniqueMatches(value, /https?:\/\/[^\s<>"')\]]+/gi).map(url => httpURL(url)?.origin).filter(Boolean))],
])

const pageInspection = [
  ['page-title', 'Leer el título de la página'], ['page-description', 'Leer la descripción de la página'],
  ['page-language', 'Detectar el idioma declarado'], ['page-canonical', 'Consultar el enlace canónico'],
  ['page-outline', 'Recorrer la estructura de encabezados'], ['page-links', 'Listar enlaces y sus textos'],
  ['page-external-links', 'Encontrar enlaces hacia otros sitios'], ['page-anchors', 'Detectar enlaces internos sin destino'],
  ['page-images', 'Listar imágenes con su dirección y descripción'], ['page-no-alt', 'Encontrar imágenes sin descripción alternativa'],
  ['page-text', 'Extraer el texto visible'], ['page-selection', 'Leer el texto seleccionado'],
  ['page-tables', 'Extraer filas de tablas'], ['page-forms', 'Contar y describir los campos de los formularios'],
  ['page-video', 'Identificar vídeos y su estado'], ['page-audio', 'Identificar elementos de audio'],
  ['page-duplicate-id', 'Detectar identificadores HTML duplicados'], ['page-count', 'Contar elementos principales del documento'],
  ['page-scripts', 'Listar direcciones de scripts externos'], ['page-styles', 'Listar hojas de estilos vinculadas'],
  ['page-metadata', 'Consultar metadatos generales'], ['page-social', 'Ver los metadatos de vista previa social'],
  ['page-structured', 'Obtener los datos estructurados JSON-LD'], ['page-frames', 'Consultar marcos incrustados'],
  ['page-icons', 'Listar iconos declarados del sitio'], ['page-load', 'Consultar tiempos medidos de navegación'],
  ['page-fonts', 'Identificar tipografías cargadas'], ['page-colors', 'Extraer colores de la página'],
  ['page-controls', 'Encontrar controles visibles sin etiquetas'],
  ['page-robots', 'Consultar instrucciones para buscadores'],
]

const pageAppearance = [
  ['shade-images', 'Atenuar imágenes'], ['hide-images', 'Ocultar imágenes'], ['gray-images', 'Ver imágenes en escala de grises'],
  ['hide-videos', 'Ocultar vídeos'], ['hide-frames', 'Ocultar marcos incrustados'], ['hide-backgrounds', 'Quitar imágenes de fondo'],
  ['interline', 'Aumentar el interlineado'], ['letters-space', 'Separar caracteres'], ['reading-width', 'Limitar el ancho de lectura'],
  ['larger-article', 'Agrandar el texto de lectura'], ['monospace-page', 'Leer con tipografía monoespaciada'],
  ['underline-links', 'Subrayar enlaces'], ['highlight-focus', 'Resaltar el foco de teclado'],
  ['dark-paper', 'Aplicar papel oscuro'], ['sepia-paper', 'Aplicar papel sepia'],
  ['contrast-page', 'Realzar el contraste del sitio'], ['stop-animations', 'Detener transiciones y animaciones'],
]
const pageColors = {
  'shade-images': 'img,picture,svg[role=img]{opacity:.36!important}',
  'hide-images': 'img,picture{visibility:hidden!important}',
  'gray-images': 'img,picture{filter:grayscale(1)!important}',
  'hide-videos': 'video{visibility:hidden!important}',
  'hide-frames': 'iframe,embed,object{visibility:hidden!important}',
  'hide-backgrounds': '*:not(img):not(video){background-image:none!important}',
  interline: 'article,main,p,li,blockquote{line-height:1.85!important}',
  'letters-space': 'article,p,li,blockquote{letter-spacing:.065em!important}',
  'reading-width': 'article,main,[role=main]{max-width:76ch!important;margin-inline:auto!important}',
  'larger-article': 'p,article li,main li,blockquote{font-size:max(1.18rem,20px)!important}',
  'monospace-page': 'article,main,p,li,blockquote{font-family:monospace!important}',
  'underline-links': 'a[href]{text-decoration:underline!important;text-underline-offset:.18em!important}',
  'highlight-focus': ':focus-visible{outline:3px solid #ffbb36!important;outline-offset:3px!important}',
  'dark-paper': 'html,body,article,main{background:#17202b!important;color:#edf2ff!important} p,li,h1,h2,h3{color:#edf2ff!important}',
  'sepia-paper': 'html,body,article,main{background:#f8edcf!important;color:#432e21!important} p,li,h1,h2,h3{color:#432e21!important}',
  'contrast-page': 'html{filter:contrast(1.38)!important}',
  'stop-animations': '*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}',
}

const pageControls = [
  ['page-top', 'Ir al principio de la página'], ['page-bottom', 'Ir al final de la página'],
  ['page-down', 'Avanzar un tramo de lectura'], ['page-up', 'Retroceder un tramo de lectura'],
  ['pause-media', 'Pausar el audio y el vídeo visibles'], ['play-media', 'Reproducir medios preparados'],
  ['restart-media', 'Volver al principio de los medios'], ['set-media-speed', 'Cambiar la velocidad de reproducción'],
  ['show-captions', 'Activar subtítulos compatibles'], ['hide-captions', 'Ocultar subtítulos'],
  ['clear-page-style', 'Quitar ajustes de lectura de esta pestaña'],
]

const sessionTools = [
  ['tabs-list', 'Listar todas las pestañas'], ['pinned-list', 'Listar las pestañas fijadas'],
  ['audio-list', 'Listar pestañas con audio'], ['spaces-list', 'Ver pestañas por espacio'],
  ['recently-closed', 'Listar las pestañas cerradas recientemente'], ['duplicate-tab', 'Duplicar la pestaña elegida'],
  ['pin-tab', 'Fijar o desfijar la pestaña elegida'], ['mute-tab', 'Silenciar o activar sonido de la pestaña'],
  ['close-other-tabs', 'Cerrar otras pestañas sin fijar de este espacio'], ['close-right-tabs', 'Cerrar pestañas sin fijar a la derecha'],
  ['close-left-tabs', 'Cerrar pestañas sin fijar a la izquierda'], ['reload-space', 'Recargar páginas web de este espacio'],
  ['keep-active-bookmark', 'Guardar las pestañas del espacio en favoritos'],
  ['history-today', 'Consultar los sitios visitados hoy'], ['bookmarks-domains', 'Agrupar favoritos por dominio'],
  ['reading-pending', 'Ver los artículos pendientes de lectura'], ['downloads-active', 'Ver descargas activas'],
  ['downloads-complete', 'Ver descargas completadas'], ['export-links', 'Preparar una lista de enlaces del espacio'],
  ['export-reading', 'Preparar la lista de lectura en Markdown'], ['bookmarks-duplicates', 'Buscar favoritos con enlaces duplicados'],
  ['duplicate-tabs', 'Detectar pestañas repetidas'],
]

const tabTools = new Set(['duplicate-tab', 'pin-tab', 'mute-tab', 'close-other-tabs', 'close-right-tabs',
  'close-left-tabs', 'reload-space', 'keep-active-bookmark', 'export-links'])

const catalog = [
  ...[...inputTools.values()].map(({ id, label, group, scope }) => ({ id, label, group, scope })),
  ...pageInspection.map(([id, label]) => ({ id, label, group: 'Inspección de páginas', scope: 'page' })),
  ...pageAppearance.map(([id, label]) => ({ id, label, group: 'Lectura y apariencia', scope: 'page' })),
  ...pageControls.map(([id, label]) => ({ id, label, group: 'Página y multimedia', scope: 'page' })),
  ...sessionTools.map(([id, label]) => ({ id, label, group: 'Pestañas y biblioteca', scope: tabTools.has(id) ? 'tab' : 'session' }))
]

function runInputTool(id, value) {
  const tool = inputTools.get(id)
  if (!tool) throw Error('La herramienta no existe.')
  if (typeof value !== 'string' || value.length > 120000) throw Error('Usa un texto de hasta 120.000 caracteres.')
  return tool.transform(value)
}


async function pageOperation(id, input, origin) {
  if (location.origin !== origin) throw Error('La página cambió antes de ejecutar la acción.')
  const select = (selector, root = document, limit = 350) => Array.from(root.querySelectorAll(selector)).slice(0, limit)
  const string = (value, max = 600) => String(value ?? '').trim().slice(0, max)
  const absolute = value => {
    if (!value) return ''
    try { const url = new URL(value, location.href); return ['http:', 'https:'].includes(url.protocol) ? url.href : '' }
    catch { return '' }
  }
  const webLinks = () => select('a[href]').map(node => ({ texto: string(node.innerText), url: absolute(node.href) })).filter(item => item.url)
  const images = () => select('img').map(img => ({
    url: absolute(img.currentSrc || img.src), alternativa: img.getAttribute('alt'), ancho: img.naturalWidth, alto: img.naturalHeight
  }))
  const media = () => select('audio,video', document, 30)
  const structure = element => ({
    url: absolute(element.currentSrc || element.src), pausado: element.paused,
    segundos: Number.isFinite(element.duration) ? Math.round(element.duration) : null,
    posición: Math.round(element.currentTime), velocidad: element.playbackRate
  })
  function adjustMedia(callback) {
    const items = media()
    items.forEach(callback)
    return 'Elementos multimedia ajustados: ' + items.length
  }

  const actions = {
    'page-title': () => document.title || 'Página sin título.',
    'page-description': () => document.querySelector('meta[name=description]')?.content || 'Sin descripción declarada.',
    'page-language': () => document.documentElement.lang || 'Sin idioma declarado.',
    'page-canonical': () => absolute(document.querySelector('link[rel=canonical]')?.href || '') || 'Sin enlace canónico.',
    'page-outline': () => select('h1,h2,h3,h4,h5,h6').map(node => ({ nivel: Number(node.tagName.slice(1)), texto: string(node.innerText) })),
    'page-links': webLinks,
    'page-external-links': () => webLinks().filter(link => new URL(link.url).origin !== location.origin),
    'page-anchors': () => select('a[href^="#"]').map(node => node.getAttribute('href')).filter(hash => {
      if (!hash || hash.length === 1) return false
      try {
        const name = decodeURIComponent(hash.slice(1))
        return !document.getElementById(name) && !document.getElementsByName(name).length
      } catch { return true }
    }),
    'page-images': images,
    'page-no-alt': () => images().filter(img => img.alternativa === null),
    'page-text': () => string(document.body?.innerText, 120000),
    'page-selection': () => string(getSelection()?.toString(), 45000),
    'page-tables': () => select('table', document, 12).map(table =>
      select('tr', table, 80).map(row => select('th,td', row, 45).map(cell => string(cell.innerText, 300)))),
    'page-forms': () => select('form', document, 25).map(form => ({
      metodo: form.method, campos: select('input:not([type=hidden]),textarea,select', form, 80).map(field => ({
        tipo: field.type, obligatorio: field.required, etiqueta: string(field.labels?.[0]?.textContent || field.getAttribute('aria-label'))
      }))
    })),
    'page-video': () => select('video', document, 30).map(element => ({
      ...structure(element), ancho: element.videoWidth, alto: element.videoHeight
    })),
    'page-audio': () => select('audio', document, 30).map(structure),
    'page-duplicate-id': () => {
      const seen = new Set(), duplicates = new Set()
      for (const node of select('[id]', document, 10000)) {
        if (seen.has(node.id)) duplicates.add(node.id)
        seen.add(node.id)
      }
      return [...duplicates]
    },
    'page-count': () => Object.fromEntries(['a', 'img', 'form', 'button', 'table', 'video', 'audio', 'iframe', 'article']
      .map(tag => [tag, document.getElementsByTagName(tag).length])),
    'page-scripts': () => select('script[src]').map(node => absolute(node.src)).filter(Boolean),
    'page-styles': () => select('link[rel=stylesheet]').map(node => absolute(node.href)).filter(Boolean),
    'page-metadata': () => select('meta[name]').map(node => ({ nombre: node.name, contenido: string(node.content) })),
    'page-social': () => select('meta[property^="og:"],meta[name^="twitter:"]').map(node => ({
      clave: node.getAttribute('property') || node.name, contenido: string(node.content)
    })),
    'page-structured': () => select('script[type="application/ld+json"]', document, 20).map(node => string(node.textContent, 7000)),
    'page-frames': () => select('iframe').map(node => ({ titulo: string(node.title), url: absolute(node.src) })),
    'page-icons': () => select('link[rel*=icon]').map(node => ({ tipo: node.rel, url: absolute(node.href) })),
    'page-load': () => {
      const nav = performance.getEntriesByType('navigation')[0]
      return nav ? { duracionMs: Math.round(nav.duration), respuestaMs: Math.round(nav.responseEnd - nav.requestStart),
        listoMs: Math.round(nav.domContentLoadedEventEnd), recursosRegistrados: performance.getEntriesByType('resource').length }
        : 'No hay datos de navegación.'
    },
    'page-fonts': () => [...document.fonts].slice(0, 300).map(font => ({ familia: font.family, estado: font.status, peso: font.weight })),
    'page-colors': () => {
      const colors = new Map()
      for (const element of select('body,main,section,header,article,a,button,p,h1,h2,h3')) {
        const style = getComputedStyle(element)
        for (const value of [style.color, style.backgroundColor, style.borderTopColor]) {
          const match = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/i.exec(value)
          if (!match || match[4] === '0') continue
          const hex = '#' + match.slice(1, 4).map(part => Number(part).toString(16).padStart(2, '0')).join('').toUpperCase()
          colors.set(hex, (colors.get(hex) || 0) + 1)
        }
      }
      return [...colors].sort((a, b) => b[1] - a[1]).slice(0, 24).map(([hex, veces]) => ({ hex, veces }))
    },
    'page-controls': () => select('button,input:not([type=hidden]),textarea,select').filter(node => node.getClientRects().length &&
      !string(node.innerText || node.getAttribute('aria-label') || node.getAttribute('aria-labelledby') ||
        node.labels?.[0]?.textContent || node.title || (['submit', 'button', 'reset'].includes(node.type) ? node.value : '')))
      .map(node => ({ elemento: node.tagName, tipo: node.type })),
    'page-robots': () => select('meta[name=robots],meta[name=googlebot]').map(node => ({ nombre: node.name, valor: node.content })),
    'page-top': () => { window.scrollTo(0, 0); return 'Inicio de la página.' },
    'page-bottom': () => { window.scrollTo(0, document.documentElement.scrollHeight); return 'Final de la página.' },
    'page-down': () => { window.scrollBy(0, innerHeight * .85); return 'Se avanzó en la página.' },
    'page-up': () => { window.scrollBy(0, -innerHeight * .85); return 'Se retrocedió en la página.' },
    'pause-media': () => adjustMedia(element => element.pause()),
    'play-media': async () => {
      const results = await Promise.allSettled(media().map(element => element.play()))
      return 'Elementos reproduciendo: ' + results.filter(item => item.status === 'fulfilled').length
    },
    'restart-media': () => adjustMedia(element => { if (element.readyState > 0) element.currentTime = 0 }),
    'set-media-speed': () => {
      const rate = Number(input)
      if (!(rate >= .25 && rate <= 4)) throw Error('Usa una velocidad entre 0,25 y 4.')
      return adjustMedia(element => { element.playbackRate = rate })
    },
    'show-captions': () => adjustMedia(element => {
      const track = [...element.textTracks].find(item => ['subtitles', 'captions'].includes(item.kind))
      if (track) track.mode = 'showing'
    }),
    'hide-captions': () => adjustMedia(element => {
      for (const track of element.textTracks) if (['subtitles', 'captions'].includes(track.kind)) track.mode = 'disabled'
    })
  }
  if (!Object.hasOwn(actions, id)) throw Error('Acción de página desconocida.')
  return actions[id]()
}

module.exports = { catalog, runInputTool, pageColors, pageOperation }
