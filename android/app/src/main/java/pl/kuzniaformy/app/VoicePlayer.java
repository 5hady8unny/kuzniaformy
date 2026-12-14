package pl.kuzniaformy.app;

import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;

import org.json.JSONObject;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;

/**
 * v1.3.9: odtwarzanie nagranych głosów trenerów (assets/www/audio/&lt;trener&gt;/&lt;id&gt;.ogg, Opus) oraz plików WAV z głosu online (Gemini TTS).
 * Manifest: assets/www/audio/manifest.json — {"map":{trener:{znormalizowany tekst: id}}}. Klucz = tekst bez cudzysłowów, ze zwiniętymi spacjami, małymi literami (jak nkey w assistant.js).
 */
final class VoicePlayer {
    private VoicePlayer() { }

    private static JSONObject map;
    private static MediaPlayer mp;
    private static int gen;

    static String nkey(String t) {
        return t == null ? "" : t.replaceAll("[\u201e\u201d\"\u201c]", "").replaceAll("\\s+", " ").trim().toLowerCase(Locale.ROOT);
    }

    private static synchronized JSONObject map(Context c) {
        if (map != null) return map;
        try (InputStream in = c.getAssets().open("www/audio/manifest.json")) {
            java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream(); byte[] b = new byte[4096]; int n;
            while ((n = in.read(b)) > 0) bo.write(b, 0, n);
            map = new JSONObject(bo.toString("UTF-8")).optJSONObject("map");
        } catch (Exception e) { map = null; }
        if (map == null) map = new JSONObject();
        return map;
    }

    /** Lista identyfikatorów nagrań pokrywających cały tekst (całość albo kolejne zdania) albo null. */
    static List<String> seq(Context c, String who, String text) {
        JSONObject m = map(c).optJSONObject(who == null ? "" : who);
        if (m == null || text == null) return null;
        String whole = m.optString(nkey(text), "");
        if (!whole.isEmpty()) { ArrayList<String> l = new ArrayList<>(); l.add(whole); return l; }
        java.util.regex.Matcher mt = java.util.regex.Pattern.compile("[^.!?\u2026]+[.!?\u2026]+[\"\u201d)]*|[^.!?\u2026]+$").matcher(text);
        ArrayList<String> parts = new ArrayList<>();
        while (mt.find()) parts.add(mt.group());
        if (parts.size() < 2) return null;
        ArrayList<String> ids = new ArrayList<>();
        int i = 0;
        while (i < parts.size()) {
            String f = null; int k = parts.size();
            for (; k > i; k--) {
                StringBuilder sb = new StringBuilder();
                for (int j = i; j < k; j++) { if (j > i) sb.append(' '); sb.append(parts.get(j)); }
                String id = m.optString(nkey(sb.toString()), "");
                if (!id.isEmpty()) { f = id; break; }
            }
            if (f == null) return null;
            ids.add(f); i = k;
        }
        return ids;
    }

    interface Done { void run(); }

    static synchronized void stop() {
        gen++;
        try { if (mp != null) { mp.setOnCompletionListener(null); mp.setOnErrorListener(null); mp.stop(); mp.release(); } } catch (Exception ignored) { }
        mp = null;
    }

    /** Odtwarza kolejno nagrania z assets. onDone po ostatnim; onFail, gdy coś nie zagra (wtedy mówi głos z telefonu). Wołać z dowolnego wątku. */
    static void playAssets(final Context c, final String who, final List<String> ids, final Done onDone, final Done onFail) {
        stop();
        final int my;
        synchronized (VoicePlayer.class) { my = gen; }
        step(c.getApplicationContext(), who, ids, 0, my, onDone, onFail);
    }

    private static void step(final Context c, final String who, final List<String> ids, final int k, final int my, final Done onDone, final Done onFail) {
        synchronized (VoicePlayer.class) { if (my != gen) return; }
        if (k >= ids.size()) { if (onDone != null) onDone.run(); return; }
        try {
            AssetFileDescriptor fd = c.getAssets().openFd("www/audio/" + who + "/" + ids.get(k) + ".ogg");
            MediaPlayer p = new MediaPlayer();
            p.setAudioAttributes(new AudioAttributes.Builder().setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).setUsage(AudioAttributes.USAGE_ASSISTANT).build());
            p.setDataSource(fd.getFileDescriptor(), fd.getStartOffset(), fd.getLength()); fd.close();
            p.setOnCompletionListener(x -> { release(x); step(c, who, ids, k + 1, my, onDone, onFail); });
            p.setOnErrorListener((x, w, e) -> { release(x); synchronized (VoicePlayer.class) { if (my != gen) return true; gen++; } if (onFail != null) onFail.run(); return true; });
            synchronized (VoicePlayer.class) { if (my != gen) { p.release(); return; } mp = p; }
            p.prepare(); p.start();
        } catch (Exception e) {
            synchronized (VoicePlayer.class) { if (my != gen) return; gen++; }
            if (onFail != null) onFail.run();
        }
    }

    /** Odtwarza plik WAV (głos online z pamięci podręcznej). */
    static void playFile(final String path, final Done onDone, final Done onFail) {
        stop();
        final int my;
        synchronized (VoicePlayer.class) { my = gen; }
        try {
            MediaPlayer p = new MediaPlayer();
            p.setAudioAttributes(new AudioAttributes.Builder().setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).setUsage(AudioAttributes.USAGE_ASSISTANT).build());
            p.setDataSource(path);
            p.setOnCompletionListener(x -> { release(x); synchronized (VoicePlayer.class) { if (my != gen) return; } if (onDone != null) onDone.run(); });
            p.setOnErrorListener((x, w, e) -> { release(x); synchronized (VoicePlayer.class) { if (my != gen) return true; gen++; } if (onFail != null) onFail.run(); return true; });
            synchronized (VoicePlayer.class) { mp = p; }
            p.prepare(); p.start();
        } catch (Exception e) { synchronized (VoicePlayer.class) { if (my != gen) return; gen++; } if (onFail != null) onFail.run(); }
    }

    private static void release(MediaPlayer x) { try { x.release(); } catch (Exception ignored) { } synchronized (VoicePlayer.class) { if (mp == x) mp = null; } }
}
