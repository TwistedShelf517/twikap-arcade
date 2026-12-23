package com.twikap.arcade;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;
import androidx.coordinatorlayout.widget.CoordinatorLayout;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.unity3d.services.banners.BannerErrorInfo;
import com.unity3d.services.banners.BannerView;
import com.unity3d.services.banners.UnityBannerSize;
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

    // ----- Bandeau en haut de l'écran, sous la barre d'état : l'appli (webview) est décalée vers le bas de la hauteur du bandeau -----
    private BannerView banner = null;
    private ViewGroup bannerParent = null;
    private CoordinatorLayout.LayoutParams bannerParams = null;
    private int baseTop = 0;

    private void status(String state, String msg) {
        JSObject r = new JSObject();
        r.put("state", state);
        r.put("msg", msg == null ? "" : msg);
        notifyListeners("bannerStatus", r);
    }

    private void moveWeb(int extra) {
        View web = getBridge().getWebView();
        ViewGroup.LayoutParams lp = web.getLayoutParams();
        if (lp instanceof ViewGroup.MarginLayoutParams) { ((ViewGroup.MarginLayoutParams) lp).topMargin = baseTop + extra; web.setLayoutParams(lp); }
    }

    @PluginMethod
    public void showBanner(PluginCall call) {
        String placement = call.getString("placement", "");
        Activity act = getActivity();
        if (act == null || !UnityAds.isInitialized()) { call.reject("Unity Ads pas démarré"); return; }
        act.runOnUiThread(() -> {
            if (banner != null) { call.resolve(); return; }
            final float d = act.getResources().getDisplayMetrics().density;
            final int h = Math.round(50 * d);
            View web = getBridge().getWebView();
            ViewGroup.LayoutParams wl = web.getLayoutParams();
            baseTop = wl instanceof ViewGroup.MarginLayoutParams ? ((ViewGroup.MarginLayoutParams) wl).topMargin : 0;
            ViewGroup parent = (ViewGroup) web.getParent();
            // la page est affichée bord à bord (elle commence derrière l'heure et la batterie) : le bandeau se met juste en dessous
            // (hauteur lue même si la barre est encore cachée : retour d'un jeu en plein écran)
            WindowInsetsCompat in = ViewCompat.getRootWindowInsets(web);
            int[] pos = new int[2];
            web.getLocationInWindow(pos);
            final int bar = in == null ? 0 : Math.max(0, in.getInsetsIgnoringVisibility(WindowInsetsCompat.Type.statusBars() | WindowInsetsCompat.Type.displayCutout()).top - pos[1]);
            BannerView b = new BannerView(act, placement, new UnityBannerSize(320, 50));
            // la page est dans un CoordinatorLayout : avec des réglages d'un autre conteneur, il ne gardait que les marges et le bandeau partait à gauche
            CoordinatorLayout.LayoutParams lp = new CoordinatorLayout.LayoutParams(Math.round(320 * d), h);
            lp.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
            lp.topMargin = baseTop + bar;
            banner = b;
            bannerParent = parent;
            bannerParams = lp;
            b.setVisibility(View.INVISIBLE);
            b.setListener(new BannerView.IListener() {
                @Override public void onBannerLoaded(BannerView v) {
                    act.runOnUiThread(() -> {
                        if (banner != v || bannerParent == null) return;
                        try {
                            ViewParent oldParent = v.getParent();
                            if (oldParent instanceof ViewGroup && oldParent != bannerParent) {
                                ((ViewGroup) oldParent).removeView(v);
                            }
                            if (v.getParent() == null) bannerParent.addView(v, bannerParams);
                            v.setVisibility(View.VISIBLE);
                            v.bringToFront();
                            bannerParent.invalidate();
                            moveWeb(bar + h);
                            status("loaded", "");
                        } catch (Exception e) {
                            moveWeb(0);
                            status("failed", "attach: " + e.getMessage());
                        }
                    });
                }
                @Override public void onBannerShown(BannerView v) {
                    act.runOnUiThread(() -> {
                        if (banner == v) status("shown", "");
                    });
                }
                @Override public void onBannerClick(BannerView v) { }
                @Override public void onBannerFailedToLoad(BannerView v, BannerErrorInfo info) {
                    act.runOnUiThread(() -> {
                        if (banner == v) {
                            moveWeb(0);
                            status("failed", info != null ? info.errorCode + " " + info.errorMessage : "?");
                        }
                    });
                }
                @Override public void onBannerLeftApplication(BannerView v) { }
            });
            b.load();
            call.resolve();
        });
    }

    @PluginMethod
    public void hideBanner(PluginCall call) {
        Activity act = getActivity();
        if (act == null) { call.resolve(); return; }
        act.runOnUiThread(() -> {
            if (banner != null) {
                try {
                    if (banner.getParent() instanceof ViewGroup) ((ViewGroup) banner.getParent()).removeView(banner);
                    banner.destroy();
                } catch (Exception e) { }
                banner = null;
                bannerParent = null;
                bannerParams = null;
            }
            moveWeb(0);
            call.resolve();
        });
    }
}
