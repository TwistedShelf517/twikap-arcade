package com.twikap.arcade;

import android.app.NotificationManager;
import android.content.pm.ActivityInfo;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.UpdateAvailability;

// Pont entre les notifications natives et l'appli (décrocher, ouvrir une discussion, clé de réponse)
@CapacitorPlugin(name = "TwikapNative")
public class TwikapNativePlugin extends Plugin {
    static JSObject pending = null;
    static TwikapNativePlugin inst = null;

    @Override
    public void load() { inst = this; }

    static void deliver(Intent i) {
        if (i == null) return;
        String a = i.getStringExtra("twk_action");
        if (a == null) return;
        JSObject o = new JSObject();
        o.put("action", a);
        o.put("from", i.getStringExtra("twk_from"));
        o.put("callId", i.getStringExtra("twk_call"));
        o.put("t", System.currentTimeMillis());
        i.removeExtra("twk_action");
        pending = o;
        if (inst != null) inst.notifyListeners("action", o, true);
    }

    // Qui a installé l'appli ? (com.android.vending = Google Play, com.amazon.venezia = Amazon Appstore)
    @PluginMethod
    @SuppressWarnings("deprecation")
    public void installer(PluginCall call) {
        JSObject o = new JSObject();
        String src = null;
        try {
            String pkg = getContext().getPackageName();
            if (Build.VERSION.SDK_INT >= 30) src = getContext().getPackageManager().getInstallSourceInfo(pkg).getInstallingPackageName();
            else src = getContext().getPackageManager().getInstallerPackageName(pkg);
        } catch (Exception e) { src = null; }
        o.put("pkg", src == null ? "" : src);
        call.resolve(o);
    }

    // Le Play Store a-t-il une version plus récente pour ce téléphone ? Si oui, Google affiche sa mise à jour plein écran (téléchargement, installation, relance)
    @PluginMethod
    public void majPlay(PluginCall call) {
        AppUpdateManager m = AppUpdateManagerFactory.create(getContext());
        m.getAppUpdateInfo().addOnSuccessListener(i -> {
            int a = i.updateAvailability();
            boolean dispo = (a == UpdateAvailability.UPDATE_AVAILABLE || a == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS) && i.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE);
            try {
                if (dispo) m.startUpdateFlowForResult(i, getActivity(), AppUpdateOptions.newBuilder(AppUpdateType.IMMEDIATE).build(), 4242);
                JSObject o = new JSObject();
                o.put("value", dispo);
                call.resolve(o);
            } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
        }).addOnFailureListener(e -> call.reject(String.valueOf(e.getMessage())));
    }

    // L'autre appli TWIKAP (Arcade ou TwikapMaster) : est-elle installée ? Avec « ouvrir » : la lance
    @PluginMethod
    public void autreAppli(PluginCall call) {
        String autre = getContext().getPackageName().endsWith(".master") ? "com.twikap.arcade" : "com.twikap.master";
        Intent i = getContext().getPackageManager().getLaunchIntentForPackage(autre);
        if (i != null && Boolean.TRUE.equals(call.getBoolean("ouvrir", false))) getContext().startActivity(i);
        JSObject o = new JSObject();
        o.put("value", i != null);
        call.resolve(o);
    }

    @PluginMethod
    public void getPendingAction(PluginCall call) {
        JSObject o = pending != null ? pending : new JSObject();
        pending = null;
        call.resolve(o);
    }

    @PluginMethod
    public void setReplyKey(PluginCall call) {
        Notif.prefs(getContext()).edit().putString("key", call.getString("key", "")).putString("url", call.getString("url", "")).apply();
        // langue de l'appli, pour les textes des notifications (absente des anciennes versions du contenu)
        String lang = call.getString("lang", "");
        if (lang != null && !lang.isEmpty()) Notif.prefs(getContext()).edit().putString("lang", lang).apply();
        call.resolve();
    }

    @PluginMethod
    public void cancelCall(PluginCall call) {
        Notif.cancelCall(getContext(), call.getString("callId", ""));
        call.resolve();
    }

    @PluginMethod
    public void clearLock(PluginCall call) {
        if (getActivity() != null && Build.VERSION.SDK_INT >= 27) getActivity().runOnUiThread(() -> { getActivity().setShowWhenLocked(false); getActivity().setTurnScreenOn(false); });
        call.resolve();
    }

    // Ouvre les réglages Android d'un canal (choisir la sonnerie depuis n'importe quel son du téléphone)
    @PluginMethod
    public void openChannel(PluginCall call) {
        try {
            Notif.channels(getContext());
            Intent i;
            if (Build.VERSION.SDK_INT >= 26) {
                i = new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS)
                    .putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName())
                    .putExtra(Settings.EXTRA_CHANNEL_ID, call.getString("id", "ring2"));
            } else {
                i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()));
            }
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        } catch (Exception e) { /* rien */ }
        call.resolve();
    }

    // Partage d'une image fabriquée par l'appli (record à partager) : fichier dans le cache, puis menu de partage d'Android
    @PluginMethod
    public void shareImage(PluginCall call) {
        String data = call.getString("data", "");
        if (data == null || data.isEmpty() || getActivity() == null) { call.reject("image"); return; }
        try {
            java.io.File dir = new java.io.File(getContext().getCacheDir(), "partage");
            dir.mkdirs();
            java.io.File f = new java.io.File(dir, "twikap.jpg");
            try (java.io.FileOutputStream out = new java.io.FileOutputStream(f)) { out.write(android.util.Base64.decode(data, android.util.Base64.DEFAULT)); }
            Uri uri = androidx.core.content.FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("image/jpeg");
            i.putExtra(Intent.EXTRA_STREAM, uri);
            i.putExtra(Intent.EXTRA_TEXT, call.getString("text", ""));
            i.setClipData(android.content.ClipData.newRawUri("", uri));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(Intent.createChooser(i, call.getString("title", "TWIKAP Arcade")));
            call.resolve();
        } catch (Exception e) { call.reject("partage"); }
    }

    @PluginMethod
    public void canFullScreen(PluginCall call) {
        boolean ok = true;
        if (Build.VERSION.SDK_INT >= 34) ok = getContext().getSystemService(NotificationManager.class).canUseFullScreenIntent();
        JSObject r = new JSObject();
        r.put("value", ok);
        call.resolve(r);
    }

    @PluginMethod
    public void openFullScreenSettings(PluginCall call) {
        try {
            Intent i = Build.VERSION.SDK_INT >= 34
                ? new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:" + getContext().getPackageName()))
                : new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        } catch (Exception e) { /* rien */ }
        call.resolve();
    }

    // Mode jeu : plein écran (barres système cachées) et paysage forcé si demandé
    @PluginMethod
    public void gameMode(PluginCall call) {
        final boolean on = call.getBoolean("on", false), land = call.getBoolean("landscape", false);
        if (getActivity() == null) { call.resolve(); return; }
        getActivity().runOnUiThread(() -> {
            try {
                android.view.Window w = getActivity().getWindow();
                WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
                if (on) {
                    getActivity().setRequestedOrientation(land ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
                    c.hide(WindowInsetsCompat.Type.systemBars());
                    c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                    w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    if (Build.VERSION.SDK_INT >= 28) { WindowManager.LayoutParams lp = w.getAttributes(); lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES; w.setAttributes(lp); }
                } else {
                    getActivity().setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
                    c.show(WindowInsetsCompat.Type.systemBars());
                    w.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            } catch (Exception e) { /* rien */ }
            call.resolve();
        });
    }
}
