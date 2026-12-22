package com.twikap.arcade;

import android.content.Context;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

// Textes des notifications fabriquées par l'appli Android (répondre, appels), dans la langue choisie dans l'appli (envoyée par setReplyKey),
// sinon celle du téléphone, sinon en anglais.
final class Textes {
    static final int REPONDRE = 0, REPONDRE_A = 1, APPEL_VIDEO = 2, APPEL = 3, AMI = 4, MOI = 5, NON_ENVOYE = 6, CANAL_APPELS = 7, CANAL_MESSAGES = 8, CANAL_AMIS = 9;
    private static final Map<String, String[]> T = new HashMap<>();
    static {
        T.put("fr", new String[]{"Répondre", "Répondre à %s", "Appel vidéo TWIKAP", "Appel TWIKAP", "Un ami", "Moi", "Non envoyé", "Appels (sonnerie)", "Messages", "TWIKAP (amis, infos)"});
        T.put("en", new String[]{"Reply", "Reply to %s", "TWIKAP video call", "TWIKAP call", "A friend", "Me", "Not sent", "Calls (ringtone)", "Messages", "TWIKAP (friends, news)"});
        T.put("es", new String[]{"Responder", "Responder a %s", "Videollamada TWIKAP", "Llamada TWIKAP", "Un amigo", "Yo", "No enviado", "Llamadas (tono)", "Mensajes", "TWIKAP (amigos, novedades)"});
        T.put("pt", new String[]{"Responder", "Responder a %s", "Videochamada TWIKAP", "Chamada TWIKAP", "Um amigo", "Eu", "Não enviado", "Chamadas (toque)", "Mensagens", "TWIKAP (amigos, novidades)"});
        T.put("de", new String[]{"Antworten", "%s antworten", "TWIKAP-Videoanruf", "TWIKAP-Anruf", "Ein Freund", "Ich", "Nicht gesendet", "Anrufe (Klingelton)", "Nachrichten", "TWIKAP (Freunde, Infos)"});
        T.put("ru", new String[]{"Ответить", "Ответить %s", "Видеозвонок TWIKAP", "Звонок TWIKAP", "Друг", "Я", "Не отправлено", "Звонки (мелодия)", "Сообщения", "TWIKAP (друзья, новости)"});
        T.put("ar", new String[]{"رد", "الرد على %s", "مكالمة فيديو TWIKAP", "مكالمة TWIKAP", "صديق", "أنا", "لم يتم الإرسال", "المكالمات (الرنين)", "الرسائل", "TWIKAP (الأصدقاء والأخبار)"});
        T.put("ur", new String[]{"جواب دیں", "%s کو جواب دیں", "TWIKAP ویڈیو کال", "TWIKAP کال", "ایک دوست", "میں", "نہیں بھیجا گیا", "کالز (رنگ ٹون)", "پیغامات", "TWIKAP (دوست، خبریں)"});
        T.put("hi", new String[]{"जवाब दें", "%s को जवाब दें", "TWIKAP वीडियो कॉल", "TWIKAP कॉल", "एक दोस्त", "मैं", "नहीं भेजा गया", "कॉल (रिंगटोन)", "संदेश", "TWIKAP (दोस्त, जानकारी)"});
        T.put("bn", new String[]{"উত্তর দিন", "%s-কে উত্তর দিন", "TWIKAP ভিডিও কল", "TWIKAP কল", "একজন বন্ধু", "আমি", "পাঠানো হয়নি", "কল (রিংটোন)", "বার্তা", "TWIKAP (বন্ধু, খবর)"});
        T.put("mr", new String[]{"उत्तर द्या", "%s ला उत्तर द्या", "TWIKAP व्हिडिओ कॉल", "TWIKAP कॉल", "एक मित्र", "मी", "पाठवले नाही", "कॉल (रिंगटोन)", "संदेश", "TWIKAP (मित्र, माहिती)"});
        T.put("te", new String[]{"సమాధానం", "%sకు సమాధానం", "TWIKAP వీడియో కాల్", "TWIKAP కాల్", "ఒక స్నేహితుడు", "నేను", "పంపబడలేదు", "కాల్స్ (రింగ్‌టోన్)", "సందేశాలు", "TWIKAP (స్నేహితులు, వార్తలు)"});
        T.put("ta", new String[]{"பதிலளி", "%s-க்கு பதிலளி", "TWIKAP வீடியோ அழைப்பு", "TWIKAP அழைப்பு", "ஒரு நண்பர்", "நான்", "அனுப்பப்படவில்லை", "அழைப்புகள் (ரிங்டோன்)", "செய்திகள்", "TWIKAP (நண்பர்கள், தகவல்)"});
        T.put("tr", new String[]{"Yanıtla", "%s kişisine yanıt ver", "TWIKAP görüntülü arama", "TWIKAP araması", "Bir arkadaş", "Ben", "Gönderilmedi", "Aramalar (zil sesi)", "Mesajlar", "TWIKAP (arkadaşlar, haberler)"});
        T.put("vi", new String[]{"Trả lời", "Trả lời %s", "Cuộc gọi video TWIKAP", "Cuộc gọi TWIKAP", "Một người bạn", "Tôi", "Chưa gửi được", "Cuộc gọi (nhạc chuông)", "Tin nhắn", "TWIKAP (bạn bè, tin tức)"});
        T.put("id", new String[]{"Balas", "Balas ke %s", "Panggilan video TWIKAP", "Panggilan TWIKAP", "Seorang teman", "Saya", "Tidak terkirim", "Panggilan (nada dering)", "Pesan", "TWIKAP (teman, info)"});
        T.put("ja", new String[]{"返信", "%sに返信", "TWIKAPビデオ通話", "TWIKAP通話", "友だち", "自分", "未送信", "通話（着信音）", "メッセージ", "TWIKAP（友だち・お知らせ）"});
        T.put("ko", new String[]{"답장", "%s님에게 답장", "TWIKAP 영상 통화", "TWIKAP 통화", "친구", "나", "전송되지 않음", "통화 (벨소리)", "메시지", "TWIKAP (친구, 소식)"});
        T.put("zh", new String[]{"回复", "回复 %s", "TWIKAP 视频通话", "TWIKAP 通话", "一位好友", "我", "未发送", "通话（铃声）", "消息", "TWIKAP（好友、资讯）"});
        T.put("zt", new String[]{"回覆", "回覆 %s", "TWIKAP 視訊通話", "TWIKAP 通話", "一位好友", "我", "未傳送", "通話（鈴聲）", "訊息", "TWIKAP（好友、資訊）"});
    }
    private Textes() {}

    static String t(Context c, int i) {
        String l = Notif.prefs(c).getString("lang", "");
        if (l == null || !T.containsKey(l)) {
            Locale p = Locale.getDefault();
            l = p.getLanguage();
            if ("in".equals(l)) l = "id"; // ancien code de l'indonésien
            if ("zh".equals(l) && ("Hant".equals(p.getScript()) || "TW".equals(p.getCountry()) || "HK".equals(p.getCountry()) || "MO".equals(p.getCountry()))) l = "zt";
        }
        String[] s = T.get(l);
        return (s != null ? s : T.get("en"))[i];
    }
}
