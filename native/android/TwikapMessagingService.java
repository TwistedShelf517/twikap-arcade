package com.twikap.arcade;

import androidx.annotation.NonNull;
import com.capacitorjs.plugins.pushnotifications.MessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

// Reçoit les notifications même appli fermée et affiche nos notifs natives (appel / message)
public class TwikapMessagingService extends MessagingService {
    @Override
    public void onMessageReceived(@NonNull RemoteMessage m) {
        Map<String, String> d = m.getData();
        String type = d.get("type");
        boolean fg = Notif.foreground();
        if (m.getNotification() == null) {
            if ("call".equals(type) && !fg) Notif.showCall(this, d.get("callId"), d.get("sender"), d.get("name"), "1".equals(d.get("video")));
            else if ("callend".equals(type)) Notif.cancelCall(this, d.get("callId"));
            else if ("msg".equals(type) && !fg) Notif.showMsg(this, d.get("sender"), d.get("name"), d.get("text"), false);
        }
        super.onMessageReceived(m);
    }
}
