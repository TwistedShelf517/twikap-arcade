package com.twikap.arcade;

import android.graphics.Bitmap;
import android.graphics.BlurMaskFilter;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.text.TextPaint;
import android.text.TextUtils;
import org.json.JSONArray;
import org.json.JSONObject;

// Dessin du widget : une petite console TWIKAP, mêmes couleurs que l'accueil de l'appli.
// Les mesures sont celles d'une maquette de 372 × 186 ; elles grandissent ou rétrécissent avec la place donnée par l'écran d'accueil.
final class WidgetDessin {
    private static final int BLANC = 0xFFFFFFFF, JAUNE = 0xFFFFD60A, ENCRE = 0xFF231A00, MENTHE = 0xFF5EEAD4;
    private static final int[] MEDAILLES = {0xFFFACC15, 0xFFCBD5E1, 0xFFD08B4C};
    private final Typeface gras, demi;
    private final Bitmap gemme, cadeau;
    private final TextPaint p = new TextPaint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    private Canvas c;

    WidgetDessin(Typeface gras, Typeface demi, Bitmap gemme, Bitmap cadeau) { this.gras = gras; this.demi = demi; this.gemme = gemme; this.cadeau = cadeau; }

    // l, h : taille en dp ; mots, jour : préparés par l'appli (null : pas encore connecté) ; rang : réponse du serveur (null : pas encore reçue, ou semaine finie)
    Bitmap fait(float l, float h, float densite, JSONObject mots, JSONObject jour, JSONObject rang) {
        float k = Math.max(.72f, Math.min(h / 182, l / 330)), L = l / k, H = h / k;
        Bitmap b = Bitmap.createBitmap(Math.max(1, Math.round(l * densite)), Math.max(1, Math.round(h * densite)), Bitmap.Config.ARGB_8888);
        c = new Canvas(b);
        c.scale(k * densite, k * densite);
        // coque rouge et son reflet en haut
        float coin = Math.min(26, H * .2f), grand = Math.min(58, H * .32f);
        Path coque = new Path(), bas = new Path();
        coque.addRoundRect(new RectF(0, 0, L, H), new float[]{coin, coin, coin, coin, grand, grand, coin, coin}, Path.Direction.CW);
        c.drawPath(coque, degrade(0, 0, L, H, 160, 0xFFD93D2A, 0xFFA82A1B));
        coque.offset(0, 2, bas);
        coque.op(bas, Path.Op.DIFFERENCE);
        c.drawPath(coque, uni(0x40FFFFFF));
        // écran : cadre noir, ombre dedans, fond bleu nuit et violet
        RectF cadre = new RectF(11, 11, L - 110, H - 11), e = new RectF(cadre);
        e.inset(6, 6);
        rond(cadre, Math.min(16, coin), uni(0xFF22252C));
        rond(e, 11, uni(0xFF141826));
        rond(e, 11, halo(e.left + e.width() * .2f, e.top, (float) Math.hypot(e.width() * .8f, e.height()) * .6f, 0xFF2B3A67));
        rond(e, 11, halo(e.right, e.bottom, (float) Math.hypot(e.width(), e.height()) * .55f, 0xFF5A189A));
        if (jour == null) texte("TWIKAP", e.centerX(), e.centerY() + 9, 26, gras, BLANC, Paint.Align.CENTER, e.width() - 20);
        else ecran(e, mots, jour, rang);
        bouton(L - 56, H, mots, jour);
        return b;
    }

    private void ecran(RectF e, JSONObject mots, JSONObject jour, JSONObject rang) {
        float x = e.left + 10, d = e.right - 10, y = e.top + 8, dispo = e.bottom - 5 - (y + 48.5f); // place sous les 7 jours
        String ti = mots.optString("ti");
        boolean liste = dispo >= 62, titre = dispo >= 79 && !ti.isEmpty();
        if (!liste) y = e.centerY() - 24;
        // série et multiplicateur
        String m = jour.optString("m");
        float lm = large(m, 13.5f, gras) + 14;
        rond(new RectF(d - lm, y, d, y + 20.5f), 8, uni(JAUNE));
        texte(m, d - lm / 2, y + 15, 13.5f, gras, ENCRE, Paint.Align.CENTER, lm);
        texte("🔥", x - 1, y + 15.5f, 14.5f, gras, BLANC, Paint.Align.LEFT, 30);
        texte(jour.optString("s"), x + 21, y + 15.5f, 15.5f, gras, BLANC, Paint.Align.LEFT, d - lm - 6 - x - 21);
        // les 7 jours de la série : faits, aujourd'hui, à venir, gros cadeau
        y += 27.5f;
        int n = jour.optInt("n", 1), premier = n - (n - 1) % 7;
        boolean fait = jour.optInt("f") == 1;
        float lc = (d - x - 24) / 7;
        for (int i = 0; i < 7; i++) {
            int j = premier + i;
            boolean ok = j < n || (j == n && fait), auj = j == n && !fait;
            RectF r = new RectF(x + i * (lc + 4), y, x + i * (lc + 4) + lc, y + 21);
            if (auj) { RectF t = new RectF(r); t.inset(-2, -2); rond(t, 8, uni(0x55FFD60A)); }
            rond(r, 6, uni(ok ? 0xFF1F9D6B : auj ? JAUNE : 0x1CFFFFFF));
            if (i == 6) image(cadeau, r.centerX(), r.centerY(), 19);
            else texte((j < 10 ? mots.optString("J") : "") + j, r.centerX(), r.centerY() + 3.7f, 10.5f, gras, ok ? BLANC : auj ? ENCRE : 0xB0FFFFFF, Paint.Align.CENTER, lc - 3);
        }
        if (!liste) return;
        // classement de la semaine : les 3 premiers, ou les 2 premiers et ma place
        y += 21;
        if (titre) { texte(ti, x + 1, y + 15.5f, 10.5f, demi, 0xFFB9C4E6, Paint.Align.LEFT, d - x); y += 17; }
        float reste = e.bottom - 5 - y, ligne = Math.min(38, (reste - 6) / 3);
        y += Math.max(4, (reste - 3 * ligne - 2) / 2);
        JSONArray l = rang == null ? new JSONArray() : rang.optJSONArray("l");
        int moi = rang == null ? 0 : rang.optInt("me");
        for (int i = 0; i < 3; i++, y += ligne + 1) {
            boolean loin = i == 2 && moi > 3;
            JSONObject q = l == null ? null : l.optJSONObject(i);
            int place = loin ? moi : i + 1;
            float my = y + ligne / 2;
            if (place == moi) { RectF r = new RectF(x, y, d, y + ligne); rond(r, 7, uni(0x335EEAD4)); p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(1); r.inset(.5f, .5f); rond(r, 6.5f, teinte(0x885EEAD4)); p.setStyle(Paint.Style.FILL); }
            c.drawCircle(x + 12.5f, my, 8.5f, uni(loin ? 0x2EFFFFFF : MEDAILLES[i]));
            texte(place > 999 ? "1k+" : String.valueOf(place), x + 12.5f, my + 3.9f, 11, gras, loin ? BLANC : 0xFF241A05, Paint.Align.CENTER, 15);
            if (q == null && !loin) { texte("—", x + 28, my + 4.4f, 12.5f, demi, 0x80FFFFFF, Paint.Align.LEFT, 40); continue; }
            String pts = String.valueOf(loin ? rang.optInt("mv") : q.optInt("v"));
            float lp = large(pts, 12.5f, gras);
            texte(pts, d - 7, my + 4.4f, 12.5f, gras, MENTHE, Paint.Align.RIGHT, 60);
            texte(loin ? mots.optString("P") : q.optString("p"), x + 28, my + 4.4f, 12.5f, demi, BLANC, Paint.Align.LEFT, d - 14 - lp - x - 28);
        }
    }

    // bouton A de la console, à droite : « valider » et le gain, puis enfoncé et vert une fois la journée validée
    private void bouton(float cx, float H, JSONObject mots, JSONObject jour) {
        boolean fait = jour != null && jour.optInt("f") == 1;
        float haut = jour == null ? 86 : fait ? 121 : 113, k = Math.min(1, (H - 16) / haut);
        c.save();
        c.translate(cx, H / 2);
        c.scale(k, k);
        float y = 43 - haut / 2;
        c.drawCircle(0, y + 1, 43, uni(0x2EFFFFFF));
        c.drawCircle(0, y, 43, uni(0xFFA9301F));
        c.drawCircle(0, y + 2, 41.5f, uni(0x14000000));
        RectF r = new RectF(-36, y - 38 + (fait ? 5 : 0), 36, y + 34 + (fait ? 5 : 0));
        if (!fait) {
            p.setMaskFilter(new BlurMaskFilter(9, BlurMaskFilter.Blur.NORMAL));
            c.drawCircle(0, r.centerY() + 9, 35, teinte(0x4D000000));
            p.setMaskFilter(null);
        }
        c.drawCircle(0, r.centerY() + (fait ? 1 : 5), 36, uni(fait ? 0xFF0A5D54 : 0xFF0D0F13));
        c.drawCircle(0, r.centerY(), 36, fait ? degrade(r.left, r.top, 72, 72, 145, MENTHE, 0xFF14B8A6) : uni(0xFF2B2F38));
        if (!fait) {
            p.setShader(new LinearGradient(-12, r.top + 2, 12, r.bottom - 2, new int[]{0x33FFFFFF, 0x00FFFFFF, 0x47000000}, new float[]{0, .46f, 1}, Shader.TileMode.CLAMP));
            c.drawCircle(0, r.centerY(), 36, teinte(0xFF000000));
            p.setShader(null);
        }
        String mot = jour == null ? "" : mots.optString(fait ? "ok" : "v");
        float my = r.centerY() - (mot.isEmpty() ? 0 : 6);
        if (fait) {
            Path v = new Path();
            v.moveTo(-9, my); v.lineTo(-3, my + 6); v.lineTo(9.5f, my - 6.5f);
            p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(4.4f);
            c.drawPath(v, uni(0xFF04201E));
            p.setStyle(Paint.Style.FILL);
        } else texte("A", 0, my + 9.5f, 27, gras, 0xFFE9EDF2, Paint.Align.CENTER, 60);
        if (!mot.isEmpty()) texte(mot, 0, r.centerY() + 21, 11.5f, demi, fait ? 0xFF04201E : 0xCCFFFFFF, Paint.Align.CENTER, 52);
        if (jour != null) {
            y += 43;
            if (fait) texte(mots.optString("dm"), 0, y + 15.5f, 10.5f, demi, 0xE0FFFFFF, Paint.Align.CENTER, 84);
            y += fait ? 32 : 24;
            String g = jour.optString("g");
            float lg = large(g, 15, gras);
            texte(g, -(lg + 19) / 2, y, 15, gras, BLANC, Paint.Align.LEFT, 70);
            image(gemme, (lg + 19) / 2 - 8, y - 5.3f, 16);
        }
        c.restore();
    }

    private Paint teinte(int couleur) { p.setColor(couleur); return p; }
    private Paint uni(int couleur) { p.setShader(null); return teinte(couleur); }
    private void rond(RectF r, float rayon, Paint q) { c.drawRoundRect(r, rayon, rayon, q); }
    private Paint halo(float x, float y, float rayon, int couleur) { p.setColor(0xFF000000); p.setShader(new RadialGradient(x, y, rayon, couleur, couleur & 0x00FFFFFF, Shader.TileMode.CLAMP)); return p; }
    // même angle que « linear-gradient » dans l'appli
    private Paint degrade(float x, float y, float l, float h, double angle, int de, int a) {
        double t = Math.toRadians(angle), s = Math.sin(t), o = -Math.cos(t), m = (Math.abs(l * s) + Math.abs(h * o)) / 2;
        float cx = x + l / 2, cy = y + h / 2;
        p.setColor(0xFF000000);
        p.setShader(new LinearGradient((float) (cx - s * m), (float) (cy - o * m), (float) (cx + s * m), (float) (cy + o * m), de, a, Shader.TileMode.CLAMP));
        return p;
    }
    private void image(Bitmap b, float cx, float cy, float h) {
        if (b == null) return;
        float l = h * b.getWidth() / b.getHeight();
        c.drawBitmap(b, null, new RectF(cx - l / 2, cy - h / 2, cx + l / 2, cy + h / 2), uni(0xFF000000));
    }
    private float large(String s, float taille, Typeface f) { p.setTypeface(f); p.setTextSize(taille); return p.measureText(s); }
    // texte trop long (autre langue, long pseudo) : un peu plus petit, puis coupé avec « … »
    private void texte(String s, float x, float y, float taille, Typeface f, int couleur, Paint.Align cote, float max) {
        float l = large(s, taille, f);
        if (l > max) { p.setTextSize(Math.max(taille * max / l * .98f, taille * .75f)); s = TextUtils.ellipsize(s, p, max, TextUtils.TruncateAt.END).toString(); }
        uni(couleur).setTextAlign(cote);
        c.drawText(s, x, y, p);
        p.setTextAlign(Paint.Align.LEFT);
    }
}
