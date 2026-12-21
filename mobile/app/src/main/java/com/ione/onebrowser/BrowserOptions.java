package com.ione.onebrowser;

import android.content.SharedPreferences;

import java.util.Locale;

final class BrowserOptions {
    enum Group {
        APPEARANCE("Interfaz"), HOME("Inicio"), NAVIGATION("Dirección y búsqueda"),
        TABS("Pestañas"), READING("Lectura y fuentes"), WEB("Visualización de sitios"),
        PRIVACY("Privacidad"), DOWNLOADS("Descargas");

        final String label;
        Group(String label) { this.label = label; }
    }

    enum Option {
        UI_TEXT(Group.APPEARANCE, "Tamaño del texto de la interfaz", 0, "%", 100, 110, 125, 140),
        TOP_ADDRESS(Group.APPEARANCE, "Barra de direcciones arriba", true),
        DOCK_LABELS(Group.APPEARANCE, "Nombres en la barra inferior", true),
        SQUARE_CORNERS(Group.APPEARANCE, "Esquinas rectas", false),
        ICON_SIZE(Group.APPEARANCE, "Tamaño de iconos", 1, " dp", 18, 21, 24),
        DOCK_HEIGHT(Group.APPEARANCE, "Altura de los botones inferiores", 1, " dp", 48, 52, 60),
        PAGE_PADDING(Group.APPEARANCE, "Margen lateral", 1, " dp", 14, 20, 26),
        STRONG_CONTRAST(Group.APPEARANCE, "Texto secundario de alto contraste", false),
        DOCK_BORDER(Group.APPEARANCE, "Borde de la barra inferior", true),

        HOME_PROFILE(Group.HOME, "Nombre del perfil en Inicio", true),
        HOME_AVATAR(Group.HOME, "Botón del perfil en Inicio", true),
        HOME_LOGO(Group.HOME, "Logo en Inicio", true),
        HOME_TITLE(Group.HOME, "Nombre del navegador en Inicio", true),
        HOME_CLOCK(Group.HOME, "Reloj y fecha en Inicio", true),
        HOME_SEARCH(Group.HOME, "Campo de búsqueda en Inicio", true),
        HOME_SHORTCUTS(Group.HOME, "Accesos rápidos", true),
        SHORTCUT_LABELS(Group.HOME, "Nombres de los accesos rápidos", true),
        SHORTCUT_COUNT(Group.HOME, "Cantidad de accesos rápidos", 2, "", 4, 6, 8),
        SHORTCUT_COLUMNS(Group.HOME, "Columnas de accesos rápidos", 1, "", 3, 4, 5),
        HOME_RECENT(Group.HOME, "Continuar navegando", true),
        HOME_NEWS(Group.HOME, "Noticias en Inicio", true),
        RECENT_COUNT(Group.HOME, "Páginas recientes en Inicio", 0, "", 1, 2, 3, 5),
        RECENT_DOMAIN(Group.HOME, "Dominio de las páginas recientes", false),
        WALLPAPER_OPACITY(Group.HOME, "Intensidad del fondo de Inicio", 1, "%", 10, 28, 38),
        WALLPAPER_FIT(Group.HOME, "Ajuste de la imagen de fondo", 0, "Rellenar", "Ajustar"),

        SEARCH_ENGINE(Group.NAVIGATION, "Buscador", 0, "DuckDuckGo", "Google", "Bing", "Brave Search", "Ecosia"),
        HTTPS_FIRST(Group.NAVIGATION, "Cambiar direcciones HTTP a HTTPS", false),
        EXTERNAL_TAB(Group.NAVIGATION, "Enlaces de otras apps en otra pestaña", true),
        BOOKMARK_TAB(Group.NAVIGATION, "Abrir marcadores en otra pestaña", true),
        SELECT_ADDRESS(Group.NAVIGATION, "Seleccionar la dirección al tocarla", true),
        SHORT_ADDRESS(Group.NAVIGATION, "Mostrar solo el dominio al navegar", false),
        SEARCH_KEYBOARD(Group.NAVIGATION, "Teclado de búsqueda con sugerencias", false),
        ADDRESS_SUGGESTIONS(Group.NAVIGATION, "Sugerencias de direcciones", 0, "Desactivadas", "Historial", "Marcadores", "Ambos"),
        SUGGESTION_THRESHOLD(Group.NAVIGATION, "Caracteres para sugerir direcciones", 1, "", 1, 2, 3, 4),
        SUGGESTION_COUNT(Group.NAVIGATION, "Cantidad de sugerencias", 1, "", 3, 5, 8, 12),
        PRIVATE_KEYBOARD(Group.NAVIGATION, "Pedir al teclado que no aprenda las búsquedas", false),
        SHOW_RELOAD(Group.NAVIGATION, "Botón de recarga", true),
        ADDRESS_GO(Group.NAVIGATION, "Botón para ir a la dirección", false),

        TAB_LIMIT(Group.TABS, "Límite de pestañas abiertas", 2, "", 8, 16, 24, 36),
        RESTORE_TABS(Group.TABS, "Restaurar las pestañas al iniciar", true),
        RESTORE_SELECTION(Group.TABS, "Restaurar la pestaña seleccionada", true),
        TAB_COLUMNS(Group.TABS, "Columnas del gestor de pestañas", 1, "", 1, 2, 3),
        TAB_ICON(Group.TABS, "Iconos de sitios en las pestañas", true),
        TAB_DOMAIN(Group.TABS, "Dominio en las tarjetas de pestañas", true),
        REVERSE_TABS(Group.TABS, "Pestañas más nuevas primero", false),
        CONFIRM_TAB_CLOSE(Group.TABS, "Confirmar el cierre de una pestaña", false),
        TAB_COUNT(Group.TABS, "Contador de pestañas", true),
        FOCUS_NEW_TAB(Group.TABS, "Abrir el teclado en pestañas nuevas", false),
        HOME_NEW_TAB(Group.TABS, "Abrir Inicio en una pestaña nueva", false),
        CLOSE_ALL_ACTION(Group.TABS, "Mostrar la opción Cerrar todas", false),

        TEXT_ZOOM(Group.READING, "Zoom del texto web", 2, "%", 75, 90, 100, 110, 125, 150, 200),
        DEFAULT_FONT_SIZE(Group.READING, "Tamaño de letra web", 1, " px", 14, 16, 18, 20, 24),
        MINIMUM_FONT_SIZE(Group.READING, "Tamaño mínimo de letra web", 0, " px", 8, 10, 12, 14),
        FIXED_FONT_SIZE(Group.READING, "Tamaño de letra monoespaciada", 1, " px", 12, 13, 16, 18),
        LOGICAL_FONT_SIZE(Group.READING, "Tamaño mínimo relativo de letra", 0, " px", 8, 10, 12, 14),
        STANDARD_FONT(Group.READING, "Fuente estándar", 0, "sans-serif", "serif", "monospace"),
        FIXED_FONT(Group.READING, "Fuente de ancho fijo", 0, "monospace", "sans-serif", "serif"),
        SANS_FONT(Group.READING, "Familia sin remates", 0, "sans-serif", "sans-serif-condensed", "sans-serif-light"),
        SERIF_FONT(Group.READING, "Familia con remates", 0, "serif", "serif-monospace"),
        AUTO_TEXT(Group.READING, "Adaptar el texto al ancho de pantalla", false),
        ENCODING(Group.READING, "Codificación web predeterminada", 0, "UTF-8", "ISO-8859-1", "windows-1252"),
        DARK_PAGES(Group.READING, "Oscurecer páginas con el tema negro", false),

        JAVASCRIPT(Group.WEB, "JavaScript en los sitios", true),
        DOM_STORAGE(Group.WEB, "Almacenamiento web para los sitios", true),
        WIDE_VIEWPORT(Group.WEB, "Vista de página ancha", false),
        FIT_PAGE(Group.WEB, "Ajustar página al ancho al abrirla", false),
        PINCH_ZOOM(Group.WEB, "Zoom con dos dedos", false),
        ZOOM_CONTROLS(Group.WEB, "Botones de zoom", false),
        IMAGES(Group.WEB, "Cargar imágenes", true),
        REMOTE_IMAGES(Group.WEB, "Cargar imágenes de la red", true),
        AUTOPLAY(Group.WEB, "Reproducir audio y vídeo automáticamente", false),
        DESKTOP_SITE(Group.WEB, "Solicitar la versión de escritorio", false),
        SCROLL_VERTICAL(Group.WEB, "Barra de desplazamiento vertical", true),
        SCROLL_HORIZONTAL(Group.WEB, "Barra de desplazamiento horizontal", true),
        SCROLL_FADE(Group.WEB, "Ocultar barras al dejar de desplazar", true),
        OVERSCROLL(Group.WEB, "Efecto al llegar al borde de la página", true),

        SAVE_HISTORY(Group.PRIVACY, "Guardar historial", true),
        HISTORY_LIMIT(Group.PRIVACY, "Máximo de páginas en el historial", 2, "", 25, 75, 150, 250),
        COOKIES(Group.PRIVACY, "Aceptar cookies", true),
        THIRD_PARTY_COOKIES(Group.PRIVACY, "Aceptar cookies de terceros", false),
        CACHE_MODE(Group.PRIVACY, "Caché de páginas", 0, "Normal", "Preferir caché", "Recargar desde la red"),
        SAVE_DOWNLOADS(Group.PRIVACY, "Guardar el registro de descargas", true),

        CONFIRM_DOWNLOAD(Group.DOWNLOADS, "Confirmar antes de descargar", false),
        DOWNLOAD_NOTIFICATION(Group.DOWNLOADS, "Notificar al completar una descarga", true),
        METERED_DOWNLOAD(Group.DOWNLOADS, "Descargar con datos móviles", true),
        ROAMING_DOWNLOAD(Group.DOWNLOADS, "Descargar en itinerancia", true),
        DOWNLOAD_SUBDIR(Group.DOWNLOADS, "Guardar en una carpeta One Browser", false),
        DOWNLOAD_TIMESTAMP(Group.DOWNLOADS, "Añadir fecha al nombre guardado", true),
        DOWNLOAD_TOAST(Group.DOWNLOADS, "Aviso al iniciar una descarga", true),
        DOWNLOAD_LIMIT(Group.DOWNLOADS, "Descargas visibles en la lista", 3, "", 10, 25, 50, 100),
        DOWNLOAD_NEWEST(Group.DOWNLOADS, "Descargas más recientes primero", true),
        DOWNLOAD_ACTIVE(Group.DOWNLOADS, "Mostrar solo descargas en curso", false),
        DOWNLOAD_STATUS(Group.DOWNLOADS, "Mostrar el estado de cada descarga", true);

        final Group group;
        final String title;
        final int defaultIndex;
        final String[] labels;
        final boolean toggle;
        private final int[] numbers;

        Option(Group group, String title, boolean enabled) {
            this(group, title, enabled ? 1 : 0, new String[]{"Desactivado", "Activado"}, null, true);
        }

        Option(Group group, String title, int defaultIndex, String... labels) {
            this(group, title, defaultIndex, labels, null, false);
        }

        Option(Group group, String title, int defaultIndex, String units, int... numbers) {
            this(group, title, defaultIndex, new String[numbers.length], numbers, false);
            for (int i = 0; i < numbers.length; i++) labels[i] = numbers[i] + units;
        }

        Option(Group group, String title, int defaultIndex, String[] labels, int[] numbers, boolean toggle) {
            this.group = group;
            this.title = title;
            this.defaultIndex = defaultIndex;
            this.labels = labels;
            this.numbers = numbers;
            this.toggle = toggle;
        }
    }

    private final SharedPreferences preferences;
    private final String prefix;

    BrowserOptions(SharedPreferences preferences, String profileId) {
        this.preferences = preferences;
        prefix = profileId + ".setting.";
    }

    private String key(Option option) {
        return prefix + option.name().toLowerCase(Locale.ROOT);
    }

    int get(Option option) {
        int value = preferences.getInt(key(option), option.defaultIndex);
        return value >= 0 && value < option.labels.length ? value : option.defaultIndex;
    }

    void set(Option option, int value) {
        SharedPreferences.Editor edit = preferences.edit();
        set(edit, option, value);
        edit.apply();
    }

    void set(SharedPreferences.Editor edit, Option option, int value) {
        if (value >= 0 && value < option.labels.length) edit.putInt(key(option), value);
    }

    boolean on(Option option) { return get(option) == 1; }
    int number(Option option) { return option.numbers[get(option)]; }
    String label(Option option) { return option.labels[get(option)]; }
}
