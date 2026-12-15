'use strict'

let downloadsView = 'all', downloadsQuery = '', storageChecked = '', extensionView = 'all'
let researchDraft = null, readerSize = 17, readerTheme = 'paper', assistResult = null, assistBusy = false
let homeMatches = [], bookmarkEdit = ''
let assistantAnswer = '', assistantBusy = false

function premiumHeader(title, glyph, subtitle, actions = '') {
  return '<header class="premium-heading"><span class="premium-heading-icon">' + icon(glyph) +
    '</span><div><h1>' + esc(title) + '</h1>' + (subtitle ? '<p>' + esc(subtitle) + '</p>' : '') + '</div>' +
    (actions ? '<div class="premium-heading-actions">' + actions + '</div>' : '') + '</header>'
}

function premiumSearch(id, text, value = '') {
  return '<label class="pane-search">' + icon('search') + '<input type="search" id=' + attribute(id) +
    ' aria-label=' + attribute(text) + ' placeholder=' + attribute(text) + ' value=' + attribute(value) + '></label>'
}

function premiumSurface(route, title, glyph, subtitle, body, actions) {
  return '<section class="premium-page glass-window" data-view=' + attribute(route) + '>' +
    premiumHeader(title, glyph, subtitle, actions) + body + '</section>'
}

function premiumIcon(glyph, color) {
  return '<i class="feature-icon" data-feature-tone=' + attribute(color) + '>' + icon(glyph) + '</i>'
}

function dashboardCard(label, glyph, body, extra = '') {
  return '<section class="dashboard-card"><header class="dashboard-card-head">' + icon(glyph) +
    '<h2>' + esc(label) + '</h2>' + extra + '</header>' + body + '</section>'
}

function oneSearchMarkup(tab, split = false) {
  const { query = '', results = [] } = tab.search || {}
  const types = {
    tab: ['layers', 'Pestaña abierta'], bookmark: ['star', 'Marcador'], reading: ['book', 'Lista de lectura'],
    shortcut: ['grid', 'Acceso rápido'], history: ['history', 'Historial']
  }
  const inputId = 'one-search-query-' + tab.id
  const scope = state.private ? 'Busca en las pestañas de esta ventana privada.' :
    'Busca en tus pestañas, marcadores, lista de lectura e historial.'
  const searchField = split ? '<input type="hidden" name="query" value=' + attribute(query) + '>' :
    '<div class="one-search-field">' + icon('search') + '<input type="search" name="query" id=' + attribute(inputId) +
    ' aria-label="Consulta de One Search" placeholder="Busca en One Browser" required maxlength="512" autocomplete="off" value=' +
    attribute(query) + '><button type="submit" class="primary">Buscar</button></div>'
  return '<section class="one-search-page" data-search-tab=' + attribute(tab.id) + '><header class="one-search-header">' +
    '<img src="brand.png" alt=""><div><h1>One <em>Search</em></h1><p>' + scope + '</p></div></header>' +
    '<form class="one-search-form" id=' + attribute('one-search-' + tab.id) + '>' + searchField +
    '<button type="submit" value="web" class="plain search-web"' + (split && !query ? ' disabled' : '') + '>' + icon('globe') +
    '<span>Buscar en la web con ' + esc(state.settings.webSearchEngine) + '</span>' + icon('arrow') + '</button></form>' +
    (query ? '<div class="one-search-results"><h2>En este dispositivo <small aria-live="polite">' + results.length +
      (results.length === 1 ? ' resultado' : ' resultados') + '</small></h2>' +
      (results.map(result => {
        const [glyph, label] = types[result.kind]
        return '<button type="button" class="one-search-result" data-action="search-result" data-value=' +
          attribute(result.url) + '><span class="search-result-icon">' + icon(glyph) + '</span><span>' +
          '<strong>' + esc(result.title) + '</strong><small>' + esc(result.url) + '</small></span>' +
          '<span class="search-origin">' + label + '</span></button>'
      }).join('') || '<p class="empty">Sin coincidencias para «' + esc(query) + '».</p>') + '</div>' : '') + '</section>'
}

function fileType(entry) {
  const extension = /\.([a-z0-9]{1,6})$/i.exec(entry.name)?.[1].toUpperCase() || ''
  if (['PNG', 'JPG', 'JPEG', 'GIF', 'WEBP', 'AVIF'].includes(extension)) return ['window', 'blue', extension]
  if (['MP4', 'MOV', 'WEBM', 'MKV', 'MP3', 'WAV', 'OGG', 'FLAC'].includes(extension)) return ['play', 'violet', extension]
  if (['ZIP', 'RAR', '7Z', 'GZ'].includes(extension)) return ['layers', 'amber', extension]
  return ['book', extension === 'PDF' ? 'rose' : 'blue', extension || 'Archivo']
}

function downloadRow(entry, card = false) {
  const [glyph, color, type] = fileType(entry)
  const inProgress = ['progressing', 'paused'].includes(entry.status) || entry.resumable
  const status = { progressing: 'En curso', paused: 'En pausa', completed: 'Completada',
    cancelled: 'Cancelada', interrupted: entry.resumable ? 'Transferencia interrumpida · Se puede reanudar' : 'Interrumpida' }[entry.status] || entry.status
  const percent = entry.total ? Math.min(100, Math.round(entry.received / entry.total * 100)) : 0
  const speed = entry.status === 'progressing' && entry.speed >= 1 ?
    bytes(entry.speed) + '/s' + (entry.total > entry.received ?
      ' · ' + Math.ceil((entry.total - entry.received) / entry.speed) + ' s restantes' : '') : status
  function actionButton(label, iconName, operation) {
    return button(label, iconName, 'download', entry.id + '|' + operation)
  }
  return '<article class="download-entry' + (card ? ' download-file-card' : '') + '">' +
    '<div class="file-type">' + premiumIcon(glyph, color) + '<small>' + esc(type) + '</small></div>' +
    '<div class="download-meta"><strong class="row-title" title=' + attribute(entry.name) + '>' + esc(entry.name) +
    '</strong><small>' + (inProgress ? bytes(entry.received) + (entry.total ? ' de ' + bytes(entry.total) + ' · ' + percent + ' %' : '') :
      bytes(entry.received) + ' · ' + esc(status)) + '</small>' +
    (inProgress ? '<progress aria-label="Progreso de la descarga" max="100"' + (entry.total ? ' value="' + percent + '"' : '') +
      '></progress><small>' + esc(speed) + '</small>' : entry.status === 'interrupted' ?
      '<small>' + (/^https?:\/\//i.test(entry.address) ? 'Vuelve a intentar la descarga.' : 'Vuelve a descargar desde la página de origen.') + '</small>' : '') +
    '</div><div class="download-controls">' + (inProgress ?
      (entry.status === 'paused' || entry.resumable ? actionButton('Reanudar', 'play', 'resume') : actionButton('Pausar', 'pause', 'pause')) +
      actionButton('Cancelar', 'close', 'cancel') : entry.status === 'completed' ?
      actionButton('Abrir archivo', 'arrow', 'open') + actionButton('Mostrar en carpeta', 'layers', 'show') :
      (/^https?:\/\//i.test(entry.address) ? actionButton('Reintentar', 'reload', 'retry') : '')) + '</div></article>'
}

function premiumDownloadRows(compact = false) {
  const all = state.downloads.filter(entry => !downloadsQuery || compact ||
    matchSettings(entry.name).includes(matchSettings(downloadsQuery.trim())))
  const activeDownloads = all.filter(entry => ['progressing', 'paused'].includes(entry.status) || entry.resumable)
  const completed = all.filter(entry => entry.status === 'completed')
  const recent = all.filter(entry => !['progressing', 'paused'].includes(entry.status) && !entry.resumable)
  const groups = [
    ['active', 'En curso', 'download', activeDownloads],
    ['complete', 'Completadas', 'check', completed],
    ['recent', 'Recientes', 'history', compact || downloadsView === 'all' ? recent.filter(item => item.status !== 'completed') : recent]
  ]
  return groups.filter(([key, , , entries]) => compact ? entries.length > 0 :
    downloadsView === key || downloadsView === 'all' && (entries.length || key === 'active')).map(([key, label, glyph, entries]) =>
    '<section class="download-group"><h2>' + icon(glyph) + esc(label) + ' <small>' + entries.length +
    '</small></h2><div class="' + (!compact && key !== 'active' ? 'download-grid' : 'download-rows') + '">' +
    (entries.slice(0, compact ? 7 : 120).map(entry => downloadRow(entry, !compact && key !== 'active')).join('') ||
      '<p class="empty">' + (downloadsQuery ? 'Sin coincidencias.' : 'No hay descargas en este apartado.') + '</p>') +
    '</div></section>').join('') || '<p class="empty">Todavía no hay descargas.</p>'
}

function premiumStorage() {
  if (!state.storage?.total) return ''
  const { total, free } = state.storage
  const used = Math.min(100, Math.max(0, Math.round((total - free) / total * 100)))
  return '<div class="storage-card"><strong>' + icon('layers') + 'Almacenamiento</strong><progress value="' +
    used + '" max="100" aria-label="Almacenamiento usado"></progress><small>' +
    bytes(free) + ' libres de ' + bytes(total) + '</small></div>'
}

function premiumDownloads() {
  const activeCount = state.downloads.filter(entry => ['progressing', 'paused'].includes(entry.status) || entry.resumable).length
  const completedCount = state.downloads.filter(entry => entry.status === 'completed').length
  const choices = [['all', 'Todas', 'grid'], ['active', 'En curso (' + activeCount + ')', 'download'],
    ['complete', 'Completadas (' + completedCount + ')', 'check'], ['recent', 'Recientes', 'history']]
  const storage = premiumStorage()
  return '<div class="download-workspace">' + premiumSurface('downloads', 'Centro de descargas', 'download',
    'Gestiona tus descargas, archivos completados y contenido reciente.',
    '<div class="premium-filter">' + switcher('Filtrar descargas', 'premium-download-view', choices, downloadsView) +
    premiumSearch('premium-download-search', 'Buscar archivo', downloadsQuery) + '</div>' +
    '<div id="premium-download-results">' + premiumDownloadRows() + '</div>') +
    '<aside class="download-player">' + premiumPlayer() + (storage ?
      dashboardCard('Almacenamiento de descargas', 'layers', storage + textButton('Limpiar descargas antiguas', 'download-clean', '', true)) :
      dashboardCard('Historial de descargas', 'history', textButton('Limpiar descargas antiguas', 'download-clean'))) + '</aside></div>'
}

function mediaClock(seconds) {
  const value = Math.max(0, Math.floor(seconds || 0))
  return Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0')
}

function premiumPlayer(widget = false) {
  const media = state.media
  if (!media) return dashboardCard(widget ? 'En reproducción' : 'Reproductor', 'volume',
    '<p class="empty">Reproduce audio o vídeo en una pestaña para controlarlo aquí.</p>')
  const logo = /^data:image\/(png|jpeg|gif|webp|x-icon);base64,/.test(media.icon || '') ?
    '<img alt="" src=' + attribute(media.icon) + '>' : icon('volume')
  const progress = media.duration > 0 ? '<div class="media-position"><time data-media-elapsed></time>' +
    '<input type="range" min="0" max="1000" step="1" aria-label="Posición de reproducción" data-media-slider="position">' +
    '<time>' + mediaClock(media.duration) + '</time></div>' : ''
  return dashboardCard(widget ? 'Música' : 'Reproductor', 'play',
    '<div class="media-track"><i class="media-cover">' + logo + '</i><div><button type="button" class="widget-title" data-action="media-control" data-value="open">' +
    esc(media.title) + '</button><small>' + esc(media.artist) + '</small></div></div>' + progress +
    '<div class="premium-media-buttons">' + button('Retroceder 10 segundos', 'back', 'media-control', 'back', media.seekable ? '' : 'disabled') +
    button(media.playing ? 'Pausar' : 'Reproducir', media.playing ? 'pause' : 'play', 'media-control', 'toggle', media.available ? '' : 'disabled') +
    button('Avanzar 10 segundos', 'forward', 'media-control', 'forward', media.seekable ? '' : 'disabled') +
    button(media.muted ? 'Activar sonido' : 'Silenciar', 'volume', 'media-control', 'mute') +
    (media.video ? button('Vídeo en ventana flotante', 'window', 'media-control', 'pip') : '') +
    (!widget ? '<input type="range" min="0" max="100" data-media-slider="volume" value="' + Math.round(media.volume * 100) +
      '" aria-label="Volumen"' + (media.available ? '' : ' disabled') + '>' : '') + '</div>', '<small>En reproducción</small>')
}

function premiumHomeWidgets() {
  const settings = state.settings
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime()
  const events = state.events.filter(event => event.time >= start && event.time < end).slice(0, 3)
  const location = state.weather?.label.split(',')[0] || ''
  const range = state.weather && Number.isFinite(state.weather.max) && Number.isFinite(state.weather.min) ?
    '<div class="weather-extremes">Máx. ' + Math.round(state.weather.max) + ' °C<br>Mín. ' +
    Math.round(state.weather.min) + ' °C</div>' : ''
  const widgets = {
    weather: settings.showWeather ? dashboardCard('Clima', 'weather',
      '<div class="weather-main">' + premiumIcon('weather', 'blue') + '<div>' +
      (location ? weatherReading() : '<p>Configura el tiempo de tu ciudad.</p>') + '</div>' + range + '</div>',
      textButton(location || 'Elegir ciudad', 'route', 'widgets')) : '',
    agenda: settings.showAgenda ? dashboardCard('Calendario', 'calendar',
      '<div class="agenda-card-body"><div class="agenda-date"><strong>' + now.getDate() + '</strong><small>' +
      esc(now.toLocaleDateString('es', { month: 'short' }).replace('.', '').toUpperCase()) + '</small></div>' +
      '<div class="agenda-list">' + (events.map(event => '<div><time>' +
      new Date(event.time).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }) + '</time><i></i><span>' +
      esc(event.title) + '</span></div>').join('') || '<p class="empty">Sin eventos hoy.</p>') + '</div></div>',
      textButton('Ver agenda →', 'route', 'calendar')) : '',
    media: settings.showMedia ? premiumPlayer(true) : ''
  }
  const first = settings.widgetFirst
  return '<div class="home-widgets premium-widgets" data-position=' + attribute(settings.widgetPosition) + '>' +
    [widgets[first], ...Object.keys(widgets).filter(key => key !== first).map(key => widgets[key])].join('') + '</div>'
}

function premiumShield() {
  const protection = state.settings.shielding || state.private
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date()
    day.setDate(day.getDate() + index - 6)
    const key = [day.getFullYear(), String(day.getMonth() + 1).padStart(2, '0'), String(day.getDate()).padStart(2, '0')].join('-')
    return [day.toLocaleDateString('es', { weekday: 'short' }), state.blockedDays[key] || 0]
  })
  const max = Math.max(1, ...days.map(([, count]) => count))
  const chart = '<div class="shield-chart" aria-label="Bloqueos de los últimos 7 días">' + days.map(([day, count]) =>
    '<div><strong>' + count.toLocaleString('es') + '</strong><meter min="0" max="' + max + '" value="' + count +
    '" aria-label=' + attribute(day) + '></meter><span>' + esc(day) + '</span></div>').join('') + '</div>'
  const counts = '<div class="shield-count">' + premiumIcon('shield', 'lime') + '<div><b>' +
    state.blocked.toLocaleString('es') + '</b><span>Rastreadores bloqueados</span></div></div>'
  const fields = prefsUI.preferenceFields
  const switches = state.private ? '' : preferenceControl(fields.shielding) + preferenceControl(fields.httpsOnly)
  const permissions = [['globe','Ubicación'], ['window','Cámara'], ['volume','Micrófono'], ['alert','Notificaciones']]
  return premiumSurface('shield', 'Privacidad y seguridad', 'shield', 'Protecciones y permisos de One Browser.',
    '<div class="shield-grid">' +
    dashboardCard('Protección frente al rastreo', 'shield', '<p>One Shield bloquea solicitudes a rastreadores conocidos de terceros.</p>' +
      (!state.private ? switches : '<p>Protección de rastreo activa en esta ventana privada.</p>'),
      '<span class="status-pill">' + icon(protection ? 'check' : 'alert') + (protection ? 'Activa' : 'Desactivada') + '</span>') +
    dashboardCard('Permisos de sitios', 'lock', '<p>One Browser controla qué pueden solicitar las páginas.</p><div class="permission-tiles">' +
      permissions.map(([glyph, title]) => '<div>' + icon(glyph) + '<strong>' + title + '</strong><small>' +
        (state.settings.sitePermissions ? 'Preguntar' : 'Bloqueado') + '</small></div>').join('') + '</div>' +
      (state.private ? '' : preferenceControl(fields.sitePermissions))) +
    dashboardCard('Contraseñas y datos', 'key', '<p>' + (state.private ? 'Ventana con almacenamiento aislado.' :
      state.credentials.length.toLocaleString('es') + ' credenciales en este perfil.') + '</p><div class="dashboard-actions">' +
      (state.private ? '' : textButton('Gestionar contraseñas', 'route', 'passwords') +
      textButton('Eliminar datos…', 'route', 'clear-data')) + textButton('Abrir ventana privada', 'private') + '</div>') +
    dashboardCard('Informe de privacidad', 'history', counts + (!state.private ? chart : ''), '<small>Últimos 7 días</small>') +
    '<div class="security-center">' + dashboardCard('Centro de seguridad', 'shield', '<div class="security-checks">' +
      '<span>' + icon(protection ? 'check' : 'alert') + (protection ? 'Bloqueo habilitado' : 'Bloqueo desactivado') + '</span>' +
      '<span>' + icon('window') + 'Versión ' + esc(state.version) + '</span>' +
      '<span>' + icon('extension') + state.loadedExtensions.length + ' extensiones cargadas</span></div>') + '</div></div>')
}

function premiumExtensions() {
  const cards = [
    ['translate', 'Traductor', 'globe', 'blue', 'Traduce la página activa con el idioma de tu perfil.', 'Abrir traductor', 'translate', '', 'productivity'],
    ['capture', 'Capturas', 'lens', 'violet', 'Guarda la zona visible de la página como imagen.', 'Capturar', 'capture', '', 'utilities'],
    ['notes', 'Notas web', 'book', 'amber', 'Guarda apuntes, enlaces y tareas dentro de tu espacio.', 'Abrir investigación', 'work-mode', 'research', 'productivity'],
    ['shield', 'Bloqueo de rastreadores', 'shield', 'rose', 'Revisa la protección y las solicitudes bloqueadas.', 'Abrir One Shield', 'route', 'shield', 'security'],
    ['tabs', 'Gestor de pestañas', 'layers', 'blue', 'Busca, agrupa y mueve tus pestañas abiertas.', 'Organizar pestañas', 'overview', '', 'productivity'],
    ['colors', 'Colores de la página', 'edit', 'violet', 'Copia las tonalidades de la página en formatos de diseño.', 'Abrir herramienta', 'premium-tool', 'page-colors', 'utilities'],
    ['assist', 'One Assist', 'lens', 'lime', 'Conecta un modelo de tu elección o extrae texto de la página.', 'Abrir asistente', 'panel', 'assist', 'assist']
  ]
  const filtered = cards.filter(item => extensionView === 'all' ? item[8] !== 'assist' : item[8] === extensionView)
  const toolCards = filtered.map(([, title, glyph, color, detail, label, operation, value]) =>
    '<article class="extension-tile"><div>' + premiumIcon(glyph, color) + '<div><h2>' + esc(title) + '</h2><p>' + esc(detail) +
    '</p></div></div><footer>' + textButton(label, operation, value) + '</footer></article>').join('')
  const installed = state.extensions.map(entry => '<div class="row">' + icon('extension') +
    '<span class="row-grow"><strong class="row-title">' + esc(entry.name) + '</strong><span class="row-subtitle">' +
    esc(entry.version) + ' · ' + (state.loadedExtensions.includes(entry.id) ? 'Activa' : 'Sin cargar') +
    (entry.source === 'web-store' ? ' · Chrome Web Store' : '') + '</span></span>' +
    textButton('Quitar', 'extension-remove', entry.id) + '</div>').join('')
  return '<div class="extensions-workspace">' + premiumSurface('extensions', 'Extensiones y herramientas', 'extension',
    '',
    switcher('Categorías de herramientas', 'premium-extension-view', [['all', 'Todas', 'grid'],
      ['productivity', 'Productividad', 'layers'], ['utilities', 'Utilidades', 'settings'],
      ['assist', 'IA y creatividad', 'lens'], ['security', 'Seguridad', 'shield']], extensionView) +
    '<div class="extension-grid">' + toolCards + '</div>' +
    (installed ? dashboardCard('Extensiones de Chromium', 'extension', installed) : '') +
    textButton('Caja de herramientas', 'route', 'toolbox') + (!state.private ?
      textButton('Cargar desde una carpeta…', 'extension-load') : '') +
    (!state.private && state.panel !== 'assist' ? '' : textButton('One Assist', 'panel', 'assist'))) +
    (!state.private && state.panel !== 'assist' ? '<aside class="inline-assist dashboard-card">' +
      premiumHeader('One Assist', 'lens', 'Asistente de One Browser') + premiumAssist() + '</aside>' : '') + '</div>'
}

function rerenderAssist() {
  if (state.panel === 'assist') renderPanel()
  else if (active()?.route === 'extensions') renderDesktop(active())
}

function premiumAssist() {
  const name = profileName()
  const web = Boolean(active()?.url && !active()?.route && !active()?.error)
  const result = assistResult && assistResult.url === active()?.url ? assistResult : null
  const model = state.assistant
  const modelForm = state.private ? '' : '<details class="assist-config"' + (model ? '' : ' open') +
    '><summary>' + (model ? 'Configurar modelo' : 'Conectar un modelo') + '</summary>' +
    '<form id="assistant-config"><label>Endpoint compatible con Chat Completions<input name="endpoint" type="url" required class="field" placeholder="https://servidor/v1/chat/completions" value=' +
    attribute(model?.endpoint) + '></label><label>Nombre del modelo<input name="model" class="field" required maxlength="128" value=' +
    attribute(model?.model) + '></label><label>Clave de API (opcional)<input name="key" class="field" type="password" autocomplete="new-password" maxlength="4000"></label>' +
    '<div><button type="submit" class="primary">Guardar conexión</button>' +
    (model ? textButton('Desconectar', 'assistant-remove') : '') + '</div></form></details>'
  const chat = model ? '<form id="assistant-ask"><p>Destino · ' + esc(hostOf(model.endpoint)) +
    ' · ' + esc(model.model) + '</p><textarea class="field" name="question" required maxlength="4000" rows="3" aria-label="Pregunta a One Assist" placeholder="Escribe una pregunta"></textarea>' +
    (web ? '<label class="assist-include"><input type="checkbox" name="page"> Incluir texto de la página actual</label>' : '') +
    '<button type="submit" class="primary"' + (assistantBusy ? ' disabled' : '') + '>' +
    (assistantBusy ? 'Consultando…' : 'Consultar modelo') + '</button></form>' : ''
  return '<div class="assist-wave" aria-hidden="true"></div><div class="assist-intro">' +
    '<div><strong>Hola' + (name ? ', ' + esc(name) : '') +
    '</strong><p>Extrae fragmentos de una página y guárdalos en tu espacio.</p></div></div><div class="assist-actions">' +
    '<button type="button" class="primary" data-action="premium-extract"' + (web && !assistBusy ? '' : ' disabled') +
    '>' + (assistBusy ? 'Leyendo la página…' : 'Crear extracto local') + '</button>' +
    textButton('Lector', 'work-mode', 'reader') + textButton('Traducir página', 'translate') +
    (!state.private ? textButton('Nueva nota', 'work-mode', 'research') : '') + '</div>' +
    (result ? dashboardCard('Extracto local', 'book', '<strong>' + esc(result.title) + '</strong><ul>' +
      result.lines.map(line => '<li>' + esc(line) + '</li>').join('') + '</ul>') : '') + modelForm + chat +
    (assistantAnswer && model ? dashboardCard('Respuesta del modelo', 'lens',
      '<p class="assist-answer">' + esc(assistantAnswer) + '</p>') : '')
}

function projectForView() {
  const saved = state.project || { space: state.space, title: '', notes: '', links: [], tasks: [] }
  return researchDraft?.space === state.space ? { ...saved, ...researchDraft } : saved
}

function premiumResearch() {
  if (state.private) return '<section class="dashboard-card"><h2>Investigación</h2><p>Disponible en perfiles locales.</p></section>'
  const project = projectForView()
  const space = state.spaces.find(item => item.id === state.space)
  const links = project.links.map(item => '<button type="button" class="plain research-link" data-action="navigate" data-value=' +
    attribute(item.url) + '>' + icon('link') + '<span><strong>' + esc(item.title || item.url) +
    '</strong><small>' + esc(hostOf(item.url)) + '</small></span></button>').join('')
  const tasks = project.tasks.map(item => '<div class="research-task"><button type="button" class="plain" data-action="project-toggle" data-value=' +
    attribute(item.id) + ' aria-pressed="' + item.done + '">' + icon(item.done ? 'check' : 'window') +
    '<span>' + esc(item.title) + '</span></button>' + button('Eliminar tarea', 'close', 'project-remove', item.id) + '</div>').join('')
  return '<section class="research-pane dashboard-card"><header class="project-head">' + premiumIcon('book', 'violet') +
    '<div><h2>Espacio de investigación</h2><p>' + esc(space?.name || 'Proyecto local') + '</p></div></header>' +
    '<form id="research-notes"><label>Proyecto<input class="field" name="title" maxlength="85" value=' + attribute(project.title) +
    ' placeholder="Nombre del proyecto"></label><label>Notas rápidas<textarea class="field" rows="5" name="notes" maxlength="20000" placeholder="Escribe una idea o una cita">' +
    esc(project.notes) + '</textarea></label><button class="primary" type="submit">Guardar notas</button></form>' +
    '<div class="research-columns">' + dashboardCard('Referencias', 'link', links || '<p class="empty">Añade la página que estás consultando.</p>',
      button('Guardar enlace de esta página', 'plus', 'project-link')) +
    dashboardCard('Tareas', 'check', tasks + '<form id="research-task"><input class="field" name="title" required maxlength="140" aria-label="Nueva tarea" placeholder="Nueva tarea"><button class="primary" type="submit">Añadir</button></form>') + '</div>' +
    '<form id="focus-rules"><label>Dominios bloqueados durante el enfoque<input class="field" name="rules" value=' +
    attribute(state.focusRules.join(', ')) + ' placeholder="ejemplo.com, otro.es"></label>' +
    '<button class="plain" type="submit">Guardar bloqueos</button></form></section>'
}

function premiumReader() {
  const article = state.article
  if (!article) return '<section class="reader-sheet"><p>Abre un artículo web y vuelve a seleccionar Lector.</p></section>'
  const text = article.blocks.map(item => {
    const tag = item.kind === 'li' ? 'p' : ['p', 'h2', 'h3', 'blockquote'].includes(item.kind) ? item.kind : 'p'
    return '<' + tag + '>' + esc(item.text) + '</' + tag + '>'
  }).join('')
  const minutes = Math.max(1, Math.ceil(article.blocks.reduce((sum, item) => sum + item.text.split(/\s+/).length, 0) / 225))
  return '<article class="reader-sheet" data-reader-theme=' + attribute(readerTheme) + ' data-reader-size=' + attribute(readerSize) +
    '><header><span>' + esc(hostOf(article.url)) + ' · ' + minutes + ' min</span><div>' +
    button('Reducir letra', 'minus', 'reader-size', '-1') + button('Aumentar letra', 'plus', 'reader-size', '1') +
    textButton(readerTheme === 'paper' ? 'Modo noche' : 'Modo claro', 'reader-theme') +
    (!state.private ? button('Guardar en lista de lectura', 'book', 'read-later') : '') +
    '</div></header><h1>' + esc(article.title) + '</h1>' +
    (article.author ? '<p class="reader-author">' + esc(article.author) + '</p>' : '') + text + '</article>'
}

function premiumFocusBar() {
  if (!state.focus) return ''
  const running = state.focus.until > Date.now()
  return '<footer class="focus-band">' + premiumIcon('lens', 'lime') +
    '<div><strong>Sesión de enfoque</strong><small>' + (state.focusRules.length ? state.focusRules.length + ' dominios configurados' : 'Temporizador de concentración') +
    '</small></div><time id="focus-count"></time>' +
    button(running ? 'Pausar enfoque' : 'Reanudar enfoque', running ? 'pause' : 'play', 'focus', running ? 'pause' : 'start') +
    button('Terminar sesión', 'close', 'focus', 'stop') + '</footer>'
}

function splitPane(tab, side) {
  const name = side === 'left' ? 'Panel izquierdo' : 'Panel derecho'
  const available = tab && !tab.route && !tab.error && (tab.url || tab.address)
  const searching = tab?.route === 'search'
  const focused = tab?.id === state.active
  return '<section aria-label=' + attribute(name) + ' class="work-' + side + ' split-pane' + (focused ? ' split-active' : '') + '">' +
    '<header class="split-pane-head"><form class="split-address" role="search" id="work-' + side + '-form">' +
    button('Activar ' + name.toLowerCase(), 'search', 'work-side', side, 'aria-pressed="' + focused + '"') +
    '<input id="work-' + side + '-url" name="url" aria-label=' + attribute('Buscar o escribir una URL en el ' + name.toLowerCase()) +
    ' placeholder="Busca o escribe una URL" autocomplete="off" spellcheck="false" maxlength="8192" required value=' +
    attribute(available || searching || tab?.error ? tab.address : '') + '>' +
    '<button type="submit" class="control split-go" aria-label="Abrir en este panel">' + icon('send') + '</button>' +
    '</form></header>' +
    (tab?.route === 'search' ? oneSearchMarkup(tab, true) : available ? '<div class="native-slot"></div>' :
      '<div class="native-slot empty-slot">' + icon(tab?.error ? 'alert' : 'globe') +
      '<h2>' + (tab?.error ? 'No se pudo abrir la página' : name) + '</h2><p>' +
      (tab?.error ? 'Comprueba la dirección y vuelve a intentarlo.' : 'Usa la barra de este panel para empezar.') +
      '</p></div>') + '</section>'
}

function premiumWorkspace(tab) {
  const mode = state.workMode
  const web = Boolean(!tab.route && !tab.error && tab.url)
  const choices = [['split', 'Vista dividida', 'side'], ['reader', 'Lector', 'book']]
  if (!state.private) choices.push(['research', 'Investigación', 'edit'])
  const first = state.tabs.find(item => item.id === state.splitLeft)
  const second = state.tabs.find(item => item.id === state.second)
  const split = mode === 'split'
  const left = mode === 'reader' ? premiumReader() : web ? '<div class="native-slot"></div>' :
    '<div class="native-slot empty-slot">' + icon('globe') + '<h2>Abre una página web</h2><p>Usa la barra de direcciones para navegar.</p></div>'
  const divider = '<button type="button" id="work-divider" role="separator" aria-orientation="vertical" ' +
    'aria-label="Cambiar el ancho de los paneles" aria-valuemin="28" aria-valuemax="72" aria-valuenow="' + state.ratio + '"></button>'
  const panes = split ? splitPane(first, 'left') + divider + splitPane(second, 'right') :
    '<div class="work-left">' + left + '</div><div class="work-right">' + premiumResearch() + '</div>'
  const ratio = '<label class="work-ratio">' + icon('side') + '<input id="work-ratio" type="range" min="28" max="72" value="' +
    state.ratio + '" aria-label="Anchura de los paneles"></label>'
  const secondOptions = split ? '<select id="work-second" aria-label="Panel derecho"><option value="">Panel derecho</option>' +
    state.tabs.filter(item => item.id !== first?.id && (!item.route || item.route === 'search') && (item.url || item.address))
      .map(item => selectOption(item.id, item.title, item.id === state.second)).join('') + '</select>' +
    (second ? button('Intercambiar paneles', 'history', 'work-swap') : '') : ''
  return '<section class="workbench"><header class="work-band">' + switcher('Modo de trabajo', 'work-mode', choices, mode) +
    '<div class="work-controls">' + secondOptions + ratio +
    (!state.focus && !state.private ? textButton('Enfoque', 'focus', 'start') : '') +
    button('Cerrar vista de trabajo', 'close', 'work-mode') + '</div></header><div class="workbench-grid">' +
    panes + '</div>' + premiumFocusBar() + '</section>'
}

let dividerDrag, ratioFrame

function previewSplitRatio(ratio) {
  document.documentElement.style.setProperty('--work-ratio', ratio / 100)
  if ($('work-ratio')) $('work-ratio').value = ratio
  $('work-divider')?.setAttribute('aria-valuenow', ratio)
  cancelAnimationFrame(ratioFrame)
  ratioFrame = requestAnimationFrame(() => void run('work-ratio-live', ratio))
}

document.addEventListener('pointerdown', event => {
  if (event.target.id !== 'work-divider' || event.button !== 0) return
  dividerDrag = { id: event.pointerId, ratio: state.ratio }
  event.target.setPointerCapture(event.pointerId)
})
document.addEventListener('pointermove', event => {
  if (dividerDrag?.id !== event.pointerId) return
  const bounds = $('work-divider')?.parentElement.getBoundingClientRect()
  if (!bounds) return
  dividerDrag.ratio = Math.max(28, Math.min(72, Math.round(100 * (event.clientX - bounds.left - 6) / (bounds.width - 12))))
  previewSplitRatio(dividerDrag.ratio)
})
function finishDividerDrag(event) {
  if (dividerDrag?.id !== event.pointerId) return
  cancelAnimationFrame(ratioFrame)
  void run('work-ratio', dividerDrag.ratio)
  dividerDrag = null
}
document.addEventListener('pointerup', finishDividerDrag)
document.addEventListener('pointercancel', finishDividerDrag)
document.addEventListener('lostpointercapture', finishDividerDrag)
document.addEventListener('keydown', event => {
  if (event.target.id !== 'work-divider' || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
  event.preventDefault()
  const ratio = Math.max(28, Math.min(72, state.ratio + (event.key === 'ArrowRight' ? 3 : -3)))
  void run('work-ratio', ratio).then(() => $('work-divider')?.focus())
})

function tickPremium() {
  if (!state) return
  const media = state.media
  if (media?.duration) {
    const seconds = Math.min(media.duration, media.position + (media.playing && media.updated ? (Date.now() - media.updated) / 1000 : 0))
    for (const el of document.querySelectorAll('[data-media-elapsed]')) el.textContent = mediaClock(seconds)
    for (const el of document.querySelectorAll('[data-media-slider=position]')) {
      if (document.activeElement !== el) el.value = Math.round(seconds * 1000 / media.duration)
    }
  }
  if ($('focus-count') && state.focus) $('focus-count').textContent = mediaClock(Math.ceil((state.focus.until ?
    Math.max(0, state.focus.until - Date.now()) : state.focus.remaining) / 1000))
}

function updateHomeResults(query) {
  const section = $('home-results')
  if (!section) return
  const term = matchSettings(query.trim())
  homeMatches = []
  if (term.length >= 2) {
    const add = (title, url, action, value, group) => {
      if (homeMatches.length >= 7 || homeMatches.some(item => item.value === value) ||
          !matchSettings(title + ' ' + url).includes(term)) return
      homeMatches.push({ title: title || url, action, value, group })
    }
    for (const tab of state.tabs) if (tab.id !== state.active) add(tab.title, tab.address, 'select-tab', tab.id, 'Pestaña abierta')
    for (const item of state.bookmarks) add(item.title, item.url, 'navigate', item.url, 'Marcador')
    for (const item of state.history) add(item.title, item.url, 'navigate', item.url, 'Historial')
    for (const [title, , action, value, , local] of commands) {
      if (!state.private || !local) add(title, '', action, value || '', 'Comando')
    }
  }
  section.hidden = !homeMatches.length
  section.innerHTML = homeMatches.map(({ title, group }, i) => '<button type="button" class="plain" data-action="home-result" data-value="' +
    i + '"><strong>' + esc(title) + '</strong><small>' + esc(group) + '</small></button>').join('')
}

function handlePremiumClick(action, value) {
  switch (action) {
    case 'premium-download-view':
      if (['all', 'active', 'complete', 'recent'].includes(value)) downloadsView = value
      renderDesktop(active())
      return true
    case 'premium-extension-view':
      if (['all', 'productivity', 'utilities', 'assist', 'security'].includes(value)) extensionView = value
      renderDesktop(active())
      return true
    case 'reader-size':
      readerSize = Math.min(23, Math.max(14, readerSize + Number(value)))
      if (document.querySelector('.reader-sheet')) document.querySelector('.reader-sheet').dataset.readerSize = readerSize
      return true
    case 'reader-theme': {
      readerTheme = readerTheme === 'paper' ? 'night' : 'paper'
      const pane = document.querySelector('.reader-sheet')
      if (pane) {
        pane.dataset.readerTheme = readerTheme
        pane.querySelector('[data-action=reader-theme]').textContent = readerTheme === 'paper' ? 'Modo noche' : 'Modo claro'
      }
      return true
    }
    case 'premium-tool':
      toolboxSelection = value
      toolboxOutput = ''
      void run('route', 'toolbox')
      return true
    case 'premium-extract': {
      if (assistBusy) return true
      const url = active()?.url
      assistBusy = true
      rerenderAssist()
      void run('local-summary').then(result => {
        assistBusy = false
        if (result?.lines && url === active()?.url) assistResult = { ...result, url }
        rerenderAssist()
      })
      return true
    }
    case 'assistant-remove':
      assistantAnswer = ''
      void run('assistant-disconnect')
      return true
    case 'home-result': {
      const match = homeMatches[Number(value)]
      if (match?.action === 'personalize') void openPersonalization()
      else if (match) void run(match.action, match.value)
      if ($('home-results')) $('home-results').hidden = true
      return true
    }
    case 'bookmark-edit':
      bookmarkEdit = bookmarkEdit === value ? '' : value
      renderLibrary()
      $('bookmark-folder-form')?.elements.name.focus()
      return true
    default: return false
  }
}

function handlePremiumSubmit(form) {
  switch (form.id) {
    case 'assistant-config':
      assistantAnswer = ''
      void run('assistant-config', Object.fromEntries(new FormData(form)))
      return true
    case 'assistant-ask': {
      if (assistantBusy) return true
      const config = state.assistant?.endpoint
      const input = { question: form.elements.question.value, includePage: Boolean(form.elements.page?.checked) }
      assistantBusy = true
      assistantAnswer = ''
      rerenderAssist()
      void run('assistant-ask', input).then(result => {
        assistantBusy = false
        if (result?.answer && state?.assistant?.endpoint === config) assistantAnswer = result.answer
        rerenderAssist()
      })
      return true
    }
    case 'work-left-form':
    case 'work-right-form':
      delete form.elements.url.dataset.dirty
      form.elements.url.blur()
      void run('work-url', { side: form.id === 'work-left-form' ? 'left' : 'right', url: form.elements.url.value })
      return true
    case 'research-notes': {
      const payload = { title: form.elements.title.value, notes: form.elements.notes.value }
      void run('project-save', payload).then(result => { if (!result?.error) researchDraft = null })
      return true
    }
    case 'research-task':
      void run('project-task', form.elements.title.value)
      form.reset()
      return true
    case 'focus-rules':
      void run('focus-rules', form.elements.rules.value)
      return true
    case 'bookmark-folder-form': {
      const id = bookmarkEdit
      bookmarkEdit = ''
      void run('bookmark-folder', { id, name: form.elements.name.value })
      return true
    }
    default: return false
  }
}

function handlePremiumInput(target) {
  if (target.id === 'work-ratio') { previewSplitRatio(Number(target.value)); return true }
  if (target.id === 'home-query') {
    updateHomeResults(target.value)
    return true
  }
  if (target.id === 'premium-download-search') {
    downloadsQuery = target.value
    $('premium-download-results').innerHTML = premiumDownloadRows()
    return true
  }
  if (target.form?.id === 'research-notes') {
    researchDraft = { space: state.space, title: target.form.elements.title.value, notes: target.form.elements.notes.value }
    return true
  }
  return false
}

function handlePremiumChange(target) {
  if (target.id === 'work-second') { void run('work-second', target.value); return true }
  if (target.id === 'work-ratio') { cancelAnimationFrame(ratioFrame); void run('work-ratio', Number(target.value)); return true }
  if (target.dataset.mediaSlider && state.media) {
    const kind = target.dataset.mediaSlider
    void run('media-control', { id: state.media.id, action: kind, value: Number(target.value) / (kind === 'position' ? 1000 : 100) })
    return true
  }
  return false
}
