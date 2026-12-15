package com.ione.onebrowser;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.DownloadManager;
import android.app.role.RoleManager;
import android.content.Context;
import android.content.res.ColorStateList;
import android.content.Intent;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.text.InputType;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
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
import android.widget.PopupMenu;
import android.widget.LinearLayout;
import android.widget.ScrollView;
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
    private static final String[] THEMES = {"Sistema", "Blanco", "Negro"};
    private boolean dark;
    private int paper;
    private int surfaceColor;
    private int border;
    private int ink;
    private int muted;
    private int selectedColor;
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
    private ImageView backInToolbar;
    private String screen = "browser";

    @Override public void onCreate(Bundle state) {
        data = new MobileData(this);
        dark = data.usesDarkTheme(getResources().getConfiguration());
        setTheme(dark ? R.style.OneTheme : R.style.OneLightTheme);
        super.onCreate(state);
        paper = dark ? 0xff0a0a0a : 0xffffffff;
        surfaceColor = dark ? 0xff191919 : 0xfff4f4f4;
        border = dark ? 0xff303030 : 0xffe6e6e6;
        ink = dark ? 0xfff7f7f7 : 0xff171717;
        muted = dark ? 0xffb4b4b4 : 0xff5d5d5d;
        selectedColor = dark ? 0xff343434 : 0xffe9e9e9;
        getWindow().setStatusBarColor(paper);
        getWindow().setNavigationBarColor(paper);
        int lightBars = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
        WindowInsetsController bars = getWindow().getDecorView().getWindowInsetsController();
        if (bars != null) bars.setSystemBarsAppearance(dark ? 0 : lightBars, lightBars);
        profilesSupported = WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE);
        profile = data.profile(profilesSupported ? data.preferences.getString("active", "default") : "default");
        restoreTabs();
        if (state != null && "settings".equals(state.getString("screen"))) showSettings();
        else showBrowser();
        if (state == null) openIntent(getIntent());
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        state.putString("screen", screen);
        super.onSaveInstanceState(state);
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
        shape.setColor(color);
        shape.setCornerRadius(dp(radius));
        if (stroke != 0) shape.setStroke(dp(1), stroke);
        return shape;
    }

    private RippleDrawable pressable(int fill, int radius, int stroke) {
        int ripple = dark ? 0x28ffffff : 0x19000000;
        return new RippleDrawable(ColorStateList.valueOf(ripple), surface(fill, radius, stroke),
            surface(Color.WHITE, radius, 0));
    }

    private ImageView icon(int resource, int color) {
        ImageView image = new ImageView(this);
        image.setImageResource(resource);
        image.setColorFilter(color);
        image.setScaleType(ImageView.ScaleType.FIT_CENTER);
        return image;
    }

    private ImageView iconButton(int resource, String description, View.OnClickListener action) {
        ImageView view = icon(resource, ink);
        view.setContentDescription(description);
        view.setBackground(pressable(Color.TRANSPARENT, 22, 0));
        view.setPadding(dp(11), dp(11), dp(11), dp(11));
        view.setFocusable(true);
        view.setOnClickListener(action);
        return view;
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
        view.setTextColor(tint ? paper : ink);
        view.setContentDescription(description);
        view.setBackground(pressable(tint ? ink : surfaceColor, 16, tint ? 0 : border));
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
        backInToolbar = null;
        root = column();
        root.setFocusableInTouchMode(true);
        root.setBackgroundColor(paper);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            android.graphics.Insets ime = insets.getInsets(WindowInsets.Type.ime());
            view.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
            dock.setVisibility(insets.isVisible(WindowInsets.Type.ime()) ? View.GONE : View.VISIBLE);
            return insets;
        });
        content = new FrameLayout(this);
        root.addView(content, new LinearLayout.LayoutParams(-1, 0, 1));
        dock = column();
        dock.setPadding(dp(14), dp(7), dp(14), dp(8));
        root.addView(dock);
        setContentView(root);
        root.requestFocus();
        root.requestApplyInsets();
    }

    private void toolbar(boolean withAddress) {
        if (withAddress) {
            LinearLayout top = row();
            top.setPadding(dp(6), dp(4), dp(6), dp(8));
            backInToolbar = iconButton(R.drawable.nav_back, "Atrás", view -> back());
            top.addView(backInToolbar, new LinearLayout.LayoutParams(dp(44), dp(44)));
            top.addView(searchField(true), new LinearLayout.LayoutParams(0, -2, 1));
            ImageView reloadInToolbar = iconButton(R.drawable.nav_reload, "Recargar", view -> {
                WebView web = tabs.get(selected).web;
                if (web != null) web.reload();
            });
            top.addView(reloadInToolbar, new LinearLayout.LayoutParams(dp(44), dp(44)));
            root.addView(top, 0);
        }

        LinearLayout controls = row();
        controls.setBackground(surface(surfaceColor, 24, border));
        controls.setPadding(dp(5), dp(3), dp(5), dp(3));
        dockItem(controls, R.drawable.nav_home, "Inicio",
            screen.equals("browser") && tabs.get(selected).url.isEmpty(), view -> home());
        dockItem(controls, R.drawable.nav_tabs, "Pestañas", screen.equals("tabs"), view -> showTabs());
        dockItem(controls, R.drawable.nav_bookmark, "Biblioteca",
            screen.equals("bookmarks") || screen.equals("history") || screen.equals("downloads"),
            view -> showLibrary("Marcadores", "bookmarks"));
        dockItem(controls, R.drawable.nav_more, "Menú", false, this::menu);
        dock.addView(controls);
    }

    private void dockItem(LinearLayout controls, int glyph, String name, boolean selectedItem, View.OnClickListener action) {
        LinearLayout item = column();
        item.setGravity(Gravity.CENTER);
        item.setContentDescription(name);
        item.setBackground(pressable(selectedItem ? selectedColor : Color.TRANSPARENT, 20, 0));
        item.setFocusable(true);
        item.setSelected(selectedItem);
        item.setOnClickListener(action);
        if (glyph == R.drawable.nav_tabs) {
            TextView count = label(String.valueOf(tabs.size()), 12, ink, true);
            count.setGravity(Gravity.CENTER);
            count.setBackground(surface(Color.TRANSPARENT, 5, ink));
            item.addView(count, new LinearLayout.LayoutParams(dp(23), dp(21)));
        } else {
            item.addView(icon(glyph, ink), new LinearLayout.LayoutParams(dp(21), dp(21)));
        }
        TextView caption = label(name, 10, selectedItem ? ink : muted, selectedItem);
        caption.setGravity(Gravity.CENTER);
        item.addView(caption);
        controls.addView(item, new LinearLayout.LayoutParams(0, dp(52), 1));
    }

    private LinearLayout searchField(boolean currentPage) {
        LinearLayout bar = row();
        bar.setPadding(dp(currentPage ? 7 : 11), dp(2), dp(4), dp(2));
        bar.setBackground(surface(surfaceColor, 23, border));
        EditText field = new EditText(this);
        field.setTextSize(15);
        field.setTextColor(ink);
        field.setHintTextColor(muted);
        field.setHint("Busca o escribe una URL");
        field.setContentDescription("Dirección o búsqueda");
        field.setSingleLine(true);
        field.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        field.setImeOptions(EditorInfo.IME_ACTION_GO);
        field.setSelectAllOnFocus(true);
        field.setPadding(dp(6), 0, dp(5), 0);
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
            if (action == EditorInfo.IME_ACTION_GO ||
                (event != null && event.getKeyCode() == KeyEvent.KEYCODE_ENTER && event.getAction() == KeyEvent.ACTION_DOWN)) {
                submit.run();
                return true;
            }
            return false;
        });
        bar.addView(icon(R.drawable.nav_search, muted), new LinearLayout.LayoutParams(dp(20), dp(20)));
        bar.addView(field, new LinearLayout.LayoutParams(0, dp(currentPage ? 42 : 48), 1));
        if (!currentPage) {
            ImageView submitButton = iconButton(R.drawable.nav_go, "Buscar", view -> submit.run());
            submitButton.setColorFilter(paper);
            submitButton.setBackground(pressable(ink, 20, 0));
            bar.addView(submitButton, new LinearLayout.LayoutParams(dp(42), dp(42)));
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
        if (tab.web == null) createWebView(tab);
        toolbar(true);
        if (tab.web.getParent() instanceof FrameLayout) ((FrameLayout) tab.web.getParent()).removeView(tab.web);
        content.addView(tab.web, new FrameLayout.LayoutParams(-1, -1));
        if (tab.web.getUrl() == null) tab.web.loadUrl(tab.url);
        updateWebToolbar(tab);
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
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView view, int progress) {
                if (selected < tabs.size() && tabs.get(selected) == tab) updateWebToolbar(tab);
            }
        });
        web.setDownloadListener((url, agent, disposition, mime, bytes) -> startDownload(web, profileId, url, agent, disposition, mime));
        tab.web = web;
    }

    private void updateWebToolbar(Tab tab) {
        if (backInToolbar == null || tab.web == null) return;
        backInToolbar.setAlpha(tab.web.canGoBack() ? 1f : .65f);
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
        TextView profileName = label(profile.name, 14, muted, false);
        profileName.setSingleLine(true);
        profileName.setEllipsize(TextUtils.TruncateAt.END);
        header.addView(profileName, new LinearLayout.LayoutParams(0, -2, 1));
        addAction(header, button(initial(profile.name), "Perfiles", false, this::showProfiles), 44);
        page.addView(header);

        LinearLayout wordmark = column();
        wordmark.setGravity(Gravity.CENTER);
        wordmark.setPadding(0, dp(22), 0, dp(22));
        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.brand);
        logo.setScaleType(ImageView.ScaleType.FIT_CENTER);
        wordmark.addView(logo, new LinearLayout.LayoutParams(dp(63), dp(63)));
        TextView name = label("One Browser", 30, ink, true);
        name.setGravity(Gravity.CENTER);
        name.setPadding(0, dp(8), 0, 0);
        wordmark.addView(name);
        page.addView(wordmark, new LinearLayout.LayoutParams(-1, -2));

        page.addView(searchField(false), new LinearLayout.LayoutParams(-1, -2));
        TextView quickTitle = label("Accesos rápidos", 15, ink, true);
        quickTitle.setPadding(0, dp(24), 0, dp(3));
        page.addView(quickTitle);
        for (int line = 0; line < 2; line++) {
            LinearLayout group = row();
            for (int i = line * 4; i < line * 4 + 4; i++) {
                final int index = i;
                LinearLayout shortcut = column();
                shortcut.setGravity(Gravity.CENTER);
                shortcut.setBackground(pressable(Color.TRANSPARENT, 18, 0));
                ImageView mark = new ImageView(this);
                mark.setImageResource(ICONS[i]);
                mark.setScaleType(ImageView.ScaleType.FIT_CENTER);
                mark.setPadding(dp(8), dp(8), dp(8), dp(8));
                mark.setBackground(surface(surfaceColor, 17, border));
                shortcut.addView(mark, new LinearLayout.LayoutParams(dp(46), dp(46)));
                TextView title = label(SHORTCUTS[i], 11, ink, false);
                title.setGravity(Gravity.CENTER);
                title.setSingleLine(true);
                title.setPadding(0, dp(4), 0, 0);
                shortcut.addView(title);
                shortcut.setContentDescription(SHORTCUTS[i]);
                shortcut.setFocusable(true);
                shortcut.setOnClickListener(view -> open(URLS[index], false));
                group.addView(shortcut, new LinearLayout.LayoutParams(0, dp(72), 1));
            }
            addCard(page, group, 72);
        }

        JSONObject latest = data.array(key("history")).optJSONObject(0);
        String url = latest == null ? "" : latest.optString("url");
        if (safeWeb(Uri.parse(url))) {
            TextView heading = label("Continuar navegando", 15, ink, true);
            heading.setPadding(0, dp(18), 0, dp(2));
            page.addView(heading);
            String title = latest.optString("title", url);
            Button resume = button(title + "  ↗", title, false, () -> open(url, false));
            resume.setSingleLine(true);
            resume.setEllipsize(TextUtils.TruncateAt.END);
            addCard(page, resume, 51);
        }
    }

    private LinearLayout page(String id, String heading, String subtitle) {
        layout(id);
        LinearLayout page = scroller();
        LinearLayout header = row();
        addAction(header, button("‹", "Volver al navegador", false, this::showBrowser), 44);
        TextView title = label(heading, 26, ink, true);
        header.addView(title, new LinearLayout.LayoutParams(0, -2, 1));
        page.addView(header);
        if (!subtitle.isEmpty()) {
            TextView detail = label(subtitle, 14, muted, false);
            detail.setPadding(0, dp(7), 0, dp(7));
            page.addView(detail);
        }
        toolbar(false);
        return page;
    }

    private void showTabs() {
        LinearLayout page = page("tabs", "Pestañas", profile.name);
        addCard(page, button("+ Nueva pestaña", "Nueva pestaña", true, this::newTab), 46);
        for (int i = 0; i < tabs.size(); i += 2) {
            LinearLayout pair = row();
            pair.addView(tabTile(i), new LinearLayout.LayoutParams(0, -1, 1));
            if (i + 1 < tabs.size()) {
                LinearLayout.LayoutParams right = new LinearLayout.LayoutParams(0, -1, 1);
                right.setMarginStart(dp(10));
                pair.addView(tabTile(i + 1), right);
            } else {
                pair.addView(new View(this), new LinearLayout.LayoutParams(0, -1, 1));
            }
            addCard(page, pair, 133);
        }
    }

    private LinearLayout tabTile(int index) {
        Tab tab = tabs.get(index);
        LinearLayout card = column();
        card.setBackground(pressable(index == selected ? selectedColor : surfaceColor, 18, border));
        card.setPadding(dp(10), dp(6), dp(6), dp(9));
        card.setContentDescription("Abrir " + tab.title);
        card.setOnClickListener(view -> {
            selected = index;
            saveTabs();
            showBrowser();
        });
        card.setFocusable(true);

        LinearLayout head = row();
        ImageView site = new ImageView(this);
        if (tab.web != null && tab.web.getFavicon() != null) site.setImageBitmap(tab.web.getFavicon());
        else site.setImageResource(R.drawable.brand);
        head.addView(site, new LinearLayout.LayoutParams(dp(23), dp(23)));
        head.addView(new View(this), new LinearLayout.LayoutParams(0, 1, 1));
        ImageView close = iconButton(R.drawable.nav_close, "Cerrar " + tab.title, view -> closeTab(index));
        head.addView(close, new LinearLayout.LayoutParams(dp(44), dp(44)));
        card.addView(head);
        TextView host = label(tab.url.isEmpty() ? "One Browser" : Uri.parse(tab.url).getHost(), 11, muted, false);
        host.setSingleLine(true);
        host.setEllipsize(TextUtils.TruncateAt.END);
        card.addView(host);
        TextView title = label(tab.title, 15, ink, true);
        title.setMaxLines(2);
        title.setEllipsize(TextUtils.TruncateAt.END);
        card.addView(title);
        return card;
    }

    private void newTab() {
        if (tabs.size() >= TAB_LIMIT) {
            note("Cierra una pestaña para abrir otra.");
            return;
        }
        tabs.add(new Tab(""));
        selected = tabs.size() - 1;
        saveTabs();
        showBrowser();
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

    private void menu(View anchor) {
        PopupMenu options = new PopupMenu(this, anchor, Gravity.END);
        options.getMenu().add("Nueva pestaña").setOnMenuItemClickListener(item -> { newTab(); return true; });
        if (!tabs.get(selected).url.isEmpty()) {
            options.getMenu().add("Adelante").setOnMenuItemClickListener(item -> {
                WebView web = tabs.get(selected).web;
                if (web != null && web.canGoForward()) web.goForward();
                return true;
            });
            options.getMenu().add("Guardar marcador").setOnMenuItemClickListener(item -> {
                Tab tab = tabs.get(selected);
                data.remember(key("bookmarks"), tab.url, tab.title, 200);
                note("Marcador guardado");
                return true;
            });
        }
        options.getMenu().add("Marcadores").setOnMenuItemClickListener(item -> {
            showLibrary("Marcadores", "bookmarks");
            return true;
        });
        options.getMenu().add("Historial").setOnMenuItemClickListener(item -> {
            showLibrary("Historial", "history");
            return true;
        });
        options.getMenu().add("Descargas").setOnMenuItemClickListener(item -> { showDownloads(); return true; });
        options.getMenu().add("Abrir PDF").setOnMenuItemClickListener(item -> {
            Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT);
            pick.setType("application/pdf");
            pick.addCategory(Intent.CATEGORY_OPENABLE);
            startActivityForResult(pick, 51);
            return true;
        });
        options.getMenu().add("Perfiles").setOnMenuItemClickListener(item -> { showProfiles(); return true; });
        options.getMenu().add("Ajustes").setOnMenuItemClickListener(item -> { showSettings(); return true; });
        options.show();
    }

    private void showLibrary(String title, String type) {
        LinearLayout page = page(type, title, profile.name);
        JSONArray list = data.array(key(type));
        if (list.length() == 0) page.addView(label("Todavía no hay elementos.", 15, muted, false));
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
        if (ids.length() == 0) page.addView(label("Las descargas de este perfil aparecerán aquí.", 15, muted, false));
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
        else page.addView(label("Actualiza Android System WebView para añadir perfiles.", 14, muted, false));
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
        addCard(page, button("Apariencia · " + THEMES[data.themeChoice()], "Apariencia", false, this::chooseTheme), 50);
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
        TextView company = label("iOne Spain Holding SL", 14, muted, false);
        company.setPadding(0, dp(18), 0, 0);
        page.addView(company);
    }

    private void chooseTheme() {
        int current = data.themeChoice();
        new AlertDialog.Builder(this).setTitle("Apariencia")
            .setSingleChoiceItems(THEMES, current, (dialog, choice) -> {
                dialog.dismiss();
                if (current == choice) return;
                data.preferences.edit().putInt("theme", choice).apply();
                recreate();
            })
            .setNegativeButton("Cancelar", null)
            .show();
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
