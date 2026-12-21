'use strict'

const icons = {
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12h18m-11 0v2h4v-2"/>',
  plane: '<path d="M22 2 9 15m3-3-9-3 2-2 11 1m-4 4 3 9 2-2-1-11M9 15l-2 4-2 1 1-3-3-1 2-2 4 1Z"/>',
  side: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M9 5v14"/>',
  back: '<path d="m15 6-6 6 6 6"/>', forward: '<path d="m9 6 6 6-6 6"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 21v-7h6v7"/>',
  reload: '<path d="M20 10a8 8 0 1 0 0 4m0-10v6h-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  lock: '<rect x="6" y="10" width="12" height="10" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M5 15v5h14v-5"/>',
  layers: '<rect x="8" y="3" width="12" height="12" rx="2"/><path d="M16 19H6a2 2 0 0 1-2-2V7"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',
  history: '<path d="M4 10a8 8 0 1 1 2 8M4 5v5h5m3-2v5l3 2"/>',
  book: '<path d="M5 20V5a2 2 0 0 1 2-2h12v14H8a3 3 0 0 0 0 6h11m-10-8V6h7"/>',
  news: '<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="6" y="8" width="4" height="4" rx=".5"/><path d="M13 8h5m-5 4h5M6 16h12"/>',
  shield: '<path d="M12 22s7-3 7-9V6l-7-3-7 3v7c0 6 7 9 7 9z"/><path d="m9 12 2 2 4-4"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="8" cy="7" r="2.5"/><circle cx="16" cy="17" r="2.5"/>',
  window: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/>',
  private: '<path d="M3 13h18m-16 0 3-8h8l3 8M6 17h4m4 0h4"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  link: '<path d="M9 15l6-6m-7 8-2 2a4 4 0 0 1-5-5l5-5a4 4 0 0 1 5 0m2 6a4 4 0 0 0 5 0l5-5a4 4 0 0 0-5-5l-2 2" transform="translate(1 -1) scale(.91)"/>',
  volume: '<path d="M4 9h4l5-4v14l-5-4H4zm12 0a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/>',
  pin: '<path d="m9 15-5 5m3-8 5 5 4-6 4-2-5-5-2 4z"/>',
  arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
  send: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  edit: '<path d="m14.5 5.5 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20z"/>',
  alert: '<path d="m12 3 10 17H2zM12 9v4m0 3v.5"/>'
}
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">' + (icons[name] || icons.globe) + '</svg>'
const prefsUI = window.onePreferences
Object.assign(icons, {
  profile: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/>',
  extension: '<path d="M9 3h6v4h3a2 2 0 1 1 0 4h-3v6h-4v3a2 2 0 1 1-4 0v-3H3v-5h3a2 2 0 1 0 0-4H3V3z"/>',
  delete: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7"/>',
  key: '<circle cx="8" cy="10" r="4"/><path d="m11 13 7 7 3-3m-6 0 3-3"/>',
  minus: '<path d="M6 12h12"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5m-5 11h5v-5m-11 5H4v-5"/>',
  lens: '<path d="M8 5H5v3m11-3h3v3m0 8v3h-3m-8 0H5v-3"/><circle cx="12" cy="12" r="3"/>',
  weather: '<path d="M7 17a4 4 0 0 1 .5-8 5 5 0 0 1 9.6 2H18a3 3 0 1 1 0 6z"/><path d="M8 3v2m-4 .5 1.3 1.3"/>',
  calendar: '<rect x="4" y="6" width="16" height="15" rx="2"/><path d="M8 3v5m8-5v5M4 11h16"/>',
  play: '<path d="m7 5 13 7-13 7z"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  printer: '<path d="M7 9V4h10v5M7 16H4v-5h16v5h-3M7 14h10v6H7z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.7-.9 1.7m0 3v.2"/>'
})
icons.grid = '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>'
const $ = id => document.getElementById(id)
const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const attribute = value => '"' + esc(value) + '"'
let state, toastTimer, dragging, addressDirty = false, searchTerm = ''
let chromePainted = false
let lastRoute = '', lastAddressTab = '', lastAddress = '', activePanel = '', suggestions = [], lastReloadMarkup = ''
let suggestionIndex = -1, suggestionDismissTimer
let editShortcuts = false, shortcutDraft = null, showAllShortcuts = false, weatherPlaces = []
let settingsGroup = 'general', settingsQuery = '', wallpaperRevision = ''
let menuSection = '', processList = []
let navigationMenu, sidebarChoice = ''
let toolboxCatalog = [], toolboxQuery = '', toolboxGroup = '', toolboxSelection = ''
let toolboxInput = '', toolboxOutput = '', toolboxTarget = '', toolboxJob = 0, toolboxBusy = false
let lastDesktopMarkup = '', lastSidebarMarkup = '', lastTabsMarkup = ''
let overviewQuery = '', overviewFilter = 'all'
let overviewGrouping = 'space', overviewGroupingOpen = false
let libraryMode = 'bookmarks', libraryQuery = '', lastLibraryMarkup = ''
let downloadMode = 'downloads', commandQuery = ''
let lastPanelMarkup = ''
let lastNavMarkup = '', lastToolbarMarkup = '', lastTabActionsMarkup = ''
let contextId
const liquid = window.oneLiquid

const labels = { home: 'Página de inicio', news: 'Noticias', bookmarks: 'Favoritos', history: 'Historial',
  'reading-list': 'Lista de lectura', downloads: 'Descargas', spaces: 'One Spaces', sessions: 'Sesiones guardadas',
  settings: 'Configuración', shield: 'One Shield', about: 'Acerca de One Browser',
  help: 'Ayuda', updates: 'Novedades e historial', version: 'Versión', profiles: 'Perfiles locales',
  passwords: 'Contraseñas y autocompletar', extensions: 'Extensiones',
  'clear-data': 'Eliminar datos de navegación', tasks: 'Procesos del navegador', toolbox: 'Caja de herramientas', calendar: 'Agenda', widgets: 'Tiempo', search: 'One Search' }
const active = () => state?.tabs.find(tab => tab.id === state.active)
const currentProfile = () => state?.profiles.find(profile => profile.id === state.currentProfile)
const profileName = () => currentProfile()?.name.trim() || ''
const fmtDate = t => new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'short' })
const panelGlass = liquid.surface($('panel'), () => {
  if ($('panel').dataset.panel === 'menu') {
    menuSection = ''
    navigationMenu = null
  }
  $('panel').dataset.panel = ''
  delete $('panel').dataset.floating
})
const libraryGlass = liquid.surface($('library'))
const contextGlass = liquid.surface($('context-menu'), () => {
  document.querySelectorAll('.context-backdrop').forEach(backdrop => {
    backdrop.hidden = true
    backdrop.removeAttribute('src')
  })
  const id = contextId
  contextId = null
  if (id) void run('context-settled', id)
})

function button(label, glyph, action, value = '', props = '') {
  return '<button type="button" class="control" title=' + attribute(label) + ' aria-label=' +
    attribute(label) + ' data-action=' + attribute(action) + ' data-value=' + attribute(value) +
    (props ? ' ' + props : '') + '>' + icon(glyph) + '</button>'
}

function textButton(label, action, value = '', primary = false) {
  return '<button type="button" class="' + (primary ? 'primary' : 'plain') + '" data-action=' +
    attribute(action) + ' data-value=' + attribute(value) + '>' + esc(label) + '</button>'
}

function showToast(text) {
  if (!text) return
  clearTimeout(toastTimer)
  $('toast').textContent = text
  $('toast').hidden = false
  toastTimer = setTimeout(() => { $('toast').hidden = true }, 3200)
}

async function run(name, value) {
  try {
    const result = await window.one.action(name, value)
    if (result?.error || result?.message) showToast(result.error || result.message)
    return result
  } catch { showToast('No se pudo completar la operación.'); return { error: true } }
}

function tabMarkup(tab) {
  const selected = state.active === tab.id
  const title = tab.route === 'search' ? tab.title : tab.route ? labels[tab.route] || 'Nueva pestaña' : tab.title
  return '<div class="tab ' + (selected ? 'selected ' : '') + (tab.pinned ? 'pinned' : '') +
    '" draggable="true" data-tab=' + attribute(tab.id) + '><button type="button" class="tab-main" data-action="select-tab" data-value=' +
    attribute(tab.id) + ' aria-pressed="' + selected + '" title=' + attribute(title) + '>' +
    (tab.route === 'search' ? icon('search') : tab.icon ? '<img alt="" src=' + attribute(tab.icon) + '>' :
      icon(tab.pinned ? 'pin' : tab.route ? 'home' : 'globe')) +
    '<span class="tab-title">' + esc(title) + '</span>' + (tab.audible ? icon('volume') : '') +
    '</button>' + (state.settings.showTabClose ? button('Cerrar pestaña', 'close', 'close-tab', tab.id,
      'class-extra="tab-close"') : '') + '</div>'
}

function revealActiveTab() {
  const track = $('tabs')
  const selected = track.querySelector('.tab.selected')
  if (!selected || !track.clientWidth) return
  const start = selected.offsetLeft - 3
  const end = selected.offsetLeft + selected.offsetWidth + 3
  if (start < track.scrollLeft) track.scrollLeft = start
  else if (end > track.scrollLeft + track.clientWidth) track.scrollLeft = end - track.clientWidth
}

function updateCaptionInsets() {
  const overlay = navigator.windowControlsOverlay
  const area = overlay?.visible ? overlay.getTitlebarAreaRect() : null
  const style = document.documentElement.style
  if (!area || area.width <= 0) {
    style.removeProperty('--caption-left')
    style.removeProperty('--caption-right')
    return
  }
  style.setProperty('--caption-left', Math.ceil(Math.max(0, area.left)) + 'px')
  style.setProperty('--caption-right', Math.ceil(Math.max(0, innerWidth - area.right)) + 'px')
}

function setSection(id, markup, previous) {
  if (markup === previous) return previous
  const container = $(id)
  const selector = '[data-selection-track]'
  const focused = container.contains(document.activeElement) && document.activeElement.closest(selector + ' button')
  const tracks = new Map([...container.querySelectorAll(selector)].map(track =>
    [track.dataset.selectionTrack, track]))
  const fragment = document.createRange().createContextualFragment(markup)
  for (const fresh of fragment.querySelectorAll(selector)) {
    const track = tracks.get(fresh.dataset.selectionTrack)
    if (!track) continue
    tracks.delete(fresh.dataset.selectionTrack)
    for (const child of [...track.children]) {
      if (!child.classList.contains('selection-fill')) child.remove()
    }
    track.append(...fresh.childNodes)
    fresh.replaceWith(track)
  }
  for (const track of tracks.values()) liquid.forgetSelection(track)
  const indicator = container.matches(selector) && container.querySelector(':scope > .selection-fill')
  if (indicator) {
    for (const child of [...container.childNodes]) if (child !== indicator) child.remove()
    container.append(fragment)
  } else container.replaceChildren(fragment)
  if (focused) container.querySelector('button[data-action="' + CSS.escape(focused.dataset.action) +
    '"][data-value="' + CSS.escape(focused.dataset.value) + '"]')?.focus({ preventScroll: true })
  for (const close of container.querySelectorAll('[class-extra="tab-close"]')) close.classList.add('tab-close')
  if (container.matches(selector)) liquid.select(container)
  for (const track of container.querySelectorAll(selector)) liquid.select(track)
  return markup
}

function applyGlass(settings) {
  const root = document.documentElement
  const motionWasReduced = root.dataset.reduceMotion
  root.dataset.uiSize = settings.uiSize
  root.dataset.glass = settings.liquidGlass && !state.reduceTransparency && root.dataset.theme !== 'contrast'
  root.dataset.glassTint = settings.glassTint
  root.dataset.glassCorners = settings.glassCorners
  root.dataset.shine = settings.glassShine
  root.style.setProperty('--glass-opacity', settings.glassOpacity + '%')
  root.style.setProperty('--glass-blur', settings.glassBlur + 'px')
  root.style.setProperty('--glass-saturation', settings.glassSaturation + '%')
  root.style.setProperty('--glass-refraction', settings.glassRefraction / 100)
  root.dataset.reduceMotion = settings.reducedMotion
  root.dataset.motionStyle = settings.motionStyle
  root.dataset.toolbarStyle = settings.toolbarStyle
  root.dataset.tabShape = settings.tabShape
  root.dataset.sidebarMode = settings.vertical ? 'wide' : settings.sidebarMode
  root.dataset.dockStyle = settings.dockStyle
  root.dataset.shortcutStyle = settings.shortcutStyle
  root.style.setProperty('--home-shade', settings.homeShade + '%')
  root.style.setProperty('--wallpaper-position', settings.wallpaperPosition + '%')
  root.style.setProperty('--shortcut-columns', settings.shortcutColumns)
  const [toolbar, tabs] = prefsUI.chromeSizes[settings.density]
  root.style.setProperty('--toolbar-height', toolbar + 'px')
  root.style.setProperty('--tabs-height', tabs + 'px')
  root.style.setProperty('--side', prefsUI.sidebarWidth(settings) + 'px')
  root.style.setProperty('--work-edge', prefsUI.workspaceMetrics.edge + 'px')
  root.style.setProperty('--work-toolbar', prefsUI.workspaceMetrics.toolbar + 'px')
  root.style.setProperty('--split-heading', prefsUI.workspaceMetrics.paneHeading + 'px')
  for (const [edge, size] of Object.entries(prefsUI.webFrame)) root.style.setProperty('--web-frame-' + edge, size + 'px')
  root.style.setProperty('--library-width', settings.libraryWidth + 'px')
  root.style.setProperty('--panel-width', settings.panelWidth + 'px')
  root.style.setProperty('--bottom-bar-height', prefsUI.bottomBarHeight + 'px')
  if (motionWasReduced !== root.dataset.reduceMotion) liquid.motionChanged()
}

function loadWallpaper() {
  if (wallpaperRevision === state.wallpaperRevision) return
  const target = wallpaperRevision = state.wallpaperRevision
  const style = document.documentElement.style
  style.removeProperty('--wallpaper-custom')
  if (!target) return
  void run('wallpaper-image', target).then(result => {
    if (state?.wallpaperRevision === target && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(result?.image || '')) {
      style.setProperty('--wallpaper-custom', 'url("' + result.image + '")')
    }
  })
}

function render(next) {
  const selectionChanged = state?.active !== next.active || state?.settings.vertical !== next.settings.vertical
  const switchedView = state?.overview !== next.overview || lastRoute !== next.tabs.find(tab => tab.id === next.active)?.route
  if (next.overview && !state?.overview) overviewQuery = ''
  state = next
  const tab = active()
  if (!tab) return
  document.documentElement.dataset.theme = state.private || state.settings.theme === 'dark' ||
    (state.settings.theme === 'system' && state.dark) ? 'dark' :
    state.settings.theme === 'contrast' ? 'contrast' : 'light'
  document.documentElement.dataset.private = state.private
  oneCatalog.applyAccent(document.documentElement, state.settings.accent, document.documentElement.dataset.theme)
  document.body.dataset.wallpaper = state.settings.homeMood
  document.body.dataset.platform = state.screen
  document.body.dataset.material = state.material || 'solid'
  $('fullscreen-controls').hidden = !state.compact
  if (state.compact && !$('fullscreen-controls').hasChildNodes()) {
    const close = button('Cerrar ventana', 'close', 'window-close')
    const minimize = button('Minimizar ventana', 'minus', 'window-minimize')
    const exit = button('Salir de pantalla completa', state.screen === 'darwin' ? 'expand' : 'window', 'fullscreen')
    $('fullscreen-controls').innerHTML = state.screen === 'darwin' ? close + minimize + exit : minimize + exit + close
  }
  applyGlass(state.settings)
  loadWallpaper()
  const home = tab.route === 'home' && !state.workMode
  document.body.classList.toggle('home-mode', home && !state.overview)
  document.body.classList.toggle('wallpaper-mode', !state.private || Boolean(tab.route) || state.overview)
  document.body.classList.toggle('work-mode', Boolean(state.workMode) && !state.overview)
  document.body.classList.toggle('web-page-mode', !tab.route && !tab.error && !state.workMode && !state.overview)
  document.body.classList.toggle('focus-mode', Boolean(state.focus))
  document.documentElement.style.setProperty('--work-ratio', (dividerDrag?.ratio || state.ratio) / 100)
  document.body.classList.toggle('one-tab', state.tabs.length === 1 && !state.settings.showHomeTab)
  document.body.classList.toggle('vertical', state.settings.vertical)
  const loading = tab.busy && !tab.route
  const reloadLabel = loading ? 'Detener carga' : 'Recargar'
  lastNavMarkup = setSection('nav-buttons',
    button('Barra lateral', 'side', 'sidebar', '', 'aria-pressed="' + state.sidebar + '"') +
    button('Atrás', 'back', 'back', '', tab.back || (tab.route && tab.url) ? '' : 'disabled') +
    button('Adelante', 'forward', 'forward', '', tab.forward ? '' : 'disabled'), lastNavMarkup)
  lastReloadMarkup = setSection('reload-site', tab.route ? '' :
    button(reloadLabel, loading ? 'close' : 'reload', loading ? 'stop' : 'reload'), lastReloadMarkup)
  $('location').classList.toggle('loading', loading)
  const secure = tab.url.startsWith('https:') && !tab.error && tab.url === tab.address && !tab.route
  $('site').innerHTML = icon(secure ? 'lock' : tab.route ? 'search' : 'globe')
  $('site').disabled = Boolean(tab.route)
  $('site').title = secure ? 'Conexión HTTPS' : 'Información del sitio'
  $('favorite-site').innerHTML = icon('star')
  $('favorite-site').disabled = Boolean(tab.route || state.private || !tab.url)
  $('favorite-site').hidden = $('favorite-site').disabled
  lastTabActionsMarkup = setSection('tab-actions', button('Nueva pestaña', 'plus', 'new-tab') +
    button('Todas las pestañas', 'layers', 'overview', '', 'aria-pressed="' + state.overview + '"'), lastTabActionsMarkup)
  lastToolbarMarkup = setSection('tool-buttons', (state.private ? '<span class="private-label">Privado</span>' : '') +
    (!state.private ? button('Marcadores', 'book', 'library', '', 'aria-pressed="' + state.library + '"') : '') +
    button('Vista dividida', 'window', 'work-mode', state.workMode ? '' : 'split', 'aria-pressed="' + Boolean(state.workMode) + '"') +
    button('Descargas', 'download', 'panel', 'downloads') +
    (!state.private ? '<button type="button" class="control toolbar-profile" data-action="panel" data-value="profile" ' +
      'aria-label=' + attribute('Perfiles · ' + profileName()) + ' title=' + attribute('Perfiles · ' + profileName()) +
      ' aria-expanded="' + (state.panel === 'profile') + '">' + profileImage(currentProfile()) + '</button>' : '') +
    button('Más opciones', 'more', 'menu', '', 'aria-expanded="' + (state.panel === 'menu') + '"'), lastToolbarMarkup)
  if (lastAddressTab !== tab.id || (lastAddress !== tab.address && !addressDirty)) {
    $('address').value = tab.address
    addressDirty = false
    hideSuggestions()
  }
  lastAddressTab = tab.id
  lastAddress = tab.address
  const related = state.tabs.filter(entry => entry.space === state.space)
  const tabs = related.map(tabMarkup).join('')
  lastTabsMarkup = setSection('tabs', tabs, lastTabsMarkup)
  if (selectionChanged) revealActiveTab()
  $('sidebar').hidden = !state.sidebar && !state.settings.vertical
  document.body.classList.toggle('bottom-dock', !$('sidebar').hidden && !prefsUI.sidebarWidth(state.settings))
  if (!$('sidebar').hidden) lastSidebarMarkup = setSection('sidebar', sidebarMarkup(tab, tabs), lastSidebarMarkup)
  if (tab.route === 'downloads' && storageChecked !== state.downloadDirectory) {
    storageChecked = state.downloadDirectory
    void run('download-storage')
  }
  if (lastRoute !== tab.route) {
    if (tab.route === 'tasks') void refreshProcesses()
    if (tab.route === 'toolbox' && !toolboxCatalog.length) void loadTools()
    searchTerm = ''; editShortcuts = false; shortcutDraft = null
    if (tab.route !== 'settings') settingsQuery = ''
  }
  lastRoute = tab.route
  if (switchedView) $('desktop').scrollTop = 0
  renderDesktop(tab)
  renderLibrary()
  renderPanel()
  window.oneSetup.render(state)
  tickPremium()
  if (!chromePainted) {
    chromePainted = true
    requestAnimationFrame(() => requestAnimationFrame(() => void run('chrome-ready')))
  }
}

function sideButton(label, glyph, action, value, chosen, color) {
  return '<button type="button" class="plain side-item' + (chosen ? ' active' : '') + (color ? ' space-row' : '') +
    '" title=' + attribute(label) + ' aria-label=' + attribute(label) + ' data-action=' + attribute(action) +
    ' data-value=' + attribute(value) + (color ? ' data-space-color=' + attribute(color) : '') + ' aria-pressed="' + Boolean(chosen) + '">' +
    icon(glyph) + (color ? '<i class="dot" data-color=' + attribute(color) + '></i>' : '') +
    '<span class="side-label">' + esc(label) + '</span></button>'
}

function sidebarMarkup(tab, tabs) {
  const local = !state.private
  if (!prefsUI.sidebarWidth(state.settings)) {
    return '<nav class="bottom-nav" aria-label="Secciones del navegador" data-selection-track="dock">' +
      sideButton('Inicio', 'home', 'dock-open', 'home', tab.route === 'home' && !state.overview && !state.library && !state.panel) +
      sideButton('Pestañas', 'layers', 'dock-open', 'tabs', state.overview && !state.library && !state.panel) +
      (local ? sideButton('Marcadores', 'book', 'dock-open', 'bookmarks', state.library && !state.panel) : '') +
      sideButton('Descargas', 'download', 'dock-open', 'downloads', state.panel === 'downloads') +
      (local ? sideButton('Ajustes', 'settings', 'dock-open', 'settings', tab.route === 'settings' && !state.overview && !state.library && !state.panel) : '') +
      '</nav>'
  }
  const spaceList = local && state.settings.showSpaces ? '<div class="dock-section">' +
    '<div class="spaces-heading">' + textButton('Espacios', 'route', 'spaces') +
    button('Nuevo espacio', 'plus', 'new-space') + '</div>' +
    state.spaces.map(space => sideButton(space.name, space.id === 'trabajo' ? 'briefcase' : space.icon || 'layers',
      'space-open', space.id, space.id === state.space || !state.space && space.id === 'personal', space.color)).join('') +
    '</div>' : ''
  const options = [
    ['home', 'Inicio', 'home', 'home', '', tab.route === 'home' && !state.overview],
    ['news', 'Noticias', 'news', 'route', 'news', local && tab.route === 'news'],
    ['spaces', 'Espacios', 'layers', 'route', 'spaces', local && tab.route === 'spaces'],
    ['library', 'Marcadores', 'star', 'library', '', local && state.library],
    ['history', 'Historial', 'history', 'route', 'history', local && tab.route === 'history'],
    ['downloads', 'Descargas', 'download', 'route', 'downloads', tab.route === 'downloads' || state.panel === 'downloads'],
    ['extensions', 'Extensiones', 'extension', 'route', 'extensions', local && tab.route === 'extensions'],
    ['settings', 'Configuración', 'settings', 'route', 'settings', local && tab.route === 'settings']
  ].filter(([name]) => local || !['news', 'spaces', 'library', 'history', 'extensions', 'settings'].includes(name))
  const available = options.filter(option => option[5]).map(option => option[0])
  const choice = available.includes(sidebarChoice) ? sidebarChoice :
    ['downloads', 'library', tab.route].find(key => available.includes(key))
  return '<div class="dock-brand"><img src="brand.png" alt=""><strong>One Browser</strong></div>' +
    '<nav class="dock-links" aria-label="Secciones del navegador" data-selection-track="sidebar">' +
    options.map(([key, label, glyph, action, value]) => sideButton(label, glyph, action, value, key === choice)).join('') +
    '</nav>' + spaceList + (state.settings.vertical ? '<div class="dock-section"><div class="side-caption">Pestañas abiertas</div>' +
      '<div class="vertical-tab-list" data-selection-track="vertical-tabs">' + tabs + '</div></div>' : '')
}

function renderDesktop(tab) {
  let markup = ''
  if (state.overview) markup = overviewMarkup()
  else if (state.workMode) markup = premiumWorkspace(tab)
  else if (tab.route === 'home') markup = renderHome()
  else if (tab.route === 'search') markup = oneSearchMarkup(tab)
  else if (tab.route) markup = routeMarkup(tab.route)
  else if (tab.error) markup = '<div class="surface error-page">' + icon('alert') +
    '<h1>No se pudo abrir la página</h1><p>' + esc(tab.address) + '</p><code>' + esc(tab.error) +
    '</code>' + textButton('Volver a intentar', 'reload', '', true) + ' ' + textButton('Página de inicio', 'home') + '</div>'
  const focused = document.activeElement
  const setting = focused?.dataset?.setting
  const settingsScroll = $('settings-content')?.scrollTop
  const workScroll = state.workMode && [...$('desktop').querySelectorAll('.work-left,.work-right')].map(pane => pane.scrollTop)
  const focusForm = (['research-notes', 'research-task', 'focus-rules', 'session-save-form'].includes(focused?.form?.id) ||
    (focused?.form?.classList.contains('split-address') && focused.dataset.dirty === 'true') ||
    focused?.form?.classList.contains('one-search-form')) ?
    { id: focused.form.id, name: focused.name, value: focused.value, caret: [focused.selectionStart, focused.selectionEnd] } : null
  const isSearch = ['settings-search', 'filter-tabs', 'home-query', 'premium-download-search'].includes(focused?.id)
  const caret = isSearch ? [focused.selectionStart, focused.selectionEnd] : null
  const inputValue = focused?.id === 'home-query' ? focused.value : null
  lastDesktopMarkup = setSection('desktop', markup, lastDesktopMarkup)
  if (settingsScroll && $('settings-content')) $('settings-content').scrollTop = settingsScroll
  if (workScroll?.length) $('desktop').querySelectorAll('.work-left,.work-right').forEach((pane, index) => {
    pane.scrollTop = workScroll[index] || 0
  })
  if (!focused?.isConnected) {
    const field = isSearch && $(focused.id)
    const workspaceInput = focusForm && $(focusForm.id)?.elements.namedItem(focusForm.name)
    if (field) {
      if (inputValue !== null) field.value = inputValue
      field.focus({ preventScroll: true })
      if (caret[0] !== null) field.setSelectionRange(...caret)
    } else if (setting && tab.route === 'settings') {
      $('desktop').querySelector('[data-setting="' + CSS.escape(setting) + '"]')?.focus({ preventScroll: true })
    } else if (workspaceInput) {
      workspaceInput.value = focusForm.value
      if (workspaceInput.form.classList.contains('split-address')) workspaceInput.dataset.dirty = 'true'
      workspaceInput.focus({ preventScroll: true })
      if (focusForm.caret[0] !== null) workspaceInput.setSelectionRange(...focusForm.caret)
    }
  }
  updateClock()
  tickPremium()
}

function switcher(name, action, items, value) {
  return '<div class="segment-track" role="group" aria-label=' + attribute(name) + ' data-selection-track=' +
    attribute(action) + '>' + items.map(([key, label, glyph]) =>
      sideButton(label, glyph || 'window', action, key, key === value)).join('') + '</div>'
}

function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, '') }
  catch { return '' }
}

function overviewGroups() {
  const query = matchSettings(overviewQuery.trim())
  const matches = state.tabs.filter(tab => {
    if (overviewFilter === 'pinned' && !tab.pinned) return false
    if (overviewFilter === 'groups' && !tab.space) return false
    if (overviewFilter === 'recent' && !tab.lastActive) return false
    if (overviewFilter.startsWith('space:') && tab.space !== overviewFilter.slice(6)) return false
    const spaceName = state.spaces.find(space => space.id === tab.space)?.name || ''
    return matchSettings([tab.title, tab.address, spaceName].join(' ')).includes(query)
  })
  const registry = new Map()
  for (const tab of matches.sort((first, second) => overviewGrouping === 'recent' || overviewFilter === 'recent'
    ? second.lastActive - first.lastActive : 0)) {
    const space = state.spaces.find(item => item.id === tab.space)
    const domain = hostOf(tab.url)
    const name = overviewFilter === 'recent' || overviewGrouping === 'recent' ? 'Por actividad' :
      overviewGrouping === 'domain' ? domain || 'Internas' : space?.name || 'Sin espacio'
    if (!registry.has(name)) registry.set(name, { name, tabs: [], icon: space?.icon || 'layers', color: space?.color || 'blue' })
    registry.get(name).tabs.push(tab)
  }
  const groups = [...registry.values()]
  return groups.filter(group => group.tabs.length).map(group =>
    '<section class="tab-gallery-group"><h2>' + premiumIcon(group.icon, group.color) + esc(group.name) + '<small>' +
    group.tabs.length + (group.tabs.length === 1 ? ' pestaña' : ' pestañas') +
    '</small></h2><div class="tab-gallery-grid">' + group.tabs.map(entry => {
      const title = entry.route ? labels[entry.route] || entry.title : entry.title
      const preview = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(entry.preview || '') ?
        '<img class="page-preview" src=' + attribute(entry.preview) + ' alt="">' :
        '<span class="page-placeholder">' + (entry.icon ? '<img src=' + attribute(entry.icon) + ' alt="">' :
          icon(entry.route === 'home' ? 'home' : 'globe')) + '<small>' + esc(entry.route ? labels[entry.route] : hostOf(entry.url)) + '</small></span>'
      return '<article class="tab-preview" data-tab=' + attribute(entry.id) + ' data-current="' + (entry.id === state.active) +
        '"><button type="button" class="open-preview" data-action="select-tab" data-value=' + attribute(entry.id) +
        ' title=' + attribute(title) + '><span class="preview-title">' + icon(entry.pinned ? 'pin' : 'window') + esc(title) + '</span>' +
        preview + '</button><div class="preview-tools">' + button('Opciones de la pestaña', 'more', 'tab-menu', entry.id) +
        button('Cerrar pestaña', 'close', 'close-tab', entry.id) + '</div></article>'
    }).join('') + '</div></section>').join('') || '<p class="empty">No hay pestañas que coincidan.</p>'
}

function overviewMarkup() {
  const filters = [['all', 'Todas las pestañas', 'grid'], ['recent', 'Recientes', 'history'], ['groups', 'Agrupadas', 'layers'], ['pinned', 'Favoritas', 'star']]
  const groups = [['space', 'Agrupar por espacio', 'layers'], ['domain', 'Agrupar por dominio', 'globe'], ['recent', 'Agrupar por actividad', 'history']]
  const groupMenu = '<div class="overview-group-control">' + textButton('Agrupar ⌄', 'overview-group-toggle') +
    (overviewGroupingOpen ? '<div class="overview-group-options dashboard-card" data-selection-track="overview-group-options">' +
      groups.map(([key, title, glyph]) => sideButton(title, glyph, 'overview-group', key, key === overviewGrouping)).join('') +
      (!state.private ? textButton('Crear grupos por dominio', 'group-tabs') : '') + '</div>' : '') + '</div>'
  const keys = state.screen === 'darwin' ? '⌘' : 'Ctrl+'
  const quickCommands = '<aside class="tab-quick dashboard-card"><h2>' + icon('lens') + 'Comandos rápidos</h2>' +
    menuItem('Buscar un comando…', 'search', 'panel', 'commands', { hint: keys + 'K' }) +
    menuItem('Nueva pestaña', 'plus', 'new-tab', '', { hint: keys + 'T' }) +
    menuItem('Cerrar pestaña', 'close', 'close-tab', '', { hint: keys + 'W' }) +
    menuItem('Duplicar pestaña', 'window', 'overview-duplicate', '') + '</aside>'
  return '<section class="overview-page glass-window"><header class="overview-header"><div class="overview-title">' +
    premiumIcon('layers', 'blue') + '<div><h1>Pestañas</h1><span class="muted">' +
    state.tabs.length + (state.tabs.length === 1 ? ' abierta' : ' abiertas') +
    '</span></div></div><label class="pane-search">' + icon('search') +
    '<input id="filter-tabs" type="search" placeholder="Buscar pestañas" aria-label="Buscar pestañas" value=' +
    attribute(overviewQuery) + '></label><div class="overview-actions">' +
    groupMenu +
    textButton('Nueva pestaña', 'new-tab', '', true) + button('Cerrar gestor', 'close', 'overview') +
    '</div></header><div class="overview-content"><nav class="overview-nav dashboard-card">' + switcher('Filtrar pestañas', 'overview-filter', filters, overviewFilter) +
    (state.spaces.length ? '<h3>Espacios</h3>' + state.spaces.map(space => sideButton(space.name, space.icon || 'layers',
      'overview-filter', 'space:' + space.id, overviewFilter === 'space:' + space.id, space.color)).join('') : '') +
    (!state.private ? textButton('Sesiones guardadas', 'route', 'sessions') : '') +
    '</nav><div id="overview-tabs">' + overviewGroups() + '</div>' + quickCommands + '</div></section>'
}

function libraryEntries() {
  const query = matchSettings(libraryQuery.trim())
  const entries = state[libraryMode].filter(item => matchSettings(item.title + ' ' + item.url + ' ' + (item.folder || '')).includes(query))
  if (!entries.length) return '<p class="empty">' + (query ? 'Sin coincidencias.' : 'Aún no hay páginas guardadas.') + '</p>'
  const groups = new Map()
  for (const item of entries) {
    const name = libraryMode === 'bookmarks' ? item.folder || 'Barra de favoritos' : item.read ? 'Leídos' : 'Pendientes'
    if (!groups.has(name)) groups.set(name, [])
    groups.get(name).push(item)
  }
  return [...groups].map(([name, items]) => '<details class="library-group" open><summary>' +
    icon('layers') + '<span>' + esc(name) + '</span></summary>' +
    items.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))).map(item => {
      const glyph = /^data:image\/(png|jpeg|gif|webp|x-icon);base64,/.test(item.icon || '') ?
        '<img alt="" src=' + attribute(item.icon) + '>' : icon(libraryMode === 'bookmarks' ? 'globe' : 'book')
      const controls = libraryMode === 'reading' ?
        button(item.read ? 'Marcar pendiente' : 'Marcar leído', item.read ? 'reload' : 'check', 'toggle-read', item.id) :
        button(item.pinned ? 'Desfijar marcador' : 'Fijar marcador', 'star', 'bookmark-pin', item.id,
          'aria-pressed="' + Boolean(item.pinned) + '"') + button('Cambiar carpeta', 'edit', 'bookmark-edit', item.id)
      return '<div class="row library-row"><button type="button" class="plain row-grow" data-action="navigate" data-value=' +
        attribute(item.url) + ' title=' + attribute(item.url) + '>' + glyph + '<span class="row-title">' +
        esc(item.title || item.url) + '</span></button>' + controls +
        button('Quitar página', 'close', 'remove-item', libraryMode + '|' + item.id) + '</div>' +
        (libraryMode === 'bookmarks' && bookmarkEdit === item.id ?
          '<form id="bookmark-folder-form"><input class="field" name="name" maxlength="65" aria-label="Nombre de carpeta" placeholder="Nombre de carpeta" value=' +
          attribute(item.folder || '') + '><button class="primary" type="submit">Guardar</button></form>' : '')
    }).join('') + '</details>').join('')
}

function renderLibrary() {
  const panel = $('library')
  if (!state.library) { libraryGlass.close(); return }
  const focused = document.activeElement?.id === 'library-search'
  const caret = focused ? [$('library-search').selectionStart, $('library-search').selectionEnd] : null
  lastLibraryMarkup = setSection('library', '<div class="library-brand"><img src="brand.png" alt=""><strong>One Browser</strong></div><header class="panel-head"><h2>' + icon('book') + 'Marcadores</h2>' +
    button('Cerrar biblioteca', 'close', 'library') + '</header>' +
    switcher('Biblioteca', 'library-mode', [['bookmarks', 'Favoritos', 'star'], ['reading', 'Lectura', 'book']], libraryMode) +
    '<label class="pane-search">' + icon('search') + '<input id="library-search" type="search" placeholder="Buscar en la biblioteca" aria-label="Buscar en la biblioteca" value=' +
    attribute(libraryQuery) + '></label><div id="library-items">' + libraryEntries() + '</div><footer>' +
    textButton(libraryMode === 'reading' ? 'Guardar para leer' : 'Añadir favorito',
      libraryMode === 'reading' ? 'read-later' : 'favorite') +
    textButton('Ver todos', 'route', libraryMode === 'reading' ? 'reading-list' : 'bookmarks') + '</footer>', lastLibraryMarkup)
  libraryGlass.show()
  liquid.select(panel.querySelector('[data-selection-track]'))
  if (focused && document.activeElement !== $('library-search')) {
    $('library-search').focus({ preventScroll: true })
    // Los campos de búsqueda de Chromium no exponen selección.
    if (caret[0] !== null) $('library-search').setSelectionRange(...caret)
  }
}

const siteIcons = new Set(['youtube', 'github', 'x', 'reddit', 'wikipedia', 'googlegemini', 'netflix', 'spotify', 'instagram', 'tiktok', 'gmail', 'drive', 'amazon'])

function shortcutGlyph(item) {
  const key = item.icon || ''
  const raster = oneCatalog.shortcutRasterIcons.includes(key)
  return key === 'ione' ? '<img src="brand.png" alt="">' :
    siteIcons.has(key) ? '<img class="service-icon" src="brands/' + key + (raster ? '.png' : '.svg') + '" alt="">' :
    '<span>' + esc(item.title.slice(0, 1).toUpperCase()) + '</span>'
}

function shortcutTile(item) {
  const key = item.icon || ''
  return '<div class="shortcut"><button type="button" class="shortcut-tile" data-action="' +
    (editShortcuts ? 'shortcut-edit' : 'navigate') + '" data-value=' +
    attribute(editShortcuts ? item.id : item.url) + ' title=' + attribute(item.url) +
    '><span class="shortcut-icon" data-site=' + attribute(key) + '>' + shortcutGlyph(item) +
    '</span><span class="shortcut-name">' + esc(item.title) + '</span></button>' +
    (editShortcuts ? button('Quitar ' + item.title, 'close', 'shortcut-remove', item.id, 'data-remove-shortcut') : '') + '</div>'
}

function shortcutForm() {
  if (!shortcutDraft) return ''
  return '<form id="shortcut-form" class="shortcut-form"><label>Nombre<input name="title" id="shortcut-title" maxlength="50" required value=' +
    attribute(shortcutDraft.title) + '></label><label>Dirección web<input name="url" maxlength="8192" required placeholder="ejemplo.com" value=' +
    attribute(shortcutDraft.url) + '></label><div class="shortcut-form-buttons"><button type="submit" class="primary">Guardar</button>' +
    textButton('Cancelar', 'shortcut-cancel') + '</div></form>'
}

function homeShortcuts() {
  const preferred = oneCatalog.defaultShortcutIds
  const first = preferred.map(id => state.shortcuts.find(item => item.id === id)).filter(Boolean)
  return [...first, ...state.shortcuts.filter(item => !first.includes(item))]
}

function homeRecent() {
  return '<section class="home-recent"><button type="button" class="home-recent-title" data-action="route" data-value="history">' +
    '<span>Continuar navegando</span>' + icon('forward') + '</button><div class="home-recent-list">' +
    (state.history.slice(0, 2).map(item => '<button type="button" class="home-recent-site" data-action="resume" data-value=' +
      attribute(item.url) + '><span class="home-recent-icon">' + icon('globe') + '</span><span><strong>' +
      esc(item.title || item.url) + '</strong><small>' + esc(item.url) + '</small></span></button>').join('') ||
      '<p>Aquí aparecerán tus páginas recientes.</p>') + '</div></section>'
}

function weatherDescription(code) {
  if (code === 0) return 'Despejado'
  if (code === 1 || code === 2) return 'Parcialmente nuboso'
  if (code === 3) return 'Cubierto'
  if ([45, 48].includes(code)) return 'Niebla'
  if (code < 60) return 'Llovizna'
  if (code < 70) return 'Lluvia'
  if (code < 80 || [85, 86].includes(code)) return 'Nieve'
  if (code < 95) return 'Chubascos'
  return 'Tormenta'
}

function weatherReading() {
  const weather = state.weather
  if (!weather) return '<strong>Tiempo</strong><small>Elige una ciudad</small>'
  return '<strong>' + esc(weather.label.split(',')[0]) + '</strong><span class="widget-temp">' +
    esc(Math.round(weather.temperature)) + '°</span><small>' + esc(weatherDescription(weather.code)) + '</small>'
}

function weatherMarkup() {
  if (state.private) return '<p>El tiempo se configura desde una ventana normal.</p>'
  const choices = weatherPlaces.map((label, index) => '<div class="row"><span class="row-grow">' +
    esc(label) + '</span>' + textButton('Seleccionar', 'weather-select', index) + '</div>').join('')
  const current = state.weather ? '<div class="card"><div class="row weather-reading">' + icon('weather') +
    '<div class="row-grow">' + weatherReading() + '<small class="muted">Actualizado ' +
    esc(new Date(state.weather.updated).toLocaleString('es')) + '</small></div>' +
    textButton('Actualizar', 'weather-refresh') + '</div></div>' : ''
  return current + '<form id="weather-form" class="surface-form"><input class="field" name="city" required minlength="2" maxlength="85" placeholder="Nombre de una ciudad" aria-label="Ciudad">' +
    '<button class="primary" type="submit">Buscar ciudad</button></form><div id="weather-places">' + choices + '</div>' +
    '<p class="muted">' + textButton('Datos meteorológicos de Open-Meteo', 'navigate', 'https://open-meteo.com/') + '</p>'
}

function calendarMarkup() {
  if (state.private) return '<p>Abre la agenda desde una ventana normal.</p>'
  const events = state.events.map(item => '<div class="row">' + icon('calendar') +
    '<span class="row-grow"><strong class="row-title">' + esc(item.title) + '</strong><span class="row-subtitle">' +
    esc(new Date(item.time).toLocaleString('es')) + '</span></span>' +
    button('Eliminar evento', 'close', 'calendar-remove', item.id) + '</div>').join('')
  return '<form id="calendar-form" class="card feature-form">' +
    '<label>Evento<input class="field" name="title" required maxlength="100"></label>' +
    '<label>Fecha y hora<input class="field" name="when" type="datetime-local" required></label>' +
    '<button class="primary" type="submit">Añadir evento</button></form><div class="card">' +
    (events || '<div class="empty">La agenda está vacía.</div>') + '</div>'
}

function coverCard({ photo, url, title, source }, featured = false) {
  return '<button type="button" class="headline-card headline-cover" data-action="navigate" data-value=' +
    attribute(url) + '><img src=' + attribute(photo) + ' alt=""><span class="headline-cover-copy">' +
    '<span class="headline-source">' + (featured ? 'Destacada · ' : '') + esc(source) + '</span><strong>' +
    esc(title) + '</strong></span>' + icon('arrow') + '</button>'
}

function newsHeadlines(news, limit) {
  const stories = (limit ? news.stories.slice(0, limit) : news.stories).map(({ title, source, url }) =>
    '<button type="button" class="headline-card" data-action="navigate" data-value=' +
    attribute(url) + '><span class="headline-source">' + esc(source) + '</span><strong>' + esc(title) + '</strong>' +
    icon('arrow') + '</button>').join('')
  return stories ? '<div class="headlines">' + stories + '</div>' : '<p class="headline-status">' +
    (news.pending ? 'Cargando titulares…' : 'Los titulares no están disponibles en este momento.') + '</p>'
}

function homeNews(news) {
  return '<section class="home-group home-news" aria-labelledby="news-title"><div class="home-group-head">' +
    '<h2 id="news-title">Noticias</h2><button type="button" class="shortcut-edit" data-action="route" data-value="news">' +
    'Ver todas' + icon('forward') + '</button></div>' + (news.covers[0] ? coverCard(news.covers[0], true) : '') +
    newsHeadlines(news, 4) + '</section>'
}

function newsPage() {
  const news = state.news
  const date = new Intl.DateTimeFormat('es', { dateStyle: 'full' }).format(new Date())
  return '<section class="news-page home-news" aria-labelledby="news-page-title">' +
    '<header class="news-page-header"><div><p>' + esc(date) + '</p><h1 id="news-page-title">Noticias</h1></div>' +
    (news ? textButton('Google Noticias ↗', 'navigate', news.url) : '') + '</header>' +
    (news ? (news.covers.length ? '<section><h2>En portada</h2><div class="news-cover-grid">' +
      news.covers.map((story, index) => coverCard(story, index === 0)).join('') + '</div></section>' : '') +
      '<section class="news-latest"><div class="home-group-head"><h2>Últimos titulares</h2>' +
      (news.updated ? '<span class="headline-source">Actualizado a las ' + esc(new Date(news.updated)
        .toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })) + '</span>' : '') +
      '</div>' + newsHeadlines(news) + '</section>' :
      '<p class="headline-status">Abre Noticias desde una ventana normal.</p>') + '</section>'
}

function renderHome() {
  const privateMode = state.private
  const name = profileName()
  const settings = state.settings
  const all = editShortcuts ? state.shortcuts : homeShortcuts()
  const limit = oneCatalog.defaultShortcutIds.length
  const displayed = editShortcuts || showAllShortcuts ? all :
    all.filter((item, index) => index < limit || !item.icon)
  const customize = '<button type="button" class="shortcut-edit" data-action="personalize">' + icon('edit') + 'Personalizar</button>'
  const clock = settings.showClock ? '<time id="clock-time" class="clock-time" aria-label="Hora local"></time>' : ''
  const date = settings.showDate ? '<div id="clock-date" class="clock-date"></div>' : ''
  const heading = privateMode ? '<h1 id="greeting">Navegación privada</h1>' : settings.showGreeting ?
    '<h1 id="greeting"><span id="greeting-time">Hola</span>' + (name ?
      ', <span class="greeting-accent">' + esc(name) + '</span>' : '') + '</h1>' : ''
  return '<section class="home' + (privateMode ? '' : ' browser-home') +
    '" data-private="' + privateMode + '" data-layout=' + attribute(settings.homeLayout) + ' data-align=' + attribute(settings.homeAlign) + '>' +
    '<div class="home-layout"><div class="hero' + (privateMode ? '' : ' home-masthead') + '">' + (privateMode ? clock + heading + date :
      '<div class="home-intro"><div class="home-hero-brand"><img src="brand.png" alt=""><span>One Browser</span></div>' +
      (clock || date ? '<div class="home-clock">' + clock + date + '</div>' : '') + '</div>' + heading) +
    '<form class="home-search" id="home-form"><span class="search-glyph">' + icon('search') + '</span>' +
    '<input name="query" id="home-query" aria-label="Dirección o búsqueda en ' + esc(state.settings.engine) +
    '" placeholder="Busca en la web o escribe una URL" autocomplete="off" maxlength="8192">' +
    (!privateMode ? button('Búsqueda visual con Google Lens', 'lens', 'visual-search') : '') +
    '<button type="submit" class="search-submit" aria-label="Buscar">' + icon('send') + '</button></form><div id="home-results" class="home-results" hidden></div>' +
    (privateMode ? '<p class="hint">Al cerrar esta ventana se borran sus cookies y almacenamiento temporal. Tu red y los sitios web aún pueden registrar actividad.</p>' : '') +
    '</div>' + (privateMode || settings.showShortcuts ? '' : '<div class="home-personalize">' + customize + '</div>') +
    (privateMode || !settings.showShortcuts ? '' : '<section class="home-group" aria-labelledby="shortcuts-title">' +
      '<div class="home-group-head"><h2 id="shortcuts-title">' + icon('grid') + 'Accesos rápidos</h2><div class="shortcut-tools">' +
      (!editShortcuts && (all.length > displayed.length || showAllShortcuts) ? button(showAllShortcuts ? 'Ver menos' : 'Ver todos los accesos', 'more', 'shortcut-expand') : '') +
      '<button type="button" class="shortcut-edit" data-action="shortcut-add">' + icon('plus') + 'Añadir</button>' +
      '<button type="button" class="shortcut-edit" data-action="shortcut-toggle">' +
      icon(editShortcuts ? 'check' : 'settings') + (editShortcuts ? 'Listo' : 'Editar') + '</button>' + customize + '</div></div>' +
      shortcutForm() + '<div class="shortcuts-grid">' + displayed.map(shortcutTile).join('') + '</div></section>') +
    (!privateMode && state.history.length && settings.homeLayout !== 'minimal' ? homeRecent() : '') +
    (!privateMode && settings.showHomeWidgets ? premiumHomeWidgets() : '') +
    (!privateMode && state.news ? homeNews(state.news) : '') + '</div></section>'
}

function updateClock() {
  if (!state || !$('desktop').querySelector('.home,.overview-hero')) return
  const now = new Date()
  if ($('clock-time')) {
    $('clock-time').textContent = now.toLocaleTimeString('es', {
      hour: '2-digit', minute: '2-digit', hour12: state.settings.clockMode === '12'
    })
  }
  if ($('clock-date')) {
    $('clock-date').textContent = now.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })
  }
  if ($('widget-date')) {
    $('widget-date').textContent = now.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })
  }
  if ($('greeting-time')) {
    const hour = now.getHours()
    $('greeting-time').textContent = hour >= 6 && hour < 12 ? 'Buenos días' : hour >= 12 && hour < 20 ? 'Buenas tardes' : 'Buenas noches'
  }
}

function releaseHistory() {
  const format = new Intl.DateTimeFormat('es', { dateStyle: 'medium' })
  return '<div class="release-history">' + oneCatalog.releases.map(([version, notes]) => {
    const current = version === state.version
    const receipt = state.releasesOpened?.[version]
    return '<details class="card release-note"' + (current ? ' open' : '') + '><summary>' +
      '<strong>' + esc(version) + '</strong>' + (current ? '<span class="release-current">Instalada</span>' : '') +
      (receipt ? '<small>Primera apertura · ' + esc(format.format(receipt)) + '</small>' : '') + '</summary>' +
      '<ul>' + notes.map(note => '<li>' + esc(note) + '</li>').join('') + '</ul></details>'
  }).join('') + '</div>'
}

function sessionMarkup() {
  if (state.private) return '<p>Abre una ventana normal para gestionar sesiones guardadas.</p>'
  const sessions = state.sessions.map(item => {
    const count = item.tabs.length
    const details = count + (count === 1 ? ' pestaña' : ' pestañas') +
      (item.savedAt ? ' · ' + fmtDate(item.savedAt) : '')
    return '<article class="card saved-session"><header><div><h2>' + esc(item.name) +
      '</h2><p class="muted">' + esc(details) + '</p></div><div class="session-actions">' +
      textButton('Abrir en otra ventana', 'session-open', item.id, true) +
      button('Copiar enlaces', 'link', 'session-copy', item.id) +
      button('Eliminar sesión', 'delete', 'session-remove', item.id) + '</div></header>' +
      '<details><summary>Ver pestañas</summary><ul>' + item.tabs.map(tab =>
        '<li title=' + attribute(tab.url) + '>' + esc(tab.title || hostOf(tab.url)) +
        '<small>' + esc(hostOf(tab.url)) + '</small></li>').join('') + '</ul></details></article>'
  }).join('')
  return '<p>Guarda las pestañas web de esta ventana para retomarlas más adelante.</p>' +
    '<form id="session-save-form" class="surface-form"><input class="field" name="name" required maxlength="70" ' +
    'placeholder="Nombre de la sesión" aria-label="Nombre de la sesión">' +
    '<button class="primary" type="submit">Guardar pestañas</button></form><div class="session-list">' +
    (sessions || '<p class="empty">Todavía no tienes sesiones guardadas.</p>') + '</div>'
}

function routeMarkup(route) {
  const name = labels[route] || 'One Browser'
  let body = ''
  if (['bookmarks', 'history', 'reading-list'].includes(route)) {
    const list = route === 'reading-list' ? 'reading' : route
    const query = searchTerm.toLocaleLowerCase('es')
    const filtered = state[list].filter(item => (item.title + ' ' + item.url).toLowerCase().includes(query))
    const search = '<input class="field" id="filter" type="search" aria-label="Filtrar ' + esc(name) +
      '" placeholder="Buscar" value=' + attribute(searchTerm) + '>'
    const rows = filtered.map(item =>
      '<div class="row">' + icon(list === 'bookmarks' ? 'star' : list === 'reading' ? 'book' : 'history') +
      '<button class="plain row-grow" data-action="navigate" data-value=' + attribute(item.url) +
      '><strong class="row-title">' + esc(item.title || item.url) + '</strong><span class="row-subtitle">' +
      esc(item.url) + '</span></button>' + (list === 'history' ? '<span class="muted">' + fmtDate(item.time) + '</span>' : '') +
      (list === 'reading' ? button(item.read ? 'Marcar pendiente' : 'Marcar leído', item.read ? 'reload' : 'check',
        'toggle-read', item.id) : '') + button('Eliminar', 'close', 'remove-item', list + '|' + item.id) + '</div>').join('')
    body = state.private ? '<p>Esta ventana no guarda historial ni elementos en la biblioteca.</p>' :
      '<div class="surface-form">' + search + (route === 'history' && state.history.length ?
        textButton('Borrar historial', 'clear-history') : '') + '</div><div id="list-rows" class="card">' +
      (rows || '<div class="empty">No hay elementos que mostrar.</div>') + '</div>'
  }
  if (route === 'downloads') return premiumDownloads()
  if (route === 'news') return newsPage()
  if (route === 'spaces') body = spacesMarkup()
  if (route === 'sessions') body = sessionMarkup()
  if (route === 'settings') return settingsMarkup()
  if (route === 'profiles') return profilesMarkup()
  if (route === 'passwords') body = passwordsMarkup()
  if (route === 'extensions') return premiumExtensions()
  if (route === 'clear-data') body = clearDataMarkup()
  if (route === 'tasks') body = tasksMarkup()
  if (route === 'toolbox') body = toolboxPage()
  if (route === 'calendar') body = calendarMarkup()
  if (route === 'widgets') body = weatherMarkup()
  if (route === 'shield') return premiumShield()
  if (route === 'help') {
    const key = state.screen === 'darwin' ? '⌘' : 'Ctrl+'
    body = '<div class="card help-keys"><h2>Atajos de teclado</h2>' +
      [['Ir a la dirección', key + 'L'], ['Nueva pestaña', key + 'T'], ['Nueva ventana', key + 'N'],
        ['Cerrar pestaña', key + 'W'], ['Cerrar ventana', key + 'Mayús+W'],
        ['Reabrir última pestaña cerrada', key + 'Mayús+T'], ['Abrir un PDF', key + 'O'],
        ['Pestaña siguiente', 'Ctrl+Tab'], ['Pestaña anterior', 'Ctrl+Mayús+Tab'],
        ['Ir a una pestaña del 1 al 8', key + '1 a 8'], ['Ir a la última pestaña', key + '9'],
        ['Comandos', key + 'K'], ['Gestor de pestañas', key + 'Mayús+A'],
        ['Buscar en la página', key + 'F'], ['Descargas', key + 'J'], ['Imprimir', key + 'P']]
        .map(([label, shortcut]) => '<div class="row"><span class="row-grow">' + esc(label) +
          '</span><kbd>' + esc(shortcut) + '</kbd></div>').join('') + '</div>' +
      '<p>Pulsa la rueda sobre una pestaña para cerrarla. Si es la última de la ventana, se cerrará la ventana.</p>' +
      textButton('Acerca de One Browser', 'route', 'about')
  }
  if (route === 'updates') body = releaseHistory()
  if (['about', 'version'].includes(route)) {
    body = '<div class="card"><img src="brand.png" class="brand" alt=""><h2>One Browser ' + esc(state.version) +
      '</h2><p>' + esc(state.publisher) + '</p><p>Chromium ' + esc(state.chromium) + '</p></div>' +
      '<p>Abre una dirección o búsqueda con ' + (state.screen === 'darwin' ? '⌘' : 'Ctrl+') +
      'L. Pulsa con el botón derecho sobre una pestaña para fijarla, silenciarla o duplicarla.</p>' +
      textButton('Novedades e historial', 'route', 'updates')
    if (route === 'about') {
      body += '<h2>Créditos</h2><p>Fotografía de inicio: «Preikestolen above the Lysefjord», de Svein-Magne Tunli. Redimensionada para One Browser.</p>' +
        textButton('Ver fotografía original', 'navigate', 'https://commons.wikimedia.org/wiki/File:Preikestolen-lysefjord-tunliweb.jpg') +
        textButton('Licencia CC BY-SA 4.0', 'navigate', 'https://creativecommons.org/licenses/by-sa/4.0/') +
        textButton('Iconos de accesos rápidos', 'navigate', 'https://simpleicons.org/')
    }
  }
  return '<section class="surface"><header class="surface-head"><h1>' + esc(name) + '</h1></header>' + body + '</section>'
}

function preferenceControl(field) {
  const current = state.settings[field.key]
  const marker = ' data-setting=' + attribute(field.key)
  const kind = field.choices ? 'select' : typeof field.value === 'boolean' ? 'switch' : field.type === 'url' ? 'url' : 'range'
  let control = ''
  if (kind === 'select') {
    control = '<select' + marker + '>' + field.choices.map(([value, text]) => '<option value=' +
      attribute(value) + (current === value ? ' selected' : '') +
      (field.key === 'homeMood' && value === 'custom' && !state.wallpaperRevision ? ' disabled' : '') +
      '>' + esc(text) + '</option>').join('') + '</select>'
  } else if (kind === 'switch') {
    control = '<input type="checkbox" class="setting-switch" role="switch"' + marker + (current ? ' checked' : '') + '>'
  } else if (kind === 'url') {
    control = '<input class="field setting-url" type="url" placeholder="https://ejemplo.com" maxlength="8192"' +
      marker + ' value=' + attribute(current) + '>'
  } else {
    control = '<span class="setting-range"><input type="range"' + marker + ' min="' + field.min +
      '" max="' + field.max + '" step="' + (field.step || 1) + '" value="' + current + '"><output>' +
      current + esc(field.unit) + '</output></span>'
  }
  return '<label class="setting-row" data-setting-kind="' + kind + '"><span><strong>' + esc(field.label) + '</strong>' +
    (field.detail ? '<small>' + esc(field.detail) + '</small>' : '') + '</span>' + control + '</label>'
}

function matchSettings(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es')
}

function styleCards(items, action, selection, className) {
  return '<div class="style-cards ' + className + '">' + items.map(([key, label, look]) =>
    '<button type="button" class="style-card" data-action=' + attribute(action) + ' data-value=' +
    attribute(key) + ' aria-pressed="' + Boolean(selection(key)) + '"><span class="style-sample" data-look=' +
    attribute(look || key) + '>' + (key === 'custom' ? icon('plus') : '') +
    '</span><span>' + esc(label) + '</span></button>').join('') + '</div>'
}

function homeSettingsCards() {
  const fields = prefsUI.preferenceFields
  return '<div class="settings-card visual-settings"><h3>Fondo de inicio</h3>' +
    styleCards(fields.homeMood.choices, 'wallpaper-gallery', key => state.settings.homeMood === key, 'wallpaper-gallery') +
    '<h3>Diseño del inicio</h3>' + styleCards(fields.homeLayout.choices, 'home-layout-choice',
      key => state.settings.homeLayout === key, 'layout-gallery') + '</div>'
}

function settingTile(title, glyph, subtitle, body, wide = false) {
  return '<section class="settings-card setting-tile' + (wide ? ' setting-tile-wide' : '') + '"><header>' + icon(glyph) +
    '<div><h3>' + esc(title) + '</h3>' + (subtitle ? '<p>' + esc(subtitle) + '</p>' : '') +
    '</div></header>' + body + '</section>'
}

const defaultBrowserTitle = 'Navegador predeterminado'

function defaultBrowserTile() {
  return settingTile(defaultBrowserTitle, 'check', 'Elige qué aplicación abre los enlaces web.',
    state.defaultBrowser ? '<span class="status-pill">' + icon('check') + 'One Browser es tu navegador predeterminado</span>' :
      textButton('Establecer como predeterminado', 'default-browser'))
}

function homeWidgetControls() {
  return '<div class="widget-settings">' + ['showWeather', 'showAgenda', 'showMedia', 'showShortcuts'].map(key =>
    preferenceControl(prefsUI.preferenceFields[key])).join('') + '</div>'
}

function appearancePreview() {
  const settings = state.settings
  const name = profileName()
  return '<aside class="settings-card appearance-preview"><h3>Vista previa en vivo</h3>' +
    '<div class="preview-home" data-look=' + attribute(settings.homeMood) + ' data-layout=' + attribute(settings.homeLayout) +
    ' data-align=' + attribute(settings.homeAlign) + '><div class="preview-chrome"><img src="brand.png" alt=""><span>One Browser</span></div>' +
    '<div class="preview-hero">' + (settings.showClock ? '<time>' + esc(new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })) + '</time>' : '') +
    (settings.showGreeting ? '<strong>Hola' + (name ? ', <em>' + esc(name) + '</em>' : '') + '</strong>' : '') +
    '<div class="preview-location">' + icon('search') + '<i></i>' + icon('send') + '</div></div>' +
    (settings.showShortcuts ? '<div class="preview-shortcuts">' + state.shortcuts.slice(0, 8).map(item =>
      '<span class="shortcut-icon" data-site=' + attribute(item.icon || '') + '>' + shortcutGlyph(item) + '</span>').join('') + '</div>' : '') +
    (settings.showHomeWidgets ? '<div class="preview-widgets">' +
      [settings.showWeather && 'weather', settings.showAgenda && 'calendar', settings.showMedia && 'volume'].filter(Boolean)
        .map(glyph => '<span>' + icon(glyph) + '<i></i></span>').join('') + '</div>' : '') + '</div>' +
    '<p>Los cambios se aplican al instante.</p></aside>'
}

function settingsContent() {
  const query = matchSettings(settingsQuery.trim())
  const groups = prefsUI.preferenceGroups.filter(group => query || group.id === settingsGroup)
  const sections = groups.map(group => {
    const items = group.fields.filter(field => !field.key.startsWith('glass') && (query ?
      matchSettings([group.title, field.label, field.detail || '', ...(field.choices || []).map(choice => choice[1])].join(' ')).includes(query) :
      !['homeMood', 'homeLayout'].includes(field.key)))
    if (!items.length) return ''
    let actions = ''
    if (!query && group.id === 'downloads') actions = '<div class="setting-row setting-folder"><span><strong>Carpeta de descargas</strong><small title=' +
      attribute(state.downloadDirectory) + '>' + esc(state.downloadDirectory) + '</small></span>' +
      '<span class="setting-buttons">' + textButton('Cambiar…', 'download-folder') +
      (state.customDownloadDirectory ? textButton('Predeterminada', 'download-folder-reset') : '') + '</span></div>'
    if (!query && group.id === 'privacy') actions = '<div class="setting-action">' +
      textButton('Eliminar datos de navegación…', 'route', 'clear-data') + ' ' +
      textButton('Contraseñas y autocompletar', 'route', 'passwords') + '</div>'
    const controls = items.map(field => !query && field.key === 'startupMode' ?
      '<div class="setting-row startup-row"><strong>' + esc(field.label) + '</strong>' +
        switcher(field.label, 'startup-mode', field.choices.map(([key, label], i) =>
          [key, label, ['home', 'history', 'link'][i]]), state.settings.startupMode) + '</div>' :
      preferenceControl(field)).join('')
    return '<section class="settings-group"><h2>' + icon(group.icon) + esc(group.title) +
      '</h2>' + (!query && group.id === 'home' ? homeSettingsCards() : '') +
      '<div class="settings-card">' + controls + actions + '</div></section>'
  }).join('')
  const browserSetting = query && matchSettings(defaultBrowserTitle).includes(query) ? defaultBrowserTile() : ''
  if (!sections && !browserSetting) return '<p class="empty settings-empty">No hay ajustes que coincidan con la búsqueda.</p>'
  if (!query && settingsGroup === 'appearance') {
    const fields = prefsUI.preferenceFields
    const material = state.material === 'mac-liquid' ? 'Barra con Liquid Glass nativo de macOS' :
      document.documentElement.dataset.glass === 'true' ? 'Cristal translúcido' : 'Superficies sólidas'
    const presets = Object.entries(prefsUI.appearancePresets)
    const themes = [['light', 'Claro', 'weather'], ['dark', 'Negro', 'lens'], ['system', 'Automático', 'window'], ['contrast', 'Contraste', 'shield']]
    const accents = '<div class="accent-palette" role="group" aria-label="Color de acento">' +
      oneCatalog.accents.map(([key, label, fill]) => {
        const selected = key === state.settings.accent
        return '<button type="button" data-tone=' + attribute(key) + ' data-action="appearance-choice" data-value=' +
          attribute('accent|' + key) + ' title=' + attribute(label) + ' aria-label=' + attribute(label) +
          ' aria-pressed="' + selected + '"><svg class="swatch" viewBox="0 0 32 32" aria-hidden="true">' +
          '<rect width="32" height="32" rx="8" fill="' + fill + '"/></svg>' + (selected ? icon('check') : '') + '</button>'
      }).join('') + '</div><p class="accent-name">' + esc(oneCatalog.accentFor(state.settings.accent)[1]) + '</p>'
    return '<div class="appearance-columns"><div class="settings-tiles">' +
      settingTile('Modo de tema', 'weather', '', switcher('Tema', 'appearance-theme', themes, state.settings.theme)) +
      settingTile('Material de la interfaz', 'layers', material,
        preferenceControl(fields.liquidGlass) + preferenceControl(fields.glassOpacity) + preferenceControl(fields.glassBlur)) +
      settingTile('Movimiento y animaciones', 'play', '', preferenceControl(fields.motionStyle) + preferenceControl(fields.reducedMotion)) +
      settingTile('Color de acento', 'edit', '', accents) +
      settingTile('Diseño de la página de inicio', 'home', '', styleCards(fields.homeLayout.choices, 'home-layout-choice',
        key => key === state.settings.homeLayout, 'layout-gallery'), true) +
      settingTile('Fondo de pantalla', 'window', '', styleCards(fields.homeMood.choices, 'wallpaper-gallery',
        key => key === state.settings.homeMood, 'wallpaper-gallery'), true) +
      settingTile('Widgets de la página de inicio', 'grid', '', homeWidgetControls(), true) +
      '<details class="settings-card appearance-advanced"' + (document.querySelector('.appearance-advanced')?.open ? ' open' : '') +
      '><summary>Ajustes avanzados y temas</summary>' +
      styleCards(presets.map(([key, preset]) => [key, preset.label, preset.values.homeMood]), 'appearance-preset',
        key => Object.entries(prefsUI.appearancePresets[key].values).every(([setting, value]) => state.settings[setting] === value), 'wallpaper-gallery') +
      ['uiSize', 'glassTint', 'glassSaturation', 'glassRefraction', 'glassShine', 'glassCorners']
        .map(key => preferenceControl(fields[key])).join('') + '</details></div>' + appearancePreview() + '</div>'
  }
  if (!query && settingsGroup === 'general') {
    const fields = prefsUI.preferenceFields
    const startup = fields.startupMode.choices.map(([key, label], i) => [key, label, ['home', 'history', 'link'][i]])
    return '<div class="settings-tiles">' +
      settingTile('Comportamiento de inicio', 'history', 'Elige qué ver cuando abras One Browser.',
        switcher('Comportamiento de inicio', 'startup-mode', startup, state.settings.startupMode) +
        (state.settings.startupMode === 'website' ? preferenceControl(fields.startupPage) : '')) +
      defaultBrowserTile() +
      settingTile('Asistente de configuración', 'settings', '', textButton('Abrir asistente', 'setup-open')) +
      settingTile('Idioma', 'globe', 'Interfaz en español.', preferenceControl(fields.translationLanguage)) +
      settingTile('Zoom predeterminado', 'search', 'Tamaño inicial de las páginas web.', preferenceControl(fields.defaultZoom)) +
      settingTile('Gestión de perfiles', 'profile', 'Organiza tu navegación por contextos.',
        profileChoices() + textButton('Gestionar perfiles', 'route', 'profiles')) +
      settingTile('Diseño de la página de inicio', 'grid', '', styleCards(fields.homeLayout.choices, 'home-layout-choice',
        key => state.settings.homeLayout === key, 'layout-gallery')) +
      settingTile('Fondo de pantalla', 'window', 'Elige el fondo de inicio y de las nuevas pestañas.',
        styleCards(fields.homeMood.choices, 'wallpaper-gallery', key => state.settings.homeMood === key, 'wallpaper-gallery'), true) +
      settingTile('Widgets de la página de inicio', 'layers', '', homeWidgetControls(), true) + '</div>'
  }
  return browserSetting + sections
}


function settingsMarkup() {
  if (state.private) return '<section class="surface"><h1>Configuración</h1><p>Abre la configuración desde una ventana normal.</p></section>'
  const navigation = prefsUI.preferenceGroups.map(group =>
    sideButton(group.title, group.icon, 'settings-section', group.id, group.id === settingsGroup)).join('')
  const appearance = settingsGroup === 'appearance' && !settingsQuery
  return '<section class="settings-page glass-window"><header class="settings-top"><div class="settings-heading">' +
    premiumIcon(appearance ? 'edit' : 'settings', 'blue') + '<div><h1>' +
    (appearance ? 'Apariencia e inicio' : 'Configuración de <em>One Browser</em>') + '</h1><p>' +
    (appearance ? 'Personaliza la apariencia de One Browser y tu página de inicio.' : 'Personaliza la navegación, el aspecto y el comportamiento del navegador.') +
    '</p></div></div><label class="settings-search">' +
    icon('search') + '<input type="search" id="settings-search" aria-label="Buscar ajustes" placeholder="Buscar ajustes" value=' +
    attribute(settingsQuery) + '></label>' + button('Cerrar configuración', 'close', 'route', 'settings') +
    '</header><div class="settings-layout"><nav class="settings-nav" aria-label="Categorías" data-selection-track="settings">' +
    navigation + '<div class="settings-nav-footer">' +
    textButton('Perfiles locales', 'route', 'profiles') + textButton('Extensiones', 'route', 'extensions') +
    textButton('Caja de herramientas', 'route', 'toolbox') +
    textButton('Restablecer…', 'settings-reset') +
    textButton('Novedades e historial', 'route', 'updates') +
    textButton('Acerca de One Browser', 'route', 'about') + '</div></nav>' +
    '<div id="settings-content" role="region" aria-label="Ajustes de la sección" tabindex="0">' + settingsContent() + '</div></div></section>'
}

function spacesMarkup() {
  if (state.private) return '<p>One Spaces está disponible en ventanas normales.</p>'
  return '<form id="space-form" class="surface-form"><input class="field" name="name" required maxlength="45" aria-label="Nombre del espacio" placeholder="Nombre del nuevo espacio">' +
    '<button class="primary" type="submit">Crear espacio</button></form><div class="card">' +
    [{ id: '', name: 'Sin espacio', color: 'violet' }, ...state.spaces].map(space =>
      '<div class="row"><i class="dot" data-color=' + attribute(space.color) + '></i><strong class="row-grow">' +
      esc(space.name) + '</strong>' + textButton('Abrir', 'space-open', space.id) +
      textButton('Mover pestaña aquí', 'space-move', space.id) + '</div>').join('') + '</div>'
}

function bytes(value) {
  if (value >= 1073741824) return (value / 1073741824).toFixed(1) + ' GB'
  if (value >= 1048576) return (value / 1048576).toFixed(1) + ' MB'
  if (value >= 1024) return (value / 1024).toFixed(1) + ' KB'
  return value + ' B'
}

function downloadsMarkup() {
  return premiumDownloadRows(true)
}

function profileChoices() {
  return '<div class="profile-choices">' + state.profiles.map(profile =>
    sideButton(profile.name, 'profile', 'profiles-open', profile.id,
      profile.id === state.currentProfile, profile.color)).join('') + '</div>'
}

function profileInitial(name) {
  return Array.from(name?.trim() || 'P')[0].toLocaleUpperCase('es')
}

function profileImage(profile) {
  if (!profile?.photo) return esc(profileInitial(profile?.name))
  const src = 'one-profile-photo://avatar/' + encodeURIComponent(profile.id) + '?v=' + encodeURIComponent(profile.photo)
  return '<img class="profile-photo" alt="" draggable="false" src=' + attribute(src) + '>'
}

function profileMonogram(profile, classes = '') {
  return '<span class="profile-monogram ' + classes + '" data-profile-color=' + attribute(profile?.color || 'violet') +
    ' aria-hidden="true">' + profileImage(profile) + '</span>'
}

function profileColors(color) {
  return '<select class="field" name="color" aria-label="Color del perfil">' +
    [['violet', 'Violeta'], ['blue', 'Azul'], ['teal', 'Menta'], ['amber', 'Ámbar'], ['rose', 'Rosa']].map(([value, name]) =>
      '<option value=' + attribute(value) + (value === color ? ' selected' : '') + '>' + esc(name) + '</option>').join('') + '</select>'
}

function profilesMarkup() {
  if (state.private) return premiumSurface('profiles', 'Perfiles', 'profile', 'Abre una ventana normal para administrar perfiles.', '')
  const cards = state.profiles.map(profile => {
    const here = profile.id === state.currentProfile
    return '<article class="profile-tile"><div class="profile-tile-heading">' + profileMonogram(profile) + '<div><h2>' + esc(profile.name) +
      '</h2><p>' + (here ? 'Perfil de esta ventana' : 'Perfil local') + '</p></div></div>' +
      '<div class="profile-tile-actions">' + textButton(here ? 'Nueva ventana' : 'Abrir perfil', 'profiles-open', profile.id, true) +
      textButton(profile.photo ? 'Cambiar foto' : 'Añadir foto', 'profile-photo-pick', profile.id) +
      (profile.photo ? textButton('Quitar foto', 'profile-photo-remove', profile.id) : '') +
      (!here && profile.id !== 'default' ? textButton('Eliminar…', 'profiles-delete', profile.id) : '') + '</div>' +
      '<details><summary>Editar perfil</summary><form class="profile-edit" data-profile-id=' + attribute(profile.id) +
      '><input class="field" name="name" aria-label="Nombre del perfil" maxlength="48" required value=' +
      attribute(profile.name) + '>' + profileColors(profile.color) +
      '<button class="plain" type="submit">Guardar</button></form></details></article>'
  }).join('')
  return premiumSurface('profiles', 'Perfiles de navegación', 'profile', 'Cada perfil tiene sus propios marcadores, sesiones y datos de sitios.',
    '<div class="profile-grid">' + cards + '<article class="profile-tile profile-new"><div class="profile-tile-heading">' +
    '<span class="profile-monogram">' + icon('plus') + '</span><h2>Nuevo perfil</h2></div>' +
    '<form id="profile-create" class="profile-edit"><input class="field" name="name" aria-label="Nombre del nuevo perfil" maxlength="48" required placeholder="Nombre del perfil">' +
    profileColors('violet') + '<button class="primary" type="submit">Crear y abrir</button></form></article></div>')
}

function passwordsMarkup() {
  if (state.private) return '<p>Abre el gestor de contraseñas desde una ventana normal.</p>'
  const rows = state.credentials.map(entry => '<div class="row">' + icon('lock') +
    '<span class="row-grow"><strong class="row-title">' + esc(entry.user) +
    '</strong><span class="row-subtitle">' + esc(entry.origin) + '</span></span>' +
    textButton('Copiar contraseña', 'vault-copy', entry.id) +
    button('Eliminar credencial', 'close', 'vault-remove', entry.id) + '</div>').join('')
  return '<p>Las contraseñas se cifran con el almacén seguro del sistema. Usa «Rellenar credencial» en el menú de un sitio HTTPS para iniciar sesión.</p>' +
    '<div class="card">' + (rows || '<div class="empty">Tu perfil aún no tiene credenciales guardadas.</div>') + '</div>' +
    '<form id="vault-form" class="card feature-form" autocomplete="off"><label>Sitio HTTPS<input class="field" type="url" name="site" placeholder="https://ejemplo.com" maxlength="4096" required></label>' +
    '<label>Usuario<input class="field" name="user" maxlength="250" required></label>' +
    '<label>Contraseña<input class="field" type="password" name="password" autocomplete="new-password" maxlength="2048" required></label>' +
    '<button class="primary" type="submit">Guardar credencial</button></form>'
}

function clearDataMarkup() {
  if (state.private) return '<p>Los datos de una ventana privada se eliminan al cerrarla.</p>'
  return '<form id="clear-data-form" class="card"><div class="setting-row"><label for="clear-period">Periodo para historial y descargas</label>' +
    '<select id="clear-period" name="hours"><option value="1">Última hora</option><option value="24">Últimas 24 horas</option>' +
    '<option value="168">Últimos 7 días</option><option value="0">Todo el tiempo</option></select></div>' +
    [['history', 'Historial de navegación', ' checked'], ['downloads', 'Lista de descargas', ''],
      ['sites', 'Cookies y almacenamiento de todos los sitios', ''], ['cache', 'Toda la caché', '']].map(([key, label, checked]) =>
      '<label class="setting-row"><strong>' + esc(label) + '</strong><input type="checkbox" name=' +
      attribute(key) + ' class="setting-switch" role="switch"' + checked + '></label>').join('') +
    '<div class="setting-action"><button class="primary" type="submit">Revisar y eliminar…</button></div></form>'
}

function tasksMarkup() {
  const rows = processList.map(item => '<div class="row"><strong class="row-grow">' + esc(item.type) +
    '</strong><span class="muted">PID ' + esc(item.pid) + '</span><span>' +
    esc(Number(item.cpu).toFixed(1)) + ' % CPU</span><span>' +
    esc(Math.round(item.memory / 1024)) + ' MB</span></div>').join('')
  return textButton('Actualizar datos', 'processes-refresh') + '<div class="card">' +
    (rows || '<div class="empty">Cargando procesos…</div>') + '</div>'
}

async function refreshProcesses() {
  const result = await run('processes')
  if (!Array.isArray(result)) return
  processList = result
  if (active()?.route === 'tasks') renderDesktop(active())
}

async function loadTools() {
  const list = await run('tools-list')
  if (!Array.isArray(list)) return
  toolboxCatalog = list
  if (!toolboxSelection) toolboxSelection = list[0]?.id || ''
  if (active()?.route === 'toolbox') renderDesktop(active())
}

function toolboxList() {
  const query = matchSettings(toolboxQuery.trim())
  const list = toolboxCatalog.filter(tool =>
    (!toolboxGroup || tool.group === toolboxGroup) && matchSettings(tool.label + ' ' + tool.group).includes(query))
  if (!list.length) return '<p class="empty">No hay herramientas que coincidan.</p>'
  return list.map(tool =>
    '<button type="button" class="plain side-item' + (toolboxSelection === tool.id ? ' active' : '') + '" data-action="toolbox-select" data-value=' +
    attribute(tool.id) + ' aria-pressed="' + (toolboxSelection === tool.id) + '">' + esc(tool.label) + '</button>').join('')
}

function toolboxPage() {
  if (!toolboxCatalog.length) return '<p>Cargando herramientas…</p>'
  const groups = [...new Set(toolboxCatalog.map(tool => tool.group))]
  const group = selectOption('', 'Todas las categorías', !toolboxGroup) +
    groups.map(item => selectOption(item, item, item === toolboxGroup)).join('')
  return '<div class="toolbox-filter"><input class="field" type="search" id="toolbox-search" aria-label="Buscar herramienta" placeholder="Buscar entre ' +
    toolboxCatalog.length + ' herramientas" value=' + attribute(toolboxQuery) + '>' +
    '<select id="toolbox-group" aria-label="Categoría de herramientas">' + group + '</select></div>' +
    '<div class="toolbox-layout"><nav class="card toolbox-list" id="toolbox-list" aria-label="Herramientas">' +
    toolboxList() + '</nav><div class="card toolbox-workarea" id="toolbox-workarea">' + toolboxWorkarea() + '</div></div>'
}

function selectOption(value, label, selected) {
  return '<option value=' + attribute(value) + (selected ? ' selected' : '') + '>' + esc(label) + '</option>'
}

function toolboxWorkarea() {
  const tool = toolboxCatalog.find(item => item.id === toolboxSelection)
  if (!tool) return '<p>Elige una herramienta.</p>'
  const pages = state.tabs.filter(item => !item.route && item.url)
  const needsTab = ['page', 'tab'].includes(tool.scope)
  const target = pages.some(entry => entry.id === toolboxTarget) ? toolboxTarget : pages.at(-1)?.id
  const options = pages.map(entry => selectOption(entry.id, entry.title, target === entry.id)).join('')
  let fields = ''
  if (needsTab) fields += '<label>Pestaña web<select name="tab" id="toolbox-tab" required>' +
    (options || '<option value="">Abre primero una página web</option>') + '</select></label>'
  if (tool.scope === 'input') fields += '<label>Entrada<textarea class="field" name="input" id="toolbox-input" rows="6" maxlength="120000" spellcheck="false">' +
    esc(toolboxInput) + '</textarea></label>'
  if (tool.id === 'set-media-speed') fields += '<label>Velocidad<input class="field" name="input" id="toolbox-input" type="number" min="0.25" max="4" step="0.05" value="1" required></label>'
  const result = toolboxOutput ? '<div class="toolbox-result"><div class="surface-head"><h3>Resultado</h3>' +
    (toolboxOutput ? textButton('Copiar', 'toolbox-copy') : '') +
    '</div><pre>' + esc(toolboxOutput || 'Resultado vacío.') + '</pre></div>' : ''
  return '<strong class="toolbox-activity">' + esc(tool.label) + '</strong><form id="toolbox-form" class="toolbox-form">' +
    fields + '<button type="submit" class="primary"' + (toolboxBusy || (needsTab && !pages.length) ? ' disabled' : '') +
    '>' + (toolboxBusy ? 'Ejecutando…' : 'Ejecutar') + '</button></form>' + result
}


async function executeToolbox(form) {
  if (toolboxBusy) return
  const fields = new FormData(form)
  const job = ++toolboxJob
  toolboxTarget = String(fields.get('tab') || '')
  toolboxBusy = true
  toolboxOutput = ''
  $('toolbox-workarea').innerHTML = toolboxWorkarea()
  const result = await run('tools-run', {
    id: toolboxSelection, tab: toolboxTarget, input: String(fields.get('input') || '')
  })
  if (job !== toolboxJob) return
  toolboxBusy = false
  toolboxOutput = result?.output || (result?.output === '' ? 'Resultado vacío.' : '')
  if (active()?.route === 'toolbox') $('toolbox-workarea').innerHTML = toolboxWorkarea()
}

function menuItem(label, glyph, action, value = '', options = {}) {
  const first = options.first ? ' data-menu-first' : ''
  const disabled = options.disabled ? ' disabled' : ''
  return '<button type="button"' + first + disabled + ' class="menu-item" data-action=' + attribute(action) +
    ' data-value=' + attribute(value) + '>' + icon(glyph) + '<span>' + esc(label) + '</span>' +
    (options.hint ? '<kbd>' + esc(options.hint) + '</kbd>' : '') +
    (action === 'menu-section' ? icon('forward') : '') + '</button>'
}

const menuSections = { library: 'Marcadores y listas', spaces: 'Grupos y espacios', edit: 'Buscar y editar',
  share: 'Guardar y compartir', tools: 'Herramientas', help: 'Ayuda' }

function browserMenu(tab, selectedSection = '') {
  const web = Boolean(tab?.url && !tab.route && !tab.error)
  const local = !state.private
  const keys = state.screen === 'darwin' ? '⌘' : 'Ctrl+'
  const entry = (label, glyph, action, value = '', disabled = false) => menuItem(label, glyph, action, value, { disabled })
  const route = (label, glyph, value, disabled = false) => entry(label, glyph, 'route', value, disabled)
  const webAction = (label, glyph, action, value = '') => entry(label, glyph, action, value, !web)
  const section = (key, glyph) => entry(menuSections[key], glyph, 'menu-section', key)
  const group = html => '<div class="menu-group">' + html + '</div>'
  if (selectedSection) {
    let rows = ''
    if (selectedSection === 'library') rows =
      route('Favoritos', 'star', 'bookmarks') + route('Lista de lectura', 'book', 'reading-list') +
      entry('Guardar esta página en favoritos', 'star', 'favorite', '', !web || !local) +
      entry('Añadir a la lista de lectura', 'book', 'read-later', '', !web || !local)
    if (selectedSection === 'spaces') rows = route('Gestionar espacios', 'layers', 'spaces', !local) +
      route('Sesiones guardadas', 'history', 'sessions', !local) +
      (state.spaces.length ? entry('Mover a Sin espacio', 'layers', 'space-move', '', !local) : '') +
      state.spaces.map(space => entry('Mover a ' + space.name, 'layers', 'space-move', space.id, !local)).join('')
    if (selectedSection === 'edit') rows = webAction('Buscar en esta página', 'search', 'panel', 'find') +
      webAction('Cortar', 'edit', 'edit-page', 'cut') + webAction('Copiar selección', 'link', 'edit-page', 'copy') +
      webAction('Pegar', 'edit', 'edit-page', 'paste') + webAction('Seleccionar todo', 'check', 'edit-page', 'selectAll')
    if (selectedSection === 'share') rows = webAction('Copiar enlace', 'link', 'copy-current') +
      webAction('Copiar enlace sin rastreadores', 'shield', 'copy-clean') +
      webAction('Preparar correo con enlace', 'send', 'compose-link') +
      webAction('Guardar página como archivo web', 'download', 'save-page') +
      webAction('Guardar como PDF', 'download', 'pdf') + webAction('Capturar zona visible', 'window', 'capture')
    if (selectedSection === 'tools') rows = route('Caja de herramientas', 'grid', 'toolbox') +
      webAction('Herramientas de desarrollador', 'settings', 'devtools') +
      route('Procesos del navegador', 'layers', 'tasks') + route('One Shield', 'shield', 'shield') +
      entry('Mostrar u ocultar barra lateral', 'side', 'sidebar')
    if (selectedSection === 'help') rows = route('Atajos de teclado', 'help', 'help') +
      route('Novedades e historial', 'history', 'updates') +
      route('Acerca de One Browser', 'help', 'about')
    return menuItem('Volver al menú', 'back', 'menu-section', '', { first: true }) +
      '<h3 class="menu-subtitle">' + esc(menuSections[selectedSection]) + '</h3>' + group(rows)
  }
  const profile = state.profiles.find(item => item.id === state.currentProfile)
  const profileItem = menuItem(profile ? 'Perfil · ' + profile.name : 'Ventana privada', 'profile',
    'panel', 'profile', { first: true, disabled: !local })
  const zoom = '<div class="menu-zoom"><span>' + icon('search') + 'Zoom</span>' +
    button('Reducir zoom', 'minus', 'zoom', '-1', web ? '' : 'disabled') +
    '<button type="button" class="menu-zoom-level" data-action="zoom" data-value="0" aria-label="Restablecer zoom"' +
    (web ? '' : ' disabled') + '>' + esc(tab?.zoom ?? 100) + '%</button>' +
    button('Aumentar zoom', 'plus', 'zoom', '1', web ? '' : 'disabled') +
    button('Pantalla completa', 'expand', 'fullscreen') + '</div>'
  return '<div class="menu-profile">' + profileItem + '</div>' +
    group(entry('One Search', 'search', 'one-search') + route('Noticias', 'news', 'news', !local) +
      route('Contraseñas y autocompletar', 'lock', 'passwords', !local) +
      entry('Rellenar credencial de este sitio', 'key', 'vault-fill', '', !local || !web ||
        !state.credentials.some(entry => tab.url.startsWith(entry.origin + '/'))) +
      route('Historial', 'history', 'history', !local) +
      menuItem('Descargas', 'download', 'route', 'downloads', { hint: keys + 'J' }) +
      section('library', 'star') + section('spaces', 'grid') + route('Extensiones', 'extension', 'extensions', !local) +
      route('Eliminar datos de navegación…', 'delete', 'clear-data', !local)) +
    group(zoom) +
    group(menuItem('Imprimir…', 'printer', 'print', '', { hint: keys + 'P', disabled: !web }) +
      entry('Búsqueda visual con Google Lens', 'search', 'visual-search') +
      webAction('Traducir con Google Traductor', 'globe', 'translate') +
      section('edit', 'edit') + section('share', 'send') + section('tools', 'settings') +
      route('Caja de herramientas', 'grid', 'toolbox')) +
    group(menuItem('Nueva ventana', 'window', 'new-window', '', { hint: keys + 'N' }) +
      entry('Nueva ventana privada', 'private', 'private') +
      menuItem('Abrir documento PDF…', 'book', 'open-pdf', '', { hint: keys + 'O' }) +
      menuItem('Reabrir última pestaña', 'history', 'restore-tab', '', { hint: keys + 'Mayús+T', disabled: !state.canReopen }) +
      menuItem('Cerrar ventana', 'close', 'window-close', '', { hint: keys + 'Mayús+W' }) +
      section('help', 'help') + route('Configuración', 'settings', 'settings') +
      entry('Salir de One Browser', 'close', 'quit-app'))
}

function focusBrowserMenu(section) {
  const page = $('panel').querySelector('.menu-page:not([inert])')
  const returnButton = section && page?.querySelector('[data-action="menu-section"][data-value="' + CSS.escape(section) + '"]')
  const first = returnButton || page?.querySelector('[data-menu-first]:not(:disabled)') || page?.querySelector('button:not(:disabled)')
  first?.focus({ preventScroll: true })
}

function navigateBrowserMenu(value) {
  const from = menuSection
  menuSection = Object.hasOwn(menuSections, value) ? value : ''
  if (from === menuSection) return
  renderPanel()
  focusBrowserMenu(menuSection ? '' : from)
}

function updateMenuPage(page, markup) {
  if (page.markup === markup) return
  const scroll = page.element.scrollTop
  const focus = page.element.contains(document.activeElement) ? document.activeElement.dataset : null
  page.element.innerHTML = markup
  page.markup = markup
  page.element.scrollTop = scroll
  if (focus?.action) page.element.querySelector('[data-action="' + CSS.escape(focus.action) +
    '"][data-value="' + CSS.escape(focus.value || '') + '"]')?.focus({ preventScroll: true })
}

function renderBrowserMenu(tab, panel) {
  if (!navigationMenu || !panel.contains(navigationMenu.strip)) {
    panel.innerHTML = '<header class="panel-head"><h2>One Browser</h2>' +
      button('Cerrar menú', 'close', 'panel', 'menu') + '</header><div class="menu-deck"><div class="menu-strip">' +
      '<div class="menu-page" aria-label="Más opciones"></div><div class="menu-page menu-detail"></div></div></div>'
    const strip = panel.querySelector('.menu-strip')
    const [root, detail] = [...strip.children].map(element => ({ element }))
    navigationMenu = { strip, root, detail }
  }
  const { strip, root, detail } = navigationMenu
  updateMenuPage(root, browserMenu(tab))
  if (menuSection) {
    updateMenuPage(detail, browserMenu(tab, menuSection))
    detail.element.setAttribute('aria-label', menuSections[menuSection])
  }
  root.element.inert = Boolean(menuSection)
  detail.element.inert = !menuSection
  root.element.setAttribute('aria-hidden', String(root.element.inert))
  detail.element.setAttribute('aria-hidden', String(detail.element.inert))
  liquid.slideMenu(strip, Number(Boolean(menuSection)))
}

function renderPanel() {
  const key = state.panel
  const tab = active()
  const panel = $('panel')
  if (!key) { activePanel = ''; panelGlass.close(); return }
  panel.classList.toggle('panel-menu', key === 'menu')
  panel.dataset.panel = key
  panel.toggleAttribute('data-floating', state.floatingProfile)
  if (key === 'menu') {
    activePanel = 'menu'
    renderBrowserMenu(tab, panel)
    panelGlass.show()
    lastPanelMarkup = ''
    return
  }
  menuSection = ''
  navigationMenu = null
  if (key === 'find' && activePanel === 'find' && $('find')) return
  if (activePanel !== key && key === 'commands') commandQuery = ''
  activePanel = key
  const title = { find: 'Buscar en la página', downloads: 'Actividad', commands: 'Comandos',
    profile: 'Perfil local', site: 'Información del sitio', assist: 'One Assist', media: 'Reproductor' }
  let body = ''
  if (key === 'find') body = '<form id="find-form"><input type="search" id="find" class="field" aria-label="Texto que buscar">' +
    button('Anterior', 'back', 'find-prev') + button('Siguiente', 'forward', 'find-next') + '</form><div id="find-count" aria-live="polite"></div>'
  if (key === 'downloads') {
    const showHistory = !state.private && downloadMode === 'history'
    body = (state.private ? '' : switcher('Actividad', 'download-mode',
      [['downloads', 'Descargas', 'download'], ['history', 'Historial', 'history']], downloadMode)) +
      (showHistory ? '<div class="recent-list">' + (state.history.slice(0, 16).map(item =>
        '<button type="button" class="plain" data-action="navigate" data-value=' + attribute(item.url) +
        '><span class="row-title">' + esc(item.title || item.url) + '</span><span class="row-subtitle">' +
        esc(hostOf(item.url)) + ' · ' + fmtDate(item.time) + '</span></button>').join('') ||
        '<p class="empty">Aún no hay visitas guardadas.</p>') + '</div>' : downloadsMarkup()) +
      textButton(showHistory ? 'Ver todo el historial' : 'Ver todas las descargas', 'route', showHistory ? 'history' : 'downloads')
  }
  if (key === 'commands') body = '<label class="pane-search">' + icon('search') +
    '<input id="command-search" type="search" placeholder="Busca un comando" aria-label="Busca un comando" value=' +
    attribute(commandQuery) + '></label><div id="command-items">' + commandsMarkup() + '</div>'
  if (key === 'profile') {
    const profile = currentProfile()
    body = '<div class="local-profile">' + profileMonogram(profile, 'profile-avatar') + '<span><strong>' + esc(profileName() || 'Perfil local') +
      '</strong><small>Datos guardados en este equipo</small></span></div><div class="profile-options">' +
      (!state.private ? menuItem(profile?.photo ? 'Cambiar foto' : 'Añadir foto', 'edit', 'profile-photo-pick', profile?.id || '') +
        (profile?.photo ? menuItem('Quitar foto', 'close', 'profile-photo-remove', profile.id) : '') +
        state.profiles.filter(item => item.id !== state.currentProfile).map(item =>
        menuItem(item.name, 'profile', 'profiles-open', item.id)).join('') +
        menuItem('Gestionar perfiles', 'settings', 'route', 'profiles') : '') + '</div>'
  }
  if (key === 'assist') body = premiumAssist()
  if (key === 'media') body = premiumPlayer()
  if (key === 'site') body = '<div class="card"><strong class="row-title">' +
    (tab.error ? 'Error de conexión' : tab.url.startsWith('https:') ? 'Conexión HTTPS' : 'Conexión sin HTTPS') +
    '</strong><p class="row-subtitle">' + esc(tab.address) + '</p></div>' +
    textButton('Copiar enlace limpio', 'copy-clean') + textButton('Ver One Shield', 'route', 'shield')
  const hadFocus = document.activeElement?.id === 'command-search'
  lastPanelMarkup = setSection('panel', '<header class="panel-head"><h2>' + esc(title[key]) + '</h2>' +
    button('Cerrar panel', 'close', 'panel', key) + '</header>' + body, lastPanelMarkup)
  panelGlass.show()
  const track = panel.querySelector('[data-selection-track]')
  if (track) liquid.select(track)
  if (hadFocus && document.activeElement !== $('command-search')) $('command-search')?.focus()
}

const commands = [
  ['Nueva pestaña', 'plus', 'new-tab', '', 'T'], ['Nueva ventana', 'window', 'new-window', '', 'N'],
  ['Cerrar pestaña', 'close', 'close-tab', '', 'W'], ['Cerrar ventana', 'close', 'window-close', '', 'Mayús+W'],
  ['Reabrir pestaña cerrada', 'history', 'restore-tab', '', 'Mayús+T'],
  ['Atajos de teclado', 'help', 'route', 'help'],
  ['One Search', 'search', 'one-search', ''],
  ['Gestor de pestañas', 'layers', 'overview', ''], ['Agrupar pestañas por dominio', 'layers', 'group-tabs', '', '', true],
  ['Abrir inicio', 'home', 'home', ''], ['Abrir marcadores', 'book', 'library', '', '', true],
  ['Abrir historial', 'history', 'route', 'history', '', true],
  ['Vista dividida', 'side', 'work-mode', 'split'], ['Modo lectura', 'book', 'work-mode', 'reader'],
  ['Espacio de investigación', 'edit', 'work-mode', 'research', '', true],
  ['Iniciar enfoque', 'lens', 'focus', 'start', '', true], ['Reproductor', 'play', 'panel', 'media'],
  ['Privacidad y seguridad', 'shield', 'route', 'shield'], ['One Assist', 'lens', 'panel', 'assist'], ['Abrir descargas', 'download', 'panel', 'downloads', 'J'],
  ['Gestionar espacios', 'layers', 'route', 'spaces', '', true],
  ['Sesiones guardadas', 'history', 'route', 'sessions', '', true],
  ['Personalizar inicio', 'edit', 'personalize', '', '', true],
  ['Configuración', 'settings', 'route', 'settings', '', true], ['Caja de herramientas', 'grid', 'route', 'toolbox'],
  ['Mostrar u ocultar barra', 'side', 'sidebar'], ['Buscar en la página', 'search', 'panel', 'find', 'F'],
  ['Guardar favorito', 'star', 'favorite', '', 'D', true], ['Abrir ventana privada', 'private', 'private']
]

function commandsMarkup() {
  const query = matchSettings(commandQuery.trim())
  const keys = state.screen === 'darwin' ? '⌘' : 'Ctrl+'
  return commands.map(([label, glyph, , , shortcut, local], i) =>
    local && state.private || !matchSettings(label).includes(query) ? '' :
      menuItem(label, glyph, 'command-run', i, { hint: shortcut ? keys + shortcut : '' })).join('') ||
    '<p class="empty">No hay comandos que coincidan.</p>'
}

function hideSuggestions() {
  clearTimeout(suggestionDismissTimer)
  if ($('address').getAttribute('aria-expanded') === 'true') void run('address-suggestions', null)
  $('address').setAttribute('aria-expanded', 'false')
  suggestions = []
  suggestionIndex = -1
}

function showSuggestions() {
  const location = $('location').getBoundingClientRect()
  $('address').setAttribute('aria-expanded', 'true')
  void run('address-suggestions', {
    bounds: { x: location.left + 6, y: location.bottom + 5, width: location.width - 12 },
    selected: suggestionIndex,
    rows: suggestions.map(item => ({
      tab: item.switchTab, url: item.url, title: item.title || item.url,
      details: (item.switchTab ? 'Cambiar a pestaña · ' : '') + item.url
    }))
  })
}

function suggest(query) {
  if (!state?.settings.suggestions) { hideSuggestions(); return }
  const term = query.trim().toLowerCase()
  if (term.length < 2) { hideSuggestions(); return }
  const items = [...state.tabs.map(tab => ({ ...tab, switchTab: tab.id })),
    ...state.bookmarks, ...state.history]
  suggestions = []
  suggestionIndex = -1
  for (const item of items) {
    if (!item.url || !((item.title + ' ' + item.url).toLowerCase().includes(term)) ||
        suggestions.some(entry => entry.url === item.url)) continue
    suggestions.push(item)
    if (suggestions.length === 6) break
  }
  if (!suggestions.length) { hideSuggestions(); return }
  clearTimeout(suggestionDismissTimer)
  showSuggestions()
}

function renderContextMenu(model) {
  const menu = $('context-menu')
  if (model.close) { if (contextId === model.id) contextGlass.close(); return }
  contextId = model.id
  document.querySelectorAll('.context-backdrop').forEach((backdrop, index) => {
    const snapshot = model.backdrops?.[index]
    backdrop.hidden = !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(snapshot?.image || '')
    if (backdrop.hidden) { backdrop.removeAttribute('src'); return }
    const { x, y, width, height } = snapshot.bounds
    backdrop.src = snapshot.image
    Object.assign(backdrop.style, { left: x + 'px', top: y + 'px', width: width + 'px', height: height + 'px' })
  })
  menu.innerHTML = model.items.map(item => item.separator ? '<div role="separator"></div>' :
    '<button type="button" class="menu-item" role="menuitem" data-action="context-item" data-value="' +
    item.index + '"' + (item.enabled ? '' : ' disabled') + '>' + esc(item.label) + '</button>').join('')
  menu.hidden = false
  menu.tabIndex = -1
  const width = menu.offsetWidth
  const height = menu.offsetHeight
  const { x, y } = model.anchor
  const place = (cursor, size, viewport) => {
    const gap = 5
    const margin = 8
    const ideal = cursor + gap + size <= viewport - margin ? cursor + gap : cursor - gap - size
    return Math.max(margin, Math.min(viewport - margin - size, ideal))
  }
  const left = place(x, width, innerWidth)
  const top = place(y, height, innerHeight)
  Object.assign(menu.style, { left: left + 'px', top: top + 'px' })
  contextGlass.show()
  menu.focus({ preventScroll: true })
}

function find(forward, next) {
  if ($('find')) void run('find', { query: $('find').value, forward, next })
}

document.addEventListener('click', event => {
  const target = event.target.closest('[data-action]')
  if (!target) return
  const { action, value } = target.dataset
  if (handlePremiumClick(action, value)) return
  if (action === 'search-result') {
    void run('search-result', { tab: target.closest('[data-search-tab]').dataset.searchTab, url: value })
    return
  }
  if (action === 'context-item') { void run('context-run', { id: contextId, index: Number(value) }); return }
  if (action === 'tab-menu') {
    const { right, bottom } = target.getBoundingClientRect()
    void run('tab-menu', { tab: value, x: right - 8, y: bottom - 4 })
    return
  }
  if (target.closest('.dock-links')) sidebarChoice = value || action
  if (action === 'personalize') { void openPersonalization(); return }
  if (action === 'new-space') {
    if (active()?.route === 'spaces' && !state.overview) $('space-form')?.elements.name.focus()
    else void run('navigate', 'one://spaces').then(() => $('space-form')?.elements.name.focus())
    return
  }
  if (action === 'wallpaper-gallery') {
    void (value === 'custom' ? run('wallpaper-pick') : run('settings', { key: 'homeMood', value }))
    return
  }
  if (action === 'home-layout-choice') { void run('settings', { key: 'homeLayout', value }); return }
  if (action === 'startup-mode') { void run('settings', { key: 'startupMode', value }); return }
  if (action === 'appearance-theme') { void run('settings', { key: 'theme', value }); return }
  if (action === 'appearance-choice') {
    const [key, choice] = value.split('|')
    void run('settings', { key, value: choice })
    return
  }
  if (action === 'overview-filter') { overviewFilter = value; renderDesktop(active()); return }
  if (action === 'overview-group-toggle') { overviewGroupingOpen = !overviewGroupingOpen; renderDesktop(active()); return }
  if (action === 'overview-group') { overviewGrouping = value; overviewGroupingOpen = false; renderDesktop(active()); return }
  if (action === 'overview-duplicate') { void run('duplicate-tab'); return }
  if (action === 'library-mode') { libraryMode = value; renderLibrary(); return }
  if (action === 'download-mode') { downloadMode = value; renderPanel(); return }
  if (action === 'command-run') {
    const command = commands[Number(value)]
    if (!command || command[5] && state.private) return
    void run('panel', 'commands').then(() => command[2] === 'personalize' ?
      openPersonalization() : run(command[2], command[3] || ''))
    return
  }
  if (['shortcut-toggle', 'shortcut-add', 'shortcut-edit', 'shortcut-cancel'].includes(action)) {
    if (action === 'shortcut-toggle') editShortcuts = !editShortcuts
    if (action === 'shortcut-add') shortcutDraft = { title: '', url: '' }
    else if (action === 'shortcut-edit') shortcutDraft = state.shortcuts.find(item => item.id === value)
    else shortcutDraft = null
    renderDesktop(active())
    $('shortcut-title')?.focus()
    return
  }
  if (action === 'settings-section' && prefsUI.preferenceGroups.some(group => group.id === value)) {
    if (settingsGroup === value && !settingsQuery) return
    settingsGroup = value
    settingsQuery = ''
    renderDesktop(active())
    $('settings-content').scrollTop = 0
    return
  }
  if (action === 'shortcut-expand') {
    showAllShortcuts = !showAllShortcuts
    renderDesktop(active())
    return
  }
  if (action === 'media-control' && state.media) {
    const seek = value === 'forward' || value === 'back'
    void run('media-control', { id: state.media.id, action: seek ? 'seek' : value,
      value: seek ? (value === 'forward' ? 10 : -10) : undefined })
    return
  }
  if (action === 'menu') { void run('toolbar-menu'); return }
  if (action === 'menu-section') {
    navigateBrowserMenu(value)
    return
  }
  if (action === 'processes-refresh') { void refreshProcesses(); return }
  if (action === 'toolbox-select') {
    toolboxSelection = value
    toolboxOutput = ''
    toolboxBusy = false
    toolboxJob++
    $('toolbox-list').innerHTML = toolboxList()
    $('toolbox-workarea').innerHTML = toolboxWorkarea()
    $('toolbox-workarea').querySelector('textarea,select,button')?.focus()
    return
  }
  if (action === 'toolbox-copy') { void run('tools-copy', toolboxOutput); return }
  if (action === 'find-prev' || action === 'find-next') { find(action === 'find-next', true); return }
  let data = action === 'zoom' ? Number(value) : value
  if (action === 'remove-item') { const [list, id] = value.split('|'); data = { list, id } }
  if (action === 'download') { const [id, command] = value.split('|'); data = { id, action: command } }
  if (action === 'navigate') {
    addressDirty = false
    hideSuggestions()
  }
  if (state.panel === 'menu' && target.closest('#panel') && !['panel', 'zoom', 'fullscreen'].includes(action)) {
    void run('panel', 'menu').then(() => run(action, data))
    return
  }
  if (state.panel === 'profile' && target.closest('#panel') && action === 'route') {
    void run('panel', 'profile').then(() => run(action, data))
    return
  }
  void run(action, data)
})

function openPersonalization() {
  settingsGroup = 'home'
  settingsQuery = ''
  if (active()?.route === 'settings' && !state.overview) {
    renderDesktop(active())
    $('desktop').scrollTop = 0
  } else return run('route', 'settings')
}

document.addEventListener('pointerdown', event => {
  if (event.button === 1 && event.target.closest('.tab[data-tab], .tab-preview[data-tab]')) event.preventDefault()
  if (!event.target.closest('#location')) hideSuggestions()
  if (state?.floatingProfile && !event.target.closest('#panel,[data-action="panel"][data-value="profile"]')) {
    void run('panel', 'profile')
  }
  if (contextId && !event.target.closest('#context-menu')) void run('context-close', contextId)
})
document.addEventListener('auxclick', event => {
  if (event.button !== 1) return
  const tab = event.target.closest('.tab[data-tab], .tab-preview[data-tab]')
  if (!tab) return
  event.preventDefault()
  void run('close-tab', tab.dataset.tab)
})
document.addEventListener('contextmenu', event => {
  const tab = event.target.closest('[data-tab]')
  if (!tab) return
  event.preventDefault()
  void run('tab-menu', { tab: tab.dataset.tab, x: event.clientX, y: event.clientY })
})
document.addEventListener('dragstart', event => {
  const tab = event.target.closest('[data-tab]')
  if (!tab) return
  dragging = tab.dataset.tab
  event.dataTransfer.setData('text/plain', dragging)
  event.dataTransfer.effectAllowed = 'move'
})
document.addEventListener('dragover', event => {
  if (dragging && event.target.closest('[data-tab]')) event.preventDefault()
})
document.addEventListener('drop', event => {
  const tab = event.target.closest('[data-tab]')
  if (!tab || !dragging) return
  event.preventDefault()
  void run('move-tab', { from: dragging, to: tab.dataset.tab })
  dragging = ''
})
document.addEventListener('dragend', event => {
  const id = dragging
  dragging = ''
  if (id && event.dataTransfer?.dropEffect === 'none') void run('detach-drag', id)
})
document.addEventListener('input', event => {
  if (event.target.form?.classList.contains('split-address')) event.target.dataset.dirty = 'true'
})
document.addEventListener('submit', event => {
  event.preventDefault()
  if (handlePremiumSubmit(event.target)) return
  if (event.target.matches('.one-search-form')) {
    const query = event.target.elements.query.value
    const tab = event.target.closest('[data-search-tab]').dataset.searchTab
    void run(event.submitter?.value === 'web' ? 'search-web' : 'search-query', { tab, query })
    return
  }
  if (event.target.id === 'location') {
    const input = $('address').value
    const item = suggestions[suggestionIndex]
    addressDirty = false
    hideSuggestions()
    $('address').blur()
    if (item?.switchTab) void run('select-tab', item.switchTab)
    else void run('navigate', item?.url || input)
  }
  if (event.target.id === 'shortcut-form' && shortcutDraft) {
    const fields = new FormData(event.target)
    void run('shortcut-save', { id: shortcutDraft.id, title: fields.get('title'), url: fields.get('url') })
      .then(result => {
        if (result?.error || active()?.route !== 'home') return
        shortcutDraft = null
        showAllShortcuts = true
        renderDesktop(active())
      })
  }
  if (event.target.id === 'home-form') {
    const input = new FormData(event.target).get('query')
    void run('navigate', input)
  }
  if (event.target.id === 'session-save-form') {
    const form = event.target
    const name = form.elements.name.value
    void run('session-save', name).then(result => {
      if (!result?.error) $('session-save-form')?.reset()
    })
  }
  if (event.target.id === 'space-form') {
    const name = new FormData(event.target).get('name')
    event.target.reset()
    void run('space-create', name)
  }
  if (event.target.id === 'find-form') find(true, true)
  if (event.target.id === 'toolbox-form') void executeToolbox(event.target)
  if (event.target.id === 'weather-form') {
    const fields = new FormData(event.target)
    void run('weather-find', fields.get('city')).then(result => {
      if (active()?.route !== 'widgets' || !Array.isArray(result?.places)) return
      weatherPlaces = result.places
      if (!weatherPlaces.length) showToast('No se encontraron ciudades.')
      renderDesktop(active())
    })
  }
  if (event.target.id === 'calendar-form') {
    const form = event.target
    void run('calendar-add', Object.fromEntries(new FormData(form))).then(result => {
      if (!result?.error) form.reset()
    })
  }
  if (event.target.id === 'profile-create' || event.target.matches('form[data-profile-id]')) {
    const form = event.target
    const data = { ...Object.fromEntries(new FormData(form)), id: form.dataset.profileId }
    void run(form.id === 'profile-create' ? 'profiles-create' : 'profiles-rename', data).then(result => {
      if (!result?.error && form.id === 'profile-create') form.reset()
    })
  }
  if (event.target.id === 'vault-form') {
    const form = event.target
    void run('vault-save', Object.fromEntries(new FormData(form))).then(result => {
      if (!result?.error) form.reset()
    })
  }
  if (event.target.id === 'clear-data-form') {
    const fields = new FormData(event.target)
    const data = { hours: Number(fields.get('hours')) }
    for (const key of ['history', 'downloads', 'sites', 'cache']) data[key] = fields.has(key)
    void run('clear-browsing', data)
  }
})
document.addEventListener('input', event => {
  if (handlePremiumInput(event.target)) return
  if (event.target.id === 'address') { addressDirty = true; suggest(event.target.value) }
  if (event.target.id === 'filter') {
    searchTerm = event.target.value
    const section = document.createElement('template')
    section.innerHTML = routeMarkup(lastRoute)
    const rows = section.content.querySelector('#list-rows')
    if (rows) $('list-rows').innerHTML = rows.innerHTML
  }
  if (event.target.id === 'settings-search') {
    settingsQuery = event.target.value
    $('settings-content').innerHTML = settingsContent()
  }
  if (event.target.id === 'library-search') {
    libraryQuery = event.target.value
    $('library-items').innerHTML = libraryEntries()
  }
  if (event.target.id === 'command-search') {
    commandQuery = event.target.value
    $('command-items').innerHTML = commandsMarkup()
  }
  const key = event.target.dataset.setting
  if (key && event.target.type === 'range') {
    const value = Number(event.target.value)
    event.target.nextElementSibling.textContent = value + prefsUI.preferenceFields[key].unit
    applyGlass({ ...state.settings, [key]: value })
  }
  if (event.target.id === 'toolbox-search') {
    toolboxQuery = event.target.value
    $('toolbox-list').innerHTML = toolboxList()
  }
  if (event.target.id === 'toolbox-input' && event.target.tagName === 'TEXTAREA') toolboxInput = event.target.value
  if (event.target.id === 'filter-tabs') {
    overviewQuery = event.target.value
    $('overview-tabs').innerHTML = overviewGroups()
  }
  if (event.target.id === 'find') find(true, false)
})
document.addEventListener('change', event => {
  if (handlePremiumChange(event.target)) return
  if (event.target.id === 'toolbox-group') {
    toolboxGroup = event.target.value
    $('toolbox-list').innerHTML = toolboxList()
    return
  }
  if (event.target.id === 'toolbox-tab') { toolboxTarget = event.target.value; return }
  if (event.target.id === 'widget-volume' && state.media) {
    void run('media-control', { id: state.media.id, action: 'volume', value: Number(event.target.value) / 100 })
    return
  }
  const key = event.target.dataset.setting
  const field = key && prefsUI.preferenceFields[key]
  if (!field) return
  const value = typeof field.value === 'boolean' ? event.target.checked :
    typeof field.value === 'number' ? Number(event.target.value) : event.target.value.trim()
  void run('settings', { key, value })
})
document.addEventListener('keydown', event => {
  if (contextId && ['Escape', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'Tab'].includes(event.key)) {
    event.preventDefault()
    if (event.key === 'Escape' || event.key === 'Tab') {
      void run('context-close', contextId)
    } else {
      const items = [...$('context-menu').querySelectorAll('button:not(:disabled)')]
      const index = items.indexOf(document.activeElement)
      const step = event.key === 'ArrowUp' ? -1 : 1
      const next = event.key === 'Home' ? 0 : event.key === 'End' || index < 0 && step < 0 ? items.length - 1 :
        (index + step + items.length) % items.length
      items[next]?.focus({ preventScroll: true })
    }
    return
  }
  if (event.key === 'ContextMenu' || event.shiftKey && event.key === 'F10') {
    const tab = event.target.closest('[data-tab]')
    if (tab) {
      event.preventDefault()
      const bounds = tab.getBoundingClientRect()
      void run('tab-menu', { tab: tab.dataset.tab, x: bounds.left + 20, y: bounds.bottom - 5 })
      return
    }
  }
  if (!event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey &&
      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
    const target = event.target.closest('button')
    const track = target?.closest('[data-selection-track]')
    const page = target?.closest('.menu-page:not([inert])')
    if (track || page) {
      if (page && event.key === 'ArrowLeft' && menuSection) {
        event.preventDefault()
        navigateBrowserMenu('')
        return
      }
      if (page && event.key === 'ArrowRight' && target.dataset.action === 'menu-section' && target.dataset.value) {
        event.preventDefault()
        target.click()
        return
      }
      const choices = [...(track || page).querySelectorAll(track ?
        ':scope > button[aria-pressed]:not(:disabled), :scope > .tab > .tab-main' : '.menu-item:not(:disabled)')]
      const index = choices.indexOf(target)
      if (index >= 0) {
        event.preventDefault()
        const step = ['ArrowUp', 'ArrowLeft'].includes(event.key) ? -1 : 1
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? choices.length - 1 :
          (index + step + choices.length) % choices.length
        choices[next].focus()
        if (track) choices[next].click()
        return
      }
    }
  }
  if (event.key === 'Escape') {
    hideSuggestions()
    if (document.activeElement === $('address')) {
      $('address').value = active()?.address || ''
      addressDirty = false
      $('address').blur()
    } else if (state?.panel === 'menu' && menuSection) {
      navigateBrowserMenu('')
    } else if (state?.panel) void run('panel', state.panel)
    else if (state?.library) void run('library')
    else if (state?.overview) void run('overview')
    else if (state?.workMode) void run('work-mode', '')
  }
  if (event.target.id === 'command-search' && ['ArrowDown', 'Enter'].includes(event.key)) {
    event.preventDefault()
    const first = $('command-items').querySelector('button')
    if (event.key === 'Enter') first?.click()
    else first?.focus()
  }
  if (['ArrowDown', 'ArrowUp'].includes(event.key) && event.target === $('address') && suggestions.length) {
    event.preventDefault()
    const step = event.key === 'ArrowDown' ? 1 : -1
    if (suggestionIndex < 0 && step < 0) suggestionIndex = suggestions.length
    suggestionIndex = (suggestionIndex + step + suggestions.length) % suggestions.length
    showSuggestions()
  }
})
$('address').addEventListener('blur', () => {
  suggestionDismissTimer = setTimeout(hideSuggestions, 180)
  if (addressDirty) {
    $('address').value = active()?.address || ''
    addressDirty = false
  }
})
window.addEventListener('resize', () => {
  updateCaptionInsets()
  hideSuggestions()
  revealActiveTab()
})
navigator.windowControlsOverlay?.addEventListener('geometrychange', () => {
  updateCaptionInsets()
  revealActiveTab()
})
updateCaptionInsets()
$('tabs').addEventListener('wheel', event => {
  const track = event.currentTarget
  if (event.ctrlKey || event.shiftKey || event.deltaX || !event.deltaY || track.scrollWidth <= track.clientWidth) return
  event.preventDefault()
  const scale = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? track.clientWidth : 1
  track.scrollLeft += event.deltaY * scale
}, { passive: false })

if (window.one) {
  window.one.onState(render)
  window.one.onContext(renderContextMenu)
  window.one.onAddressClosed(() => {
    hideSuggestions()
    addressDirty = false
    $('address').blur()
    $('address').value = active()?.address || ''
  })
  window.one.onFind(result => {
    if ($('find-count')) $('find-count').textContent = result.count ? result.current + ' de ' + result.count : 'Sin coincidencias'
  })
  window.one.onFocus(id => {
    if (id === 'menu-first') { focusBrowserMenu(); return }
    const input = $(id)
    input?.focus()
    input?.select?.()
  })
  void run('ready')
}
setInterval(updateClock, 30000)
setInterval(tickPremium, 1000)
