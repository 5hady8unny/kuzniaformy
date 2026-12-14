package pl.kuzniaformy.app;

import android.animation.ValueAnimator;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Outline;
import android.graphics.PixelFormat;
import android.graphics.ImageDecoder;
import android.graphics.drawable.AnimatedImageDrawable;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.animation.ObjectAnimator;
import android.provider.Settings;
import android.util.DisplayMetrics;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.HapticFeedbackConstants;
import android.view.MotionEvent;
import android.view.VelocityTracker;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.ViewOutlineProvider;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.TextView;

import org.json.JSONObject;
import org.json.JSONTokener;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.Locale;
import java.util.Calendar;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;

/**
 * Asystent na ekranie głównym: usługa pierwszoplanowa (specialUse) z pływającą postacią dnia
 * (TYPE_APPLICATION_OVERLAY). Widoczna tylko, gdy aplikacja jest w tle — bez duplikatu w aplikacji.
 */
public class OverlayService extends Service {
    static final String CH = "asystent";
    static final int NID = 7;
    static final String ACTION_STOP = "pl.kuzniaformy.app.ASYSTENT_STOP";
    static final String EXTRA_OPEN_CHAT = "open_chat";
    static final String ACTION_VOICE = "pl.kuzniaformy.app.ASYSTENT_VOICE";
    static final String ACTION_VOICE_DENIED = "pl.kuzniaformy.app.ASYSTENT_VOICE_DENIED";
    static volatile OverlayService instance;
    static volatile boolean appVisible = true;

    private WindowManager wm;
    private FrameLayout root;
    private ImageView face;
    private TextView bubble;
    private WindowManager.LayoutParams lp, blp;
    private boolean attached, bubbleAttached;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final Random rnd = new Random();
    private final Map<String, Bitmap> cache = new HashMap<>();
    private String shown = "";

    static void start(Context c, boolean fromApp) {
        Intent i = new Intent(c, OverlayService.class);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
        } catch (Exception ignored) { }
    }

    static void stop(Context c) { c.stopService(new Intent(c, OverlayService.class)); }

    static void setAppVisible(boolean v) {
        appVisible = v;
        OverlayService s = instance;
        if (s != null) s.h.post(s::applyVisibility);
    }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public void onCreate() {
        super.onCreate();
        instance = this;
        wm = (WindowManager) getSystemService(WINDOW_SERVICE);
        goForeground();
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        String act = intent != null ? intent.getAction() : null;
        if (ACTION_STOP.equals(act)) {
            AssistantBridge.prefs(this).edit().putBoolean("overlay", false).apply();
            stopSelf();
            return START_NOT_STICKY;
        }
        // v1.3.4: start rozmowy głosowej z ekranu głównego (wywołuje VoiceStartActivity, gdy jest na wierzchu)
        if (ACTION_VOICE.equals(act) || ACTION_VOICE_DENIED.equals(act)) {
            if (Build.VERSION.SDK_INT >= 23 && !Settings.canDrawOverlays(this)) { goForeground(false); stopSelf(); return START_NOT_STICKY; }
            if (root == null) buildViews();
            if (ACTION_VOICE_DENIED.equals(act)) { goForeground(false); speak("Bez zgody na mikrofon nie mogę Cię słuchać. Możesz ją włączyć w ustawieniach Androida."); return START_STICKY; }
            if (appVisible) { goForeground(false); return START_STICKY; }
            if (goForeground(true)) startConvo();
            else { goForeground(false); speak("Nie mogę teraz włączyć mikrofonu. Otwórz aplikację, aby porozmawiać."); }
            return START_STICKY;
        }
        goForeground(convo);
        if (Build.VERSION.SDK_INT >= 23 && !Settings.canDrawOverlays(this)) { stopSelf(); return START_NOT_STICKY; }
        if (root == null) buildViews();
        applyVisibility();
        return START_STICKY;
    }

    @Override public void onDestroy() {
        stopConvo(null, true);
        VoicePlayer.stop();
        try { if (tts != null) tts.shutdown(); } catch (Exception ignored) { }
        tts = null;
        h.removeCallbacksAndMessages(null);
        detach();
        removeBubble();
        instance = null;
        super.onDestroy();
    }

    // ---------- powiadomienie ----------
    private void goForeground() { goForeground(false); }
    /** mic = true: typ microphone (tylko podczas rozmowy głosowej, po wyraźnym podwójnym dotknięciu). Zwraca false, gdy system odmówi. */
    private boolean goForeground(boolean mic) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CH) == null) {
            NotificationChannel ch = new NotificationChannel(CH, "Asystent na ekranie głównym", NotificationManager.IMPORTANCE_LOW);
            ch.setDescription("Informuje, że asystent jest widoczny poza aplikacją.");
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        }
        PendingIntent open = PendingIntent.getActivity(this, 1, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        PendingIntent off = PendingIntent.getService(this, 2, new Intent(this, OverlayService.class).setAction(ACTION_STOP),
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat_asystent)
            .setContentTitle("Asystent jest na ekranie głównym")
            .setContentText(mic ? charName(charOfDay()) + " słucha — dotknij postaci, aby zakończyć rozmowę."
                : bodyMode() ? "Twój trener: " + charName(charOfDay()) + ". Dotknij dwa razy, aby porozmawiać; przytrzymaj, aby wrócić do aplikacji."
                : "Twój trener: " + charName(charOfDay()) + ". Przytrzymaj postać, aby porozmawiać.")
            .setContentIntent(open)
            .setOngoing(true)
            .setShowWhen(false)
            .addAction(new Notification.Action.Builder(null, "Wyłącz", off).build());
        if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_LOW);
        Notification n = b.build();
        try {
            if (Build.VERSION.SDK_INT >= 34) startForeground(NID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE | (mic ? ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE : 0));
            else if (Build.VERSION.SDK_INT >= 30 && mic) startForeground(NID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
            else startForeground(NID, n);
            micFgs = mic;
            return true;
        } catch (Exception e) {
            if (!mic) stopSelf();
            return false;
        }
    }

    // ---------- postać: trener z kreatora ----------
    // Obrazy postaci (PNG) przygotowuje aplikacja (assistant.js → AndroidBridge.setTrainerImage) w files/kf/<nazwa>.png.
    /** Preset głosu trenera (np. "m-sredni") — klucz dla głosu online i głosu z telefonu. */
    private String charOfDay() { return TrainerVoice.voiceId(this); }

    static void refreshFace() {
        OverlayService s = instance;
        if (s != null) s.h.post(() -> { s.applyLook(); s.showMood(s.baseMood(), 0); s.goForeground(s.convo); });
    }
    /** Nowe obrazy postaci zapisane przez aplikację (po zmianie wyglądu w kreatorze). */
    static void refreshImages() {
        OverlayService s = instance;
        if (s != null) s.h.post(() -> { s.cache.clear(); s.shown = ""; s.lookKey = null; s.applyLook(); s.showMood(s.baseMood(), 0); });
    }
    private String charName(String c) { return TrainerVoice.name(this); }
    private String baseMood() { int hr = Calendar.getInstance().get(Calendar.HOUR_OF_DAY); return hr >= 21 || hr < 5 ? "sleepy" : "neutral"; }

    private Bitmap bmp(String c, String e) {
        String key = c + "-" + e;
        Bitmap b = cache.get(key);
        if (b != null) return b;
        java.io.File f = new java.io.File(new java.io.File(getFilesDir(), "kf"), e + ".png");
        if (f.exists()) { try { b = BitmapFactory.decodeFile(f.getAbsolutePath()); } catch (Exception ignored) { } }
        if (b == null && !"idle".equals(e)) return bmp(c, "idle");
        if (b == null) { try { b = BitmapFactory.decodeResource(getResources(), R.mipmap.ic_launcher); } catch (Exception ignored) { } }
        if (b != null) cache.put(key, b);
        return b;
    }
    private static String clipFor(String mood) {
        switch (mood) {
            case "laugh": return "laugh"; case "irritated": return "irritated"; case "angry": return "angry"; case "warning": return "warning";
            case "motivated": return "motivated"; case "happy": return "wave"; case "sleepy": return "sleepy"; default: return "idle";
        }
    }
    /** Trener z kreatora to zawsze cała postać. */
    private boolean bodyMode() { return true; }
    private static float scaleOf(String c) { return 1f; }
    private ObjectAnimator breath;
    /** Oddech: delikatne „unoszenie” postaci (skala w pionie od stóp). */
    private void ensureBreath() {
        if (face == null || breath != null) return;
        face.post(() -> { face.setPivotX(face.getWidth() / 2f); face.setPivotY(face.getHeight()); });
        breath = ObjectAnimator.ofFloat(face, "scaleY", 1f, 1.018f);
        breath.setDuration(1700); breath.setRepeatCount(ObjectAnimator.INFINITE); breath.setRepeatMode(ObjectAnimator.REVERSE);
        breath.start();
    }
    private final Runnable talkR = new Runnable() {
        boolean open;
        @Override public void run() {
            if (face == null || !"speak".equals(vstate)) return;
            open = !open; Bitmap b = bmp("kf", open ? "talk" : "idle"); if (b != null) face.setImageBitmap(b);
            h.postDelayed(this, open ? 170 : 130);
        }
    };
    private boolean showClip(String clip, boolean loop) {
        Bitmap b = bmp("kf", clip);
        if (b == null) return false;
        face.setImageBitmap(b); ensureBreath();
        return true;
    }
    private void showMood(String mood, long ms) {
        if (face == null) return;
        if (convo && bodyMode()) return; // podczas rozmowy głosowej animacją steruje setVState
        String c = charOfDay(), k = c + "-" + mood;
        if (bodyMode()) {
            boolean temp = ms > 0;
            String clip = temp ? clipFor(mood) : "idle"; // spoczynek: pętla idle; emocje — chwilowo po dotyku
            if (temp && "idle".equals(clip)) clip = "wave";
            String key = "body-" + clip + (temp ? "-t" + System.nanoTime() : "");
            if (temp || !key.equals(shown)) { if (showClip(clip, !temp)) shown = key; }
            h.removeCallbacks(revert);
            if (temp) h.postDelayed(revert, Math.max(ms, "sleepy".equals(clip) ? 4000 : 3000));
            return;
        }
        if (!k.equals(shown)) { Bitmap b = bmp(c, mood); if (b != null) { face.setImageBitmap(b); shown = k; } }
        h.removeCallbacks(revert);
        if (ms > 0) h.postDelayed(revert, ms);
    }
    private final Runnable revert = () -> showMood(baseMood(), 0);
    private final Runnable refresh = new Runnable() { @Override public void run() { if (attached) showMood(baseMood(), 0); h.postDelayed(this, 15 * 60 * 1000L); } };

    private int dp(float v) { return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics())); }

    private String lookKey;
    /** Wygląd okna: Zając — cała postać bez tła (64×128 dp); pozostali — twarz w kółku (70 dp). */
    void applyLook() {
        if (root == null || face == null || lp == null) return;
        boolean b = bodyMode();
        String key = b + ":" + charOfDay();
        if (key.equals(lookKey)) return;
        lookKey = key; shown = "";
        if (b) {
            root.setBackground(null); root.setPadding(0, 0, 0, 0); root.setElevation(0);
            face.setScaleType(ImageView.ScaleType.FIT_CENTER); face.setClipToOutline(false);
            float sc = scaleOf(charOfDay());
            lp.height = dp(184 * sc); lp.width = Math.round(lp.height * 450f / 800f); // v1.3.4: większy Zając (~184 dp); v1.3.5: skala per postać
            if (glow != null) glow.setVisibility(View.VISIBLE);
        } else {
            GradientDrawable ring = new GradientDrawable();
            ring.setShape(GradientDrawable.OVAL);
            ring.setColor(Color.parseColor("#152740"));
            ring.setStroke(dp(3), Color.parseColor("#8FC1FF"));
            root.setBackground(ring);
            root.setPadding(dp(3), dp(3), dp(3), dp(3));
            root.setElevation(dp(6));
            face.setScaleType(ImageView.ScaleType.CENTER_CROP); face.setClipToOutline(true);
            lp.width = dp(70); lp.height = dp(70);
            if (glow != null) glow.setVisibility(View.GONE);
        }
        clamp();
        if (attached) { try { wm.updateViewLayout(root, lp); } catch (Exception ignored) { } }
    }

    private void buildViews() {
        int size = dp(70);
        root = new FrameLayout(this);
        root.setClipChildren(false);
        // v1.3.4: wskaźnik rozmowy głosowej bez tekstu — pulsująca poświata za postacią
        glow = new View(this);
        glow.setAlpha(0f);
        root.addView(glow, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        face = new ImageView(this);
        face.setScaleType(ImageView.ScaleType.CENTER_CROP);
        face.setOutlineProvider(new ViewOutlineProvider() { @Override public void getOutline(View v, Outline o) { o.setOval(0, 0, v.getWidth(), v.getHeight()); } });
        face.setClipToOutline(true);
        face.setContentDescription("Asystent");
        root.addView(face, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));

        int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
        lp = new WindowManager.LayoutParams(size, size, type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS, PixelFormat.TRANSLUCENT);
        lp.gravity = Gravity.TOP | Gravity.START;
        DisplayMetrics dm = getResources().getDisplayMetrics();
        SharedPreferences p = AssistantBridge.prefs(this);
        lp.x = p.getInt("ox", dm.widthPixels - size - dp(16));
        lp.y = p.getInt("oy", dm.heightPixels / 2);
        applyLook();
        root.setOnTouchListener(new Touch());
        showMood(baseMood(), 0);
    }

    private void clamp() {
        DisplayMetrics dm = getResources().getDisplayMetrics();
        lp.x = Math.max(0, Math.min(lp.x, dm.widthPixels - lp.width));
        lp.y = Math.max(0, Math.min(lp.y, dm.heightPixels - lp.height - dp(24)));
    }

    private void applyVisibility() {
        if (root == null) return;
        if (appVisible) { if (convo) stopConvo(null, true); detach(); removeBubble(); return; }
        if (!attached) {
            try {
                clamp();
                applyLook();
                wm.addView(root, lp);
                attached = true;
                showMood(baseMood(), 0);
                h.removeCallbacks(refresh); h.postDelayed(refresh, 15 * 60 * 1000L);
            } catch (Exception e) { attached = false; }
        }
    }

    private void detach() {
        if (attached && root != null) { try { wm.removeView(root); } catch (Exception ignored) { } }
        attached = false;
        h.removeCallbacks(refresh);
    }

    // ---------- dymek ----------
    private final Runnable hideBubble = this::removeBubble;
    private void say(String text) {
        if (!attached) return;
        removeBubble();
        bubble = new TextView(this);
        bubble.setText(text);
        bubble.setTextColor(Color.parseColor("#E8EEF6"));
        bubble.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        bubble.setPadding(dp(12), dp(9), dp(12), dp(9));
        bubble.setMaxWidth(dp(220));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.parseColor("#F2152740"));
        bg.setCornerRadius(dp(14));
        bg.setStroke(dp(1), Color.parseColor("#425A7A"));
        bubble.setBackground(bg);
        int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
        blp = new WindowManager.LayoutParams(WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT, type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE, PixelFormat.TRANSLUCENT);
        blp.gravity = Gravity.TOP | Gravity.START;
        bubble.measure(View.MeasureSpec.makeMeasureSpec(dp(220), View.MeasureSpec.AT_MOST), View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED));
        int bw = bubble.getMeasuredWidth(), bh = bubble.getMeasuredHeight();
        DisplayMetrics dm = getResources().getDisplayMetrics();
        blp.x = Math.max(dp(8), Math.min(lp.x + lp.width / 2 - bw / 2, dm.widthPixels - bw - dp(8)));
        blp.y = lp.y > bh + dp(16) ? lp.y - bh - dp(8) : lp.y + lp.height + dp(8);
        try { wm.addView(bubble, blp); bubbleAttached = true; } catch (Exception e) { bubbleAttached = false; }
        h.removeCallbacks(hideBubble);
        h.postDelayed(hideBubble, 2800);
    }
    private void removeBubble() {
        if (bubbleAttached && bubble != null) { try { wm.removeView(bubble); } catch (Exception ignored) { } }
        bubbleAttached = false; bubble = null;
    }

    private String pick(String... a) { return a[rnd.nextInt(a.length)]; }
    private String tapLine() {
        boolean f = TrainerVoice.female(this); String n = TrainerVoice.name(this);
        switch (TrainerVoice.pers(this)) {
            case "sierzant": return pick("Bez wymówek! Trening czeka.", "Do roboty! " + n + " " + (f ? "pilnowała" : "pilnował") + " już gorszych leniuchów.", "Przytrzymaj mnie — melduj się!");
            case "mentor": return pick("Spokojnie. Technika przed ciężarem.", "Oddech, skupienie, regularność.", "Przytrzymaj mnie — porozmawiamy.");
            case "zartownis": return pick("Hej! Mięśnie same się nie zrobią… niestety.", n + " " + (f ? "gotowa" : "gotowy") + ". A Ty?", "Dotknij mnie dwa razy — pogadamy!");
            default: return pick("Hej! Działamy dziś?", "Piątka! " + n + " " + (f ? "czekała" : "czekał") + " na Ciebie.", "Przytrzymaj mnie — pogadamy!");
        }
    }

    private void jump() {
        final int y0 = lp.y;
        ValueAnimator va = ValueAnimator.ofFloat(0f, 1f, 0f);
        va.setDuration(600);
        va.addUpdateListener(a -> { if (!attached) return; lp.y = y0 - Math.round((float) a.getAnimatedValue() * dp(60)); try { wm.updateViewLayout(root, lp); } catch (Exception ignored) { } });
        va.start();
        showMood("laugh", 2600);
        sayOrSpeak(pick("Hop! Hahaha!", "Wiiii! Jeszcze raz!", "Skok jak po dobrym przysiadzie!"));
    }

    /** Przytrzymanie Zająca na ekranie głównym: wróć do aplikacji (bez otwierania czatu). */
    private void bringAppToFront() {
        root.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS);
        Intent i = new Intent(this, MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        try { startActivity(i); } catch (Exception ignored) { }
    }

    private boolean voiceMode() { return "voice".equals(AssistantBridge.prefs(this).getString("mode", "text")); }
    /** Tryb głosowy + Zając: reakcje tylko mówione (bez dymka); w przeciwnym razie dymek. */
    private void sayOrSpeak(String text) {
        if (bodyMode() && voiceMode() && !muted()) { removeBubble(); if (!convo) speak(text); }
        else say(text);
    }
    /** Podwójne dotknięcie Zająca: tryb głosowy — rozmowa bez okna; tekstowy — aplikacja z czatem. */
    private void doubleTap() {
        root.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);
        if (convo) { stopConvo(null, false); return; }
        if (!voiceMode()) { openChat(); return; }
        removeBubble();
        Intent i = new Intent(this, VoiceStartActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_ANIMATION);
        try { startActivity(i); } catch (Exception e) { speak("Nie mogę teraz włączyć mikrofonu. Otwórz aplikację, aby porozmawiać."); }
    }

    static void onModeChanged() {
        OverlayService s = instance;
        if (s != null) s.h.post(() -> { if (s.convo && !s.voiceMode()) s.stopConvo(null, true); s.goForeground(s.convo); });
    }

    // ---------- v1.3.4: rozmowa głosowa na ekranie głównym (SpeechRecognizer + TextToSpeech w usłudze) ----------
    // Odpowiedzi: ta sama polska logika co w aplikacji (assistant.js) — ukryty WebView ładuje stronę aplikacji z assets
    // i wywołuje TWA.answerPlain(tekst). Dane (plan, kalorie, płeć) z tego samego localStorage co aplikacja.
    private View glow;
    private ObjectAnimator glowAnim;
    private boolean convo, speaking, micFgs, ttsReady, ttsFailed, brainReady;
    private long lastHeard;
    private int retry;
    private SpeechRecognizer rec;
    private TextToSpeech tts;
    private String pendingSay;
    private WebView brain;
    private final ArrayList<Runnable> brainQ = new ArrayList<>();
    private String vstate = "";
    private static final long SILENCE_MS = 45000;
    private final Runnable listenR = this::listen;
    private final Runnable ttsSafety = this::onTtsDone;

    private void setVState(String st) {
        vstate = st == null ? "" : st;
        if (glow == null || face == null) return;
        if (glowAnim != null) { glowAnim.cancel(); glowAnim = null; }
        if (vstate.isEmpty()) {
            glow.setAlpha(0f);
            shown = ""; h.removeCallbacks(revert);
            boolean c = convo; convo = false; showMood(baseMood(), 0); convo = c;
            return;
        }
        int col = "speak".equals(vstate) ? 0xFF49C78D : "think".equals(vstate) ? 0xFFF0B35A : 0xFFEF7D7D;
        GradientDrawable g = new GradientDrawable();
        g.setShape(GradientDrawable.OVAL);
        g.setGradientType(GradientDrawable.RADIAL_GRADIENT);
        g.setGradientRadius(dp(62));
        g.setColors(new int[]{ (col & 0x00FFFFFF) | 0x99000000, (col & 0x00FFFFFF) | 0x33000000, 0x00000000 });
        glow.setBackground(g);
        glowAnim = ObjectAnimator.ofFloat(glow, "alpha", 0.35f, 1f);
        glowAnim.setDuration("speak".equals(vstate) ? 500 : 650);
        glowAnim.setRepeatCount(ObjectAnimator.INFINITE);
        glowAnim.setRepeatMode(ObjectAnimator.REVERSE);
        glowAnim.start();
        h.removeCallbacks(revert); h.removeCallbacks(talkR);
        if (bodyMode()) {
            String clip = "speak".equals(vstate) ? "talk" : "think".equals(vstate) ? "motivated" : "idle";
            String key = "voice-" + clip;
            if (!key.equals(shown) && showClip(clip, true)) shown = key;
            h.removeCallbacks(talkR); if ("speak".equals(vstate)) h.postDelayed(talkR, 150);
        }
    }

    private void startConvo() {
        if (convo) return;
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { goForeground(false); speak("Rozpoznawanie mowy nie jest dostępne na tym urządzeniu."); return; }
        convo = true; lastHeard = System.currentTimeMillis(); retry = 0;
        ensureBrain();
        aiHist.clear();
        speak("Cześć, tu " + charName(charOfDay()) + ". Słucham.");
    }

    private void stopConvo(String note, boolean silent) {
        boolean was = convo;
        convo = false;
        h.removeCallbacks(listenR); h.removeCallbacks(ttsSafety);
        try { if (rec != null) { rec.cancel(); rec.destroy(); } } catch (Exception ignored) { }
        rec = null;
        speaking = false;
        VoicePlayer.stop();
        try { if (tts != null) tts.stop(); } catch (Exception ignored) { }
        destroyBrain();
        if (was || !vstate.isEmpty()) setVState(null);
        if (note != null && !silent) speak(note);
        else if (micFgs) goForeground(false);
    }

    private void speak(String text) {
        if (text == null || text.isEmpty()) { onTtsDoneLater(); return; }
        if (muted()) { onTtsDoneLater(); return; }
        try { if (rec != null) rec.cancel(); } catch (Exception ignored) { }
        speaking = true;
        if (convo) setVState("speak");
        h.removeCallbacks(ttsSafety);
        h.postDelayed(ttsSafety, Math.max(5000, text.length() * 95L) + 6000);
        speakDevice(text);
    }
    private long ttsBlockUntil;
    /** Odpowiedź AI: oryginalny głos trenera online (Gemini TTS), a przy błędzie/limicie — głos z telefonu z krótką informacją w dymku. */
    private void speakAi(final String ans) {
        if (AssistantBridge.prefs(this).getBoolean("onlineVoice", true) && !muted() && SecureKeys.has(this, "gemini") && System.currentTimeMillis() >= ttsBlockUntil) {
            speaking = true; if (convo) setVState("speak");
            h.removeCallbacks(ttsSafety); h.postDelayed(ttsSafety, 70000);
            final String who = charOfDay();
            new Thread(() -> {
                final AiClient.Result r = GeminiTts.file(OverlayService.this, ans, who, SecureKeys.get(OverlayService.this, "gemini"));
                h.post(() -> {
                    if (!convo) return;
                    if (r.ok()) { VoicePlayer.playFile(r.text, () -> h.post(this::onTtsDone), () -> h.post(() -> speak(ans))); return; }
                    ttsBlockUntil = System.currentTimeMillis() + ("quota".equals(r.code) ? 600000L : "auth".equals(r.code) ? 3600000L : 120000L);
                    say("Głos online niedostępny — czytam głosem z telefonu. " + AiClient.errText(r.code, r.text));
                    speak(ans);
                });
            }, "ov-tts").start();
            return;
        }
        speak(ans);
    }
    private void speakDevice(String text) {
        if (ttsFailed) { onTtsDoneLater(); return; }
        if (tts == null) {
            pendingSay = text;
            tts = new TextToSpeech(getApplicationContext(), status -> h.post(() -> {
                if (status != TextToSpeech.SUCCESS || tts == null) { ttsFailed = true; onTtsDone(); return; }
                tts.setLanguage(new Locale("pl", "PL"));
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) { }
                    @Override public void onDone(String id) { h.post(OverlayService.this::onTtsDone); }
                    @Override public void onError(String id) { h.post(OverlayService.this::onTtsDone); }
                });
                ttsReady = true;
                if (pendingSay != null) { String t = pendingSay; pendingSay = null; ttsSay(t); }
            }));
            return;
        }
        if (!ttsReady) { pendingSay = text; return; }
        ttsSay(text);
    }
    private boolean muted() { return AssistantBridge.prefs(this).getBoolean("mute", false); }
    private void ttsSay(String t) {
        TrainerVoice.apply(this, tts);
        try { tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, "ov"); } catch (Exception e) { onTtsDone(); }
    }
    private void onTtsDoneLater() { h.post(this::onTtsDone); }
    private void onTtsDone() {
        h.removeCallbacks(ttsSafety);
        if (!speaking) return;
        speaking = false;
        if (convo) { h.removeCallbacks(listenR); h.postDelayed(listenR, 350); }
        else { if (!vstate.isEmpty()) setVState(null); if (micFgs) goForeground(false); }
    }

    private void listen() {
        if (!convo || speaking || !attached) return;
        setVState("listen");
        try {
            if (rec == null) {
                rec = SpeechRecognizer.createSpeechRecognizer(this);
                rec.setRecognitionListener(new RecognitionListener() {
                    @Override public void onReadyForSpeech(Bundle b) { }
                    @Override public void onBeginningOfSpeech() { }
                    @Override public void onRmsChanged(float v) { }
                    @Override public void onBufferReceived(byte[] b) { }
                    @Override public void onEndOfSpeech() { }
                    @Override public void onError(int code) { onSttError(code); }
                    @Override public void onResults(Bundle r) {
                        ArrayList<String> m = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                        String t = m != null && !m.isEmpty() && m.get(0) != null ? m.get(0).trim() : "";
                        if (t.isEmpty()) { onSttError(7); return; }
                        heard(t);
                    }
                    @Override public void onPartialResults(Bundle b) { }
                    @Override public void onEvent(int t, Bundle b) { }
                });
            }
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "pl-PL");
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "pl-PL");
            i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
            i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false);
            i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1500L);
            i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1500L);
            rec.startListening(i);
        } catch (Exception e) {
            stopConvo("Nie można uruchomić rozpoznawania mowy.", false);
        }
    }

    private void heard(String text) {
        if (!convo) return;
        lastHeard = System.currentTimeMillis(); retry = 0;
        setVState("think");
        ask(text, ans -> {
            if (!convo) return;
            if (ans == null || ans.isEmpty()) { speak("Nie zrozumiałem. Powtórz, proszę."); return; }
            if (askFailed) { say(ans); speak(ans.replaceAll("\\s*\\[[^\\]]*\\]", "")); } // dymek z kodem technicznym, głosem bez kodu
            else speakAi(ans);
        });
    }

    private void onSttError(int code) {
        if (!convo) return;
        if (code == 6 || code == 7) {
            if (System.currentTimeMillis() - lastHeard > SILENCE_MS) stopConvo("Kończę rozmowę po dłuższej ciszy. Dotknij mnie dwa razy, aby wznowić.", false);
            else { h.removeCallbacks(listenR); h.postDelayed(listenR, 250); }
            return;
        }
        if ((code == 5 || code == 8 || code == 11) && retry < 4) {
            retry++;
            if (code == 8) { try { if (rec != null) rec.destroy(); } catch (Exception ignored) { } rec = null; }
            h.removeCallbacks(listenR); h.postDelayed(listenR, 700L * retry);
            return;
        }
        stopConvo(sttText(code), false);
    }
    private static String sttText(int code) {
        switch (code) {
            case 1: return "Przekroczono czas połączenia. Kończę rozmowę.";
            case 2: return "Brak połączenia z usługą rozpoznawania mowy.";
            case 3: return "Problem z mikrofonem. Kończę rozmowę.";
            case 4: return "Usługa rozpoznawania mowy nie odpowiada.";
            case 9: return "Brak zgody na mikrofon. Możesz ją włączyć w ustawieniach Androida.";
            case 12: case 13: return "Język polski nie jest obsługiwany przez rozpoznawanie mowy na tym urządzeniu.";
            case 14: return "Pobierz język polski do rozpoznawania mowy w ustawieniach Google.";
            default: return "Rozpoznawanie mowy nie zadziałało. Kończę rozmowę.";
        }
    }

    interface Answer { void on(String text); }
    private void ensureBrain() {
        if (brain != null) return;
        brainReady = false;
        try {
            brain = new WebView(this);
            WebSettings s = brain.getSettings();
            s.setJavaScriptEnabled(true);
            s.setDomStorageEnabled(true);
            s.setAllowFileAccess(false);
            s.setAllowContentAccess(false);
            s.setMediaPlaybackRequiresUserGesture(true);
            brain.setWebViewClient(new WebViewClient() {
                @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                    Uri u = req.getUrl();
                    if (!MainActivity.HOST.equals(u.getHost())) return null;
                    return MainActivity.serve(OverlayService.this, u.getPath(), req.getRequestHeaders());
                }
                @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) { return true; }
                @Override public void onPageFinished(WebView v, String url) {
                    // daj skryptom chwilę na start (boot czeka na dane planu)
                    h.postDelayed(() -> { brainReady = true; ArrayList<Runnable> q = new ArrayList<>(brainQ); brainQ.clear(); for (Runnable r : q) r.run(); }, 300);
                }
            });
            brain.loadUrl(MainActivity.START + "?nosplash&brain=1");
        } catch (Exception e) { brain = null; }
    }
    private void destroyBrain() {
        brainQ.clear(); brainReady = false;
        if (brain != null) { try { brain.stopLoading(); brain.destroy(); } catch (Exception ignored) { } brain = null; }
    }
    // v1.3.5: odpowiedź AI. Ukryty WebView zwraca synchronicznie kontekst (prompt systemowy z profilem/planem + odpowiedź offline + usługa),
    // a zapytanie HTTP wykonuje ten kod (klucz z Keystore). Przy braku klucza/internetu/limitu — odpowiedź offline. Historia rozmowy: aiHist (na sesję).
    private final ArrayList<String[]> aiHist = new ArrayList<>();
    private boolean askFailed;
    private void ask(final String q, final Answer cb) {
        askFailed = false;
        if (brain == null) ensureBrain();
        if (brain == null) { askFailed = true; cb.on("Nie udało się uruchomić asystenta AI. [BRAIN-NULL]"); return; }
        final boolean[] done = { false };
        final Runnable timeout = () -> { if (!done[0]) { done[0] = true; brainQ.clear(); askFailed = true; cb.on("Asystent AI nie wystartował na czas. Spróbuj ponownie. [BRAIN-TIMEOUT]"); } };
        Runnable run = () -> {
            if (brain == null) { if (!done[0]) { done[0] = true; askFailed = true; cb.on("Nie udało się uruchomić asystenta AI. [BRAIN-NULL]"); } return; }
            brain.evaluateJavascript("(function(){try{return window.TWA&&TWA.aiContext?TWA.aiContext(" + JSONObject.quote(q) + "):''}catch(e){return ''}})()", v -> {
                if (done[0]) return;
                done[0] = true; h.removeCallbacks(timeout);
                String off = "", sys = "", prov = "gemini", models = "";
                boolean on = false, cmd = false;
                try {
                    Object o = new JSONTokener(v).nextValue();
                    if (o instanceof String && !((String) o).isEmpty()) {
                        JSONObject j = new JSONObject((String) o);
                        off = j.optString("off", ""); sys = j.optString("sys", ""); prov = j.optString("prov", "gemini"); on = j.optBoolean("on", false); cmd = j.optBoolean("cmd", false);
                        org.json.JSONArray ma = j.optJSONArray("models");
                        StringBuilder sb = new StringBuilder();
                        if (ma != null) for (int i = 0; i < ma.length(); i++) { if (i > 0) sb.append(','); sb.append(ma.optString(i)); }
                        models = sb.toString();
                    }
                } catch (Exception ignored) { }
                final String offF = off; final boolean cmdF = cmd;
                AiClient.searchOn = AssistantBridge.prefs(this).getBoolean("aiSearch", false);
                if (!on || !SecureKeys.has(this, prov)) { cb.on(offF); return; } // AI wyłączone albo bez klucza — odpowiedź offline (jak w aplikacji)
                if (sys.isEmpty()) { askFailed = true; cb.on("Nie udało się wczytać kontekstu asystenta. [CTX-EMPTY]"); return; }
                final String sysF = sys, provF = prov, modelsF = models;
                aiHist.add(new String[] { "user", q });
                while (aiHist.size() > 24) aiHist.remove(0);
                final String msgs = histJson();
                new Thread(() -> {
                    AiClient.Result r = AiClient.chat(provF, modelsF, sysF, msgs, SecureKeys.get(OverlayService.this, provF));
                    h.post(() -> {
                        if (r.ok()) { String t = r.text.replaceAll("[*_`#]+", "").replace("\n", ". ").trim(); aiHist.add(new String[] { "model", t }); cb.on(t); }
                        else {
                            if (!aiHist.isEmpty()) aiHist.remove(aiHist.size() - 1);
                            // v1.3.9: błąd AI nigdy nie jest zastępowany wymyśloną odpowiedzią — komunikat z kodem; odpowiedź offline tylko dla jasnej komendy aplikacji
                            String em = AiClient.errText(r.code, r.text);
                            askFailed = true; cb.on(cmdF && !offF.isEmpty() ? offF + " " + em : "Nie udało się uzyskać odpowiedzi AI. " + em);
                        }
                    });
                }, "ai-overlay").start();
            });
        };
        h.postDelayed(timeout, 15000);
        if (brainReady) run.run(); else brainQ.add(run);
    }
    private String histJson() {
        org.json.JSONArray a = new org.json.JSONArray();
        String lastRole = null;
        for (String[] m : aiHist) {
            try {
                if (a.length() == 0 && !"user".equals(m[0])) continue;
                if (m[0].equals(lastRole)) { JSONObject l = a.getJSONObject(a.length() - 1); l.put("t", l.getString("t") + "\n" + m[1]); }
                else a.put(new JSONObject().put("r", m[0]).put("t", m[1]));
                lastRole = m[0];
            } catch (Exception ignored) { }
        }
        return a.toString();
    }

    private void openChat() {
        root.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS);
        Intent i = new Intent(this, MainActivity.class).putExtra(EXTRA_OPEN_CHAT, true)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        try { startActivity(i); } catch (Exception ignored) { }
    }

    private final class Touch implements View.OnTouchListener {
        float sx, sy; int px, py; boolean drag, longFired; VelocityTracker vt; int taps;
        final int slop = ViewConfiguration.get(OverlayService.this).getScaledTouchSlop();
        final Runnable lng = () -> { if (!drag) { longFired = true; if (bodyMode()) doubleTap(); else openChat(); } }; // v1.3.8: przytrzymanie = czat / rozmowa głosowa (wcześniej tylko wynosiło aplikację na wierzch)
        // v1.3.4 (Zając): rozróżnienie dotknięć ~280 ms — 1 reakcja, 2 rozmowa/czat, 3–4 śmiech; podczas rozmowy dotknięcie kończy
        final Runnable resolve = () -> {
            int n = taps; taps = 0;
            if (convo) { stopConvo(null, false); return; }
            if (n == 2) { doubleTap(); return; }
            if (n >= 3) { showMood("laugh", 2600); sayOrSpeak(pick("Hahaha, łaskocze!", "Hihi, przestań!")); return; }
            String m = baseMood();
            showMood("sleepy".equals(m) ? "sleepy" : pick("happy", "motivated", "neutral"), 2600);
            sayOrSpeak("sleepy".equals(m) ? "Ziew… Już późno, czas na sen." : tapLine());
        };
        final Runnable single = () -> {
            if (taps > 0 && taps < 3) {
                String m = baseMood();
                showMood("sleepy".equals(m) ? "sleepy" : pick("happy", "motivated", "neutral"), 2600);
                say("sleepy".equals(m) ? "Ziew… Już późno, czas na sen." : tapLine());
            }
            taps = 0;
        };

        @Override public boolean onTouch(View v, MotionEvent e) {
            switch (e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    sx = e.getRawX(); sy = e.getRawY(); px = lp.x; py = lp.y; drag = false; longFired = false;
                    if (vt != null) vt.recycle();
                    vt = VelocityTracker.obtain(); vt.addMovement(e);
                    h.postDelayed(lng, 550);
                    return true;
                case MotionEvent.ACTION_MOVE: {
                    if (vt != null) vt.addMovement(e);
                    float dx = e.getRawX() - sx, dy = e.getRawY() - sy;
                    if (!drag && Math.hypot(dx, dy) > slop) { drag = true; h.removeCallbacks(lng); removeBubble(); }
                    if (drag) { lp.x = px + Math.round(dx); lp.y = py + Math.round(dy); clamp(); try { wm.updateViewLayout(root, lp); } catch (Exception ignored) { } }
                    return true;
                }
                case MotionEvent.ACTION_UP:
                case MotionEvent.ACTION_CANCEL: {
                    h.removeCallbacks(lng);
                    float vx = 0, vy = 0;
                    if (vt != null) { vt.addMovement(e); vt.computeCurrentVelocity(1000); vx = vt.getXVelocity(); vy = vt.getYVelocity(); vt.recycle(); vt = null; }
                    if (longFired) return true;
                    if (drag) {
                        AssistantBridge.prefs(OverlayService.this).edit().putInt("ox", lp.x).putInt("oy", lp.y).apply();
                        if (e.getActionMasked() == MotionEvent.ACTION_UP && vy < -dp(900) && Math.abs(vy) > Math.abs(vx) * 1.2f) jump();
                        return true;
                    }
                    if (e.getActionMasked() == MotionEvent.ACTION_CANCEL) return true;
                    if (bodyMode()) {
                        taps++;
                        h.removeCallbacks(resolve);
                        if (taps >= 5) { taps = 0; if (!convo) { showMood("irritated", 3200); sayOrSpeak(pick("Ej, ej! Wystarczy tego klikania!", "Spokojnie, ja nie uciekam!")); } v.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS); return true; }
                        h.postDelayed(resolve, 280);
                        return true;
                    }
                    taps++;
                    h.removeCallbacks(single);
                    if (taps >= 5) { taps = 0; showMood("irritated", 3200); say(pick("Ej, ej! Wystarczy tego klikania!", "Spokojnie, ja nie uciekam!")); v.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS); return true; }
                    if (taps == 3) { showMood("laugh", 2600); say(pick("Hahaha, łaskocze!", "Hihi, przestań!")); }
                    h.postDelayed(single, 330);
                    return true;
                }
            }
            return false;
        }
    }
}
