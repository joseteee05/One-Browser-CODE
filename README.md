# One Browser

Navegador de iOne Spain Holding SL. El escritorio utiliza Electron y Android utiliza la vista web del sistema.

[Descargas de One Browser](https://github.com/joseteee05/One-Browser-CODE/releases) · [Capturas](https://github.com/joseteee05/One-Browser-CODE/tree/instaladores/capturas/2026.0.31)

El escritorio se desarrolla a partir del `app.asar` recuperado del paquete 2026.0.29 facilitado por el propietario del proyecto. Su SHA-256 es `53578fd04d826bda9c010b1e75411a1462589df7f08c3cd4b6ab4cbf918ef797`.

## Escritorio

`Ctrl+N` abre otra ventana en Windows y Linux. En macOS usa `⌘N`. Arrastra una pestaña fuera de su ventana o elige **Mover pestaña a otra ventana** en su menú contextual. La página conserva su sesión y el contenido ya cargado.

El selector de perfiles permite editar el nombre y el color y abrir perfiles en procesos separados. Para borrar un perfil adicional, cierra sus ventanas y cámbiate a otro. El perfil principal conserva los datos de las versiones anteriores.

`Ctrl+O` o `⌘O` abre el selector de PDF. En **Configuración → General** puedes elegir One Browser como navegador predeterminado.

## Android

En Android puedes elegir el tema blanco o negro en **Ajustes → Apariencia** y una imagen propia en **Ajustes → Fondo de Inicio**. El fondo se guarda por perfil. En **Ajustes → Todos los ajustes** están las opciones de interfaz, Inicio, navegación, pestañas, lectura, sitios, privacidad y descargas. La versión del APK se define en `mobile/version.txt`.

En el menú inferior encontrarás las descargas, los marcadores, el historial, el lector PDF y los ajustes. El sistema gestiona las descargas y permite elegir One Browser como navegador predeterminado. Para navegar con perfiles separados, el dispositivo necesita una versión de Android System WebView compatible con múltiples perfiles. El APK requiere Android 11 o posterior.

## Compilación

Instala Node.js 24 y ejecuta `npm ci`. Usa `npm start` para iniciar la versión de escritorio. Los scripts de empaquetado verifican la descarga de Electron antes de generar los instaladores.

| Comando | Resultado | Herramientas |
| --- | --- | --- |
| `npm run build:deb` | Debian amd64 | Bash, unzip, dpkg-deb |
| `npm run build:win` | Instalador Windows x64 | Bash, unzip, Python 3, ImageMagick, NSIS |
| `npm run build:mac` | DMG para Apple Silicon | Bash, unzip, Python 3, ImageMagick, codesign y hdiutil de macOS |
| `npm run build:apk` | APK para Android 11 o posterior | JDK 17+, Android SDK 36, Build Tools 36.0.0, zip, unzip y curl |

Para usar una clave Android propia, define `ONE_ANDROID_KEYSTORE`, `ONE_ANDROID_KEY_ALIAS` y `ONE_ANDROID_KEY_PASSWORD`. Los instaladores públicos incluyen una firma ad hoc en macOS y una firma nueva en Android. Actualizar sobre una versión anterior de Android requiere su clave de firma original.

`npm run test:smoke` comprueba la posición de las barras, la separación de pestañas y el aislamiento de las cookies. Genera cinco capturas de la aplicación en `dist`. En Linux necesita una sesión gráfica o Xvfb.
