package com.ione.onebrowser;

import android.app.Activity;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.pdf.PdfRenderer;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;
import android.view.Gravity;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class PdfActivity extends Activity {
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private PdfRenderer renderer;
    private ImageView image;
    private TextView index;
    private Button previous;
    private Button next;
    private int number;
    private int pages;

    @Override public void onCreate(Bundle state) {
        boolean dark = new MobileData(this).usesDarkTheme(getResources().getConfiguration());
        setTheme(dark ? R.style.OneTheme : R.style.OneLightTheme);
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(dark ? 0xff0a0a0a : Color.WHITE);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            return insets;
        });
        int lightBars = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
        WindowInsetsController bars = getWindow().getDecorView().getWindowInsetsController();
        if (bars != null) bars.setSystemBarsAppearance(dark ? 0 : lightBars, lightBars);
        LinearLayout toolbar = new LinearLayout(this);
        toolbar.setGravity(Gravity.CENTER_VERTICAL);
        Button close = new Button(this);
        close.setText("Cerrar");
        close.setOnClickListener(v -> finish());
        toolbar.addView(close);
        previous = new Button(this);
        previous.setText("‹");
        previous.setContentDescription("Página anterior");
        previous.setOnClickListener(v -> draw(number - 1));
        toolbar.addView(previous);
        index = new TextView(this);
        index.setGravity(Gravity.CENTER);
        index.setText("Abriendo PDF…");
        toolbar.addView(index, new LinearLayout.LayoutParams(0, -2, 1));
        next = new Button(this);
        next.setText("›");
        next.setContentDescription("Página siguiente");
        next.setOnClickListener(v -> draw(number + 1));
        toolbar.addView(next);
        root.addView(toolbar);
        image = new ImageView(this);
        image.setAdjustViewBounds(true);
        ScrollView scroll = new ScrollView(this);
        scroll.addView(image);
        root.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1));
        setContentView(root);
        root.requestApplyInsets();
        previous.setEnabled(false);
        next.setEnabled(false);
        worker.execute(() -> {
            try {
                ParcelFileDescriptor file = getContentResolver().openFileDescriptor(getIntent().getData(), "r");
                try { renderer = new PdfRenderer(file); }
                catch (Exception failure) { if (file != null) file.close(); throw failure; }
                pages = renderer.getPageCount();
                drawPage(0);
            } catch (Exception error) { failed(); }
        });
    }

    private void draw(int target) {
        if (target < 0 || target >= pages) return;
        previous.setEnabled(false);
        next.setEnabled(false);
        worker.execute(() -> drawPage(target));
    }

    private void drawPage(int target) {
        try (PdfRenderer.Page page = renderer.openPage(target)) {
            double ratio = Math.min(1.75, 1400d / Math.max(page.getWidth(), page.getHeight()));
            Bitmap bitmap = Bitmap.createBitmap(Math.max(1, (int) (page.getWidth() * ratio)),
                Math.max(1, (int) (page.getHeight() * ratio)), Bitmap.Config.ARGB_8888);
            bitmap.eraseColor(Color.WHITE);
            page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) return;
                number = target;
                image.setImageBitmap(bitmap);
                index.setText((number + 1) + " / " + pages);
                previous.setEnabled(number > 0);
                next.setEnabled(number + 1 < pages);
            });
        } catch (Exception error) { failed(); }
    }

    private void failed() {
        runOnUiThread(() -> {
            if (isFinishing() || isDestroyed()) return;
            Toast.makeText(this, "No se pudo abrir el documento PDF.", Toast.LENGTH_SHORT).show();
            finish();
        });
    }

    @Override public void onDestroy() {
        worker.execute(() -> { if (renderer != null) renderer.close(); });
        worker.shutdown();
        super.onDestroy();
    }
}
