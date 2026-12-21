package com.ione.onebrowser;

import static com.ione.onebrowser.BrowserOptions.Option.*;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.DownloadManager;
import android.app.role.RoleManager;
import android.content.Context;
import android.content.res.ColorStateList;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Outline;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.LayerDrawable;
import android.graphics.drawable.RippleDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.text.InputType;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewOutlineProvider;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.webkit.CookieManager;
import android.webkit.URLUtil;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.ArrayAdapter;
import android.widget.AutoCompleteTextView;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.PopupMenu;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextClock;
import android.widget.TextView;
import android.widget.Toast;

import androidx.webkit.ProfileStore;
import androidx.webkit.WebSettingsCompat;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONArray;
import org.json.JSONObject;
import org.xmlpull.v1.XmlPullParserException;

import java.io.IOException;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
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
    private int accent;
    private int onAccent;
    private static final int PICK_WALLPAPER = 53;
    private static final int PICK_AVATAR = 54;
    private static final String SETUP_DONE = "initialSetupDone";
    private static final BrowserOptions.Option[] SETUP_TOGGLES = {TOP_ADDRESS, RESTORE_TABS, HOME_SHORTCUTS};
    private static final String[] SEARCH_URLS = {"https://duckduckgo.com/?q=", "https://www.google.com/search?q=",
        "https://www.bing.com/search?q=", "https://search.brave.com/search?q=", "https://www.ecosia.org/search?q="};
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
    private BrowserOptions prefs;
    private ProfileImage wallpaper;
    private ProfileImage avatar;
    private final ExecutorService imageIo = Executors.newSingleThreadExecutor();
    private final ExecutorService newsIo = Executors.newFixedThreadPool(2);
    private List<NewsFeed.Story> headlines = new ArrayList<>();
    private List<NewsFeed.Story> coverStories = new ArrayList<>();
    private LinearLayout homeNewsItems;
    private long newsRetryAt, coverRetryAt;
    private boolean newsPending, coverPending;
    private final Handler newsClock = new Handler(Looper.getMainLooper());
    private final Runnable newsTick = new Runnable() {
        @Override public void run() {
            refreshHomeNews();
            refreshNewsCover();
            newsClock.postDelayed(this, 60000);
        }
    };
    private String imageProfile;
    private MobileData.Profile profile;
    private final ArrayList<Tab> tabs = new ArrayList<>();
    private int selected;
    private boolean profilesSupported;
    private FrameLayout content;
    private LinearLayout root;
    private LinearLayout dock;
    private ScrollView pageScroll;
    private EditText address;
    private EditText homeSearch;
    private ImageView backInToolbar;
    private String screen = "browser";
    private Bundle setupDraft;
    private String setupLink;

    @Override public void onCreate(Bundle state) {
        data = new MobileData(this);
        dark = data.usesDarkTheme(getResources().getConfiguration());
        setTheme(dark ? R.style.OneTheme : R.style.OneLightTheme);
        super.onCreate(state);
        applyPalette();
        profilesSupported = WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE);
        profile = data.profile(profilesSupported ? data.preferences.getString("active", "default") : "default");
        prefs = profileOptions(profile.id);
        wallpaper = new ProfileImage(this, "home-wallpaper-", 1800);
        avatar = new ProfileImage(this, "profile-avatar-", 384);
        imageProfile = state == null ? null : state.getString("imageProfile");
        restoreTabs();
        if (state != null) {
            setupDraft = state.getBundle("setupDraft");
            setupLink = state.getString("setupLink");
        }
        if (setupDraft != null || needsSetup()) {
            if (state == null) deferSetupLink(getIntent());
            showSetup(false);
        } else {
            if (state != null && "settings".equals(state.getString("screen"))) showSettings();
            else if (state != null && "profiles".equals(state.getString("screen"))) showProfiles();
            else if (state != null && "news".equals(state.getString("screen"))) showNews();
            else showBrowser();
            if (state == null) openIntent(getIntent());
        }
    }

    private void applyPalette() {
        paper = dark ? 0xff0a0a0a : 0xffffffff;
        surfaceColor = dark ? 0xff17161b : 0xfff8f6f9;
        border = dark ? 0xff322f38 : 0xffe9e3ed;
        ink = dark ? 0xfff7f7f7 : 0xff171717;
        muted = dark ? 0xffb4b4b4 : 0xff5d5d5d;
        selectedColor = dark ? 0xff332844 : 0xffefe5fb;
        accent = dark ? 0xffd9c1ff : 0xff67449c;
        onAccent = dark ? 0xff21132f : Color.WHITE;
        getWindow().setStatusBarColor(paper);
        getWindow().setNavigationBarColor(paper);
        int lightBars = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
        WindowInsetsController bars = getWindow().getDecorView().getWindowInsetsController();
        if (bars != null) bars.setSystemBarsAppearance(dark ? 0 : lightBars, lightBars);
    }

    private boolean needsSetup() {
        if (data.preferences.getBoolean(SETUP_DONE, false)) return false;
        PackageInfo info = packageInfo();
        return info.firstInstallTime == info.lastUpdateTime;
    }

    private void deferSetupLink(Intent intent) {
        Uri uri = intent.getData();
        if (Intent.ACTION_VIEW.equals(intent.getAction()) && safeWeb(uri)) setupLink = uri.toString();
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        state.putString("screen", screen);
        state.putString("imageProfile", imageProfile);
        state.putBundle("setupDraft", setupDraft);
        state.putString("setupLink", setupLink);
        super.onSaveInstanceState(state);
    }

    @Override public void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (setupDraft != null) deferSetupLink(intent);
        else openIntent(intent);
    }

    private void openIntent(Intent intent) {
        Uri uri = intent.getData();
        if (Intent.ACTION_VIEW.equals(intent.getAction()) && safeWeb(uri)) open(webAddress(uri), prefs.on(EXTERNAL_TAB));
    }

    private static boolean safeWeb(Uri uri) {
        return uri != null && ("https".equalsIgnoreCase(uri.getScheme()) || "http".equalsIgnoreCase(uri.getScheme()))
            && uri.getHost() != null;
    }

    private String key(String name) { return profile.id + "." + name; }

    private BrowserOptions profileOptions(String id) { return new BrowserOptions(data.preferences, id); }

    private String webAddress(Uri uri) {
        return prefs.on(HTTPS_FIRST) && "http".equalsIgnoreCase(uri.getScheme())
            ? uri.buildUpon().scheme("https").build().toString() : uri.toString();
    }

    private void restoreTabs() {
        JSONArray urls = prefs.on(RESTORE_TABS) ? data.array(key("tabs")) : new JSONArray();
        for (int i = 0; i < Math.min(urls.length(), 36); i++) {
            String url = urls.optString(i);
            if (url.isEmpty() || safeWeb(Uri.parse(url))) tabs.add(new Tab(url));
        }
        if (tabs.isEmpty()) tabs.add(new Tab(""));
        selected = prefs.on(RESTORE_SELECTION)
            ? Math.max(0, Math.min(tabs.size() - 1, data.preferences.getInt(key("selected"), 0))) : 0;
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
        shape.setCornerRadius(dp(prefs.on(SQUARE_CORNERS) ? Math.min(4, radius) : radius));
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
        view.setTextSize(size * prefs.number(UI_TEXT) / 100f);
        view.setTextColor(color);
        if (bold) view.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        return view;
    }

    private Button button(String text, String description, boolean tint, Runnable action) {
        Button view = new Button(this);
        view.setAllCaps(false);
        view.setText(text);
        view.setTextSize(15 * prefs.number(UI_TEXT) / 100f);
        view.setTextColor(tint ? onAccent : ink);
        view.setContentDescription(description);
        view.setBackground(pressable(tint ? accent : surfaceColor, 14, tint ? 0 : border));
        view.setStateListAnimator(null);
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
        homeSearch = null;
        homeNewsItems = null;
        pageScroll = null;
        backInToolbar = null;
        muted = prefs.on(STRONG_CONTRAST) ? ink : (dark ? 0xffb4b4b4 : 0xff5d5d5d);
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
            if (prefs.on(SHOW_RELOAD)) top.addView(reloadInToolbar, new LinearLayout.LayoutParams(dp(44), dp(44)));
            if (prefs.on(TOP_ADDRESS)) root.addView(top, 0);
            else dock.addView(top);
        }

        LinearLayout controls = row();
        controls.setBackground(surface(surfaceColor, 20, prefs.on(DOCK_BORDER) ? border : 0));
        controls.setPadding(dp(5), dp(3), dp(5), dp(3));
        dockItem(controls, R.drawable.nav_home, "Inicio",
            screen.equals("browser") && tabs.get(selected).url.isEmpty(), view -> { if (prefs.on(HOME_NEW_TAB) && !tabs.get(selected).url.isEmpty()) newTab(); else home(); });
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
        item.setBackground(pressable(selectedItem ? selectedColor : Color.TRANSPARENT, 16, 0));
        item.setFocusable(true);
        item.setSelected(selectedItem);
        item.setOnClickListener(action);
        int tint = selectedItem ? accent : ink;
        if (glyph == R.drawable.nav_tabs && prefs.on(TAB_COUNT)) {
            TextView count = label(String.valueOf(tabs.size()), 12, tint, true);
            count.setGravity(Gravity.CENTER);
            count.setBackground(surface(Color.TRANSPARENT, 5, tint));
            item.addView(count, new LinearLayout.LayoutParams(dp(23), dp(21)));
        } else {
            int size = dp(prefs.number(ICON_SIZE));
            item.addView(icon(glyph, tint), new LinearLayout.LayoutParams(size, size));
        }
        TextView caption = label(name, 10, selectedItem ? accent : muted, selectedItem);
        caption.setGravity(Gravity.CENTER);
        if (prefs.on(DOCK_LABELS)) item.addView(caption);
        controls.addView(item, new LinearLayout.LayoutParams(0, dp(prefs.number(DOCK_HEIGHT)), 1));
    }

    private LinearLayout searchField(boolean currentPage) {
        LinearLayout bar = row();
        bar.setPadding(dp(currentPage ? 7 : 11), dp(2), dp(4), dp(2));
        bar.setBackground(surface(surfaceColor, 15, border));
        AutoCompleteTextView field = new AutoCompleteTextView(this);
        field.setTextSize(15 * prefs.number(UI_TEXT) / 100f);
        field.setTextColor(ink);
        field.setHintTextColor(muted);
        field.setHint("Busca o escribe una URL");
        field.setContentDescription("Dirección o búsqueda");
        field.setSingleLine(true);
        field.setInputType(InputType.TYPE_CLASS_TEXT | (prefs.on(SEARCH_KEYBOARD)
            ? InputType.TYPE_TEXT_FLAG_AUTO_CORRECT : InputType.TYPE_TEXT_VARIATION_URI));
        int imeFlags = prefs.on(PRIVATE_KEYBOARD) ? EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING : 0;
        field.setImeOptions(EditorInfo.IME_ACTION_GO | imeFlags);
        field.setSelectAllOnFocus(prefs.on(SELECT_ADDRESS));
        configureSuggestions(field);
        field.setPadding(dp(6), 0, dp(5), 0);
        field.setBackgroundColor(Color.TRANSPARENT);
        if (currentPage) {
            address = field;
            field.setText(displayAddress(tabs.get(selected).url));
            if (prefs.on(SHORT_ADDRESS)) field.setOnFocusChangeListener((view, focused) -> {
                String url = tabs.get(selected).url;
                field.setText(focused ? url : displayAddress(url), false);
                if (focused && prefs.on(SELECT_ADDRESS)) field.selectAll();
            });
        } else homeSearch = field;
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
        if (!currentPage || prefs.on(ADDRESS_GO)) {
            ImageView submitButton = iconButton(R.drawable.nav_go, "Buscar", view -> submit.run());
            submitButton.setColorFilter(onAccent);
            submitButton.setBackground(pressable(accent, 12, 0));
            bar.addView(submitButton, new LinearLayout.LayoutParams(dp(42), dp(42)));
        }
        return bar;
    }

    private String displayAddress(String url) {
        String host = Uri.parse(url).getHost();
        return prefs.on(SHORT_ADDRESS) && host != null ? host : url;
    }

    private void configureSuggestions(AutoCompleteTextView field) {
        int source = prefs.get(ADDRESS_SUGGESTIONS);
        if (source == 0) return;
        LinkedHashSet<String> urls = new LinkedHashSet<>();
        if (source == 1 || source == 3) addSuggestions(urls, data.array(key("history")));
        if (source == 2 || source == 3) addSuggestions(urls, data.array(key("bookmarks")));
        field.setThreshold(prefs.number(SUGGESTION_THRESHOLD));
        field.setAdapter(new ArrayAdapter<>(this, android.R.layout.simple_dropdown_item_1line, new ArrayList<>(urls)));
        field.setOnItemClickListener((parent, view, index, id) -> {
            ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(field.getWindowToken(), 0);
            navigate(String.valueOf(parent.getItemAtPosition(index)));
        });
    }

    private void addSuggestions(LinkedHashSet<String> suggestions, JSONArray entries) {
        for (int i = 0; i < entries.length() && suggestions.size() < prefs.number(SUGGESTION_COUNT); i++) {
            JSONObject item = entries.optJSONObject(i);
            String url = item == null ? "" : item.optString("url");
            if (safeWeb(Uri.parse(url))) suggestions.add(url);
        }
    }

    private void navigate(String value) {
        if ("one://news".equalsIgnoreCase(value.trim()) || "one://news/".equalsIgnoreCase(value.trim())) {
            showNews();
            return;
        }
        Uri uri = Uri.parse(value);
        if (uri.getScheme() == null && !value.contains(" ") && (value.contains(".") || value.startsWith("localhost"))) {
            uri = Uri.parse("https://" + value);
        }
        if (safeWeb(uri)) open(webAddress(uri), false);
        else open(SEARCH_URLS[prefs.get(SEARCH_ENGINE)] + Uri.encode(value), false);
    }

    private void open(String url, boolean newTab) {
        if (newTab && !tabs.get(selected).url.isEmpty() && tabs.size() < prefs.number(TAB_LIMIT)) {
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
        applyWebOptions(web);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setSafeBrowsingEnabled(true);
        web.getSettings().setMixedContentMode(android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!safeWeb(uri)) return true;
                String destination = webAddress(uri);
                if (request.isForMainFrame() && "GET".equals(request.getMethod()) && !destination.equals(uri.toString())) {
                    view.loadUrl(destination);
                    return true;
                }
                return false;
            }

            @Override public void onPageFinished(WebView view, String url) {
                if (!tabs.contains(tab) || !profile.id.equals(profileId) || !safeWeb(Uri.parse(url))) return;
                tab.url = url;
                tab.title = view.getTitle() == null ? url : view.getTitle();
                if (prefs.on(SAVE_HISTORY)) data.remember(profileId + ".history", url, tab.title, prefs.number(HISTORY_LIMIT));
                saveTabs();
                if (tabs.get(selected) == tab && address != null && !address.hasFocus()) address.setText(displayAddress(url));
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

    private static final int[] CACHE_MODES = {WebSettings.LOAD_DEFAULT, WebSettings.LOAD_CACHE_ELSE_NETWORK, WebSettings.LOAD_NO_CACHE};

    private void applyWebOptions(WebView web) {
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(prefs.on(JAVASCRIPT));
        settings.setDomStorageEnabled(prefs.on(DOM_STORAGE));
        settings.setUseWideViewPort(prefs.on(WIDE_VIEWPORT));
        settings.setLoadWithOverviewMode(prefs.on(FIT_PAGE));
        settings.setSupportZoom(prefs.on(PINCH_ZOOM) || prefs.on(ZOOM_CONTROLS));
        settings.setBuiltInZoomControls(prefs.on(PINCH_ZOOM) || prefs.on(ZOOM_CONTROLS));
        settings.setDisplayZoomControls(prefs.on(ZOOM_CONTROLS));
        settings.setLoadsImagesAutomatically(prefs.on(IMAGES));
        settings.setBlockNetworkImage(!prefs.on(REMOTE_IMAGES));
        settings.setMediaPlaybackRequiresUserGesture(!prefs.on(AUTOPLAY));
        String userAgent = WebSettings.getDefaultUserAgent(this);
        if (prefs.on(DESKTOP_SITE)) userAgent = userAgent.replaceFirst("\\(Linux; Android[^)]*\\)", "(X11; Linux x86_64)")
            .replace(" Mobile", "").replace(" Version/4.0", "");
        settings.setUserAgentString(userAgent);
        settings.setTextZoom(prefs.number(TEXT_ZOOM));
        settings.setDefaultFontSize(prefs.number(DEFAULT_FONT_SIZE));
        settings.setMinimumFontSize(prefs.number(MINIMUM_FONT_SIZE));
        settings.setDefaultFixedFontSize(prefs.number(FIXED_FONT_SIZE));
        settings.setMinimumLogicalFontSize(prefs.number(LOGICAL_FONT_SIZE));
        settings.setStandardFontFamily(prefs.label(STANDARD_FONT));
        settings.setFixedFontFamily(prefs.label(FIXED_FONT));
        settings.setSansSerifFontFamily(prefs.label(SANS_FONT));
        settings.setSerifFontFamily(prefs.label(SERIF_FONT));
        settings.setLayoutAlgorithm(prefs.on(AUTO_TEXT) ? WebSettings.LayoutAlgorithm.TEXT_AUTOSIZING : WebSettings.LayoutAlgorithm.NORMAL);
        settings.setDefaultTextEncodingName(prefs.label(ENCODING));
        if (WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) {
            WebSettingsCompat.setAlgorithmicDarkeningAllowed(settings, dark && prefs.on(DARK_PAGES));
        }
        web.setVerticalScrollBarEnabled(prefs.on(SCROLL_VERTICAL));
        web.setHorizontalScrollBarEnabled(prefs.on(SCROLL_HORIZONTAL));
        web.setScrollbarFadingEnabled(prefs.on(SCROLL_FADE));
        web.setOverScrollMode(prefs.on(OVERSCROLL) ? View.OVER_SCROLL_IF_CONTENT_SCROLLS : View.OVER_SCROLL_NEVER);
        CookieManager cookies = cookieManager(web, profile.id);
        cookies.setAcceptCookie(prefs.on(COOKIES));
        cookies.setAcceptThirdPartyCookies(web, prefs.on(COOKIES) && prefs.on(THIRD_PARTY_COOKIES));
        settings.setCacheMode(CACHE_MODES[prefs.get(CACHE_MODE)]);
    }

    private CookieManager cookieManager(WebView web, String profileId) {
        return MobileData.DEFAULT.equals(profileId) ? CookieManager.getInstance() : WebViewCompat.getProfile(web).getCookieManager();
    }

    private void updateWebToolbar(Tab tab) {
        if (backInToolbar == null || tab.web == null) return;
        backInToolbar.setAlpha(tab.web.canGoBack() ? 1f : .65f);
    }

    private LinearLayout scroller() {
        ScrollView scroll = new ScrollView(this);
        pageScroll = scroll;
        scroll.setFillViewport(true);
        scroll.setVerticalScrollBarEnabled(false);
        LinearLayout page = column();
        int padding = dp(prefs.number(PAGE_PADDING));
        page.setPadding(padding, dp(15), padding, dp(16));
        scroll.addView(page);
        content.addView(scroll);
        return page;
    }

    private void showHome() {
        displayWallpaper();
        LinearLayout page = scroller();
        LinearLayout header = row();
        if (prefs.on(HOME_LOGO)) {
            ImageView logo = new ImageView(this);
            logo.setImageResource(R.drawable.brand);
            LinearLayout.LayoutParams dimensions = new LinearLayout.LayoutParams(dp(35), dp(35));
            dimensions.setMarginEnd(dp(10));
            header.addView(logo, dimensions);
        }
        LinearLayout identity = column();
        if (prefs.on(HOME_TITLE)) identity.addView(label("One Browser", 19, ink, true));
        if (prefs.on(HOME_PROFILE)) {
            TextView name = label(profile.name, 12, muted, false);
            name.setSingleLine(true);
            name.setEllipsize(TextUtils.TruncateAt.END);
            identity.addView(name);
        }
        header.addView(identity, new LinearLayout.LayoutParams(0, -2, 1));
        if (prefs.on(HOME_AVATAR)) {
            FrameLayout portrait = profilePortrait(profile);
            portrait.setContentDescription("Perfiles");
            portrait.setFocusable(true);
            portrait.setOnClickListener(view -> showProfiles());
            addAction(header, portrait, 44);
        }
        if (prefs.on(HOME_LOGO) || prefs.on(HOME_TITLE) || prefs.on(HOME_PROFILE) || prefs.on(HOME_AVATAR)) page.addView(header);

        if (prefs.on(HOME_CLOCK)) showHomeBanner(page);
        else if (prefs.on(HOME_SEARCH)) {
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-1, -2);
            params.topMargin = dp(12);
            page.addView(searchField(false), params);
        }
        if (prefs.on(HOME_SHORTCUTS)) showShortcuts(page);
        if (prefs.on(HOME_RECENT)) showRecentPages(page);
        if (prefs.on(HOME_NEWS)) showHomeNews(page);
    }

    private void showHomeBanner(LinearLayout page) {
        boolean landscape = !wallpaper.exists(profile.id) && !prefs.on(STRONG_CONTRAST);
        LinearLayout summary = column();
        if (landscape) {
            summary.setBackground(homeLandscape());
            summary.setOutlineProvider(new ViewOutlineProvider() {
                @Override public void getOutline(View view, Outline outline) {
                    outline.setRoundRect(0, 0, view.getWidth(), view.getHeight(), dp(24));
                }
            });
            summary.setClipToOutline(true);
        } else summary.setBackground(surface(surfaceColor, 24, border));
        summary.setPadding(dp(15), dp(18), dp(15), dp(14));
        TextClock date = homeClock("EEEE, d MMMM", "EEEE, d MMMM", 13, landscape ? 0xfff3e7f6 : muted);
        summary.addView(date);
        TextClock time = homeClock("h:mm a", "HH:mm", 45, landscape ? Color.WHITE : ink);
        time.setTypeface(Typeface.create("sans-serif-light", Typeface.NORMAL));
        time.setLetterSpacing(-.045f);
        summary.addView(time);
        if (prefs.on(HOME_SEARCH)) {
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-1, -2);
            params.topMargin = dp(11);
            summary.addView(searchField(false), params);
        }
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-1, -2);
        params.topMargin = dp(13);
        page.addView(summary, params);
    }

    private Drawable homeLandscape() {
        Bitmap mist = BitmapFactory.decodeResource(getResources(), R.drawable.home_mist);
        BitmapDrawable photo = new BitmapDrawable(getResources(), mist) {
            private final RectF crop = new RectF();
            @Override public int getIntrinsicWidth() { return -1; }
            @Override public int getIntrinsicHeight() { return -1; }
            @Override protected void onBoundsChange(Rect bounds) {
                super.onBoundsChange(bounds);
                float scale = Math.max(bounds.width() / (float) mist.getWidth(), bounds.height() / (float) mist.getHeight());
                float halfWidth = mist.getWidth() * scale / 2;
                float halfHeight = mist.getHeight() * scale / 2;
                crop.set(bounds.exactCenterX() - halfWidth, bounds.exactCenterY() - halfHeight,
                    bounds.exactCenterX() + halfWidth, bounds.exactCenterY() + halfHeight);
            }
            @Override public void draw(Canvas canvas) {
                canvas.drawBitmap(mist, null, crop, getPaint());
            }
        };
        photo.setFilterBitmap(true);
        GradientDrawable shade = new GradientDrawable(GradientDrawable.Orientation.TL_BR,
            new int[]{0xe4181222, 0x53181322, 0xb9171420});
        return new LayerDrawable(new Drawable[]{photo, shade});
    }

    private TextClock homeClock(String twelveHour, String twentyFourHour, int size, int color) {
        TextClock view = new TextClock(this);
        view.setFormat12Hour(twelveHour);
        view.setFormat24Hour(twentyFourHour);
        view.setTextSize(size * prefs.number(UI_TEXT) / 100f);
        view.setTextColor(color);
        view.setIncludeFontPadding(false);
        return view;
    }

    private void showHomeNews(LinearLayout page) {
        LinearLayout header = row();
        header.setPadding(0, dp(18), 0, 0);
        header.addView(label("Noticias", 18, ink, true), new LinearLayout.LayoutParams(0, -2, 1));
        Button source = button("Ver todas ›", "Ver todas las noticias", false, this::showNews);
        source.setTextSize(13 * prefs.number(UI_TEXT) / 100f);
        header.addView(source, new LinearLayout.LayoutParams(-2, dp(42)));
        page.addView(header);
        addNewsItems(page);
    }

    private void showNews() {
        LinearLayout page = page("news", "Noticias", "Portada y últimos titulares");
        Button source = button("Google Noticias ↗", "Abrir Google Noticias", false, () -> open(NewsFeed.HOME, false));
        addCard(page, source, 45);
        addNewsItems(page);
    }

    private void addNewsItems(LinearLayout page) {
        homeNewsItems = column();
        page.addView(homeNewsItems);
        refreshHomeNews();
        refreshNewsCover();
        renderNewsItems();
    }

    private void refreshNewsCover() {
        if (homeNewsItems == null || coverPending || SystemClock.elapsedRealtime() < coverRetryAt) return;
        coverPending = true;
        newsIo.execute(() -> {
            List<NewsFeed.Story> updated;
            try { updated = NewsFeed.loadCovers(); }
            catch (IOException | XmlPullParserException unavailable) { updated = null; }
            List<NewsFeed.Story> result = updated;
            runOnUiThread(() -> {
                if (isDestroyed()) return;
                coverPending = false;
                coverRetryAt = SystemClock.elapsedRealtime() + (result == null ? NewsFeed.RETRY_MS : NewsFeed.REFRESH_MS);
                if (result != null) coverStories = result;
                renderNewsItems();
            });
        });
    }

    private void refreshHomeNews() {
        if (homeNewsItems == null || newsPending || SystemClock.elapsedRealtime() < newsRetryAt) return;
        newsPending = true;
        newsIo.execute(() -> {
            List<NewsFeed.Story> updated;
            try { updated = NewsFeed.load(); }
            catch (IOException | XmlPullParserException unavailable) { updated = null; }
            List<NewsFeed.Story> result = updated;
            runOnUiThread(() -> {
                if (isDestroyed()) return;
                newsPending = false;
                newsRetryAt = SystemClock.elapsedRealtime() + (result == null ? NewsFeed.RETRY_MS : NewsFeed.REFRESH_MS);
                if (result != null) headlines = result;
                renderNewsItems();
            });
        });
    }

    private void renderNewsItems() {
        if (homeNewsItems == null) return;
        homeNewsItems.removeAllViews();
        boolean full = "news".equals(screen);
        if (!coverStories.isEmpty()) {
            if (full) newsHeading("En portada");
            for (int i = 0; i < (full ? coverStories.size() : 1); i++) {
                showStory(coverStories.get(i), full && i == 0);
            }
        }
        if (full) newsHeading("Últimos titulares");
        if (headlines.isEmpty()) {
            TextView status = label(newsPending ? "Cargando titulares…" : "Los titulares no están disponibles en este momento.",
                13, muted, false);
            status.setPadding(0, dp(6), 0, dp(6));
            homeNewsItems.addView(status);
            return;
        }
        for (int i = 0; i < (full ? headlines.size() : Math.min(4, headlines.size())); i++) {
            showStory(headlines.get(i), false);
        }
    }

    private void newsHeading(String title) {
        TextView heading = label(title, 18, ink, true);
        heading.setPadding(0, dp(18), 0, 0);
        homeNewsItems.addView(heading);
    }

    private void showStory(NewsFeed.Story story, boolean fullWidthPhoto) {
        LinearLayout card = fullWidthPhoto ? column() : row();
        card.setBackground(pressable(surfaceColor, 14, border));
        card.setClipToOutline(true);
        if (story.photo != null) {
            ImageView image = new ImageView(this);
            image.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
            image.setScaleType(ImageView.ScaleType.CENTER_CROP);
            image.setImageBitmap(story.photo);
            card.addView(image, new LinearLayout.LayoutParams(fullWidthPhoto ? -1 : dp(96), dp(fullWidthPhoto ? 145 : 106)));
        }
        LinearLayout copy = column();
        copy.setPadding(dp(13), dp(10), dp(13), dp(11));
        copy.addView(label(story.photo == null ? story.source : "Destacada · " + story.source, 12, muted, false));
        copy.addView(label(story.title, 15, ink, true));
        card.addView(copy, fullWidthPhoto ? new LinearLayout.LayoutParams(-1, -2) : new LinearLayout.LayoutParams(0, -2, 1));
        card.setFocusable(true);
        card.setOnClickListener(view -> open(story.url, false));
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-1, -2);
        params.topMargin = dp(7);
        homeNewsItems.addView(card, params);
    }

    private void showShortcuts(LinearLayout page) {
        TextView quickTitle = label("Accesos rápidos", 18, ink, true);
        quickTitle.setPadding(0, dp(20), 0, dp(3));
        page.addView(quickTitle);
        int columns = prefs.number(SHORTCUT_COLUMNS);
        int amount = prefs.number(SHORTCUT_COUNT);
        for (int first = 0; first < amount; first += columns) {
            LinearLayout group = row();
            for (int i = first; i < first + columns; i++) {
                LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(0, -1, 1);
                if (i > first) params.setMarginStart(dp(7));
                group.addView(i < amount ? shortcut(i) : new View(this), params);
            }
            addCard(page, group, 76);
        }
    }

    private View shortcut(int index) {
        LinearLayout shortcut = column();
        shortcut.setGravity(Gravity.CENTER);
        shortcut.setBackground(pressable(surfaceColor, 15, border));
        ImageView mark = new ImageView(this);
        mark.setImageResource(ICONS[index]);
        mark.setScaleType(ImageView.ScaleType.FIT_CENTER);
        shortcut.addView(mark, new LinearLayout.LayoutParams(dp(33), dp(33)));
        if (prefs.on(SHORTCUT_LABELS)) {
            TextView title = label(SHORTCUTS[index], 11, ink, false);
            title.setGravity(Gravity.CENTER);
            title.setSingleLine(true);
            title.setEllipsize(TextUtils.TruncateAt.END);
            title.setPadding(0, dp(4), 0, 0);
            shortcut.addView(title);
        }
        shortcut.setContentDescription(SHORTCUTS[index]);
        shortcut.setFocusable(true);
        shortcut.setOnClickListener(view -> open(URLS[index], false));
        return shortcut;
    }

    private void showRecentPages(LinearLayout page) {
        JSONArray history = data.array(key("history"));
        if (history.length() == 0) return;
        TextView heading = label("Continuar navegando", 15, ink, true);
        heading.setPadding(0, dp(18), 0, dp(2));
        page.addView(heading);
        for (int i = 0; i < Math.min(history.length(), prefs.number(RECENT_COUNT)); i++) {
            JSONObject item = history.optJSONObject(i);
            String url = item == null ? "" : item.optString("url");
            Uri uri = Uri.parse(url);
            if (!safeWeb(uri)) continue;
            String title = item.optString("title", url);
            String text = prefs.on(RECENT_DOMAIN) ? title + "\n" + uri.getHost() : title;
            Button resume = button(text + "  ↗", title, false, () -> open(url, false));
            resume.setMaxLines(prefs.on(RECENT_DOMAIN) ? 2 : 1);
            resume.setEllipsize(TextUtils.TruncateAt.END);
            addCard(page, resume, prefs.on(RECENT_DOMAIN) ? 62 : 51);
        }
    }

    private void displayWallpaper() {
        String id = profile.id;
        if (!wallpaper.exists(id)) return;
        FrameLayout container = content;
        ImageView image = new ImageView(this);
        image.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        image.setAlpha(prefs.number(WALLPAPER_OPACITY) / 100f);
        image.setScaleType(prefs.get(WALLPAPER_FIT) == 1 ? ImageView.ScaleType.FIT_CENTER : ImageView.ScaleType.CENTER_CROP);
        container.addView(image, 0, new FrameLayout.LayoutParams(-1, -1));
        imageIo.execute(() -> {
            try {
                Bitmap bitmap = wallpaper.read(id);
                runOnUiThread(() -> {
                    if (isDestroyed() || content != container) {
                        if (bitmap != null) bitmap.recycle();
                        return;
                    }
                    image.setImageBitmap(bitmap);
                });
            } catch (IOException ignored) {
                // A missing image leaves the theme color visible.
            }
        });
    }

    private LinearLayout page(String id, String heading, String subtitle) {
        layout(id);
        LinearLayout page = scroller();
        LinearLayout header = row();
        addAction(header, iconButton(R.drawable.nav_back, "Volver al navegador", view -> back()), 44);
        TextView title = label(heading, 28, ink, true);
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
        if (prefs.on(CLOSE_ALL_ACTION)) addCard(page, button("Cerrar todas", "Cerrar todas", false, this::closeAllTabs), 46);
        int columns = prefs.number(TAB_COLUMNS);
        boolean reverse = prefs.on(REVERSE_TABS);
        for (int first = 0; first < tabs.size(); first += columns) {
            LinearLayout row = row();
            for (int slot = 0; slot < columns; slot++) {
                int position = first + slot;
                int index = reverse ? tabs.size() - 1 - position : position;
                LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(0, -1, 1);
                if (slot != 0) params.setMarginStart(dp(10));
                row.addView(position < tabs.size() ? tabTile(index) : new View(this), params);
            }
            addCard(page, row, 133);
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
        if (prefs.on(TAB_ICON)) head.addView(site, new LinearLayout.LayoutParams(dp(23), dp(23)));
        head.addView(new View(this), new LinearLayout.LayoutParams(0, 1, 1));
        ImageView close = iconButton(R.drawable.nav_close, "Cerrar " + tab.title, view -> requestCloseTab(index));
        head.addView(close, new LinearLayout.LayoutParams(dp(44), dp(44)));
        card.addView(head);
        TextView host = label(tab.url.isEmpty() ? "One Browser" : Uri.parse(tab.url).getHost(), 11, muted, false);
        host.setSingleLine(true);
        host.setEllipsize(TextUtils.TruncateAt.END);
        if (prefs.on(TAB_DOMAIN)) card.addView(host);
        TextView title = label(tab.title, 15, ink, true);
        title.setMaxLines(2);
        title.setEllipsize(TextUtils.TruncateAt.END);
        card.addView(title);
        return card;
    }

    private void newTab() {
        if (tabs.size() >= prefs.number(TAB_LIMIT)) {
            note("Cierra una pestaña para abrir otra.");
            return;
        }
        tabs.add(new Tab(""));
        selected = tabs.size() - 1;
        saveTabs();
        showBrowser();
        if (prefs.on(FOCUS_NEW_TAB) && homeSearch != null) {
            homeSearch.requestFocus();
            ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).showSoftInput(homeSearch, InputMethodManager.SHOW_IMPLICIT);
        }
    }

    private void requestCloseTab(int index) {
        if (!prefs.on(CONFIRM_TAB_CLOSE)) {
            closeTab(index);
            return;
        }
        new AlertDialog.Builder(this).setTitle("¿Cerrar esta pestaña?")
            .setNegativeButton("Cancelar", null)
            .setPositiveButton("Cerrar", (dialog, button) -> closeTab(index)).show();
    }

    private void closeAllTabs() {
        new AlertDialog.Builder(this).setTitle("¿Cerrar todas las pestañas?")
            .setNegativeButton("Cancelar", null)
            .setPositiveButton("Cerrar todas", (dialog, button) -> {
                for (Tab tab : tabs) removeWeb(tab);
                tabs.clear();
                tabs.add(new Tab(""));
                selected = 0;
                saveTabs();
                showBrowser();
            }).show();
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
        if ("setup".equals(screen)) { finishSetup(false); return; }
        if ("setting-group".equals(screen)) { showAllSettings(); return; }
        if ("all-settings".equals(screen)) { showSettings(); return; }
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
        options.getMenu().add("Noticias").setOnMenuItemClickListener(item -> { showNews(); return true; });
        if (!prefs.on(HOME_SEARCH) && tabs.get(selected).url.isEmpty()) {
            options.getMenu().add("Buscar").setOnMenuItemClickListener(item -> {
                EditText query = new EditText(this);
                query.setSingleLine(true);
                query.setHint("Busca o escribe una URL");
                new AlertDialog.Builder(this).setTitle("Buscar en la web").setView(query)
                    .setNegativeButton("Cancelar", null)
                    .setPositiveButton("Buscar", (dialog, button) -> {
                        String value = query.getText().toString().trim();
                        if (!value.isEmpty()) navigate(value);
                    }).show();
                return true;
            });
        }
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
                () -> { if (safeWeb(Uri.parse(url))) open(url, !"bookmarks".equals(type) || prefs.on(BOOKMARK_TAB)); });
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
        String proposed = URLUtil.guessFileName(url, disposition, mime).replaceAll("[^\\p{L}\\p{N}._ -]", "_");
        String filename = proposed.equals(".") || proposed.equals("..") || proposed.trim().isEmpty() ? "archivo" : proposed;
        BrowserOptions options = profileOptions(profileId);
        Runnable enqueue = () -> enqueueDownload(web, profileId, uri, filename, agent, mime, options);
        if (options.on(CONFIRM_DOWNLOAD)) {
            new AlertDialog.Builder(this).setTitle("¿Descargar " + filename + "?")
                .setNegativeButton("Cancelar", null)
                .setPositiveButton("Descargar", (dialog, button) -> enqueue.run()).show();
        } else enqueue.run();
    }

    private void enqueueDownload(WebView web, String profileId, Uri uri, String filename, String agent, String mime,
            BrowserOptions options) {
        String savedName = options.on(DOWNLOAD_TIMESTAMP) ? System.currentTimeMillis() + "-" + filename : filename;
        String relativePath = options.on(DOWNLOAD_SUBDIR) ? "One Browser/" + savedName : savedName;
        try {
            DownloadManager.Request request = new DownloadManager.Request(uri)
                .setTitle(filename)
                .setAllowedOverMetered(options.on(METERED_DOWNLOAD))
                .setAllowedOverRoaming(options.on(ROAMING_DOWNLOAD))
                .setNotificationVisibility(options.on(DOWNLOAD_NOTIFICATION)
                    ? DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED : DownloadManager.Request.VISIBILITY_VISIBLE)
                .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, relativePath);
            if (mime != null) request.setMimeType(mime);
            if (agent != null) request.addRequestHeader("User-Agent", agent);
            String cookie = cookieManager(web, profileId).getCookie(uri.toString());
            if (cookie != null) request.addRequestHeader("Cookie", cookie);
            long id = getSystemService(DownloadManager.class).enqueue(request);
            if (options.on(SAVE_DOWNLOADS)) {
                JSONArray ids = data.array(profileId + ".downloads");
                ids.put(id);
                data.put(profileId + ".downloads", ids);
            }
            if (options.on(DOWNLOAD_TOAST)) note("Descarga iniciada");
        } catch (RuntimeException error) { note("No se pudo iniciar la descarga."); }
    }

    private void showDownloads() {
        LinearLayout page = page("downloads", "Descargas", profile.name);
        DownloadManager manager = getSystemService(DownloadManager.class);
        JSONArray ids = data.array(key("downloads"));
        int visible = 0;
        boolean newestFirst = prefs.on(DOWNLOAD_NEWEST);
        for (int position = 0; position < ids.length() && visible < prefs.number(DOWNLOAD_LIMIT); position++) {
            int index = newestFirst ? ids.length() - position - 1 : position;
            long id = ids.optLong(index, -1);
            if (id < 0) continue;
            try (Cursor cursor = manager.query(new DownloadManager.Query().setFilterById(id))) {
                if (cursor == null || !cursor.moveToFirst()) continue;
                String name = cursor.getString(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_TITLE));
                int status = cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
                boolean completed = status == DownloadManager.STATUS_SUCCESSFUL;
                boolean failed = status == DownloadManager.STATUS_FAILED;
                if (prefs.on(DOWNLOAD_ACTIVE) && (completed || failed)) continue;
                String state = completed ? "Completada" : failed ? "Fallida" : "En curso";
                String text = prefs.on(DOWNLOAD_STATUS) ? name + " · " + state : name;
                addCard(page, button(text, "Abrir " + name, false, () -> {
                    Uri uri = manager.getUriForDownloadedFile(id);
                    if (uri == null) { showDownloads(); return; }
                    displayFile(uri, manager.getMimeTypeForDownloadedFile(id));
                }), 54);
                visible++;
            }
        }
        if (visible == 0) page.addView(label(prefs.on(DOWNLOAD_ACTIVE)
            ? "No hay descargas en curso." : "Las descargas de este perfil aparecerán aquí.", 15, muted, false));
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
        if (request == 52 && result == RESULT_OK) {
            if (setupDraft != null) showSetup(false);
            else if ("settings".equals(screen)) showSettings();
        }
        if (request == PICK_WALLPAPER || request == PICK_AVATAR) {
            String id = imageProfile;
            imageProfile = null;
            if (id != null && result == RESULT_OK && value != null && value.getData() != null) {
                saveProfileImage(id, value.getData(), request == PICK_AVATAR);
            }
        }
    }

    private FrameLayout profilePortrait(MobileData.Profile entry) {
        FrameLayout portrait = new FrameLayout(this);
        GradientDrawable circle = new GradientDrawable();
        circle.setShape(GradientDrawable.OVAL);
        circle.setColor(surfaceColor);
        circle.setStroke(dp(1), border);
        portrait.setBackground(circle);
        portrait.setClipToOutline(true);
        TextView monogram = label(initial(entry.name), 15, ink, true);
        monogram.setGravity(Gravity.CENTER);
        monogram.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        portrait.addView(monogram, new FrameLayout.LayoutParams(-1, -1));
        if (avatar.exists(entry.id)) {
            ImageView image = new ImageView(this);
            image.setScaleType(ImageView.ScaleType.CENTER_CROP);
            portrait.addView(image, new FrameLayout.LayoutParams(-1, -1));
            imageIo.execute(() -> {
                try {
                    Bitmap bitmap = avatar.read(entry.id);
                    if (bitmap == null) return;
                    runOnUiThread(() -> {
                        if (isDestroyed() || !portrait.isAttachedToWindow()) { bitmap.recycle(); return; }
                        image.setImageBitmap(bitmap);
                    });
                } catch (IOException ignored) {
                    // The initial stays visible if the photo is missing.
                }
            });
        }
        return portrait;
    }

    private void showProfiles() {
        LinearLayout page = page("profiles", "Perfiles", "Tus pestañas, marcadores y sesiones en perfiles separados.");
        String id = profile.id;
        boolean hasPhoto = avatar.exists(id);
        LinearLayout photoActions = row();
        String photoLabel = hasPhoto ? "Cambiar foto" : "Añadir foto";
        addAction(photoActions, button(photoLabel, photoLabel, false, () -> pickProfileImage(PICK_AVATAR)), 0);
        if (hasPhoto) addAction(photoActions, button("Quitar foto", "Quitar foto", false, () -> {
            imageIo.execute(() -> {
                avatar.delete(id);
                runOnUiThread(() -> refreshProfileImage(id, true));
            });
        }), 0);
        addCard(page, photoActions, 48);
        if (profilesSupported) addCard(page, button("+ Crear perfil", "Crear perfil", true, () -> editProfile(null)), 48);
        else page.addView(label("Actualiza Android System WebView para añadir perfiles.", 14, muted, false));
        for (MobileData.Profile entry : data.profiles()) {
            if (!profilesSupported && !entry.id.equals(MobileData.DEFAULT)) continue;
            LinearLayout item = row();
            boolean current = entry.id.equals(profile.id);
            addAction(item, profilePortrait(entry), 44);
            addAction(item, button(entry.name,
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
            prefs = profileOptions(profile.id);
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
                    imageIo.execute(() -> { wallpaper.delete(entry.id); avatar.delete(entry.id); });
                    showProfiles();
                } catch (IllegalStateException error) { note("Cierra One Browser y vuelve a intentarlo."); }
            }).show();
    }

    private void showSettings() {
        LinearLayout page = page("settings", "Ajustes", "One Browser · " + getPackageInfoVersion());
        addCard(page, button("Apariencia · " + THEMES[data.themeChoice()], "Apariencia", false, this::chooseTheme), 50);
        wallpaperControls(page);
        addCard(page, button("Todos los ajustes", "Todos los ajustes", false, this::showAllSettings), 50);
        addCard(page, button("Asistente de configuración", "Asistente de configuración", false, () -> showSetup(true)), 50);
        addDefaultBrowserChoice(page);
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

    private void addDefaultBrowserChoice(LinearLayout page) {
        RoleManager roles = getSystemService(RoleManager.class);
        if (roles.isRoleAvailable(RoleManager.ROLE_BROWSER)) {
            boolean current = roles.isRoleHeld(RoleManager.ROLE_BROWSER);
            addCard(page, button(current ? "Navegador predeterminado ✓" : "Elegir navegador predeterminado",
                "Navegador predeterminado", true,
                () -> { if (!roles.isRoleHeld(RoleManager.ROLE_BROWSER)) startActivityForResult(roles.createRequestRoleIntent(RoleManager.ROLE_BROWSER), 52); }), 54);
        }
    }

    private void showSetup(boolean manual) {
        if (setupDraft == null) {
            setupDraft = new Bundle();
            setupDraft.putBoolean("manual", manual);
            setupDraft.putInt("theme", data.themeChoice());
            setupDraft.putInt(SEARCH_ENGINE.name(), prefs.get(SEARCH_ENGINE));
            for (BrowserOptions.Option option : SETUP_TOGGLES) setupDraft.putInt(option.name(), prefs.get(option));
        }
        layout("setup");
        LinearLayout page = scroller();
        ImageView mark = new ImageView(this);
        mark.setImageResource(R.drawable.brand);
        LinearLayout.LayoutParams markSize = new LinearLayout.LayoutParams(dp(64), dp(64));
        markSize.gravity = Gravity.CENTER_HORIZONTAL;
        markSize.topMargin = dp(8);
        page.addView(mark, markSize);
        TextView title = label("Te damos la bienvenida a One Browser", 26, ink, true);
        title.setGravity(Gravity.CENTER);
        title.setPadding(0, dp(12), 0, dp(5));
        page.addView(title);
        TextView subtitle = label("Elige tus preferencias para empezar a navegar.", 14, muted, false);
        subtitle.setGravity(Gravity.CENTER);
        subtitle.setPadding(0, 0, 0, dp(12));
        page.addView(subtitle);
        setupChoice(page, "Tema", "theme", THEMES);
        setupChoice(page, SEARCH_ENGINE.title, SEARCH_ENGINE.name(), SEARCH_ENGINE.labels);
        for (BrowserOptions.Option option : SETUP_TOGGLES) {
            Switch toggle = new Switch(this);
            toggle.setText(option.title);
            toggle.setTextColor(ink);
            toggle.setTextSize(15 * prefs.number(UI_TEXT) / 100f);
            toggle.setPadding(dp(13), 0, dp(13), 0);
            toggle.setBackground(surface(surfaceColor, 14, border));
            toggle.setChecked(setupDraft.getInt(option.name()) == 1);
            toggle.setOnCheckedChangeListener((view, checked) -> setupDraft.putInt(option.name(), checked ? 1 : 0));
            addCard(page, toggle, 50);
        }
        addDefaultBrowserChoice(page);
        LinearLayout actions = row();
        addAction(actions, button("Omitir", "Omitir", false, () -> finishSetup(false)), 0);
        addAction(actions, button("Guardar y empezar", "Guardar y empezar", true, () -> finishSetup(true)), 0);
        dock.addView(actions);
    }

    private void setupChoice(LinearLayout page, String title, String key, String[] choices) {
        int selectedChoice = setupDraft.getInt(key);
        Button choice = button(title + " · " + choices[selectedChoice], title, false, () ->
            new AlertDialog.Builder(this).setTitle(title)
                .setSingleChoiceItems(choices, setupDraft.getInt(key), (dialog, selectedValue) -> {
                    setupDraft.putInt(key, selectedValue);
                    dialog.dismiss();
                    showSetup(false);
                }).setNegativeButton("Cancelar", null).show());
        choice.setGravity(Gravity.CENTER_VERTICAL | Gravity.START);
        choice.setPadding(dp(13), 0, dp(13), 0);
        addCard(page, choice, 50);
    }

    private void finishSetup(boolean apply) {
        if (setupDraft == null) return;
        SharedPreferences.Editor edit = data.preferences.edit().putBoolean(SETUP_DONE, true);
        if (apply) {
            edit.putInt("theme", setupDraft.getInt("theme"));
            prefs.set(edit, SEARCH_ENGINE, setupDraft.getInt(SEARCH_ENGINE.name()));
            for (BrowserOptions.Option option : SETUP_TOGGLES) prefs.set(edit, option, setupDraft.getInt(option.name()));
        }
        edit.apply();
        boolean manual = setupDraft.getBoolean("manual");
        setupDraft = null;
        dark = data.usesDarkTheme(getResources().getConfiguration());
        setTheme(dark ? R.style.OneTheme : R.style.OneLightTheme);
        applyPalette();
        if (setupLink != null) {
            Uri uri = Uri.parse(setupLink);
            setupLink = null;
            open(webAddress(uri), prefs.on(EXTERNAL_TAB));
        } else if (manual) showSettings();
        else showBrowser();
    }

    private void wallpaperControls(LinearLayout page) {
        addCard(page, button("Fondo de Inicio", "Fondo de Inicio", false, () -> pickProfileImage(PICK_WALLPAPER)), 50);
        if (wallpaper.exists(profile.id)) addCard(page, button("Quitar fondo de Inicio", "Quitar fondo de Inicio", false, () -> {
            String id = profile.id;
            imageIo.execute(() -> {
                wallpaper.delete(id);
                runOnUiThread(() -> refreshProfileImage(id, false));
            });
        }), 48);
    }

    private void pickProfileImage(int request) {
        Intent picker = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        picker.setType("image/*");
        picker.addCategory(Intent.CATEGORY_OPENABLE);
        imageProfile = profile.id;
        try {
            startActivityForResult(picker, request);
        } catch (android.content.ActivityNotFoundException unavailable) {
            imageProfile = null;
            note("No hay un selector de imágenes disponible.");
        }
    }

    private void saveProfileImage(String id, Uri uri, boolean photo) {
        imageIo.execute(() -> {
            try {
                (photo ? avatar : wallpaper).save(id, uri);
                runOnUiThread(() -> {
                    if (isDestroyed()) return;
                    refreshProfileImage(id, photo);
                    note(photo ? "Foto de perfil guardada" : "Fondo de Inicio guardado");
                });
            } catch (IOException | RuntimeException error) {
                runOnUiThread(() -> { if (!isDestroyed()) note("No se pudo cargar la imagen."); });
            }
        });
    }

    private void refreshProfileImage(String id, boolean photo) {
        if (isDestroyed() || !profile.id.equals(id)) return;
        if (photo && "profiles".equals(screen)) showProfiles();
        else if (!photo && "settings".equals(screen)) showSettings();
        else if ("browser".equals(screen) && tabs.get(selected).url.isEmpty()) showBrowser();
    }

    private boolean available(BrowserOptions.Option option) {
        return option != DARK_PAGES || WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING);
    }

    private void showAllSettings() {
        int count = 0;
        for (BrowserOptions.Option option : values()) if (available(option)) count++;
        LinearLayout page = page("all-settings", "Todos los ajustes", count + " ajustes · " + profile.name);
        for (BrowserOptions.Group group : BrowserOptions.Group.values()) {
            addCard(page, button(group.label, group.label, false, () -> showPreferenceGroup(group)), 54);
        }
    }

    private void showPreferenceGroup(BrowserOptions.Group group) {
        LinearLayout page = page("setting-group", group.label, profile.name);
        for (BrowserOptions.Option option : values()) {
            if (option.group != group || !available(option)) continue;
            if (option.toggle) {
                Switch toggle = new Switch(this);
                toggle.setText(option.title);
                toggle.setTextColor(ink);
                toggle.setTextSize(15 * prefs.number(UI_TEXT) / 100f);
                toggle.setPadding(dp(13), 0, dp(13), 0);
                toggle.setMinHeight(dp(56));
                toggle.setBackground(surface(surfaceColor, 14, border));
                toggle.setChecked(prefs.on(option));
                toggle.setOnCheckedChangeListener((view, checked) -> changePreference(group, option, checked ? 1 : 0));
                LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-1, -2);
                params.topMargin = dp(8);
                page.addView(toggle, params);
            } else {
                Button choice = button(option.title + "\n" + prefs.label(option), option.title, false, () ->
                    new AlertDialog.Builder(this).setTitle(option.title)
                        .setSingleChoiceItems(option.labels, prefs.get(option), (dialog, value) -> {
                            dialog.dismiss();
                            changePreference(group, option, value);
                        }).setNegativeButton("Cancelar", null).show());
                choice.setGravity(Gravity.CENTER_VERTICAL | Gravity.START);
                choice.setPadding(dp(13), dp(10), dp(13), dp(10));
                choice.setMinHeight(dp(60));
                LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-1, -2);
                params.topMargin = dp(8);
                page.addView(choice, params);
            }
        }
    }

    private void changePreference(BrowserOptions.Group group, BrowserOptions.Option option, int value) {
        prefs.set(option, value);
        switch (group) {
            case READING:
            case PRIVACY:
            case WEB:
                for (Tab tab : tabs) if (tab.web != null) applyWebOptions(tab.web);
                break;
            default:
                break;
        }
        if (!option.toggle || option == STRONG_CONTRAST || option == SQUARE_CORNERS) {
            int offset = pageScroll.getScrollY();
            showPreferenceGroup(group);
            ScrollView refreshed = pageScroll;
            refreshed.post(() -> refreshed.scrollTo(0, offset));
        }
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
        return packageInfo().versionName;
    }

    private PackageInfo packageInfo() {
        try {
            return getPackageManager().getPackageInfo(getPackageName(), 0);
        } catch (android.content.pm.PackageManager.NameNotFoundException impossible) {
            throw new IllegalStateException(impossible);
        }
    }

    private String initial(String name) { return name.substring(0, 1).toUpperCase(Locale.ROOT); }

    private void note(String text) { Toast.makeText(this, text, Toast.LENGTH_SHORT).show(); }

    @Override protected void onStart() {
        super.onStart();
        newsClock.post(newsTick);
    }

    @Override protected void onStop() {
        newsClock.removeCallbacks(newsTick);
        super.onStop();
    }

    @Override protected void onDestroy() {
        for (Tab tab : tabs) removeWeb(tab);
        imageIo.shutdown();
        newsIo.shutdown();
        super.onDestroy();
    }
}
