package pl.kuzniaformy.app;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Locale;

/** Most JS ↔ Android dla asystenta: rozpoznawanie mowy, synteza mowy (pl-PL) i nakładka na ekranie głównym. */
final class AssistantBridge {
    static final int REQ_MIC = 41;
    static final String PREFS = "asystent";
    private final MainActivity act;
    private final WebView web;
    private SpeechRecognizer rec;
    private TextToSpeech tts;
    private boolean ttsReady, ttsFailed;
    private String pendingSpeak;
    boolean openChatPending;

    AssistantBridge(MainActivity act, WebView web) { this.act = act; this.web = web; AiClient.searchOn = prefs(act).getBoolean("aiSearch", false); }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    private void js(String code) { act.runOnUiThread(() -> web.evaluateJavascript("window.TWA&&" + code, null)); }
    private static String q(String s) { return JSONObject.quote(s == null ? "" : s); }

    // ---------- rozpoznawanie mowy ----------
    @JavascriptInterface public boolean hasSpeech() { return SpeechRecognizer.isRecognitionAvailable(act); }

    @JavascriptInterface public void startListening() {
        act.runOnUiThread(() -> {
            if (!SpeechRecognizer.isRecognitionAvailable(act)) { js("TWA.onSpeechError(100)"); return; }
            if (act.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                act.requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
                return;
            }
            listenNow();
        });
    }

    void onMicPermission(boolean granted) { if (granted) listenNow(); else js("TWA.onSpeechError(9)"); }

    private void listenNow() {
        try {
            stopSpeakingNow();
            if (rec != null) { rec.destroy(); rec = null; }
            rec = SpeechRecognizer.createSpeechRecognizer(act);
            rec.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle b) { js("TWA.onListenReady&&TWA.onListenReady()"); }
                @Override public void onBeginningOfSpeech() { }
                @Override public void onRmsChanged(float v) { }
                @Override public void onBufferReceived(byte[] b) { }
                @Override public void onEndOfSpeech() { }
                @Override public void onError(int code) { js("TWA.onSpeechError(" + code + ")"); }
                @Override public void onResults(Bundle r) {
                    ArrayList<String> m = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    js("TWA.onSpeech(" + q(m != null && !m.isEmpty() ? m.get(0) : "") + ")");
                }
                @Override public void onPartialResults(Bundle b) { }
                @Override public void onEvent(int t, Bundle b) { }
            });
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "pl-PL");
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "pl-PL");
            i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, act.getPackageName());
            i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false);
            i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1500L);
            i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1500L);
            rec.startListening(i);
        } catch (Exception e) {
            js("TWA.onSpeechError(101)");
        }
    }

    @JavascriptInterface public void stopListening() {
        act.runOnUiThread(() -> { try { if (rec != null) rec.cancel(); } catch (Exception ignored) { } js("TWA.onSpeechEnd()"); });
    }

    // ---------- synteza mowy ----------
    @JavascriptInterface public void speak(String text) { pendingId = "asystent"; speakInternal(text); }

    private String pendingId = "asystent", chunkBuf;

    private void speakInternal(String text) {
        act.runOnUiThread(() -> {
            if (ttsFailed) { js("TWA.onTtsError(2)"); return; }
            if (tts == null) {
                pendingSpeak = text;
                tts = new TextToSpeech(act, status -> {
                    if (status != TextToSpeech.SUCCESS) { ttsFailed = true; js("TWA.onTtsError(2)"); return; }
                    int r = tts.setLanguage(new Locale("pl", "PL"));
                    if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) { js("TWA.onTtsError(1)"); }
                    // koniec wypowiedzi → JS wznawia słuchanie w trybie rozmowy głosowej (nie słuchamy w trakcie mówienia)
                    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override public void onStart(String id) { }
                        @Override public void onDone(String id) { if (id != null && id.endsWith("-p")) return; js("TWA.onTtsDone&&TWA.onTtsDone()"); }
                        @Override public void onError(String id) { if (id != null && id.endsWith("-p")) return; js("TWA.onTtsDone&&TWA.onTtsDone()"); }
                    });
                    ttsReady = true;
                    if (pendingSpeak != null) { sayX(pendingSpeak, TextToSpeech.QUEUE_FLUSH, pendingId); pendingSpeak = null; }
                });
                return;
            }
            if (!ttsReady) { pendingSpeak = text; return; }
            say(text);
        });
    }

    private String curWho;
    /** Głos podglądu z kreatora (preset, wysokość, tempo) — używany tylko do następnej wypowiedzi. */
    private String pvVoice; private float pvPitch = 1f, pvRate = 1f;
    /** Mówi głosem trenera z kreatora (who = preset głosu, np. "f-wysoki"; wysokość i tempo z zapisanych ustawień). */
    @JavascriptInterface public void speakAs(String text, String who) { curWho = who; speak(text); }
    /** Kreator: zapis głosu i charakteru trenera (używane też przez asystenta na ekranie głównym). */
    @JavascriptInterface public void setVoice(String voiceId, float pitch, float rate, String name, String pers, String sex) {
        String v = voiceId != null && voiceId.matches("[mf]-(niski|sredni|wysoki|szybki)") ? voiceId : "m-sredni";
        String n = name == null ? "Trener" : name.trim(); if (n.isEmpty()) n = "Trener"; if (n.length() > 24) n = n.substring(0, 24);
        String ps = pers != null && pers.matches("[a-z]{3,12}") ? pers : "kumpel";
        SharedPreferences p = prefs(act);
        p.edit().putString(TrainerVoice.K_VOICE, v).putFloat(TrainerVoice.K_PITCH, TrainerVoice.clamp(pitch, 0.4f, 2f, 1f))
            .putFloat(TrainerVoice.K_RATE, TrainerVoice.clamp(rate, 0.5f, 2f, 1f)).putString(TrainerVoice.K_NAME, n).putString(TrainerVoice.K_PERS, ps)
            .putString("sex", "f".equals(sex) || "k".equals(sex) ? "k" : "m").apply();
        OverlayService.refreshFace();
    }
    /** Kreator: odsłuch głosu bez zapisywania. */
    @JavascriptInterface public void previewVoice(String text, String voiceId, float pitch, float rate) {
        pvVoice = voiceId == null ? "m-sredni" : voiceId; pvPitch = pitch; pvRate = rate;
        pendingId = "asystent-pv"; speakInternal(text);
    }
    /** Obrazy postaci (PNG w base64) dla asystenta na ekranie głównym: idle, wave, laugh, irritated, angry, warning, motivated, sleepy, happy, talk. */
    @JavascriptInterface public void setTrainerImage(String name, String b64, boolean last) {
        if (name == null || !name.matches("[a-z]{2,12}") || b64 == null || b64.length() > 4_000_000) return;
        try {
            byte[] png = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
            java.io.File dir = new java.io.File(act.getFilesDir(), "kf"); dir.mkdirs();
            java.io.File tmp = new java.io.File(dir, name + ".tmp"), f = new java.io.File(dir, name + ".png");
            try (java.io.FileOutputStream o = new java.io.FileOutputStream(tmp)) { o.write(png); }
            if (!tmp.renameTo(f)) { f.delete(); tmp.renameTo(f); }
        } catch (Exception ignored) { return; }
        if (last) OverlayService.refreshImages();
    }
    @JavascriptInterface public void setMute(boolean m) { prefs(act).edit().putBoolean("mute", m).apply(); }

    private void say(String text) { sayX(text, TextToSpeech.QUEUE_FLUSH, "asystent"); }
    private void sayX(String text, int mode, String id) {
        if (pvVoice != null) { TrainerVoice.apply(tts, pvVoice, pvPitch, pvRate); pvVoice = null; } else TrainerVoice.apply(act, tts);
        try { tts.speak(text, mode, null, id); } catch (Exception e) { js("TWA.onTtsError(2)"); }
    }

    /** v1.3.9: mówienie zdanie po zdaniu w trakcie strumienia odpowiedzi. first = pierwszy fragment (czyści kolejkę), last = ostatni (dopiero jego koniec wznawia słuchanie). */
    @JavascriptInterface public void speakChunk(String text, String who, boolean first, boolean last) {
        curWho = who;
        final String id = last ? "asystent" : "asystent-p";
        act.runOnUiThread(() -> {
            if (ttsFailed) { js("TWA.onTtsError(2)"); return; }
            if (tts == null || !ttsReady) { // zimny start syntezatora: zbieramy fragmenty i mówimy razem po inicjalizacji
                chunkBuf = first || chunkBuf == null ? text : chunkBuf + " " + text;
                pendingId = id; speakInternal(chunkBuf); return;
            }
            chunkBuf = null;
            sayX(text, first ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, id);
        });
    }
    /** Koniec strumienia, gdy wszystkie zdania były już wypowiedziane: cichy znacznik na końcu kolejki, którego koniec kończy rozmowę. */
    @JavascriptInterface public void speakEnd() {
        act.runOnUiThread(() -> {
            try { if (tts != null && ttsReady) tts.playSilentUtterance(1, TextToSpeech.QUEUE_ADD, "asystent"); else js("TWA.onTtsDone&&TWA.onTtsDone()"); }
            catch (Exception e) { js("TWA.onTtsDone&&TWA.onTtsDone()"); }
        });
    }

    @JavascriptInterface public void stopSpeaking() { act.runOnUiThread(this::stopSpeakingNow); }
    private void stopSpeakingNow() { VoicePlayer.stop(); try { if (tts != null) tts.stop(); } catch (Exception ignored) { } }

    // ---------- nakładka na ekranie głównym ----------
    @JavascriptInterface public boolean canOverlay() { return Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(act); }

    @JavascriptInterface public void requestOverlay() {
        act.runOnUiThread(() -> {
            try {
                act.startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + act.getPackageName())));
            } catch (Exception e) {
                try { act.startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION)); } catch (Exception ignored) { }
            }
        });
    }

    @JavascriptInterface public boolean overlayEnabled() { return prefs(act).getBoolean("overlay", false); }

    @JavascriptInterface public void setOverlay(boolean on, String sex) {
        prefs(act).edit().putBoolean("overlay", on).putString("sex", "k".equals(sex) ? "k" : "m").apply();
        act.runOnUiThread(() -> {
            if (on) {
                if (!canOverlay()) return;
                if (Build.VERSION.SDK_INT >= 33 && act.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                    act.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 42);
                }
                OverlayService.start(act, true);
            } else {
                OverlayService.stop(act);
            }
        });
    }

    @JavascriptInterface public void setSex(String sex) {
        String s = "k".equals(sex) ? "k" : "m";
        SharedPreferences p = prefs(act);
        if (!s.equals(p.getString("sex", "m"))) { p.edit().putString("sex", s).apply(); OverlayService.refreshFace(); }
    }


    /** v1.3.4: tryb rozmowy (text/voice) — potrzebny asystentowi na ekranie głównym. */
    @JavascriptInterface public void setAsstMode(String mode) {
        prefs(act).edit().putString("mode", "voice".equals(mode) ? "voice" : "text").apply();
        OverlayService.onModeChanged();
    }

    @JavascriptInterface public boolean consumeOpenChat() { boolean b = openChatPending; openChatPending = false; return b; }


    // ---------- v1.3.5: czat AI (klucze szyfrowane w Keystore, zapytania HTTP w kodzie natywnym) ----------
    private static boolean provOk(String p) { return "gemini".equals(p) || "grok".equals(p) || "openai".equals(p); }
    @JavascriptInterface public boolean aiHasKey(String prov) { return provOk(prov) && SecureKeys.has(act, prov); }
    @JavascriptInterface public boolean aiSetKey(String prov, String key) { String k = AiClient.normKey(key); return provOk(prov) && AiClient.keyOk(k) && SecureKeys.put(act, prov, k); }
    @JavascriptInterface public void aiClearKey(String prov) { if (provOk(prov)) SecureKeys.remove(act, prov); }
    /** Asynchronicznie: wynik wraca przez TWAI.onNative(id, kod, tekst). Klucz nie opuszcza kodu natywnego. */
    @JavascriptInterface public void aiAsk(final String id, final String prov, final String modelsCsv, final String system, final String msgsJson) {
        new Thread(() -> {
            AiClient.Result r = AiClient.chat(prov, modelsCsv, system, msgsJson, provOk(prov) ? SecureKeys.get(act, prov) : null);
            final String call = "window.TWAI&&window.TWAI.onNative(" + q(id) + "," + q(r.code) + "," + q(r.text) + ")";
            act.runOnUiThread(() -> web.evaluateJavascript(call, null));
        }, "ai-ask").start();
    }
    /** v1.3.9: jak aiAsk, ale z podglądem na bieżąco: TWAI.onNativeDelta(id, tekst_do_tej_pory), na końcu TWAI.onNative(id, kod, tekst). */
    @JavascriptInterface public void aiAskStream(final String id, final String prov, final String modelsCsv, final String system, final String msgsJson) {
        new Thread(() -> {
            AiClient.Result r = AiClient.chatStream(prov, modelsCsv, system, msgsJson, provOk(prov) ? SecureKeys.get(act, prov) : null, soFar -> {
                final String dc = "window.TWAI&&window.TWAI.onNativeDelta&&window.TWAI.onNativeDelta(" + q(id) + "," + q(soFar) + ")";
                act.runOnUiThread(() -> web.evaluateJavascript(dc, null));
            });
            final String call = "window.TWAI&&window.TWAI.onNative(" + q(id) + "," + q(r.code) + "," + q(r.text) + ")";
            act.runOnUiThread(() -> web.evaluateJavascript(call, null));
        }, "ai-stream").start();
    }
    /** v1.3.9: głos online (Gemini TTS, plik WAV w pamięci podręcznej). Wynik: TWAI.onNativeTts(id, kod, base64 WAV | opis błędu). */
    @JavascriptInterface public void aiTts(final String id, final String text, final String who) {
        new Thread(() -> {
            AiClient.Result r = GeminiTts.file(act, text, who, SecureKeys.has(act, "gemini") ? SecureKeys.get(act, "gemini") : null);
            String code = r.code, payload = r.text;
            if (r.ok()) {
                try {
                    java.io.File f = new java.io.File(r.text); byte[] b = new byte[(int) f.length()];
                    try (java.io.FileInputStream in = new java.io.FileInputStream(f)) { int o = 0, n; while (o < b.length && (n = in.read(b, o, b.length - o)) > 0) o += n; }
                    payload = android.util.Base64.encodeToString(b, android.util.Base64.NO_WRAP);
                } catch (Exception e) { code = "other"; payload = "IO: " + e.getClass().getSimpleName(); }
            }
            final String call = "window.TWAI&&window.TWAI.onNativeTts(" + q(id) + "," + q(code) + "," + q(payload) + ")";
            act.runOnUiThread(() -> web.evaluateJavascript(call, null));
        }, "ai-tts").start();
    }
    @JavascriptInterface public void setOnlineVoice(boolean on) { prefs(act).edit().putBoolean("onlineVoice", on).apply(); }

    /** v1.3.9: wyszukiwanie Google w odpowiedziach Gemini (przełącznik w Ustawieniach); zapamiętane też dla nakładki. */
    @JavascriptInterface public void aiSetSearch(boolean on) { AiClient.searchOn = on; prefs(act).edit().putBoolean("aiSearch", on).apply(); }
    /** v1.3.9: obraz/muzyka. Asynchronicznie: TWAI.onNativeMedia(id, kod, JSON{mime,b64,text} albo opis błędu). Klucz nie opuszcza kodu natywnego. */
    @JavascriptInterface public void aiMedia(final String id, final String kind, final String prov, final String prompt, final boolean song) {
        new Thread(() -> {
            AiClient.Result r = AiClient.media(kind, prov, prompt, song, provOk(prov) ? SecureKeys.get(act, prov) : null);
            final String call = "window.TWAI&&window.TWAI.onNativeMedia(" + q(id) + "," + q(r.code) + "," + q(r.text) + ")";
            act.runOnUiThread(() -> web.evaluateJavascript(call, null));
        }, "ai-media").start();
    }
    /** v1.3.9: zapis wygenerowanego obrazu/muzyki. Android 10+: MediaStore (Zdjęcia/KuzniaFormy lub Muzyka/KuzniaFormy) — bez żadnych uprawnień;
     *  starsze: folder aplikacji (Android/data/…/files). Zwraca "OK:<miejsce>" albo "ERR:<powód>". */
    @JavascriptInterface public String saveMedia(String kind, String mime, String b64, String name) {
        try {
            byte[] data = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
            String safe = name == null ? "kuzniaformy" : name.replaceAll("[^A-Za-z0-9._-]", "_");
            boolean music = "music".equals(kind);
            if (Build.VERSION.SDK_INT >= 29) {
                android.content.ContentResolver cr = act.getContentResolver();
                android.content.ContentValues v = new android.content.ContentValues();
                v.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, safe);
                v.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, mime);
                v.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, (music ? android.os.Environment.DIRECTORY_MUSIC : android.os.Environment.DIRECTORY_PICTURES) + "/KuzniaFormy");
                v.put(android.provider.MediaStore.MediaColumns.IS_PENDING, 1);
                Uri base = music ? android.provider.MediaStore.Audio.Media.getContentUri(android.provider.MediaStore.VOLUME_EXTERNAL_PRIMARY) : android.provider.MediaStore.Images.Media.getContentUri(android.provider.MediaStore.VOLUME_EXTERNAL_PRIMARY);
                Uri u = cr.insert(base, v);
                if (u == null) return "ERR:insert";
                try (java.io.OutputStream o = cr.openOutputStream(u)) { if (o == null) { cr.delete(u, null, null); return "ERR:stream"; } o.write(data); }
                v.clear(); v.put(android.provider.MediaStore.MediaColumns.IS_PENDING, 0); cr.update(u, v, null, null);
                return "OK:" + (music ? "Music/KuzniaFormy/" : "X/") + safe;
            }
            java.io.File dir = act.getExternalFilesDir(music ? android.os.Environment.DIRECTORY_MUSIC : android.os.Environment.DIRECTORY_PICTURES);
            if (dir == null) return "ERR:nodir";
            java.io.File f = new java.io.File(dir, safe);
            try (java.io.FileOutputStream o = new java.io.FileOutputStream(f)) { o.write(data); }
            return "OK:" + f.getAbsolutePath();
        } catch (Exception e) { return "ERR:" + e.getClass().getSimpleName(); }
    }
    /** Schowek (Android 10+: tylko gdy aplikacja jest na wierzchu — dotknięcie przycisku „Wklej”). */
    @JavascriptInterface public String clipboardText() {
        final String[] out = { "" };
        final java.util.concurrent.CountDownLatch l = new java.util.concurrent.CountDownLatch(1);
        act.runOnUiThread(() -> {
            try {
                android.content.ClipboardManager cm = (android.content.ClipboardManager) act.getSystemService(Context.CLIPBOARD_SERVICE);
                if (cm != null && cm.hasPrimaryClip() && cm.getPrimaryClip().getItemCount() > 0) {
                    CharSequence t = cm.getPrimaryClip().getItemAt(0).coerceToText(act);
                    out[0] = t == null ? "" : t.toString();
                }
            } catch (Exception ignored) { }
            l.countDown();
        });
        try { l.await(2, java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException ignored) { }
        return out[0];
    }

    void openChatNow() { openChatPending = false; js("TWA.openChat()"); }
    void onResume() { js("TWA.onResume()"); }

    /** Aplikacja w tle: przerwij słuchanie i mówienie (rozmowa głosowa nie działa w tle). */
    void onBackground() {
        act.runOnUiThread(() -> { try { if (rec != null) rec.cancel(); } catch (Exception ignored) { } stopSpeakingNow(); });
        js("TWA.onBackground&&TWA.onBackground()");
    }

    void destroy() {
        try { if (rec != null) rec.destroy(); } catch (Exception ignored) { }
        try { if (tts != null) tts.shutdown(); } catch (Exception ignored) { }
        rec = null; tts = null;
    }
}
