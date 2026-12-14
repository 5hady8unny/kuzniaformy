package pl.kuzniaformy.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;

/**
 * v1.3.4: przezroczysta „trampolina” dla rozmowy głosowej z ekranu głównego.
 * Usługa pierwszoplanowa typu microphone może zostać uruchomiona tylko, gdy aplikacja ma widoczną aktywność —
 * ta aktywność jest widoczna przez ułamek sekundy (bez interfejsu), w razie potrzeby prosi o zgodę na mikrofon,
 * przekazuje start rozmowy do OverlayService i od razu się zamyka.
 */
public class VoiceStartActivity extends Activity {
    private static final int REQ = 51;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ);
            return;
        }
        pending = true;
    }

    private boolean pending, sent;

    // start usługi dopiero, gdy aktywność jest na wierzchu (wtedy wolno włączyć typ microphone)
    @Override protected void onResume() { super.onResume(); if (pending) { pending = false; go(true); } }

    @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
        super.onRequestPermissionsResult(code, p, r);
        go(r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED);
    }

    private void go(boolean granted) {
        if (sent) return; sent = true;
        Intent i = new Intent(this, OverlayService.class).setAction(granted ? OverlayService.ACTION_VOICE : OverlayService.ACTION_VOICE_DENIED);
        try {
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
        } catch (Exception ignored) { }
        // zostań widoczna chwilę, aż usługa przełączy się na typ microphone
        new Handler(Looper.getMainLooper()).postDelayed(() -> { finish(); overridePendingTransition(0, 0); }, 600);
    }

    @Override protected void onPause() { super.onPause(); overridePendingTransition(0, 0); }
}
