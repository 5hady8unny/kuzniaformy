package pl.kuzniaformy.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;

import java.nio.charset.StandardCharsets;
import java.security.KeyStore;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * Klucze API usług AI: szyfrowane AES-GCM kluczem z Android Keystore, szyfrogram w prywatnych SharedPreferences.
 * Klucz nigdy nie trafia do JavaScriptu ani do logów (JS dostaje tylko informację „jest / nie ma”).
 * Gdy Keystore jest niedostępny, zapis się nie powiedzie (nie zapisujemy jawnym tekstem).
 */
final class SecureKeys {
    private static final String ALIAS = "kuzniaformy_ai_v1", PREFS = "ai_keys";
    private SecureKeys() { }

    private static SharedPreferences sp(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    private static SecretKey key() throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (ks.containsAlias(ALIAS)) return (SecretKey) ks.getKey(ALIAS, null);
        KeyGenerator kg = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        kg.init(new KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());
        return kg.generateKey();
    }

    static boolean has(Context c, String prov) { return sp(c).contains("k_" + prov); }

    static boolean put(Context c, String prov, String secret) {
        try {
            Cipher ci = Cipher.getInstance("AES/GCM/NoPadding");
            ci.init(Cipher.ENCRYPT_MODE, key());
            byte[] enc = ci.doFinal(secret.getBytes(StandardCharsets.UTF_8));
            String v = Base64.encodeToString(ci.getIV(), Base64.NO_WRAP) + ":" + Base64.encodeToString(enc, Base64.NO_WRAP);
            return sp(c).edit().putString("k_" + prov, v).commit();
        } catch (Exception e) { return false; }
    }

    /** Zwraca klucz albo null (brak / uszkodzony — wtedy usuwa wpis). */
    static String get(Context c, String prov) {
        String v = sp(c).getString("k_" + prov, null);
        if (v == null) return null;
        try {
            String[] p = v.split(":");
            Cipher ci = Cipher.getInstance("AES/GCM/NoPadding");
            ci.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, Base64.decode(p[0], Base64.NO_WRAP)));
            return new String(ci.doFinal(Base64.decode(p[1], Base64.NO_WRAP)), StandardCharsets.UTF_8);
        } catch (Exception e) { sp(c).edit().remove("k_" + prov).apply(); return null; }
    }

    static void remove(Context c, String prov) { sp(c).edit().remove("k_" + prov).apply(); }
}
