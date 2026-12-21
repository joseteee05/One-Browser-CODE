package com.ione.onebrowser;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.util.Xml;

import org.xmlpull.v1.XmlPullParser;
import org.xmlpull.v1.XmlPullParserException;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;

final class NewsFeed {
    static final String HOME = "https://news.google.com/?hl=es&gl=ES&ceid=ES:es";
    private static final String RSS = "https://news.google.com/rss?hl=es&gl=ES&ceid=ES:es";
    private static final String COVER_RSS = "https://e00-elmundo.uecdn.es/elmundo/rss/portada.xml";
    private static final String MEDIA_RSS = "http://search.yahoo.com/mrss/";
    private static final int MAX_BYTES = 512 * 1024;
    static final long REFRESH_MS = 30 * 60 * 1000L;
    static final long RETRY_MS = 5 * 60 * 1000L;

    static final class Story {
        final String title, source, url;
        final Bitmap photo;

        Story(String title, String source, String url) {
            this(title, source, url, null);
        }

        Story(String title, String source, String url, Bitmap photo) {
            this.title = title;
            this.source = source;
            this.url = url;
            this.photo = photo;
        }
    }

    private NewsFeed() {}

    static List<Story> load() throws IOException, XmlPullParserException {
        return parse(new ByteArrayInputStream(download(RSS, MAX_BYTES, false)));
    }

    static List<Story> loadCovers() throws IOException, XmlPullParserException {
        XmlPullParser xml = Xml.newPullParser();
        xml.setFeature(XmlPullParser.FEATURE_PROCESS_DOCDECL, false);
        xml.setFeature(XmlPullParser.FEATURE_PROCESS_NAMESPACES, true);
        xml.setInput(new ByteArrayInputStream(download(COVER_RSS, MAX_BYTES, false)), "UTF-8");
        int depth = -1;
        String title = "", link = "", image = "";
        List<Story> covers = new ArrayList<>();
        HashSet<String> seen = new HashSet<>();
        for (int event = xml.next(); event != XmlPullParser.END_DOCUMENT; event = xml.next()) {
            if (event == XmlPullParser.START_TAG) {
                if (depth < 0 && "item".equals(xml.getName())) {
                    depth = xml.getDepth();
                    title = link = image = "";
                } else if (depth >= 0 && xml.getDepth() == depth + 1) {
                    String namespace = xml.getNamespace();
                    if (XmlPullParser.NO_NAMESPACE.equals(namespace)) {
                        if ("title".equals(xml.getName())) title = xml.nextText().trim();
                        else if ("link".equals(xml.getName())) link = xml.nextText().trim();
                    } else if (MEDIA_RSS.equals(namespace) && "thumbnail".equals(xml.getName())) {
                        image = xml.getAttributeValue(null, "url");
                    }
                }
            } else if (event == XmlPullParser.END_TAG && xml.getDepth() == depth) {
                depth = -1;
                if (title.isEmpty() || !publicLink(link, "www.elmundo.es", "/") ||
                        !publicLink(image, "e00-elmundo.uecdn.es", "/assets/multimedia/imagenes/") || !seen.add(link)) continue;
                try {
                    Bitmap bitmap = coverPhoto(image);
                    if (bitmap != null) covers.add(new Story(title, "El Mundo", link, bitmap));
                } catch (IOException unavailable) { /* Another item can provide the cover. */ }
                if (seen.size() == 3) break;
            }
        }
        if (covers.isEmpty()) throw new IOException("Feed sin fotos de portada");
        return covers;
    }

    private static Bitmap coverPhoto(String image) throws IOException {
        byte[] bytes = download(image, 128 * 1024, true);
        BitmapFactory.Options size = new BitmapFactory.Options();
        size.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(bytes, 0, bytes.length, size);
        if (size.outWidth <= 0 || size.outHeight <= 0 || (long) size.outWidth * size.outHeight > 1600000) return null;
        return BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
    }

    private static byte[] download(String url, int limit, boolean jpeg) throws IOException {
        HttpURLConnection connection = (HttpURLConnection) new URL(url).openConnection();
        connection.setConnectTimeout(7000);
        connection.setReadTimeout(7000);
        connection.setInstanceFollowRedirects(false);
        try {
            if (connection.getResponseCode() != HttpURLConnection.HTTP_OK) throw new IOException("Feed no disponible");
            if (jpeg && (connection.getContentType() == null || !connection.getContentType().startsWith("image/jpeg"))) {
                throw new IOException("Imagen de portada no válida");
            }
            try (InputStream input = connection.getInputStream()) {
                ByteArrayOutputStream data = new ByteArrayOutputStream();
                byte[] chunk = new byte[8192];
                int size;
                while ((size = input.read(chunk)) != -1) {
                    if (data.size() + size > limit) throw new IOException("Feed demasiado grande");
                    data.write(chunk, 0, size);
                }
                return data.toByteArray();
            }
        } finally {
            connection.disconnect();
        }
    }

    private static List<Story> parse(InputStream input) throws XmlPullParserException, IOException {
        XmlPullParser xml = Xml.newPullParser();
        xml.setFeature(XmlPullParser.FEATURE_PROCESS_DOCDECL, false);
        xml.setFeature(XmlPullParser.FEATURE_PROCESS_NAMESPACES, true);
        xml.setInput(input, "UTF-8");
        List<Story> stories = new ArrayList<>();
        HashSet<String> seen = new HashSet<>();
        int depth = -1;
        String title = "", source = "", url = "";
        for (int event = xml.next(); event != XmlPullParser.END_DOCUMENT; event = xml.next()) {
            if (event == XmlPullParser.START_TAG) {
                if (depth < 0 && "item".equals(xml.getName())) {
                    depth = xml.getDepth();
                    title = source = url = "";
                } else if (depth >= 0 && xml.getDepth() == depth + 1) {
                    switch (xml.getName()) {
                        case "title": title = xml.nextText().trim(); break;
                        case "source": source = xml.nextText().trim(); break;
                        case "link": url = xml.nextText().trim(); break;
                        default: break;
                    }
                }
            } else if (event == XmlPullParser.END_TAG && xml.getDepth() == depth) {
                depth = -1;
                if (title.isEmpty() || source.isEmpty() || !publicLink(url, "news.google.com", "/rss/articles/") || !seen.add(url)) continue;
                String suffix = " - " + source;
                if (title.endsWith(suffix)) title = title.substring(0, title.length() - suffix.length());
                stories.add(new Story(title, source, url));
                if (stories.size() == 16) return stories;
            }
        }
        if (stories.isEmpty()) throw new IOException("Feed sin titulares");
        return stories;
    }

    private static boolean publicLink(String url, String host, String prefix) {
        if (url == null || url.isEmpty()) return false;
        Uri uri = Uri.parse(url);
        String path = uri.getPath();
        return "https".equals(uri.getScheme()) && host.equals(uri.getEncodedAuthority()) && path != null && path.startsWith(prefix);
    }
}
