package com.twikap.arcade;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.unity3d.ads.IUnityAdsInitializationListener;
import com.unity3d.ads.IUnityAdsLoadListener;
import com.unity3d.ads.IUnityAdsShowListener;
import com.unity3d.ads.UnityAds;
import com.unity3d.ads.UnityAdsShowOptions;
import com.unity3d.ads.metadata.MetaData;
import com.unity3d.ads.metadata.PlayerMetaData;
import java.util.ArrayList;
import java.util.List;

// Pubs vidéo récompensées Unity Ads (roue de la fortune), en plus d'AdMob
@CapacitorPlugin(name = "UnityAds")
public class UnityAdsPlugin extends Plugin {
    private static final List<PluginCall> waiting = new ArrayList<>();
    private static boolean starting = false;
    private static String initError = null;

    // Consentement RGPD : Unity lit lui-même la réponse du message Google (TCF) s'il y en a une.
    // Sans réponse enregistrée sur le téléphone : pubs non personnalisées par prudence.
    private void consent(Context ctx) {
        try {
            SharedPreferences p = ctx.getSharedPreferences(ctx.getPackageName() + "_preferences", Context.MODE_PRIVATE);
            String tc = p.getString("IABTCF_TCString", "");
            if (tc == null || tc.isEmpty()) {
                MetaData gdpr = new MetaData(ctx);
                gdpr.set("gdpr.consent", false);
                gdpr.commit();
            }
        } catch (Exception e) { }
    }

    @PluginMethod
    public void init(PluginCall call) {
        String gameId = call.getString("gameId", "");
        boolean test = Boolean.TRUE.equals(call.getBoolean("test", false));
        if (gameId == null || gameId.isEmpty()) { call.reject("Game ID manquant"); return; }
        if (UnityAds.isInitialized()) { call.resolve(); return; }
        synchronized (waiting) {
            waiting.add(call);
            if (starting) return;
            starting = true;
            initError = null;
        }
        Context ctx = getContext().getApplicationContext();
        consent(ctx);
        UnityAds.initialize(ctx, gameId, test, new IUnityAdsInitializationListener() {
            @Override public void onInitializationComplete() { finish(null); }
            @Override public void onInitializationFailed(UnityAds.UnityAdsInitializationError error, String message) {
                finish((error != null ? error.name() + " " : "") + (message != null ? message : ""));
            }
        });
    }

    private static void finish(String err) {
        List<PluginCall> calls;
        synchronized (waiting) {
            calls = new ArrayList<>(waiting);
            waiting.clear();
            starting = false;
            initError = err;
        }
        for (PluginCall c : calls) { if (err == null) c.resolve(); else c.reject(err); }
    }

    @PluginMethod
    public void load(PluginCall call) {
        String placement = call.getString("placement", "");
        if (!UnityAds.isInitialized()) { call.reject("Unity Ads pas démarré"); return; }
        UnityAds.load(placement, new IUnityAdsLoadListener() {
            @Override public void onUnityAdsAdLoaded(String placementId) { call.resolve(); }
            @Override public void onUnityAdsFailedToLoad(String placementId, UnityAds.UnityAdsLoadError error, String message) {
                call.reject((error != null ? error.name() + " " : "") + (message != null ? message : ""), error != null ? error.name() : "LOAD");
            }
        });
    }

    // Résultat : { state: "COMPLETED" } si la vidéo a été vue jusqu'au bout, "SKIPPED" sinon
    @PluginMethod
    public void show(PluginCall call) {
        String placement = call.getString("placement", "");
        String sid = call.getString("sid", "");
        Activity act = getActivity();
        if (act == null) { call.reject("Pas d'écran"); return; }
        Context ctx = getContext().getApplicationContext();
        if (sid != null && !sid.isEmpty()) {
            // Identifiant renvoyé à notre serveur par Unity (vérification de la pub regardée)
            PlayerMetaData pm = new PlayerMetaData(ctx);
            pm.setServerId(sid);
            pm.commit();
        }
        act.runOnUiThread(() -> UnityAds.show(act, placement, new UnityAdsShowOptions(), new IUnityAdsShowListener() {
            @Override public void onUnityAdsShowFailure(String placementId, UnityAds.UnityAdsShowError error, String message) {
                call.reject((error != null ? error.name() + " " : "") + (message != null ? message : ""), "SHOW");
            }
            @Override public void onUnityAdsShowStart(String placementId) { }
            @Override public void onUnityAdsShowClick(String placementId) { }
            @Override public void onUnityAdsShowComplete(String placementId, UnityAds.UnityAdsShowCompletionState state) {
                JSObject r = new JSObject();
                r.put("state", state != null ? state.name() : "SKIPPED");
                call.resolve(r);
            }
        }));
    }
}
