'use strict'

;(() => {
  // The two shades keep text and focus indicators legible on dark and light backgrounds.
  const accents = [
    ['violet', 'Violeta', '#c691ff', '#6838a9'],
    ['lavender', 'Lavanda', '#aaa4ff', '#5044a8'],
    ['plum', 'Ciruela', '#e397f4', '#872d99'],
    ['pink', 'Rosa', '#ff92cc', '#9d285d'],
    ['fuchsia', 'Fucsia', '#ff65b5', '#a70061'],
    ['crimson', 'Carmín', '#ff697d', '#a71935'],
    ['ruby', 'Rubí', '#ff8583', '#a4292f'],
    ['coral', 'Coral', '#ffa499', '#9a392c'],
    ['orange', 'Naranja', '#ff9d59', '#934006'],
    ['gold', 'Melocotón', '#ffd1a4', '#81501c'],
    ['amber', 'Ámbar', '#ffbf67', '#854c04'],
    ['yellow', 'Amarillo', '#ffe15c', '#765707'],
    ['lime', 'Lima', '#c9ef6b', '#4b6618'],
    ['forest', 'Verde bosque', '#80c26c', '#326723'],
    ['mint', 'Menta', '#8cf0aa', '#216638'],
    ['jade', 'Jade', '#41d29a', '#0a6848'],
    ['teal', 'Verde azulado', '#43d8c5', '#0b675c'],
    ['cyan', 'Turquesa', '#6ae5ed', '#0b6171'],
    ['sky', 'Celeste', '#8ed6ff', '#236483'],
    ['blue', 'Azul', '#74a8ff', '#2454a0']
  ]
  const defaultShortcutIds = ['youtube', 'instagram', 'tiktok', 'spotify', 'gmail', 'drive', 'x', 'wikipedia']
  const shortcutRasterIcons = ['gmail', 'drive', 'tiktok']

  const releases = [
    ['2026.0.37', ['Nuevo Inicio de escritorio con el paisaje en la cabecera, accesos adaptables y tarjetas más compactas.',
      'Android estrena un Inicio con reloj, buscador y accesos rápidos, además de nuevos colores para el tema claro y negro.',
      'Noticias con fotos de portada y titulares de Google Noticias, con su propia página y actualización automática. Puedes ocultar la sección de Inicio desde Ajustes.']],
    ['2026.0.36', ['One Browser se registra en macOS para abrir enlaces HTTP y HTTPS. La elección como navegador predeterminado se confirma en el sistema.']],
    ['2026.0.35', ['Los controles de pantalla completa de macOS se muestran a la izquierda.',
      'Cada perfil puede tener una foto elegida desde el dispositivo. Se muestra en la barra y en la gestión de perfiles.']],
    ['2026.0.34', ['Asistente de primera apertura para elegir el tema, el buscador y las preferencias iniciales.',
      'Instalador de Windows con bienvenida y selección de carpeta. El DMG incluye una ventana de instalación personalizada.',
      'El asistente se puede volver a abrir desde Configuración. Las actualizaciones conservan los ajustes guardados.']],
    ['2026.0.33', ['Android incorpora 91 ajustes y permite elegir un fondo de Inicio por perfil.']],
    ['2026.0.32', ['Android incorpora temas blanco y negro y una interfaz de navegación compacta.']],
    ['2026.0.31', ['La interfaz original de 2026.0.29 incorpora cristal translúcido en las barras, paneles y accesos.',
      'Ajustes de opacidad, desenfoque y brillo para las superficies de escritorio.',
      'El DMG se crea y se comprueba directamente en macOS.']],
    ['2026.0.30', ['Inicio, barra y paneles renovados con una nueva paleta.',
      'Ventanas independientes con la barra de direcciones centrada y opción de separar pestañas.',
      'Perfiles locales con ventanas, cookies y datos separados. Puedes crearlos, editarlos y eliminar perfiles adicionales.']],
    ['2026.0.29', ['Paquete .deb para instalar One Browser en Linux y abrirlo desde el menú de aplicaciones.',
      'En Android, la barra de direcciones está abajo y los controles principales siguen accesibles al cambiar de pantalla.',
      'El gestor de pestañas de Android permite abrir una pestaña nueva desde su cabecera.']],
    ['2026.0.28', ['Accesos rápidos con tarjetas amplias e iconos circulares en los colores de cada marca.',
      'Cinco columnas de tarjetas en escritorio por defecto, con una cuadrícula adaptada a cada ancho de ventana.']],
    ['2026.0.27', ['En escritorio, el icono de cada web se muestra en su pestaña y la barra de direcciones deja espacio para el candado.',
      'Pulsa la rueda sobre una pestaña para cerrarla o sobre la última para cerrar la ventana.',
      'Ve directamente a una pestaña con Ctrl o ⌘ y un número. Consulta los atajos desde Ayuda.']],
    ['2026.0.26', ['Abre PDF en One Browser desde un enlace en escritorio o desde tus archivos y descargas.',
      'Guarda sesiones con nombre para recuperar grupos de pestañas o copiar sus enlaces.',
      'Android permite reabrir la última pestaña cerrada.',
      'La barra de direcciones muestra el icono del sitio cuando está disponible.',
      'En Windows, la fila de pestañas reserva espacio para minimizar, maximizar y cerrar.']],
    ['2026.0.25', ['Las ventanas nuevas conservan el tamaño visible de la ventana de origen.',
      'Al abrir otra ventana desde una maximizada, se mantiene la posición de la barra de direcciones y del buscador de Inicio.']],
    ['2026.0.24', ['Ocho accesos rápidos con los iconos oficiales de cada sitio. Puedes editar los accesos.',
      'Modo oscuro negro y 20 colores de acento para elegir.',
      'Historial de versiones con notas de cambios y registro local de las versiones abiertas.',
      'Barra de búsqueda centrada al abrir ventanas nuevas, también en ventanas estrechas.']],
    ['2026.0.23', ['Controles de ventana visibles en pantalla completa.',
      'Búsqueda y apertura de páginas independientes en cada panel de la vista dividida.',
      'Un mismo diseño de inicio para todos los fondos y superficies sólidas en Windows y Android.']],
    ['2026.0.22', ['Ajustes de apariencia con temas claro, oscuro y automático.',
      'Barra con Liquid Glass nativo en macOS 26 compatible y retoques de interfaz en Android.']],
    ['2026.0.21', ['Revisión del diseño de escritorio y de las pantallas móviles.']],
    ['2026.0.20', ['Revisión de la página de inicio y los accesos rápidos de Android.']],
    ['2026.0.19', ['Ajustes de la cuadrícula, el inicio y los ajustes de Android para varios anchos.']],
    ['2026.0.18', ['Revisión del inicio, el menú y el gestor de pestañas de Android.']],
    ['2026.0.17', ['Herramientas integradas y retirada del catálogo experimental de extensiones.']],
    ['2026.0.16', ['Ajustes de escritorio y Android con comprobaciones de restauración del perfil.']],
    ['2026.0.15', ['Pruebas de instalación y retirada de extensiones en escritorio.']],
    ['2026.0.14', ['Revisión de la interfaz de escritorio y móvil en temas claro y oscuro.']],
    ['2026.0.13', ['Actualización de escritorio y Android, con una revisión del paquete para Mac.']],
    ['2026.0.12', ['Paquetes de escritorio y Android con comprobaciones de adaptación a pantalla.']],
    ['2026.0.11', ['Desplazamiento horizontal de la barra de pestañas y visibilidad de la pestaña seleccionada.']],
    ['2026.0.10', ['Apertura de enlaces y documentos HTML desde el sistema y registro como navegador predeterminado.',
      'Paquete de One Browser para Android.']],
    ['2026.0.9', ['Ajustes del inicio y comprobaciones del saludo con el nombre del perfil local.']],
    ['2026.0.8', ['Ajustes del menú contextual y comprobaciones de guardado de descargas en Windows.']],
    ['0.5.1', ['Revisión de escritorio con comprobaciones en instaladores para Windows y macOS.']],
    ['0.5.0', ['Revisión de escritorio y de los controles de reproducción.']],
    ['0.4.2', ['Navegación por teclado, cambios de foco y movimiento reducido.']],
    ['0.4.1', ['Ajustes de rendimiento visual y del menú contextual en páginas web.']],
    ['0.4.0', ['Control de la reproducción de las pestañas desde el widget de Inicio.']],
    ['0.3.0', ['Edición de escritorio con comprobaciones de reproducción multimedia.']],
    ['0.2.0', ['Actualización de los instaladores para Windows y macOS.']],
    ['0.1.1', ['Revisión de los primeros paquetes de escritorio.']],
    ['0.1.0', ['Primera edición de escritorio para Windows y macOS.']]
  ]

  function accentFor(id) {
    return accents.find(accent => accent[0] === id) || accents[0]
  }

  function applyAccent(root, id, mode) {
    root.dataset.accent = id
    if (mode === 'contrast') {
      for (const property of ['--accent', '--accent-fill', '--hero-accent', '--accent-soft', '--selection-glow']) {
        root.style.removeProperty(property)
      }
      return
    }
    const [, , fill, light] = accentFor(id)
    const foreground = mode === 'light' ? light : fill
    root.style.setProperty('--accent', foreground)
    root.style.setProperty('--accent-fill', fill)
    root.style.setProperty('--hero-accent', fill)
    root.style.setProperty('--accent-soft', 'color-mix(in srgb, ' + foreground + ' 22%, var(--bar, var(--panel)))')
    root.style.setProperty('--selection-glow', fill + '42')
  }

  function validReceipts(receipts) {
    return Object.fromEntries(releases.flatMap(([version]) => {
      const received = receipts?.[version]
      return Number.isSafeInteger(received) && received > 0 && received <= Date.now() ? [[version, received]] : []
    }))
  }

  const catalog = { accents, accentFor, applyAccent, defaultShortcutIds, shortcutRasterIcons, releases, validReceipts }
  if (typeof module !== 'undefined' && module.exports) module.exports = catalog
  else globalThis.oneCatalog = catalog
})()
