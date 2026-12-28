package com.twikap.arcade;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.BitmapFactory;
import android.os.Bundle;
import android.util.Log;
import android.widget.RemoteViews;
import androidx.core.content.res.ResourcesCompat;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;
import java.util.Scanner;
import java.util.TimeZone;
import org.json.JSONObject;

// Widget de l'écran d'accueil : série, cadeau du jour et classement général de la semaine.
// L'appli prépare la journée, le lendemain et les mots traduits (« w_d », app/src/widget.js) ; le classement (« w_c ») vient du serveur, avec la clé des notifications.
public class TwikapWidget extends AppWidgetProvider {
    private static final String MINUIT = "twk.widget.minuit";
    private static final TimeZone PARIS = TimeZone.getTimeZone("Europe/Paris"); // les journées et les semaines du serveur

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { dessine(c, ids); classement(c, 0, goAsync()); }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { dessine(c, id); }

    @Override
    public void onReceive(Context c, Intent i) {
        if (MINUIT.equals(i.getAction())) onUpdate(c, null, poses(c)); else super.onReceive(c, i);
    }

    static int[] poses(Context c) { return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, TwikapWidget.class)); }

    static void dessine(Context c, int... ids) {
        if (ids.length == 0) return;
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            SharedPreferences p = Notif.prefs(c);
            SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT);
            Calendar t = Calendar.getInstance(PARIS);
            f.setTimeZone(PARIS);
            String jour = f.format(t.getTime()), d = p.getString("w_d", ""), r = p.getString("w_c", "");
            JSONObject mots = null, j = null, rang = r.isEmpty() ? null : new JSONObject(r);
            if (!d.isEmpty()) { JSONObject o = new JSONObject(d); mots = o.getJSONObject("t"); j = o.getJSONObject("j"); j = j.getJSONObject(j.has(jour) ? jour : ""); } // '' : série perdue
            if (rang != null && jour.compareTo(rang.optString("fin")) >= 0) rang = null; // la semaine est finie
            WidgetDessin w = new WidgetDessin(ResourcesCompat.getFont(c, R.font.rubik_gras), ResourcesCompat.getFont(c, R.font.rubik_demi),
                BitmapFactory.decodeResource(c.getResources(), R.drawable.widget_gemme), BitmapFactory.decodeResource(c.getResources(), R.drawable.widget_cadeau));
            for (int id : ids) {
                Bundle o = m.getAppWidgetOptions(id); // téléphone debout : largeur minimale, hauteur maximale
                int l = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH), h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
                RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_twikap);
                v.setImageViewBitmap(R.id.w_img, w.fait(l > 0 ? l : 340, h > 0 ? h : 170, c.getResources().getDisplayMetrics().density, mots, j, rang));
                v.setOnClickPendingIntent(R.id.w_rang, ouvre(c, "classement"));
                v.setOnClickPendingIntent(R.id.w_a, ouvre(c, "valider"));
                if (j != null) { // lu par TalkBack
                    v.setContentDescription(R.id.w_rang, mots.optString("ti"));
                    v.setContentDescription(R.id.w_a, mots.optString(j.optInt("f") == 1 ? "ok" : "v") + ", " + j.optString("s"));
                }
                m.updateAppWidget(id, v);
            }
            // redessiné au changement de jour : la journée est de nouveau à valider
            t.add(Calendar.DATE, 1);
            t.set(Calendar.HOUR_OF_DAY, 0); t.set(Calendar.MINUTE, 0); t.set(Calendar.SECOND, 20);
            c.getSystemService(AlarmManager.class).setWindow(AlarmManager.RTC, t.getTimeInMillis(), 600000, PendingIntent.getBroadcast(c, 0, new Intent(c, TwikapWidget.class).setAction(MINUIT), Notif.flags(false)));
        } catch (Exception e) { Log.w("TWIKAP", "widget", e); }
    }

    private static PendingIntent ouvre(Context c, String action) { return PendingIntent.getActivity(c, 0, Notif.openApp(c, action, null, null).setAction("twk.widget." + action), Notif.flags(false)); }

    // demande le classement au serveur ; attends : le temps qu'il compte les points de la journée validée à l'instant
    static void classement(Context c, long attends, PendingResult fin) {
        if (poses(c).length == 0) { if (fin != null) fin.finish(); return; }
        new Thread(() -> {
            try {
                Thread.sleep(attends);
                String cle = Notif.prefs(c).getString("key", ""), url = Notif.prefs(c).getString("url", ""); // vides : pas connecté
                if (cle.isEmpty() || url.isEmpty()) return;
                HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
                h.setConnectTimeout(4000);
                h.setReadTimeout(4000);
                h.setDoOutput(true);
                h.setRequestProperty("Content-Type", "application/json");
                try (OutputStream o = h.getOutputStream()) { o.write(new JSONObject().put("type", "widget").put("key", cle).toString().getBytes("UTF-8")); }
                if (h.getResponseCode() == 200) try (Scanner s = new Scanner(h.getInputStream(), "UTF-8").useDelimiter("\\A")) {
                    String r = s.hasNext() ? s.next() : "{}";
                    if (new JSONObject(r).optBoolean("ok")) { Notif.prefs(c).edit().putString("w_c", r).apply(); dessine(c, poses(c)); }
                }
                h.disconnect();
            } catch (Exception e) { /* pas de réseau : l'ancien classement reste affiché */ }
            finally { if (fin != null) fin.finish(); }
        }).start();
    }
}
