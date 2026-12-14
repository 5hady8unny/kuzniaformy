package pl.kuzniaformy.app;

import android.content.Context;

import java.io.File;
import java.io.FileOutputStream;
import java.security.MessageDigest;

/** v1.3.9: głosy online trenerów (Gemini TTS) z pamięcią podręczną na dysku (cache/tts, do ~40 MB). */
final class GeminiTts {
    private GeminiTts() { }

    /** Wynik: code "ok" → text = ścieżka pliku WAV; inaczej kod błędu + znacznik techniczny. Blokujące (wątek roboczy). */
    static AiClient.Result file(Context c, String text, String who, String key) {
        if (text == null || text.trim().isEmpty()) return new AiClient.Result("empty", "");
        if (text.length() > 700) text = text.substring(0, 700);
        try {
            File dir = new File(c.getCacheDir(), "tts"); dir.mkdirs();
            File f = new File(dir, sha1(who + "|" + text) + ".wav");
            if (f.exists() && f.length() > 100) { f.setLastModified(System.currentTimeMillis()); return new AiClient.Result("ok", f.getAbsolutePath()); }
            AiClient.Result r = AiClient.tts(text, who, key);
            if (!r.ok()) return r;
            byte[] wav = android.util.Base64.decode(r.text, android.util.Base64.DEFAULT);
            try (FileOutputStream o = new FileOutputStream(f)) { o.write(wav); }
            trim(dir);
            return new AiClient.Result("ok", f.getAbsolutePath());
        } catch (Exception e) { return new AiClient.Result("other", "IO: " + e.getClass().getSimpleName()); }
    }

    private static void trim(File dir) {
        File[] fs = dir.listFiles(); if (fs == null) return;
        long tot = 0; for (File x : fs) tot += x.length();
        if (tot <= 40_000_000L) return;
        java.util.Arrays.sort(fs, (a, b) -> Long.compare(a.lastModified(), b.lastModified()));
        for (File x : fs) { if (tot <= 30_000_000L) break; tot -= x.length(); x.delete(); }
    }

    private static String sha1(String s) throws Exception {
        byte[] d = MessageDigest.getInstance("SHA-1").digest(s.getBytes("UTF-8"));
        StringBuilder sb = new StringBuilder(); for (byte b : d) sb.append(String.format("%02x", b)); return sb.toString();
    }
}
