package com.twikap.arcade;

import android.app.NotificationManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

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

    @PluginMethod
    public void getPendingAction(PluginCall call) {
        JSObject o = pending != null ? pending : new JSObject();
        pending = null;
        call.resolve(o);
    }

    @PluginMethod
    public void setReplyKey(PluginCall call) {
        Notif.prefs(getContext()).edit().putString("key", call.getString("key", "")).putString("url", call.getString("url", "")).apply();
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
}
