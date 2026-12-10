package com.twikap.arcade;

import android.app.KeyguardManager;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ApkUpdaterPlugin.class);
        registerPlugin(TwikapNativePlugin.class);
        registerPlugin(UnityAdsPlugin.class);
        super.onCreate(savedInstanceState);
        try { Notif.channels(this); } catch (Exception e) { }
        handle(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handle(intent);
    }

    // Ouverture depuis une notification : appel (même écran verrouillé) ou discussion
    private void handle(Intent i) {
        if (i == null) return;
        String a = i.getStringExtra("twk_action");
        if (a == null) return;
        if ("answer".equals(a) || "incoming".equals(a)) {
            if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
            else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
            if ("answer".equals(a)) {
                Notif.cancelCall(this, i.getStringExtra("twk_call"));
                KeyguardManager km = (KeyguardManager) getSystemService(KEYGUARD_SERVICE);
                if (km != null && Build.VERSION.SDK_INT >= 26) km.requestDismissKeyguard(this, null);
            }
        }
        TwikapNativePlugin.deliver(i);
    }
}
