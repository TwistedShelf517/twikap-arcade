package com.twikap.arcade;

import android.app.ActivityManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.app.Person;
import androidx.core.app.RemoteInput;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// Notifications natives : appel entrant (comme un vrai appel) et messages avec « Répondre »
public class Notif {
    static final String CH_RING = "ring2", CH_MSG = "msgs2", CH_SOCIAL = "social2";
    static final Map<String, List<String[]>> history = new HashMap<>();

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("twikap", Context.MODE_PRIVATE); }
    static int idFor(String s) { return (s == null ? 0 : s.hashCode()) & 0x0fffffff; }

    static void channels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm.getNotificationChannel(CH_RING) == null) {
            NotificationChannel ch = new NotificationChannel(CH_RING, "Appels (sonnerie)", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Sonnerie quand un ami t'appelle");
            Uri ring = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
            ch.setSound(ring, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            ch.enableVibration(true);
            ch.setVibrationPattern(new long[]{0, 800, 600, 800, 600});
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ch);
        }
        Uri chime = Uri.parse("android.resource://" + c.getPackageName() + "/raw/twikap");
        AudioAttributes na = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        if (nm.getNotificationChannel(CH_MSG) == null) {
            NotificationChannel ch = new NotificationChannel(CH_MSG, "Messages", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Messages de tes amis");
            ch.setSound(chime, na);
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
        }
        if (nm.getNotificationChannel(CH_SOCIAL) == null) {
            NotificationChannel ch = new NotificationChannel(CH_SOCIAL, "TWIKAP (amis, infos)", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Demandes d'ami et infos de l'appli");
            ch.setSound(chime, na);
            nm.createNotificationChannel(ch);
        }
    }

    static int flags(boolean mutable) {
        int f = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 31) f |= mutable ? PendingIntent.FLAG_MUTABLE : PendingIntent.FLAG_IMMUTABLE;
        else if (Build.VERSION.SDK_INT >= 23 && !mutable) f |= PendingIntent.FLAG_IMMUTABLE;
        return f;
    }

    static Intent openApp(Context c, String action, String from, String callId) {
        Intent i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        i.putExtra("twk_action", action);
        i.putExtra("twk_from", from);
        if (callId != null) i.putExtra("twk_call", callId);
        return i;
    }

    static void showCall(Context c, String callId, String from, String name, boolean video) {
        if (callId == null) return;
        channels(c);
        int id = idFor("call" + callId);
        if (name == null || name.isEmpty()) name = "Un ami";
        PendingIntent answer = PendingIntent.getActivity(c, id + 1, openApp(c, "answer", from, callId), flags(false));
        PendingIntent full = PendingIntent.getActivity(c, id + 2, openApp(c, "incoming", from, callId), flags(false));
        Intent d = new Intent(c, NotifActionReceiver.class).setAction("twk.decline")
            .putExtra("twk_call", callId).putExtra("twk_from", from);
        PendingIntent decline = PendingIntent.getBroadcast(c, id + 3, d, flags(false));
        Person caller = new Person.Builder().setName(name).setImportant(true).build();
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_RING)
            .setSmallIcon(android.R.drawable.sym_call_incoming)
            .setContentTitle(name)
            .setContentText(video ? "Appel vidéo TWIKAP" : "Appel TWIKAP")
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_CALL)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setFullScreenIntent(full, true)
            .setContentIntent(full)
            .setOngoing(true)
            .setTimeoutAfter(45000)
            .setStyle(NotificationCompat.CallStyle.forIncomingCall(caller, decline, answer));
        Notification n = b.build();
        n.flags |= Notification.FLAG_INSISTENT;
        try { NotificationManagerCompat.from(c).notify(id, n); } catch (SecurityException e) { /* permission refusée */ }
    }

    static void cancelCall(Context c, String callId) {
        if (callId != null) NotificationManagerCompat.from(c).cancel(idFor("call" + callId));
    }

    static void showMsg(Context c, String from, String name, String text, boolean mine) {
        if (from == null) return;
        channels(c);
        if (name == null || name.isEmpty()) name = "Un ami";
        List<String[]> h = history.get(from);
        if (h == null) { h = new ArrayList<>(); history.put(from, h); }
        h.add(new String[]{mine ? "" : name, text == null ? "" : text});
        while (h.size() > 8) h.remove(0);
        int id = idFor("msg" + from);
        Person me = new Person.Builder().setName("Moi").build();
        NotificationCompat.MessagingStyle st = new NotificationCompat.MessagingStyle(me);
        long now = System.currentTimeMillis();
        for (String[] m : h) st.addMessage(m[1], now, m[0].isEmpty() ? null : new Person.Builder().setName(m[0]).build());
        RemoteInput ri = new RemoteInput.Builder("twk_reply").setLabel("Répondre à " + name).build();
        Intent r = new Intent(c, NotifActionReceiver.class).setAction("twk.reply")
            .putExtra("twk_from", from).putExtra("twk_name", name);
        PendingIntent rp = PendingIntent.getBroadcast(c, id + 1, r, flags(true));
        NotificationCompat.Action reply = new NotificationCompat.Action.Builder(android.R.drawable.ic_menu_send, "Répondre", rp)
            .addRemoteInput(ri).setAllowGeneratedReplies(true)
            .setSemanticAction(NotificationCompat.Action.SEMANTIC_ACTION_REPLY).build();
        PendingIntent open = PendingIntent.getActivity(c, id + 2, openApp(c, "chat", from, null), flags(false));
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_MSG)
            .setSmallIcon(android.R.drawable.stat_notify_chat)
            .setStyle(st)
            .setContentIntent(open)
            .setAutoCancel(true)
            .setCategory(NotificationCompat.CATEGORY_MESSAGE)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setOnlyAlertOnce(mine)
            .addAction(reply);
        try { NotificationManagerCompat.from(c).notify(id, b.build()); } catch (SecurityException e) { /* permission refusée */ }
    }

    static boolean foreground() {
        ActivityManager.RunningAppProcessInfo i = new ActivityManager.RunningAppProcessInfo();
        ActivityManager.getMyMemoryState(i);
        return i.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND;
    }

    // Envoi au serveur de notifications (en arrière-plan)
    static void post(Context c, String json, Runnable ok, Runnable fail) {
        final String url = prefs(c).getString("url", "");
        new Thread(() -> {
            boolean good = false;
            try {
                if (!url.isEmpty()) {
                    HttpURLConnection con = (HttpURLConnection) new URL(url).openConnection();
                    con.setRequestMethod("POST");
                    con.setDoOutput(true);
                    con.setConnectTimeout(10000);
                    con.setReadTimeout(15000);
                    con.setRequestProperty("Content-Type", "application/json");
                    OutputStream os = con.getOutputStream();
                    os.write(json.getBytes("UTF-8"));
                    os.close();
                    int code = con.getResponseCode();
                    good = code >= 200 && code < 300;
                    con.disconnect();
                }
            } catch (Exception e) { good = false; }
            if (good) { if (ok != null) ok.run(); } else if (fail != null) fail.run();
        }).start();
    }
}
