package com.twikap.arcade;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.MessageDigest;
import java.util.Locale;
import java.net.HttpURLConnection;
import java.net.URL;

// Télécharge le nouvel APK depuis le site et lance l'installeur Android, directement depuis l'appli
@CapacitorPlugin(name = "ApkUpdater")
public class ApkUpdaterPlugin extends Plugin {

    private boolean allowed() {
        return Build.VERSION.SDK_INT < 26 || getContext().getPackageManager().canRequestPackageInstalls();
    }

    @PluginMethod
    public void canInstall(PluginCall call) {
        JSObject r = new JSObject();
        r.put("allowed", allowed());
        call.resolve(r);
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }

    @PluginMethod
    public void install(PluginCall call) {
        String url = call.getString("url");
        String expectedSha256 = call.getString("sha256");
        if (url == null) { call.reject("URL manquante"); return; }
        if (expectedSha256 == null || !expectedSha256.matches("(?i)[0-9a-f]{64}")) {
            call.reject("Empreinte APK manquante ou invalide");
            return;
        }
        Uri source = Uri.parse(url);
        if (!"https".equalsIgnoreCase(source.getScheme())
                || !"twistedshelf517.github.io".equalsIgnoreCase(source.getHost())
                || !"/twikap-arcade/twikap-arcade.apk".equals(source.getPath())) {
            call.reject("Source APK non autorisée");
            return;
        }
        if (!allowed()) {
            JSObject r = new JSObject();
            r.put("needsPermission", true);
            call.resolve(r);
            return;
        }
        new Thread(() -> {
            try {
                File f = new File(getContext().getCacheDir(), "twikap-update.apk");
                HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                c.setInstanceFollowRedirects(true);
                c.connect();
                URL finalUrl = c.getURL();
                if (!"https".equalsIgnoreCase(finalUrl.getProtocol())
                        || !"twistedshelf517.github.io".equalsIgnoreCase(finalUrl.getHost())
                        || !"/twikap-arcade/twikap-arcade.apk".equals(finalUrl.getPath())) {
                    throw new IOException("Redirection APK non autorisée");
                }
                if (c.getResponseCode() >= 400) throw new IOException("HTTP " + c.getResponseCode());
                int total = c.getContentLength();
                long done = 0;
                int last = -1;
                byte[] buf = new byte[65536];
                MessageDigest digest = MessageDigest.getInstance("SHA-256");
                try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(f)) {
                    int n;
                    while ((n = in.read(buf)) > 0) {
                        digest.update(buf, 0, n);
                        out.write(buf, 0, n);
                        done += n;
                        if (total > 0) {
                            int pct = (int) (done * 100 / total);
                            if (pct != last) {
                                last = pct;
                                JSObject p = new JSObject();
                                p.put("percent", pct);
                                notifyListeners("progress", p);
                            }
                        }
                    }
                }
                StringBuilder actualHash = new StringBuilder();
                for (byte b : digest.digest()) actualHash.append(String.format(Locale.US, "%02x", b & 0xff));
                if (!actualHash.toString().equalsIgnoreCase(expectedSha256)) {
                    // Ne jamais laisser un fichier refusé être réutilisé par une tentative ultérieure.
                    f.delete();
                    throw new IOException("Empreinte SHA-256 APK incorrecte");
                }
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(uri, "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
                JSObject r = new JSObject();
                r.put("started", true);
                call.resolve(r);
            } catch (Exception e) {
                call.reject("Téléchargement impossible : " + e.getMessage());
            }
        }).start();
    }
}
