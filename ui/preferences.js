'use strict'

const catalog = typeof module !== 'undefined' && module.exports ? require('./app-catalog') : globalThis.oneCatalog
const webEngines = ['DuckDuckGo', 'Google', 'Bing', 'Brave Search', 'Ecosia', 'Yahoo'].map(value => [value, value])
const preferenceGroups = [
  { id: 'general', title: 'General', icon: 'window', fields: [
    { key: 'startupMode', label: 'Al abrir One Browser', value: 'restore',
      choices: [['home', 'Abrir inicio'], ['restore', 'Continuar donde lo dejé'], ['website', 'Abrir una página específica']] },
    { key: 'startupPage', label: 'Página de arranque', value: '', type: 'url' },
  ] },
  { id: 'appearance', title: 'Apariencia', icon: 'settings', fields: [
    { key: 'uiSize', label: 'Tamaño de la interfaz', value: 'compact',
      choices: [['compact', 'Reducido'], ['normal', 'Estándar'], ['large', 'Amplio']] },
    { key: 'theme', label: 'Tema', value: 'dark',
      choices: [['system', 'Sistema'], ['light', 'Claro'], ['dark', 'Negro'], ['contrast', 'Alto contraste']] },
    { key: 'accent', label: 'Color de acento', value: 'violet',
      choices: catalog.accents.map(([id, label]) => [id, label]) },
    { key: 'liquidGlass', label: 'Cristal translúcido', value: true },
    { key: 'glassOpacity', label: 'Opacidad del cristal', detail: 'Barras, paneles y tarjetas de inicio.',
      value: 42, min: 12, max: 95, unit: '%' },
    { key: 'glassBlur', label: 'Desenfoque del cristal', value: 19, min: 0, max: 48, unit: ' px' },
    { key: 'glassSaturation', label: 'Saturación del cristal', value: 145, min: 75, max: 190, unit: '%' },
    { key: 'glassTint', label: 'Tinte del cristal', value: 'clear',
      choices: [['ocean', 'Océano'], ['clear', 'Neutro'], ['plum', 'Ciruela'], ['forest', 'Bosque']] },
    { key: 'glassRefraction', label: 'Intensidad de los bordes iridiscentes', value: 76, min: 0, max: 100, unit: '%' },
    { key: 'glassShine', label: 'Reflejos y bordes luminosos', value: true },
    { key: 'glassCorners', label: 'Esquinas del cristal', value: 'rounded',
      choices: [['soft', 'Suaves'], ['rounded', 'Redondeadas'], ['pill', 'Muy redondeadas']] },
    { key: 'reducedMotion', label: 'Reducir animaciones del navegador', value: false },
    { key: 'motionStyle', label: 'Movimiento de la interfaz', value: 'simple',
      detail: 'El modo simple limita el movimiento al indicador de selección y los submenús.',
      choices: [['simple', 'Simple'], ['spring', 'Elástico'], ['smooth', 'Suave'], ['fast', 'Rápido']] },
  ] },
  { id: 'home', title: 'Inicio', icon: 'home', fields: [
    { key: 'homeMood', label: 'Fondo de inicio', value: 'mist',
      choices: [['mist', 'Niebla'], ['sunset', 'Sunset'], ['alpine', 'Lago alpino'], ['city', 'Ciudad nocturna'], ['fjord', 'Fiordo'], ['twilight', 'Anochecer'], ['plain', 'Liso'], ['custom', 'Imagen propia']] },
    { key: 'homeShade', label: 'Oscurecer el fondo', value: 14, min: 0, max: 80, unit: '%' },
    { key: 'wallpaperPosition', label: 'Posición del fondo', value: 50, min: 0, max: 100, unit: '%' },
    { key: 'homeLayout', label: 'Diseño del inicio', value: 'classic',
      choices: [['classic', 'Clásico'], ['focus', 'Enfoque'], ['productive', 'Productividad'],
        ['minimal', 'Minimalista'], ['custom', 'Personalizado']] },
    { key: 'homeAlign', label: 'Alineación del inicio', value: 'left',
      choices: [['center', 'Centrada'], ['left', 'A la izquierda']] },
    { key: 'showClock', label: 'Mostrar el reloj', value: true },
    { key: 'clockMode', label: 'Formato de hora', value: '24',
      choices: [['24', '24 horas'], ['12', '12 horas']] },
    { key: 'showDate', label: 'Mostrar la fecha', value: true },
    { key: 'showGreeting', label: 'Mostrar el saludo', value: true },
    { key: 'showShortcuts', label: 'Mostrar los accesos rápidos', value: true },
    { key: 'shortcutColumns', label: 'Columnas de accesos rápidos', value: 4,
      choices: [3, 4, 5, 6, 7, 8, 9, 10, 11].map(count => [count, String(count)]) },
    { key: 'shortcutStyle', label: 'Estilo de los accesos', value: 'tiles',
      choices: [['tiles', 'Tarjetas amplias'], ['compact', 'Tarjetas compactas'], ['icons', 'Iconos y nombres']] },
    { key: 'showHomeWidgets', label: 'Mostrar widgets en el inicio', value: true },
    { key: 'showNews', label: 'Noticias en Inicio', detail: 'Titulares de Google Noticias y una noticia destacada de El Mundo.', value: true },
    { key: 'showWeather', label: 'Widget de tiempo', value: true },
    { key: 'showAgenda', label: 'Widget de agenda', value: true },
    { key: 'showMedia', label: 'Widget de reproducción actual', value: true },
    { key: 'widgetPosition', label: 'Ubicación de los widgets', value: 'bottom',
      choices: [['bottom', 'Debajo de los accesos'], ['top', 'Encima de los accesos']] },
    { key: 'widgetFirst', label: 'Primer widget', value: 'weather',
      choices: [['weather', 'Tiempo'], ['agenda', 'Agenda'], ['media', 'Reproducción']] },
  ] },
  { id: 'tabs', title: 'Pestañas y barras', icon: 'layers', fields: [
    { key: 'density', label: 'Espaciado de las barras', value: 'normal',
      choices: [['compact', 'Compacto'], ['normal', 'Estándar'], ['spacious', 'Amplio']] },
    { key: 'toolbarStyle', label: 'Barra de navegación', value: 'floating',
      choices: [['floating', 'Flotante'], ['edge', 'De borde a borde']] },
    { key: 'tabShape', label: 'Forma de las pestañas', value: 'pill',
      choices: [['classic', 'Redondeadas'], ['pill', 'Cápsula'], ['square', 'Rectas']] },
    { key: 'tabPreviews', label: 'Vistas previas de páginas en el gestor', value: true,
      detail: 'Se conservan en memoria durante la sesión. Desactivadas en ventanas privadas.' },
    { key: 'vertical', label: 'Pestañas verticales', value: false },
    { key: 'sidebar', label: 'Mostrar la barra lateral', value: true },
    { key: 'sidebarMode', label: 'Contenido de la barra lateral', value: 'wide',
      choices: [['wide', 'Iconos y nombres'], ['rail', 'Solo iconos'], ['bottom', 'Barra inferior']] },
    { key: 'dockStyle', label: 'Posición de la barra lateral', value: 'floating',
      choices: [['floating', 'Flotante'], ['edge', 'Integrada']] },
    { key: 'showSpaces', label: 'Mostrar los espacios en la barra lateral', value: true },
    { key: 'sideWidth', label: 'Ancho de la barra lateral', value: 205,
      choices: [[156, 'Estrecha'], [180, 'Compacta'], [205, 'Cómoda'], [245, 'Estándar'], [300, 'Amplia']] },
    { key: 'libraryWidth', label: 'Ancho de marcadores', value: 246,
      choices: [[214, 'Estrecho'], [246, 'Compacto'], [288, 'Amplio']] },
    { key: 'panelWidth', label: 'Ancho de los paneles derechos', value: 284,
      choices: [[252, 'Estrecho'], [284, 'Compacto'], [330, 'Estándar'], [370, 'Amplio']] },
    { key: 'showTabClose', label: 'Mostrar botones de cierre', value: true },
    { key: 'showHomeTab', label: 'Mostrar la pestaña de inicio cuando está sola', value: true },
    { key: 'focusNewTab', label: 'Enfocar la búsqueda en pestañas nuevas', value: true },
  ] },
  { id: 'navigation', title: 'Navegación', icon: 'globe', fields: [
    { key: 'engine', label: 'Motor de búsqueda', value: 'One Search',
      choices: [['One Search', 'One Search'], ...webEngines] },
    { key: 'webSearchEngine', label: 'Proveedor web de One Search', value: 'DuckDuckGo',
      detail: 'Se usa cuando pulsas Buscar en la web desde One Search.', choices: webEngines },
    { key: 'defaultZoom', label: 'Zoom predeterminado', detail: 'Los ajustes de cada sitio tienen prioridad.',
      value: 100, min: 75, max: 150, step: 5, unit: '%' },
    { key: 'suggestions', label: 'Sugerencias de la barra de direcciones', value: true },
    { key: 'backgroundLinks', label: 'Abrir los enlaces de pestaña nueva en segundo plano', value: false },
    { key: 'translationLanguage', label: 'Idioma de traducción', value: 'es',
      choices: [['es', 'Español'], ['en', 'Inglés'], ['fr', 'Francés'], ['pt', 'Portugués'], ['it', 'Italiano'], ['de', 'Alemán']] },
    { key: 'spellcheck', label: 'Corrección ortográfica en pestañas nuevas', value: true },
  ] },
  { id: 'privacy', title: 'Privacidad', icon: 'shield', fields: [
    { key: 'shielding', label: 'Bloquear rastreadores', detail: 'Usa la lista integrada de One Shield.', value: true },
    { key: 'httpsOnly', label: 'Intentar HTTPS siempre', detail: 'Al navegar a una dirección HTTP, cambia a HTTPS.', value: false },
    { key: 'recordHistory', label: 'Guardar el historial de navegación', value: true },
    { key: 'historyDays', label: 'Conservar visitas durante', value: 0,
      choices: [[0, 'Sin límite de tiempo'], [7, '7 días'], [30, '30 días'], [90, '90 días']] },
    { key: 'sitePermissions', label: 'Preguntar por permisos del sitio',
      detail: 'Permite solicitudes de cámara, micrófono, ubicación y notificaciones.', value: true },
  ] },
  { id: 'downloads', title: 'Descargas', icon: 'download', fields: [
    { key: 'askDownload', label: 'Preguntar dónde guardar cada descarga', value: true },
    { key: 'notifyDownload', label: 'Avisar cuando termine una descarga', value: true },
  ] },
]

const preferenceFields = Object.fromEntries(preferenceGroups.flatMap(group => group.fields.map(field => [field.key, field])))
const defaultPreferences = Object.fromEntries(Object.values(preferenceFields).map(field => [field.key, field.value]))
const chromeSizes = { compact: [46, 34], normal: [54, 40], spacious: [64, 46] }
const narrowPanelWidth = 1100
const sidebarWidth = settings => settings.vertical || settings.sidebarMode === 'wide' ? settings.sideWidth :
  settings.sidebarMode === 'rail' ? 76 : 0
const bottomBarHeight = 64
const workspaceMetrics = { toolbar: 54, paneHeading: 48, edge: 12 }
const webFrame = { edge: 13, top: 12, bottom: 13, radius: 20 }
const appearancePresets = {
  sunset: { label: 'Sunset', values: { homeMood: 'sunset', accent: 'violet', glassTint: 'plum', theme: 'dark',
    glassOpacity: 48, glassBlur: 24, glassSaturation: 145, glassRefraction: 76, glassShine: true, glassCorners: 'rounded' } },
  alpine: { label: 'Alpes', values: { homeMood: 'alpine', accent: 'lime', glassTint: 'ocean', theme: 'dark',
    glassOpacity: 42, glassBlur: 19, glassSaturation: 145, glassRefraction: 76, glassShine: true, glassCorners: 'rounded' } },
  fjord: { label: 'Fiordo', values: { homeMood: 'fjord', accent: 'lime', glassTint: 'ocean', theme: 'dark',
    glassOpacity: 49, glassBlur: 24, glassSaturation: 145, glassRefraction: 76, glassShine: true, glassCorners: 'rounded' } },
  city: { label: 'Ciudad nocturna', values: { homeMood: 'city', accent: 'crimson', glassTint: 'plum', theme: 'dark',
    glassOpacity: 54, glassBlur: 22, glassSaturation: 145, glassRefraction: 82, glassShine: true, glassCorners: 'rounded' } },
  mist: { label: 'Niebla', values: { homeMood: 'mist', accent: 'blue', glassTint: 'clear', theme: 'dark',
    glassOpacity: 60, glassBlur: 30, glassSaturation: 95, glassRefraction: 35, glassShine: true, glassCorners: 'soft' } },
  plain: { label: 'Mate', values: { homeMood: 'plain', accent: 'teal', glassTint: 'forest', theme: 'dark',
    glassOpacity: 93, glassBlur: 0, glassSaturation: 100, glassRefraction: 0, glassShine: false, glassCorners: 'soft' } },
}

function validPreference(key, value) {
  const field = Object.hasOwn(preferenceFields, key) && preferenceFields[key]
  if (!field) return false
  if (field.choices) return field.choices.some(([option]) => option === value)
  if (field.type === 'url') {
    if (typeof value !== 'string' || value.length > 8192 || value !== value.trim()) return false
    if (!value) return true
    try {
      const url = new URL(value)
      return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password
    } catch { return false }
  }
  if (typeof field.value === 'boolean') return typeof value === 'boolean'
  return Number.isInteger(value) && value >= field.min && value <= field.max &&
    (value - field.min) % (field.step || 1) === 0
}

const preferences = { preferenceGroups, preferenceFields, defaultPreferences, chromeSizes, narrowPanelWidth, bottomBarHeight,
  sidebarWidth, workspaceMetrics, webFrame, appearancePresets, validPreference }
if (typeof module !== 'undefined' && module.exports) module.exports = preferences
else globalThis.onePreferences = preferences
