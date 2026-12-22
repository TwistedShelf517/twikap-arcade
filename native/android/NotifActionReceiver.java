package com.twikap.arcade;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import androidx.core.app.RemoteInput;
import org.json.JSONObject;

// Boutons des notifications : « Répondre » à un message, « Refuser » un appel (sans ouvrir l'appli)
public class NotifActionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        String key = Notif.prefs(c).getString("key", "");
        try {
            if ("twk.decline".equals(a)) {
                String call = i.getStringExtra("twk_call");
                Notif.cancelCall(c, call);
                JSONObject o = new JSONObject().put("type", "decline").put("key", key).put("callId", call).put("to", "x");
                final PendingResult pr = goAsync();
                Notif.post(c, o.toString(), pr::finish, pr::finish);
            } else if ("twk.reply".equals(a)) {
                Bundle r = RemoteInput.getResultsFromIntent(i);
                if (r == null) return;
                CharSequence t = r.getCharSequence("twk_reply");
                if (t == null) return;
                final String text = t.toString().trim();
                if (text.isEmpty()) return;
                final String from = i.getStringExtra("twk_from"), name = i.getStringExtra("twk_name");
                JSONObject o = new JSONObject().put("type", "reply").put("key", key).put("to", from).put("text", text);
                final PendingResult pr = goAsync();
                Notif.post(c, o.toString(),
                    () -> { Notif.showMsg(c, from, name, text, true); pr.finish(); },
                    () -> { Notif.showMsg(c, from, name, "⚠️ " + Textes.t(c, Textes.NON_ENVOYE) + " : " + text, true); pr.finish(); });
            }
        } catch (Exception e) { /* rien */ }
    }
}
