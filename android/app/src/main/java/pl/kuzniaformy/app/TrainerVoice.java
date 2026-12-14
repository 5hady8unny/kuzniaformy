package pl.kuzniaformy.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Głos trenera z kreatora: preset barwy (m-/f- niski, sredni, wysoki, szybki) wybiera głos syntezy mowy z puli danej płci
 * (jeśli w telefonie jest kilka polskich głosów), a wysokość i tempo pochodzą z suwaków kreatora.
 */
final class TrainerVoice {
    private TrainerVoice() { }

    static final String K_VOICE = "kf_voice", K_PITCH = "kf_pitch", K_RATE = "kf_rate", K_NAME = "kf_name", K_PERS = "kf_pers";

    static String voiceId(Context c) { return AssistantBridge.prefs(c).getString(K_VOICE, "m-sredni"); }
    static String name(Context c) { String n = AssistantBridge.prefs(c).getString(K_NAME, "Trener"); return n == null || n.trim().isEmpty() ? "Trener" : n.trim(); }
    static String pers(Context c) { return AssistantBridge.prefs(c).getString(K_PERS, "kumpel"); }
    static boolean female(Context c) { return voiceId(c).startsWith("f-"); }

    static float clamp(float v, float lo, float hi, float def) { return Float.isNaN(v) || v <= 0 ? def : Math.max(lo, Math.min(hi, v)); }

    private static int slot(String voiceId) {
        if (voiceId == null) return 1;
        if (voiceId.endsWith("niski")) return 0;
        if (voiceId.endsWith("wysoki")) return 2;
        if (voiceId.endsWith("szybki")) return 3;
        return 1;
    }

    private static boolean femaleName(String n) { n = n.toLowerCase(Locale.ROOT); return n.contains("female") || n.matches(".*(-afb|-oda|-zfg|-pla|zosia|ewa|paulina|agnieszka|maja).*"); }
    private static boolean maleName(String n) { n = n.toLowerCase(Locale.ROOT); return !femaleName(n) && n.matches(".*(male|-bmg|-jmk|-pld|krzysztof|marek|adam|jacek|filip|mateusz).*"); }

    /** Wybrany głos dla presetu (null = domyślny). Czysta funkcja nazw — testowalna na hoście. */
    static String pickName(List<String> names, String voiceId) {
        if (names == null || names.isEmpty()) return null;
        List<String> pool = new ArrayList<>();
        boolean f = voiceId != null && voiceId.startsWith("f-");
        for (String n : names) if (f ? femaleName(n) : maleName(n)) pool.add(n);
        if (pool.isEmpty()) pool.addAll(names);
        java.util.Collections.sort(pool);
        return pool.get(slot(voiceId) % pool.size());
    }

    private static final java.util.WeakHashMap<TextToSpeech, String> APPLIED = new java.util.WeakHashMap<>();

    /** Zapisany głos trenera (z kreatora). */
    static void apply(Context c, TextToSpeech tts) {
        SharedPreferences p = AssistantBridge.prefs(c);
        apply(tts, p.getString(K_VOICE, "m-sredni"), p.getFloat(K_PITCH, 1f), p.getFloat(K_RATE, 1f));
    }

    static void apply(TextToSpeech tts, String voiceId, float pitch, float rate) {
        if (tts == null) return;
        try {
            tts.setPitch(clamp(pitch, 0.4f, 2f, 1f)); tts.setSpeechRate(clamp(rate, 0.5f, 2f, 1f));
            String v = voiceId == null ? "m-sredni" : voiceId;
            if (!v.equals(APPLIED.get(tts))) {
                java.util.Set<Voice> vs = tts.getVoices();
                if (vs != null) {
                    List<String> names = new ArrayList<>(); java.util.Map<String, Voice> by = new java.util.HashMap<>();
                    for (Voice x : vs) {
                        if (x.getLocale() == null || !"pl".equalsIgnoreCase(x.getLocale().getLanguage())) continue;
                        if (x.getFeatures() != null && x.getFeatures().contains("notInstalled")) continue;
                        names.add(x.getName()); by.put(x.getName(), x);
                    }
                    // wolimy głosy offline (działają bez internetu), jeśli jakiekolwiek są
                    List<String> off = new ArrayList<>();
                    for (String nm : names) if (!by.get(nm).isNetworkConnectionRequired()) off.add(nm);
                    String n = pickName(off.isEmpty() ? names : off, v);
                    if (n != null) { tts.setVoice(by.get(n)); APPLIED.put(tts, v); }
                }
            }
        } catch (Exception ignored) { /* domyślny głos */ }
    }
}
