package pl.kuzniaformy.app;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * Klient usług AI (blokujący — wołać z wątku roboczego). Gemini: generateContent (v1beta; x-goog-api-key, w razie odmowy ?key= i — dla kluczy „AQ.” — Bearer);
 * Grok (xAI) i ChatGPT (OpenAI): chat/completions z nagłówkiem Authorization: Bearer. Adresy są stałe (klucz trafia tylko do wybranej usługi).
 * Klucza ani treści rozmowy nie logujemy.
 */
final class AiClient {
    private AiClient() { }

    /** Komunikat po polsku dla kodu błędu (jak ERR_TXT w ai.js) + znacznik techniczny w nawiasach. */
    static String errText(String code, String detail) {
        String m;
        switch (code == null ? "other" : code) {
            case "nokey": m = "Brak klucza API."; break;
            case "auth": m = "Klucz nie został przyjęty (sprawdź, czy jest poprawny i aktywny)."; break;
            case "quota": m = "Limit zapytań wyczerpany albo konto bez środków. Spróbuj później."; break;
            case "model": m = "Model niedostępny dla tego klucza."; break;
            case "net": m = "Nie udało się połączyć z usługą AI (sieć)."; break;
            case "dns": m = "Nie można znaleźć serwera usługi AI (DNS). Sprawdź internet, VPN lub prywatny DNS w telefonie."; break;
            case "timeout": m = "Usługa AI odpowiada zbyt wolno (przekroczono czas). Spróbuj ponownie."; break;
            case "ssl": m = "Błąd bezpiecznego połączenia (SSL). Sprawdź datę i godzinę w telefonie, VPN lub program antywirusowy."; break;
            case "region": m = "Darmowy plan Gemini nie jest dostępny w Twoim kraju/regionie albo wymaga włączenia rozliczeń w Google AI Studio."; break;
            case "blocked": m = "Usługa zablokowała tę odpowiedź (filtr bezpieczeństwa). Spróbuj inaczej sformułować pytanie."; break;
            case "empty": m = "Usługa AI zwróciła pustą odpowiedź."; break;
            default: m = "Usługa AI nie odpowiedziała poprawnie.";
        }
        return detail == null || detail.isEmpty() ? m : m + " [" + detail + "]";
    }

    static final class Result {
        final String code; // ok, nokey, auth, quota, region, model, net, dns, timeout, ssl, blocked, empty, other
        final String text;
        Result(String code, String text) { this.code = code; this.text = text; }
        boolean ok() { return "ok".equals(code); }
    }

    /** Czyści klucz wklejony ze schowka: białe/niewidzialne znaki, cudzysłowy, „Bearer ”, „key=”, końcowy przecinek. */
    static String normKey(String k) {
        if (k == null) return "";
        k = k.replaceAll("[\\u200b-\\u200f\\u2060\\ufeff\\u00a0]", "").trim();
        k = k.replaceAll("(?i)^(authorization:\\s*)?bearer\\s+", "").replaceAll("(?i)^(x-goog-api-key:|api[_ -]?key\\s*[=:]|key\\s*=)\\s*", "");
        k = k.replaceAll("^[\"'`\u201c\u201d\u2018\u2019<\\[(]+", "").replaceAll("[\"'`\u201c\u201d\u2018\u2019>\\])]+[,;.]?$", "").replaceAll("[,;]$", "");
        return k.trim();
    }
    static boolean keyOk(String k) { return k != null && k.length() >= 20 && k.length() <= 400 && k.matches("[\\x21-\\x7e]+"); }

    /** msgs: JSON [{"r":"user|model","t":"…"}]; modelsCsv: lista modeli do próby po kolei. Przy błędzie Result.text to krótki opis techniczny (HTTP + powód), bez klucza. */
    static Result chat(String prov, String modelsCsv, String system, String msgsJson, String key) {
        key = normKey(key);
        if (key.isEmpty()) return new Result("nokey", "");
        if (!"gemini".equals(prov) && !"grok".equals(prov) && !"openai".equals(prov)) return new Result("other", "");
        if (!keyOk(key)) return new Result("auth", "klucz zawiera niedozwolone znaki");
        Result last = new Result("other", "");
        final long deadline = System.currentTimeMillis() + TOTAL_MS;
        try {
            JSONArray msgs = new JSONArray(msgsJson);
            for (String model : orderModels(modelsCsv)) {
                model = model.trim();
                if (model.isEmpty() || !model.matches("[A-Za-z0-9._\\-]{1,60}")) continue;
                if (System.currentTimeMillis() > deadline) { last = new Result("timeout", "TIMEOUT"); break; }
                Result r;
                try {
                    if ("gemini".equals(prov)) {
                        r = geminiOne(model, system, msgs, key, searchOn);
                        if (searchOn && !r.ok() && !"auth".equals(r.code) && !"net".equals(r.code)) r = geminiOne(model, system, msgs, key, false); // bez wyszukiwania
                    } else r = compat(prov, model, system, msgs, key);
                } catch (java.io.IOException e) {
                    r = netError(e, key);
                    // przekroczony czas jednego modelu: spróbuj kolejnego (szybszego); DNS/SSL/połączenie — nie ma sensu ponawiać
                    if (!"timeout".equals(r.code)) return r;
                }
                if ("model".equals(r.code) || "retry".equals(r.code) || "empty".equals(r.code) || "think".equals(r.code) || "timeout".equals(r.code)) { last = r; continue; }
                if (r.ok() && "gemini".equals(prov)) goodModel = model;
                return r;
            }
        } catch (Exception e) { return new Result("other", "wyjątek: " + e.getClass().getSimpleName()); }
        // wszystkie modele zawiodły: „model” (404), „timeout”, „empty” albo „other” z opisem
        String c = last.code;
        return new Result("model".equals(c) || "timeout".equals(c) || "empty".equals(c) ? c : "other", last.text);
    }

    /** v1.3.9: wyszukiwanie Google w odpowiedziach Gemini (ustawiane z ustawień; na darmowym kluczu wraca do zwykłej odpowiedzi). */
    static volatile boolean searchOn = false;

    static final int CONNECT_MS = 15000, READ_MS = 60000, TOTAL_MS = 100000;

    /** Mapuje wyjątek sieciowy na kod + krótki znacznik techniczny (bez klucza): dns, timeout, ssl, net. */
    static Result netError(Throwable e, String key) {
        Throwable t = e;
        for (int i = 0; i < 4 && t.getCause() != null && !(t instanceof java.net.UnknownHostException) && !(t instanceof javax.net.ssl.SSLException) && !(t instanceof java.net.SocketTimeoutException); i++) t = t.getCause();
        String n = t.getClass().getSimpleName();
        if (t instanceof java.net.UnknownHostException) return new Result("dns", "DNS");
        if (t instanceof java.net.SocketTimeoutException || t instanceof java.io.InterruptedIOException) return new Result("timeout", "TIMEOUT");
        if (t instanceof javax.net.ssl.SSLException) return new Result("ssl", "SSL: " + hide(n + (t.getMessage() == null ? "" : " " + t.getMessage()), key));
        if (t instanceof java.net.ConnectException) return new Result("net", "CONNECT: " + hide(t.getMessage(), key));
        if (t instanceof java.net.NoRouteToHostException) return new Result("net", "ROUTE");
        return new Result("net", "IO: " + n);
    }

    // ---------- Gemini ----------
    private static final class Http { int status; String body; }

    private static Http post(String url, String key, String method, String json) throws java.io.IOException { return post(url, key, method, json, READ_MS, 1_000_000); }

    private static Http post(String url, String key, String method, String json, int readMs, int cap) throws java.io.IOException {
        HttpURLConnection c = null; boolean ok = false;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(CONNECT_MS); c.setReadTimeout(readMs); c.setUseCaches(false);
            c.setRequestProperty("Accept", "application/json");
            c.setRequestMethod("POST"); c.setDoOutput(true);
            c.setRequestProperty("Content-Type", "application/json; charset=utf-8");
            if ("hdr".equals(method)) c.setRequestProperty("x-goog-api-key", key);
            else if ("bearer".equals(method)) c.setRequestProperty("Authorization", "Bearer " + key);
            try (OutputStream o = c.getOutputStream()) { o.write(json.getBytes(StandardCharsets.UTF_8)); }
            Http h = new Http(); h.status = c.getResponseCode();
            InputStream in = h.status >= 400 ? c.getErrorStream() : c.getInputStream();
            h.body = in == null ? "" : read(in, cap);
            ok = true;
            return h; // v1.3.9: bez disconnect() — połączenie wraca do puli keep-alive (kolejne zapytanie bez nowego TLS)
        } finally { if (c != null && !ok) c.disconnect(); }
    }

    /** v1.3.9: najniższy poziom myślenia przyjmowany przez model (zmierzone na żywym API: 3.8/3.7 nie przyjmują „minimal”; 3.1-lite domyślnie nie myśli). */
    static String thinkLevel(String model) {
        if (model.startsWith("gemini-3.1-flash-lite")) return null;
        if (model.startsWith("gemini-3.5-flash-lite") || model.startsWith("gemini-3.6-flash")) return "minimal";
        return model.startsWith("gemini-3") ? "low" : null;
    }

    static String geminiBody(String model, String system, JSONArray msgs, boolean think, boolean search) throws Exception {
        JSONObject body = new JSONObject();
        body.put("systemInstruction", new JSONObject().put("parts", new JSONArray().put(new JSONObject().put("text", system))));
        JSONArray cs = new JSONArray();
        for (int i = 0; i < msgs.length(); i++) {
            JSONObject m = msgs.getJSONObject(i);
            cs.put(new JSONObject().put("role", "user".equals(m.optString("r")) ? "user" : "model").put("parts", new JSONArray().put(new JSONObject().put("text", m.optString("t")))));
        }
        JSONObject gc = new JSONObject().put("maxOutputTokens", 2048);
        // gemini-3.x: poziom „thinkingLevel”, 2.5: budżet „thinkingBudget” (nigdy odwrotnie); myślenie zjada limit tokenów odpowiedzi
        String lv = thinkLevel(model);
        if (think && lv != null) gc.put("thinkingConfig", new JSONObject().put("thinkingLevel", lv));
        else if (think && model.startsWith("gemini-2.5")) gc.put("thinkingConfig", new JSONObject().put("thinkingBudget", 0));
        body.put("contents", cs).put("generationConfig", gc);
        if (search) body.put("tools", new JSONArray().put(new JSONObject().put("google_search", new JSONObject())));
        return body.toString();
    }

    /** Jedna próba modelu: nagłówek x-goog-api-key → ?key= → (tylko klucze „AQ.”) Authorization: Bearer; przy błędzie „thinking” ponowienie bez thinkingConfig. */
    private static Result geminiOne(String model, String system, JSONArray msgs, String key, boolean search) throws Exception {
        String base = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
        String[] methods = key.startsWith("AQ.") ? new String[] { "hdr", "qs", "bearer" } : new String[] { "hdr", "qs" };
        Result lastAuth = null;
        for (String m : methods) {
            for (int t = 0; t < 2; t++) {
                boolean think = t == 0;
                String url = "qs".equals(m) ? base + "?key=" + java.net.URLEncoder.encode(key, "UTF-8") : base;
                Http h = post(url, key, m, geminiBody(model, system, msgs, think, search));
                Result r = parseGemini(h.status, h.body, key);
                if ("think".equals(r.code) && think) continue;
                if ("auth".equals(r.code)) { lastAuth = r; break; }
                return r;
            }
        }
        return lastAuth != null ? lastAuth : new Result("other", "brak odpowiedzi");
    }

    private static String hide(String t, String key) {
        if (t == null) return "";
        if (key != null && !key.isEmpty()) t = t.replace(key, "***");
        t = t.replaceAll("\\s+", " ").trim();
        return t.length() > 120 ? t.substring(0, 120) : t;
    }

    /** Czysta funkcja (testowana na przykładowych JSON-ach). Kody: ok, auth, quota, region, model, think, retry, empty, blocked, other. */
    static Result parseGemini(int status, String body, String key) {
        JSONObject j = null;
        try { j = new JSONObject(body == null ? "" : body); } catch (Exception ignored) { }
        if (status < 200 || status >= 300) {
            JSONObject er = j == null ? null : j.optJSONObject("error");
            String st = er == null ? "" : er.optString("status", ""), msg = er == null ? "" : er.optString("message", ""), reason = "";
            JSONArray det = er == null ? null : er.optJSONArray("details");
            if (det != null) for (int i = 0; i < det.length() && reason.isEmpty(); i++) { JSONObject d = det.optJSONObject(i); if (d != null) reason = d.optString("reason", ""); }
            String tag = "HTTP " + status + (!reason.isEmpty() ? " · " + reason : !st.isEmpty() ? " · " + st : "");
            String all = (st + " " + reason + " " + msg).toLowerCase(java.util.Locale.ROOT);
            if (status == 429 || all.matches("(?s).*(resource_exhausted|quota).*")) return new Result("quota", tag);
            if (status == 401 || all.matches("(?s).*(api_key_invalid|api key not valid|api key expired|unauthenticated|api_key_service_blocked|access_token_type_unsupported).*")) return new Result("auth", tag);
            if (all.matches("(?s).*(failed_precondition|location is not supported|free tier is not available|user location).*")) return new Result("region", tag);
            if (status == 403 || all.contains("permission_denied")) return new Result("auth", tag);
            if (all.contains("thinking")) return new Result("think", tag);
            if (status == 404 || all.matches("(?s).*(not_found|is not found|not supported for generatecontent).*")) return new Result("model", tag);
            if (status >= 500 || all.matches("(?s).*(unavailable|internal|deadline_exceeded|overloaded).*")) return new Result("retry", tag);
            return new Result("retry", tag + (msg.isEmpty() ? "" : " · " + hide(msg, key)));
        }
        if (j == null) return new Result("retry", "HTTP " + status + " · odpowiedź nie jest JSON");
        JSONObject pf = j.optJSONObject("promptFeedback");
        if (pf != null && !pf.optString("blockReason", "").isEmpty()) return new Result("blocked", pf.optString("blockReason"));
        JSONArray cands = j.optJSONArray("candidates");
        JSONObject c = cands == null ? null : cands.optJSONObject(0);
        if (c == null) return new Result("empty", "brak kandydatów");
        JSONObject content = c.optJSONObject("content");
        JSONArray parts = content == null ? null : content.optJSONArray("parts");
        StringBuilder sb = new StringBuilder();
        if (parts != null) for (int i = 0; i < parts.length(); i++) {
            JSONObject p = parts.optJSONObject(i);
            if (p == null || p.optBoolean("thought", false)) continue; // pomijamy „myśli” modelu
            sb.append(p.optString("text", ""));
        }
        String text = sb.toString().trim();
        if (!text.isEmpty()) return new Result("ok", text);
        String fr = c.optString("finishReason", "");
        if (fr.matches("(?s).*(SAFETY|RECITATION|PROHIBITED|BLOCKLIST|SPII).*")) return new Result("blocked", fr);
        return new Result("empty", fr.isEmpty() ? "pusta odpowiedź" : fr);
    }


    // ---------- v1.3.9: strumień (SSE) — tekst na bieżąco, bez łańcucha prób przy udanej odpowiedzi ----------
    interface Delta { void on(String soFar); }
    static volatile String goodModel = null, goodMethod = null;
    static final int STREAM_READ_MS = 12000;

    /** Najpierw ostatnio działający model (jeśli jest na liście), potem reszta w podanej kolejności. */
    static String[] orderModels(String csv) {
        java.util.ArrayList<String> l = new java.util.ArrayList<>();
        for (String m : csv.split(",")) { m = m.trim(); if (!m.isEmpty()) l.add(m); }
        String g = goodModel;
        if (g != null && l.remove(g)) l.add(0, g);
        return l.toArray(new String[0]);
    }

    /** Jak chat(), ale Gemini idzie strumieniem i woła d.on(tekst_do_tej_pory); inne usługi — jedna odpowiedź na końcu. */
    static Result chatStream(String prov, String modelsCsv, String system, String msgsJson, String key, Delta d) {
        if (!"gemini".equals(prov)) { Result r = chat(prov, modelsCsv, system, msgsJson, key); if (r.ok() && d != null) d.on(r.text); return r; }
        key = normKey(key);
        if (key.isEmpty()) return new Result("nokey", "");
        if (!keyOk(key)) return new Result("auth", "klucz zawiera niedozwolone znaki");
        Result last = new Result("other", "");
        final long deadline = System.currentTimeMillis() + TOTAL_MS;
        try {
            JSONArray msgs = new JSONArray(msgsJson);
            for (String model : orderModels(modelsCsv)) {
                if (!model.matches("[A-Za-z0-9._\\-]{1,60}")) continue;
                if (System.currentTimeMillis() > deadline) { last = new Result("timeout", "TIMEOUT"); break; }
                Result r;
                try {
                    r = geminiStream(model, system, msgs, key, searchOn, d);
                    if (searchOn && !r.ok() && !"auth".equals(r.code) && !"net".equals(r.code)) r = geminiStream(model, system, msgs, key, false, d);
                } catch (java.io.IOException e) {
                    r = netError(e, key);
                    if (!"timeout".equals(r.code)) return r;
                }
                if (r.ok()) { goodModel = model; return r; }
                if ("model".equals(r.code) || "retry".equals(r.code) || "empty".equals(r.code) || "think".equals(r.code) || "timeout".equals(r.code)) { last = r; continue; }
                return r;
            }
        } catch (Exception e) { return new Result("other", "wyjątek: " + e.getClass().getSimpleName()); }
        String c = last.code;
        return new Result("model".equals(c) || "timeout".equals(c) || "empty".equals(c) ? c : "other", last.text);
    }

    private static Result geminiStream(String model, String system, JSONArray msgs, String key, boolean search, Delta d) throws Exception {
        String base = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":streamGenerateContent?alt=sse";
        java.util.ArrayList<String> ms = new java.util.ArrayList<>(java.util.Arrays.asList(key.startsWith("AQ.") ? new String[] { "hdr", "qs", "bearer" } : new String[] { "hdr", "qs" }));
        String gm = goodMethod; if (gm != null && ms.remove(gm)) ms.add(0, gm);
        Result lastAuth = null;
        for (String m : ms) {
            for (int t = 0; t < 2; t++) {
                boolean think = t == 0;
                String url = "qs".equals(m) ? base + "&key=" + java.net.URLEncoder.encode(key, "UTF-8") : base;
                HttpURLConnection c = null; boolean clean = false;
                StringBuilder acc = new StringBuilder(); String fin = "", block = "";
                try {
                    c = (HttpURLConnection) new URL(url).openConnection();
                    c.setConnectTimeout(CONNECT_MS); c.setReadTimeout(STREAM_READ_MS); c.setUseCaches(false);
                    c.setRequestProperty("Accept", "text/event-stream");
                    c.setRequestMethod("POST"); c.setDoOutput(true);
                    c.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                    if ("hdr".equals(m)) c.setRequestProperty("x-goog-api-key", key); else if ("bearer".equals(m)) c.setRequestProperty("Authorization", "Bearer " + key);
                    try (OutputStream o = c.getOutputStream()) { o.write(geminiBody(model, system, msgs, think, search).getBytes(StandardCharsets.UTF_8)); }
                    int status = c.getResponseCode();
                    if (status < 200 || status >= 300) {
                        InputStream es = c.getErrorStream(); String eb = es == null ? "" : read(es, 200000); clean = true;
                        Result r = parseGemini(status, eb, key);
                        if ("think".equals(r.code) && think) continue;
                        if ("auth".equals(r.code)) { lastAuth = r; break; }
                        return r;
                    }
                    try (java.io.BufferedReader br = new java.io.BufferedReader(new java.io.InputStreamReader(c.getInputStream(), StandardCharsets.UTF_8))) {
                        String line;
                        while ((line = br.readLine()) != null) {
                            if (!line.startsWith("data:")) continue;
                            JSONObject j; try { j = new JSONObject(line.substring(5).trim()); } catch (Exception e) { continue; }
                            JSONObject pf = j.optJSONObject("promptFeedback"); if (pf != null && !pf.optString("blockReason", "").isEmpty()) block = pf.optString("blockReason");
                            JSONArray cands = j.optJSONArray("candidates"); JSONObject cd = cands == null ? null : cands.optJSONObject(0); if (cd == null) continue;
                            if (!cd.optString("finishReason", "").isEmpty()) fin = cd.optString("finishReason");
                            JSONObject content = cd.optJSONObject("content"); JSONArray parts = content == null ? null : content.optJSONArray("parts");
                            if (parts != null) for (int i = 0; i < parts.length(); i++) { JSONObject p = parts.optJSONObject(i); if (p != null && !p.optBoolean("thought", false)) acc.append(p.optString("text", "")); }
                            if (d != null && acc.length() > 0) d.on(acc.toString());
                        }
                        clean = true;
                    }
                } catch (java.io.IOException e) {
                    if (acc.toString().trim().length() > 0) return ok(acc, m); // przerwany strumień: zostaje to, co już przyszło
                    if (e instanceof java.net.SocketTimeoutException) return new Result("retry", "TIMEOUT " + (STREAM_READ_MS / 1000) + " s");
                    throw e;
                } finally { if (c != null && !clean) c.disconnect(); } // przy poprawnym końcu połączenie wraca do puli keep-alive
                if (acc.toString().trim().length() > 0) return ok(acc, m);
                if (!block.isEmpty()) return new Result("blocked", block);
                if (fin.matches("(?s).*(SAFETY|RECITATION|PROHIBITED|BLOCKLIST|SPII).*")) return new Result("blocked", fin);
                return new Result("empty", fin.isEmpty() ? "pusta odpowiedź" : fin);
            }
        }
        return lastAuth != null ? lastAuth : new Result("other", "brak odpowiedzi");
    }
    private static Result ok(StringBuilder acc, String method) { goodMethod = method; return new Result("ok", acc.toString().trim()); }

    // ---------- Grok (xAI) i ChatGPT (OpenAI): chat/completions ----------
    private static Result compat(String prov, String model, String system, JSONArray msgs, String key) throws Exception {
        String url = "grok".equals(prov) ? "https://api.x.ai/v1/chat/completions" : "https://api.openai.com/v1/chat/completions";
        JSONArray ms = new JSONArray().put(new JSONObject().put("role", "system").put("content", system));
        for (int i = 0; i < msgs.length(); i++) {
            JSONObject m = msgs.getJSONObject(i);
            ms.put(new JSONObject().put("role", "user".equals(m.optString("r")) ? "user" : "assistant").put("content", m.optString("t")));
        }
        JSONObject body = new JSONObject().put("model", model).put("messages", ms).put("max_completion_tokens", 800);
        Http h = post(url, key, "bearer", body.toString());
        String tag = "HTTP " + h.status;
        if (h.status == 401 || h.status == 403) return new Result("auth", tag);
        if (h.status == 429 || h.status == 402) return new Result("quota", tag);
        if (h.status == 400 || h.status == 404) {
            if (h.body != null && h.body.toLowerCase(java.util.Locale.ROOT).matches("(?s).*(incorrect api key|invalid[^\"]{0,20}key).*")) return new Result("auth", tag);
            return new Result("model", tag);
        }
        if (h.status < 200 || h.status >= 300) return new Result("retry", tag);
        try {
            String out = new JSONObject(h.body).getJSONArray("choices").getJSONObject(0).getJSONObject("message").optString("content", "").trim();
            return out.isEmpty() ? new Result("empty", "pusta odpowiedź") : new Result("ok", out);
        } catch (Exception e) { return new Result("retry", tag + " · nieczytelna odpowiedź"); }
    }


    // ---------- v1.3.9: obrazy i muzyka ----------
    static final int MEDIA_READ_MS = 120000, MEDIA_CAP = 14_000_000;
    static final String[] IMG_GEMINI = { "gemini-3.1-flash-image", "gemini-3.1-flash-lite-image" };
    static final String[] IMG_OPENAI = { "gpt-image-2.5-flare", "gpt-image-2" };
    static final String[] IMG_GROK = { "grok-imagine-image-2.0" };
    static final String[] MUSIC_CLIP = { "lyria-3-clip-preview" };
    static final String[] MUSIC_SONG = { "lyria-3.5", "lyria-3-pro-preview" };

    /** kind: image|music. Sukces: Result("ok"|"nomedia", JSON {"mime","b64","text"}); błąd: kod + znacznik techniczny. Blokujące. */
    static Result media(String kind, String prov, String prompt, boolean song, String key) {
        key = normKey(key);
        if (key.isEmpty()) return new Result("nokey", "");
        if (!keyOk(key)) return new Result("auth", "klucz zawiera niedozwolone znaki");
        boolean music = "music".equals(kind);
        if (music && !"gemini".equals(prov)) return new Result("unsupported", "");
        if (!"gemini".equals(prov) && !"grok".equals(prov) && !"openai".equals(prov)) return new Result("other", "");
        String[] models = music ? (song ? MUSIC_SONG : MUSIC_CLIP) : "gemini".equals(prov) ? IMG_GEMINI : "grok".equals(prov) ? IMG_GROK : IMG_OPENAI;
        Result last = new Result("other", "");
        try {
            for (String model : models) {
                Result r;
                try { r = "gemini".equals(prov) ? geminiMedia(model, kind, prompt, key) : compatImage(prov, model, prompt, key); }
                catch (java.io.IOException e) { return netError(e, key); }
                if (r.ok() || "nomedia".equals(r.code)) return r;
                last = r;
                if (!("model".equals(r.code) || "retry".equals(r.code) || "empty".equals(r.code))) break; // quota/auth/region/blocked — kolejny model nic nie zmieni
            }
        } catch (Exception e) { return new Result("other", "wyjątek: " + e.getClass().getSimpleName()); }
        return last;
    }

    private static Result geminiMedia(String model, String kind, String prompt, String key) throws Exception {
        String base = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
        JSONObject gc = new JSONObject();
        if ("music".equals(kind)) gc.put("responseModalities", new JSONArray().put("AUDIO").put("TEXT"));
        else gc.put("responseModalities", new JSONArray().put("TEXT").put("IMAGE")).put("imageConfig", new JSONObject().put("aspectRatio", "1:1"));
        String body = new JSONObject().put("contents", new JSONArray().put(new JSONObject().put("parts", new JSONArray().put(new JSONObject().put("text", prompt))))).put("generationConfig", gc).toString();
        String[] methods = key.startsWith("AQ.") ? new String[] { "hdr", "qs", "bearer" } : new String[] { "hdr", "qs" };
        Result res = new Result("other", "brak odpowiedzi");
        for (String m : methods) {
            String url = "qs".equals(m) ? base + "?key=" + java.net.URLEncoder.encode(key, "UTF-8") : base;
            Http h = post(url, key, m, body, MEDIA_READ_MS, MEDIA_CAP);
            res = parseGeminiMedia(h.status, h.body, key, kind);
            if (!"auth".equals(res.code)) break;
        }
        return res;
    }

    /** Czysta funkcja (testowana): błędy jak w parseGemini; sukces → ok z JSON {mime,b64,text} albo nomedia z JSON {text}. */
    static Result parseGeminiMedia(int status, String body, String key, String kind) {
        if (status < 200 || status >= 300) return parseGemini(status, body, key);
        JSONObject j;
        try { j = new JSONObject(body == null ? "" : body); } catch (Exception e) { return new Result("retry", "HTTP " + status + " · odpowiedź nie jest JSON"); }
        JSONObject pf = j.optJSONObject("promptFeedback");
        if (pf != null && !pf.optString("blockReason", "").isEmpty()) return new Result("blocked", pf.optString("blockReason"));
        JSONArray cands = j.optJSONArray("candidates");
        JSONObject c = cands == null ? null : cands.optJSONObject(0);
        if (c == null) return new Result("empty", "brak kandydatów");
        JSONObject content = c.optJSONObject("content");
        JSONArray parts = content == null ? null : content.optJSONArray("parts");
        String wantPrefix = "music".equals(kind) ? "audio/" : "image/";
        String mime = null, b64 = null; StringBuilder tx = new StringBuilder();
        if (parts != null) for (int i = 0; i < parts.length(); i++) {
            JSONObject p = parts.optJSONObject(i);
            if (p == null || p.optBoolean("thought", false)) continue;
            JSONObject d = p.optJSONObject("inlineData"); if (d == null) d = p.optJSONObject("inline_data");
            if (d != null && b64 == null) {
                String mt = d.optString("mimeType", d.optString("mime_type", "")), dt = d.optString("data", "");
                if (mt.toLowerCase(java.util.Locale.ROOT).startsWith(wantPrefix) && !dt.isEmpty()) { mime = mt; b64 = dt; continue; }
            }
            tx.append(p.optString("text", ""));
        }
        String text = tx.toString().trim();
        try {
            if (b64 != null) return new Result("ok", new JSONObject().put("mime", mime).put("b64", b64).put("text", text).toString());
            String fr = c.optString("finishReason", "");
            if (fr.matches("(?s).*(SAFETY|RECITATION|PROHIBITED|BLOCKLIST|SPII|IMAGE_OTHER).*")) return new Result("blocked", fr);
            if (!text.isEmpty()) return new Result("nomedia", new JSONObject().put("text", text).toString());
            return new Result("empty", fr.isEmpty() ? "pusta odpowiedź" : fr);
        } catch (Exception e) { return new Result("other", "wyjątek: " + e.getClass().getSimpleName()); }
    }

    private static Result compatImage(String prov, String model, String prompt, String key) throws Exception {
        boolean grok = "grok".equals(prov);
        String url = grok ? "https://api.x.ai/v1/images/generations" : "https://api.openai.com/v1/images/generations";
        JSONObject b = new JSONObject().put("model", model).put("prompt", prompt);
        if (grok) b.put("response_format", "b64_json"); else b.put("size", "1024x1024");
        Http h = post(url, key, "bearer", b.toString(), MEDIA_READ_MS, MEDIA_CAP);
        String tag = "HTTP " + h.status, lo = h.body == null ? "" : h.body.toLowerCase(java.util.Locale.ROOT);
        if (h.status >= 200 && h.status < 300) {
            try {
                JSONArray d = new JSONObject(h.body).optJSONArray("data");
                String b64 = d == null || d.length() == 0 ? "" : d.getJSONObject(0).optString("b64_json", "");
                if (!b64.isEmpty()) return new Result("ok", new JSONObject().put("mime", grok ? "image/jpeg" : "image/png").put("b64", b64).put("text", "").toString());
            } catch (Exception ignored) { }
            return new Result("empty", tag + " · brak obrazu");
        }
        if (h.status == 401) return new Result("auth", tag);
        if (h.status == 429 || h.status == 402 || lo.matches("(?s).*(billing|quota|insufficient|credit).*")) return new Result("quota", tag);
        if (lo.matches("(?s).*(safety|moderation|content[_ ]policy|blocked).*")) return new Result("blocked", tag);
        if (h.status == 403) return new Result("auth", tag);
        return new Result(h.status == 404 || h.status == 400 ? "model" : "retry", tag);
    }


    // ---------- v1.3.9: głosy online (Gemini TTS) ----------
    static final String[][] TTS_VOICES = {
        { "m-sredni", "Orus", "confident, warm and motivating male gym coach; steady, strong delivery" },
        { "m-niski", "Charon", "low, calm, steady male coach; firm, confident and encouraging" },
        { "m-wysoki", "Puck", "bright, upbeat, friendly young male coach; light and cheerful" },
        { "m-szybki", "Fenrir", "very energetic, fast, excitable male coach; bubbly and quick" },
        { "f-niski", "Gacrux", "warm, mature, low female coach; calm, caring and reassuring" },
        { "f-sredni", "Despina", "calm, confident, smooth female coach; measured, encouraging pace" },
        { "f-wysoki", "Leda", "bright, youthful, upbeat female coach; light and smiling" },
        { "f-szybki", "Zephyr", "energetic, playful, fast female coach; lively and motivating" },
    };
    static final String[] TTS_MODELS = { "gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts" };

    /** Sukces: Result("ok", base64 WAV 24 kHz mono). Blokujące. */
    static Result tts(String text, String who, String key) {
        key = normKey(key);
        if (key.isEmpty()) return new Result("nokey", "");
        if (!keyOk(key)) return new Result("auth", "klucz zawiera niedozwolone znaki");
        String voice = TTS_VOICES[0][1], style = TTS_VOICES[0][2];
        for (String[] v : TTS_VOICES) if (v[0].equals(who)) { voice = v[1]; style = v[2]; }
        Result last = new Result("other", "");
        try {
            String body = new JSONObject().put("contents", new JSONArray().put(new JSONObject().put("role", "user").put("parts", new JSONArray().put(new JSONObject().put("text", text).put("speechMetadata", new JSONObject().put("style", style))))))
                .put("generationConfig", new JSONObject().put("responseModalities", new JSONArray().put("AUDIO")).put("speechConfig", new JSONObject().put("voiceConfig", new JSONObject().put("voice", voice)).put("languageCode", "pl-PL"))).toString();
            for (String model : TTS_MODELS) {
                String base = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
                String[] methods = key.startsWith("AQ.") ? new String[] { "hdr", "qs", "bearer" } : new String[] { "hdr", "qs" };
                Result res = new Result("other", "");
                for (String m : methods) {
                    String url = "qs".equals(m) ? base + "?key=" + java.net.URLEncoder.encode(key, "UTF-8") : base;
                    Http h = post(url, key, m, body, 45000, MEDIA_CAP);
                    res = parseTts(h.status, h.body, key);
                    if (!"auth".equals(res.code)) break;
                }
                if (res.ok()) return res;
                last = res;
                if (!("quota".equals(res.code) || "model".equals(res.code) || "retry".equals(res.code) || "empty".equals(res.code))) break;
            }
        } catch (java.io.IOException e) { return netError(e, key); }
        catch (Exception e) { return new Result("other", "wyjątek: " + e.getClass().getSimpleName()); }
        return last;
    }

    static Result parseTts(int status, String body, String key) {
        if (status < 200 || status >= 300) return parseGemini(status, body, key);
        try {
            JSONObject j = new JSONObject(body);
            JSONArray cands = j.optJSONArray("candidates"); JSONObject c = cands == null ? null : cands.optJSONObject(0);
            if (c == null) return new Result("empty", "brak kandydatów");
            JSONObject content = c.optJSONObject("content"); JSONArray parts = content == null ? null : content.optJSONArray("parts");
            if (parts != null) for (int i = 0; i < parts.length(); i++) {
                JSONObject p = parts.optJSONObject(i); if (p == null) continue;
                JSONObject d = p.optJSONObject("inlineData"); if (d == null) d = p.optJSONObject("inline_data");
                if (d == null || d.optString("data", "").isEmpty()) continue;
                String mt = d.optString("mimeType", d.optString("mime_type", "")).toLowerCase(java.util.Locale.ROOT);
                if (!mt.startsWith("audio/")) continue;
                if (mt.contains("wav") || mt.contains("wave")) return new Result("ok", d.optString("data"));
                java.util.regex.Matcher rm = java.util.regex.Pattern.compile("rate=(\\d+)").matcher(mt);
                return new Result("ok", pcmWav(android.util.Base64.decode(d.optString("data"), android.util.Base64.DEFAULT), rm.find() ? Integer.parseInt(rm.group(1)) : 24000));
            }
            return new Result("empty", c.optString("finishReason", "brak audio"));
        } catch (Exception e) { return new Result("retry", "HTTP " + status + " · odpowiedź nieczytelna"); }
    }

    private static String pcmWav(byte[] pcm, int rate) {
        java.nio.ByteBuffer bb = java.nio.ByteBuffer.allocate(44 + pcm.length).order(java.nio.ByteOrder.LITTLE_ENDIAN);
        bb.put("RIFF".getBytes()).putInt(36 + pcm.length).put("WAVEfmt ".getBytes()).putInt(16).putShort((short) 1).putShort((short) 1).putInt(rate).putInt(rate * 2).putShort((short) 2).putShort((short) 16).put("data".getBytes()).putInt(pcm.length).put(pcm);
        return android.util.Base64.encodeToString(bb.array(), android.util.Base64.NO_WRAP);
    }

    private static String read(InputStream in) throws java.io.IOException { return read(in, 1_000_000); }

    private static String read(InputStream in, int cap) throws java.io.IOException {
        try (InputStream i = in; ByteArrayOutputStream bo = new ByteArrayOutputStream()) {
            byte[] b = new byte[4096]; int n; long tot = 0;
            while ((n = i.read(b)) > 0) { bo.write(b, 0, n); tot += n; if (tot > cap) break; }
            return bo.toString("UTF-8");
        }
    }
}
