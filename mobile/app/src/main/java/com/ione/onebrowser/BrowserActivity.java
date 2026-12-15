package com.ione.onebrowser;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.DownloadManager;
import android.app.role.RoleManager;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.text.InputType;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.webkit.CookieManager;
import android.webkit.URLUtil;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextClock;
import android.widget.TextView;
import android.widget.Toast;

import androidx.webkit.ProfileStore;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Locale;

public final class BrowserActivity extends Activity {
    private static final int PAPER = 0xff0a1626;
    private static final int SURFACE = 0xff213850;
    private static final int BORDER = 0xff58748d;
    private static final int WHITE = 0xfff0f7ff;
    private static final int DIM = 0xffbdcee3;
    private static final int ACCENT = 0xffcafa75;
    private static final int TAB_LIMIT = 24;
    private static final String[] SHORTCUTS = {"YouTube", "Instagram", "TikTok", "Spotify", "Gmail", "Drive", "X", "Wikipedia"};
    private static final int[] ICONS = {R.drawable.site_youtube, R.drawable.site_instagram, R.drawable.site_tiktok,
        R.drawable.site_spotify, R.drawable.site_gmail, R.drawable.site_drive, R.drawable.site_x, R.drawable.site_wikipedia};
    private static final String[] URLS = {"https://youtube.com", "https://instagram.com", "https://tiktok.com", "https://open.spotify.com",
        "https://mail.google.com", "https://drive.google.com", "https://x.com", "https://es.wikipedia.org"};

    private static final class Tab {
        String url;
        String title;
        WebView web;
        Tab(String url) { this.url = url; this.title = url.isEmpty() ? "Página de inicio" : url; }
    }

    private MobileData data;
    private MobileData.Profile profile;
    private final ArrayList<Tab> tabs = new ArrayList<>();
    private int selected;
    private boolean profilesSupported;
    private FrameLayout content;
    private LinearLayout root;
    private LinearLayout dock;
    private EditText address;
    private String screen = "browser";

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(PAPER);
        getWindow().setNavigationBarColor(PAPER);
        data = new MobileData(this);
        profilesSupported = WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE);
        profile = data.profile(profilesSupported ? data.preferences.getString("active", "default") : "default");
        restoreTabs();
        showBrowser();
        openIntent(getIntent());
    }

    @Override public void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        openIntent(intent);
    }

    private void openIntent(Intent intent) {
        Uri uri = intent.getData();
        if (Intent.ACTION_VIEW.equals(intent.getAction()) && safeWeb(uri)) open(uri.toString(), true);
    }

    private static boolean safeWeb(Uri uri) {
        return uri != null && ("https".equalsIgnoreCase(uri.getScheme()) || "http".equalsIgnoreCase(uri.getScheme()))
            && uri.getHost() != null;
    }

    private String key(String name) { return profile.id + "." + name; }

    private void restoreTabs() {
        JSONArray urls = data.array(key("tabs"));
        for (int i = 0; i < Math.min(urls.length(), TAB_LIMIT); i++) {
            String url = urls.optString(i);
            if (url.isEmpty() || safeWeb(Uri.parse(url))) tabs.add(new Tab(url));
        }
        if (tabs.isEmpty()) tabs.add(new Tab(""));
        selected = Math.max(0, Math.min(tabs.size() - 1, data.preferences.getInt(key("selected"), 0)));
    }

    private void saveTabs() {
        JSONArray urls = new JSONArray();
        for (Tab tab : tabs) urls.put(tab.url);
        data.put(key("tabs"), urls);
        data.preferences.edit().putInt(key("selected"), selected).apply();
    }

    private int dp(int value) { return Math.round(value * getResources().getDisplayMetrics().density); }

    private GradientDrawable surface(int color, int radius, int stroke) {
        GradientDrawable shape = new GradientDrawable();
        if (color == SURFACE) {
            shape.setOrientation(GradientDrawable.Orientation.TL_BR);
            shape.setColors(new int[]{0xff3d6282, 0xff172c44, 0xff21425e});
        } else {
            shape.setColor(color);
        }
        shape.setCornerRadius(dp(radius));
        if (stroke != 0) shape.setStroke(dp(1), stroke);
        return shape;
    }

    private LinearLayout column() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        return box;
    }

    private LinearLayout row() {
        LinearLayout box = new LinearLayout(this);
        box.setGravity(Gravity.CENTER_VERTICAL);
        return box;
    }

    private TextView label(String value, int size, int color, boolean bold) {
        TextView view = new TextView(this);
        view.setText(value);
        view.setTextSize(size);
        view.setTextColor(color);
        if (bold) view.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        return view;
    }

    private Button button(String text, String description, boolean tint, Runnable action) {
        Button view = new Button(this);
        view.setAllCaps(false);
        view.setText(text);
        view.setTextSize(15);
        view.setTextColor(tint ? PAPER : WHITE);
        view.setContentDescription(description);
        view.setBackground(surface(tint ? ACCENT : SURFACE, 20, tint ? 0 : BORDER));
        view.setPadding(dp(9), dp(4), dp(9), dp(4));
        view.setMinWidth(0);
        view.setMinimumWidth(0);
        view.setOnClickListener(v -> action.run());
        return view;
    }

    private void addAction(LinearLayout row, View view, int width) {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(width == 0 ? 0 : dp(width), dp(44), width == 0 ? 1 : 0);
        params.setMarginEnd(dp(6));
        row.addView(view, params);
    }

    private void addCard(LinearLayout parent, View view, int height) {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-1, dp(height));
        params.topMargin = dp(8);
        parent.addView(view, params);
    }

    private void layout(String name) {
        screen = name;
        address = null;
        root = column();
        root.setBackgroundColor(PAPER);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            android.graphics.Insets ime = insets.getInsets(WindowInsets.Type.ime());
            view.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
            return insets;
        });
        content = new FrameLayout(this);
        root.addView(content, new LinearLayout.LayoutParams(-1, 0, 1));
        dock = column();
        dock.setPadding(dp(14), dp(7), dp(14), dp(8));
        root.addView(dock);
        setContentView(root);
        root.requestApplyInsets();
    }

    private void toolbar(boolean withAddress) {
        if (withAddress) dock.addView(searchField(true));
        LinearLayout controls = row();
        addAction(controls, button("←", "Atrás", false, this::back), 0);
        addAction(controls, button("→", "Adelante", false, () -> {
            Tab tab = tabs.get(selected);
            if (tab.web != null && tab.web.canGoForward()) tab.web.goForward();
        }), 0);
        addAction(controls, button("⌂", "Inicio", screen.equals("browser") && tabs.get(selected).url.isEmpty(), this::home), 0);
        addAction(controls, button(String.valueOf(tabs.size()), "Pestañas", screen.equals("tabs"), this::showTabs), 0);
        addAction(controls, button("•••", "Menú", false, this::menu), 0);
        dock.addView(controls);
    }

    private LinearLayout searchField(boolean currentPage) {
        LinearLayout bar = row();
        bar.setPadding(dp(12), dp(4), dp(4), dp(4));
        bar.setBackground(surface(SURFACE, 24, BORDER));
        EditText field = new EditText(this);
        field.setTextSize(15);
        field.setTextColor(WHITE);
        field.setHintTextColor(DIM);
        field.setHint("Busca o escribe una URL");
        field.setSingleLine(true);
        field.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        field.setImeOptions(EditorInfo.IME_ACTION_GO);
        field.setSelectAllOnFocus(true);
        field.setPadding(dp(3), 0, dp(8), 0);
        field.setBackgroundColor(Color.TRANSPARENT);
        if (currentPage) {
            address = field;
            field.setText(tabs.get(selected).url);
        }
        Runnable submit = () -> {
            String value = field.getText().toString().trim();
            if (value.isEmpty()) return;
            ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(field.getWindowToken(), 0);
            navigate(value);
        };
        field.setOnEditorActionListener((view, action, event) -> {
            if (action == EditorInfo.IME_ACTION_GO) { submit.run(); return true; }
            return false;
        });
        TextView magnifier = label("⌕", 24, WHITE, false);
        magnifier.setGravity(Gravity.CENTER);
        bar.addView(magnifier, new LinearLayout.LayoutParams(dp(31), dp(39)));
        bar.addView(field, new LinearLayout.LayoutParams(0, dp(45), 1));
        addAction(bar, button("→", "Buscar", true, submit), 44);
        if (currentPage) {
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-1, -2);
            params.bottomMargin = dp(7);
            bar.setLayoutParams(params);
        }
        return bar;
    }

    private void navigate(String value) {
        Uri uri = Uri.parse(value);
        if (uri.getScheme() == null && !value.contains(" ") && (value.contains(".") || value.startsWith("localhost"))) {
            uri = Uri.parse("https://" + value);
        }
        if (safeWeb(uri)) open(uri.toString(), false);
        else open("https://duckduckgo.com/?q=" + Uri.encode(value), false);
    }

    private void open(String url, boolean newTab) {
        if (newTab && !tabs.get(selected).url.isEmpty() && tabs.size() < TAB_LIMIT) {
            tabs.add(new Tab(url));
            selected = tabs.size() - 1;
        }
        Tab tab = tabs.get(selected);
        tab.url = url;
        saveTabs();
        showBrowser();
        if (!url.equals(tab.web.getUrl())) tab.web.loadUrl(url);
    }

    private void showBrowser() {
        layout("browser");
        Tab tab = tabs.get(selected);
        if (tab.url.isEmpty()) {
            showHome();
            toolbar(false);
            return;
        }
        toolbar(true);
        if (tab.web == null) createWebView(tab);
        if (tab.web.getParent() instanceof FrameLayout) ((FrameLayout) tab.web.getParent()).removeView(tab.web);
        content.addView(tab.web, new FrameLayout.LayoutParams(-1, -1));
        if (tab.web.getUrl() == null) tab.web.loadUrl(tab.url);
    }

    private void createWebView(Tab tab) {
        String profileId = profile.id;
        WebView web = new WebView(this);
        if (!MobileData.DEFAULT.equals(profileId)) WebViewCompat.setProfile(web, profileId);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setSafeBrowsingEnabled(true);
        web.getSettings().setMixedContentMode(android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !safeWeb(request.getUrl());
            }

            @Override public void onPageFinished(WebView view, String url) {
                if (!tabs.contains(tab) || !profile.id.equals(profileId) || !safeWeb(Uri.parse(url))) return;
                tab.url = url;
                tab.title = view.getTitle() == null ? url : view.getTitle();
                data.remember(profileId + ".history", url, tab.title, 150);
                saveTabs();
                if (tabs.get(selected) == tab && address != null && !address.hasFocus()) address.setText(url);
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        web.setDownloadListener((url, agent, disposition, mime, bytes) -> startDownload(web, profileId, url, agent, disposition, mime));
        tab.web = web;
    }

    private LinearLayout scroller() {
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.setVerticalScrollBarEnabled(false);
        LinearLayout page = column();
        page.setPadding(dp(20), dp(15), dp(20), dp(16));
        scroll.addView(page);
        content.addView(scroll);
        return page;
    }

    private void showHome() {
        LinearLayout page = scroller();
        LinearLayout header = row();
        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.brand);
        header.addView(logo, new LinearLayout.LayoutParams(dp(31), dp(31)));
        TextView name = label("  One Browser", 17, WHITE, true);
        header.addView(name, new LinearLayout.LayoutParams(0, -2, 1));
        addAction(header, button(initial(profile.name), "Perfiles", false, this::showProfiles), 44);
        page.addView(header);

        LinearLayout search = searchField(false);
        LinearLayout.LayoutParams searchParams = new LinearLayout.LayoutParams(-1, -2);
        searchParams.topMargin = dp(15);
        searchParams.bottomMargin = dp(8);
        page.addView(search, searchParams);

        JSONArray history = data.array(key("history"));
        JSONObject latest = history.optJSONObject(0);
        String recentUrl = latest == null ? "" : latest.optString("url");
        boolean canResume = safeWeb(Uri.parse(recentUrl));

        FrameLayout feature = new FrameLayout(this);
        feature.setBackground(surface(SURFACE, 24, BORDER));
        feature.setClipToOutline(true);
        ImageView landscape = new ImageView(this);
        landscape.setImageResource(R.drawable.home_landscape);
        landscape.setScaleType(ImageView.ScaleType.CENTER_CROP);
        feature.addView(landscape, new FrameLayout.LayoutParams(-1, -1));

        LinearLayout featureCopy = column();
        featureCopy.setGravity(Gravity.BOTTOM);
        featureCopy.setPadding(dp(16), dp(12), dp(16), dp(13));
        featureCopy.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,
            new int[]{0x1912273e, 0x7408192e, 0xef071525}));
        feature.addView(featureCopy, new FrameLayout.LayoutParams(-1, -1));

        LinearLayout featureHeader = row();
        TextView greeting = label("Hola, " + profile.name, 14, WHITE, true);
        greeting.setSingleLine(true);
        greeting.setEllipsize(TextUtils.TruncateAt.END);
        featureHeader.addView(greeting, new LinearLayout.LayoutParams(0, -2, 1));
        TextClock time = new TextClock(this);
        time.setFormat12Hour("HH:mm");
        time.setFormat24Hour("HH:mm");
        time.setTextColor(ACCENT);
        time.setTextSize(15);
        featureHeader.addView(time);
        LinearLayout.LayoutParams headingParams = new LinearLayout.LayoutParams(-1, -2);
        headingParams.bottomMargin = dp(15);
        featureCopy.addView(featureHeader, headingParams);

        TextView featureTitle = label(canResume ? latest.optString("title", recentUrl) : "Entre fiordos", 26, WHITE, true);
        featureTitle.setMaxLines(2);
        featureTitle.setEllipsize(TextUtils.TruncateAt.END);
        featureCopy.addView(featureTitle);
        TextView description = label(canResume ? "Continuar navegando  →" : "Descubre el fiordo de Lyse  →", 14, ACCENT, true);
        featureCopy.addView(description);
        feature.setOnClickListener(view -> open(canResume ? recentUrl : "https://es.wikipedia.org/wiki/Lysefjord", false));
        feature.setContentDescription(featureTitle.getText() + ". " + description.getText());
        addCard(page, feature, 176);

        TextView quickTitle = label("Accesos rápidos", 17, WHITE, true);
        quickTitle.setPadding(0, dp(16), 0, 0);
        page.addView(quickTitle);
        for (int line = 0; line < 2; line++) {
            LinearLayout group = row();
            for (int i = line * 4; i < line * 4 + 4; i++) {
                final int index = i;
                LinearLayout item = column();
                item.setGravity(Gravity.CENTER);
                item.setBackground(surface(SURFACE, 18, BORDER));
                ImageView mark = new ImageView(this);
                mark.setImageResource(ICONS[i]);
                mark.setScaleType(ImageView.ScaleType.FIT_CENTER);
                item.addView(mark, new LinearLayout.LayoutParams(dp(35), dp(35)));
                TextView title = label(SHORTCUTS[i], 11, WHITE, true);
                title.setGravity(Gravity.CENTER);
                title.setSingleLine(true);
                item.addView(title);
                item.setContentDescription(SHORTCUTS[i]);
                item.setOnClickListener(v -> open(URLS[index], false));
                LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(0, dp(68), 1);
                params.setMarginEnd(i % 4 == 3 ? 0 : dp(7));
                group.addView(item, params);
            }
            addCard(page, group, 68);
        }
        TextView libraryHeading = label("Tu biblioteca", 17, WHITE, true);
        libraryHeading.setPadding(0, dp(16), 0, 0);
        page.addView(libraryHeading);
        LinearLayout library = row();
        libraryCard(library, "☆", "Marcadores", "Páginas guardadas", () -> showLibrary("Marcadores", "bookmarks"));
        libraryCard(library, "↓", "Descargas", "Archivos del perfil", this::showDownloads);
        addCard(page, library, 79);
        LinearLayout tools = row();
        libraryCard(tools, "◷", "Historial", "Sitios recientes", () -> showLibrary("Historial", "history"));
        libraryCard(tools, "⚙", "Ajustes", "Configura tu navegador", this::showSettings);
        addCard(page, tools, 79);
    }

    private void libraryCard(LinearLayout row, String symbol, String title, String detail, Runnable action) {
        LinearLayout tile = row();
        tile.setPadding(dp(10), dp(7), dp(8), dp(7));
        tile.setBackground(surface(SURFACE, 18, BORDER));
        TextView icon = label(symbol, 22, ACCENT, true);
        icon.setGravity(Gravity.CENTER);
        tile.addView(icon, new LinearLayout.LayoutParams(dp(31), dp(34)));
        LinearLayout copy = column();
        TextView heading = label(title, 14, WHITE, true);
        copy.addView(heading);
        TextView subtitle = label(detail, 11, DIM, false);
        subtitle.setMaxLines(2);
        copy.addView(subtitle);
        tile.addView(copy, new LinearLayout.LayoutParams(0, -2, 1));
        tile.setContentDescription(title);
        tile.setOnClickListener(view -> action.run());
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(0, -1, 1);
        if (row.getChildCount() == 0) params.setMarginEnd(dp(8));
        row.addView(tile, params);
    }

    private LinearLayout page(String id, String heading, String subtitle) {
        layout(id);
        LinearLayout page = scroller();
        LinearLayout header = row();
        addAction(header, button("‹", "Volver al navegador", false, this::showBrowser), 44);
        TextView title = label(heading, 26, WHITE, true);
        header.addView(title, new LinearLayout.LayoutParams(0, -2, 1));
        page.addView(header);
        if (!subtitle.isEmpty()) {
            TextView detail = label(subtitle, 14, DIM, false);
            detail.setPadding(0, dp(7), 0, dp(7));
            page.addView(detail);
        }
        toolbar(false);
        return page;
    }

    private void showTabs() {
        LinearLayout page = page("tabs", "Pestañas", profile.name);
        addCard(page, button("+ Nueva pestaña", "Nueva pestaña", true, () -> {
            if (tabs.size() >= TAB_LIMIT) { note("Cierra una pestaña para abrir otra."); return; }
            tabs.add(new Tab(""));
            selected = tabs.size() - 1;
            saveTabs();
            showBrowser();
        }), 48);
        for (int i = 0; i < tabs.size(); i++) {
            final int index = i;
            Tab tab = tabs.get(i);
            LinearLayout item = row();
            TextView title = label(tab.title, 15, index == selected ? ACCENT : WHITE, true);
            title.setPadding(dp(12), 0, dp(8), 0);
            title.setSingleLine(true);
            title.setEllipsize(TextUtils.TruncateAt.END);
            title.setOnClickListener(v -> { selected = index; saveTabs(); showBrowser(); });
            item.addView(title, new LinearLayout.LayoutParams(0, -1, 1));
            title.setGravity(Gravity.CENTER_VERTICAL);
            addAction(item, button("×", "Cerrar " + tab.title, false, () -> closeTab(index)), 44);
            item.setBackground(surface(SURFACE, 19, BORDER));
            addCard(page, item, 52);
        }
    }

    private void closeTab(int index) {
        removeWeb(tabs.remove(index));
        if (tabs.isEmpty()) tabs.add(new Tab(""));
        if (index < selected) selected--;
        selected = Math.min(tabs.size() - 1, selected);
        saveTabs();
        showTabs();
    }

    private void removeWeb(Tab tab) {
        if (tab.web == null) return;
        if (tab.web.getParent() instanceof FrameLayout) ((FrameLayout) tab.web.getParent()).removeView(tab.web);
        tab.web.destroy();
        tab.web = null;
    }

    private void home() {
        Tab tab = tabs.get(selected);
        removeWeb(tab);
        tabs.set(selected, new Tab(""));
        saveTabs();
        showBrowser();
    }

    private void back() {
        if (!"browser".equals(screen)) { showBrowser(); return; }
        Tab tab = tabs.get(selected);
        if (tab.web != null && tab.web.canGoBack()) tab.web.goBack();
        else if (!tab.url.isEmpty()) home();
        else finish();
    }

    @Override public void onBackPressed() { back(); }

    private void menu() {
        String[] items = {"Perfiles", "Marcadores", "Guardar marcador", "Historial", "Descargas", "Abrir PDF", "Ajustes"};
        new AlertDialog.Builder(this).setTitle("One Browser").setItems(items, (dialog, choice) -> {
            switch (choice) {
                case 0: showProfiles(); break;
                case 1: showLibrary("Marcadores", "bookmarks"); break;
                case 2:
                    Tab tab = tabs.get(selected);
                    if (tab.url.isEmpty()) note("Abre una página para guardarla.");
                    else { data.remember(key("bookmarks"), tab.url, tab.title, 200); note("Marcador guardado"); }
                    break;
                case 3: showLibrary("Historial", "history"); break;
                case 4: showDownloads(); break;
                case 5:
                    Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    pick.setType("application/pdf");
                    pick.addCategory(Intent.CATEGORY_OPENABLE);
                    startActivityForResult(pick, 51);
                    break;
                case 6: showSettings(); break;
                default: break;
            }
        }).show();
    }

    private void showLibrary(String title, String type) {
        LinearLayout page = page(type, title, profile.name);
        JSONArray list = data.array(key(type));
        if (list.length() == 0) page.addView(label("Todavía no hay elementos.", 15, DIM, false));
        for (int i = 0; i < list.length(); i++) {
            JSONObject item = list.optJSONObject(i);
            if (item == null) continue;
            String url = item.optString("url");
            Button entry = button(item.optString("title", url), "Abrir " + item.optString("title", url), false,
                () -> { if (safeWeb(Uri.parse(url))) open(url, true); });
            entry.setSingleLine(true);
            entry.setEllipsize(TextUtils.TruncateAt.END);
            entry.setOnLongClickListener(view -> {
                data.forget(key(type), url);
                showLibrary(title, type);
                return true;
            });
            addCard(page, entry, 47);
        }
    }

    private void startDownload(WebView web, String profileId, String url, String agent, String disposition, String mime) {
        Uri uri = Uri.parse(url);
        if (!safeWeb(uri)) { note("Este enlace no admite descargas directas."); return; }
        String filename = URLUtil.guessFileName(url, disposition, mime).replaceAll("[^\\p{L}\\p{N}._ -]", "_");
        try {
            DownloadManager.Request request = new DownloadManager.Request(uri)
                .setTitle(filename)
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, System.currentTimeMillis() + "-" + filename);
            if (mime != null) request.setMimeType(mime);
            if (agent != null) request.addRequestHeader("User-Agent", agent);
            CookieManager cookies = MobileData.DEFAULT.equals(profileId) ? CookieManager.getInstance()
                : WebViewCompat.getProfile(web).getCookieManager();
            String cookie = cookies.getCookie(url);
            if (cookie != null) request.addRequestHeader("Cookie", cookie);
            long id = getSystemService(DownloadManager.class).enqueue(request);
            JSONArray ids = data.array(profileId + ".downloads");
            ids.put(id);
            data.put(profileId + ".downloads", ids);
            note("Descarga iniciada");
        } catch (RuntimeException error) { note("No se pudo iniciar la descarga."); }
    }

    private void showDownloads() {
        LinearLayout page = page("downloads", "Descargas", profile.name);
        DownloadManager manager = getSystemService(DownloadManager.class);
        JSONArray ids = data.array(key("downloads"));
        if (ids.length() == 0) page.addView(label("Las descargas de este perfil aparecerán aquí.", 15, DIM, false));
        for (int i = ids.length() - 1; i >= 0; i--) {
            long id = ids.optLong(i, -1);
            if (id < 0) continue;
            try (Cursor cursor = manager.query(new DownloadManager.Query().setFilterById(id))) {
                if (cursor == null || !cursor.moveToFirst()) continue;
                String name = cursor.getString(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_TITLE));
                int status = cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
                String state = status == DownloadManager.STATUS_SUCCESSFUL ? "Completada"
                    : status == DownloadManager.STATUS_FAILED ? "Fallida" : "En curso";
                addCard(page, button(name + " · " + state, "Abrir " + name, false, () -> {
                    Uri uri = manager.getUriForDownloadedFile(id);
                    if (uri == null) { showDownloads(); return; }
                    displayFile(uri, manager.getMimeTypeForDownloadedFile(id));
                }), 54);
            }
        }
        if (ids.length() != 0) addCard(page, button("Actualizar", "Actualizar descargas", false, this::showDownloads), 44);
    }

    private void displayFile(Uri uri, String mime) {
        Intent intent = "application/pdf".equals(mime) ? new Intent(this, PdfActivity.class)
            : new Intent(Intent.ACTION_VIEW);
        intent.setDataAndType(uri, mime == null ? "application/octet-stream" : mime);
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try { startActivity(intent); }
        catch (RuntimeException error) { note("El sistema no puede abrir este archivo."); }
    }

    @Override protected void onActivityResult(int request, int result, Intent value) {
        super.onActivityResult(request, result, value);
        if (request == 51 && result == RESULT_OK && value != null && value.getData() != null) {
            displayFile(value.getData(), "application/pdf");
        }
    }

    private void showProfiles() {
        LinearLayout page = page("profiles", "Perfiles", "Tus pestañas, marcadores y sesiones en perfiles separados.");
        if (profilesSupported) addCard(page, button("+ Crear perfil", "Crear perfil", true, () -> editProfile(null)), 48);
        else page.addView(label("Actualiza Android System WebView para añadir perfiles.", 14, DIM, false));
        for (MobileData.Profile entry : data.profiles()) {
            if (!profilesSupported && !entry.id.equals(MobileData.DEFAULT)) continue;
            LinearLayout item = row();
            boolean current = entry.id.equals(profile.id);
            addAction(item, button(initial(entry.name) + "   " + entry.name,
                "Abrir perfil " + entry.name, current, () -> switchProfile(entry)), 0);
            addAction(item, button("Editar", "Editar " + entry.name, false, () -> editProfile(entry)), 62);
            if (!MobileData.DEFAULT.equals(entry.id) && !current) {
                addAction(item, button("×", "Borrar " + entry.name, false, () -> deleteProfile(entry)), 44);
            }
            addCard(page, item, 49);
        }
    }

    private void switchProfile(MobileData.Profile target) {
        if (!target.id.equals(profile.id)) {
            saveTabs();
            for (Tab tab : tabs) removeWeb(tab);
            tabs.clear();
            profile = target;
            data.preferences.edit().putString("active", profile.id).apply();
            restoreTabs();
        }
        showBrowser();
    }

    private void editProfile(MobileData.Profile entry) {
        EditText name = new EditText(this);
        name.setSingleLine(true);
        name.setHint("Nombre del perfil");
        if (entry != null) name.setText(entry.name);
        AlertDialog form = new AlertDialog.Builder(this).setTitle(entry == null ? "Crear perfil" : "Editar perfil")
            .setView(name).setNegativeButton("Cancelar", null).setPositiveButton("Guardar", null).create();
        form.setOnShowListener(dialog -> form.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(view -> {
            MobileData.Profile result = data.saveProfile(entry == null ? null : entry.id, name.getText().toString().trim());
            if (result == null) { name.setError("Elige un nombre distinto de hasta 48 caracteres."); return; }
            if (result.id.equals(profile.id)) profile = result;
            form.dismiss();
            showProfiles();
        }));
        form.show();
    }

    private void deleteProfile(MobileData.Profile entry) {
        new AlertDialog.Builder(this).setTitle("¿Borrar " + entry.name + "?")
            .setMessage("Se borrarán las pestañas, los datos de sitios, el historial y los marcadores de este perfil.")
            .setNegativeButton("Cancelar", null).setPositiveButton("Borrar", (dialog, button) -> {
                try {
                    ProfileStore.getInstance().deleteProfile(entry.id);
                    data.deleteProfile(entry.id);
                    showProfiles();
                } catch (IllegalStateException error) { note("Cierra One Browser y vuelve a intentarlo."); }
            }).show();
    }

    private void showSettings() {
        LinearLayout page = page("settings", "Ajustes", "One Browser · " + getPackageInfoVersion());
        RoleManager roles = getSystemService(RoleManager.class);
        if (roles.isRoleAvailable(RoleManager.ROLE_BROWSER)) {
            boolean current = roles.isRoleHeld(RoleManager.ROLE_BROWSER);
            addCard(page, button(current ? "Navegador predeterminado ✓" : "Elegir navegador predeterminado",
                "Navegador predeterminado", true,
                () -> { if (!roles.isRoleHeld(RoleManager.ROLE_BROWSER)) startActivityForResult(roles.createRequestRoleIntent(RoleManager.ROLE_BROWSER), 52); }), 54);
        }
        addCard(page, button("Perfiles locales", "Perfiles locales", false, this::showProfiles), 50);
        addCard(page, button("Limpiar historial", "Limpiar historial", false, () ->
            new AlertDialog.Builder(this).setTitle("¿Limpiar historial de " + profile.name + "?")
                .setNegativeButton("Cancelar", null).setPositiveButton("Limpiar", (d, w) -> {
                    data.put(key("history"), new JSONArray());
                    for (Tab tab : tabs) if (tab.web != null) tab.web.clearHistory();
                    note("Historial borrado");
                }).show()), 50);
        TextView company = label("iOne Spain Holding SL", 14, DIM, false);
        company.setPadding(0, dp(18), 0, 0);
        page.addView(company);
    }

    private String getPackageInfoVersion() {
        try {
            return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
        } catch (android.content.pm.PackageManager.NameNotFoundException impossible) {
            throw new IllegalStateException(impossible);
        }
    }

    private String initial(String name) { return name.substring(0, 1).toUpperCase(Locale.ROOT); }

    private void note(String text) { Toast.makeText(this, text, Toast.LENGTH_SHORT).show(); }

    @Override protected void onDestroy() {
        for (Tab tab : tabs) removeWeb(tab);
        super.onDestroy();
    }
}
