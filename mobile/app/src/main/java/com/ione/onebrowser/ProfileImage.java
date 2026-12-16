package com.ione.onebrowser;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.ImageDecoder;
import android.net.Uri;
import android.util.AtomicFile;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;

final class ProfileImage {
    private final Context context;
    private final String prefix;
    private final int maximumSize;

    ProfileImage(Context context, String prefix, int maximumSize) {
        this.context = context.getApplicationContext();
        this.prefix = prefix;
        this.maximumSize = maximumSize;
    }

    private AtomicFile file(String profileId) {
        return new AtomicFile(new File(context.getFilesDir(), prefix + profileId + ".jpg"));
    }

    boolean exists(String profileId) {
        return file(profileId).getBaseFile().isFile();
    }

    Bitmap read(String profileId) throws IOException {
        try (FileInputStream input = file(profileId).openRead()) {
            return BitmapFactory.decodeStream(input);
        }
    }

    void save(String profileId, Uri uri) throws IOException {
        Bitmap image = ImageDecoder.decodeBitmap(ImageDecoder.createSource(context.getContentResolver(), uri),
            (decoder, info, source) -> {
                int width = info.getSize().getWidth();
                int height = info.getSize().getHeight();
                double scale = Math.min(1, (double) maximumSize / Math.max(width, height));
                decoder.setTargetSize(Math.max(1, (int) (width * scale)), Math.max(1, (int) (height * scale)));
                decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
            });
        try {
            AtomicFile destination = file(profileId);
            FileOutputStream output = destination.startWrite();
            try {
                if (!image.compress(Bitmap.CompressFormat.JPEG, 88, output)) throw new IOException("No se pudo guardar la imagen");
                destination.finishWrite(output);
            } catch (IOException | RuntimeException error) {
                destination.failWrite(output);
                throw error;
            }
        } finally {
            image.recycle();
        }
    }

    void delete(String profileId) {
        file(profileId).delete();
    }
}
