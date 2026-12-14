package pl.kuzniaformy.app;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Czysta logika (bez API Androida, testowalna zwykłą JVM): dla linku zewnętrznego zwraca
 * listę celów do kolejnych prób startActivity(ACTION_VIEW). Spotify: najpierw aplikacja
 * (URI spotify:), potem Sklep Play (aplikacja), przeglądarka (odtwarzacz webowy) i Sklep Play w przeglądarce.
 */
final class ExternalLinks {
    static final String SPOTIFY_PKG = "com.spotify.music";
    static final String MARKET = "market://details?id=" + SPOTIFY_PKG;
    static final String MARKET_WEB = "https://play.google.com/store/apps/details?id=" + SPOTIFY_PKG;

    static final class Target {
        final String uri; final String pkg;
        Target(String uri, String pkg) { this.uri = uri; this.pkg = pkg; }
        @Override public String toString() { return uri + (pkg == null ? "" : " [" + pkg + "]"); }
    }

    private static final Pattern OPEN = Pattern.compile(
        "^https?://open\\.spotify\\.com/(?:intl-[a-z]{2}(?:-[a-zA-Z]{2})?/)?(playlist|album|artist|track|show|episode)/([A-Za-z0-9]{10,40})(?:[/?#].*)?$");
    private static final Pattern SEARCH = Pattern.compile("^https?://open\\.spotify\\.com/search/([^/?#]+)/?(?:[?#].*)?$");
    private static final Pattern SPOTIFY_URI = Pattern.compile("^spotify:[A-Za-z0-9:%._-]+$");

    static boolean isSpotify(String url) {
        if (url == null) return false;
        String u = url.toLowerCase(Locale.ROOT);
        return u.startsWith("spotify:") || u.startsWith("https://open.spotify.com/") || u.startsWith("http://open.spotify.com/")
            || u.startsWith("https://spotify.link/") || u.startsWith("http://spotify.link/");
    }

    /** Link https → URI aplikacji (spotify:playlist:ID, spotify:search:fraza) albo null, gdy nie da się przełożyć. */
    static String toSpotifyUri(String url) {
        if (url == null) return null;
        if (SPOTIFY_URI.matcher(url).matches()) return url;
        Matcher m = OPEN.matcher(url);
        if (m.matches()) return "spotify:" + m.group(1) + ":" + m.group(2);
        m = SEARCH.matcher(url);
        if (m.matches()) return "spotify:search:" + m.group(1);
        return null;
    }

    /** Wersja webowa (dla przeglądarki), gdy dostaliśmy URI spotify:. */
    static String toWeb(String url) {
        if (url == null) return null;
        if (!url.startsWith("spotify:")) return url;
        String[] p = url.split(":");
        if (p.length >= 3 && p[1].equals("search")) return "https://open.spotify.com/search/" + url.substring("spotify:search:".length());
        if (p.length >= 3) return "https://open.spotify.com/" + p[p.length - 2] + "/" + p[p.length - 1];
        return "https://open.spotify.com/";
    }

    static List<Target> targets(String url) {
        List<Target> out = new ArrayList<>();
        if (url == null || url.isEmpty()) return out;
        if (!isSpotify(url)) {
            String u = url.toLowerCase(Locale.ROOT);
            if (u.startsWith("http://") || u.startsWith("https://") || u.startsWith("mailto:") || u.startsWith("tel:") || u.startsWith("market:"))
                out.add(new Target(url, null));
            return out; // inne schematy (javascript:, intent:, file: …) ignorujemy
        }
        String app = toSpotifyUri(url);
        if (app != null) out.add(new Target(app, SPOTIFY_PKG));
        else out.add(new Target(url, SPOTIFY_PKG)); // spotify.link — obsługuje go aplikacja Spotify
        out.add(new Target(MARKET, null));
        String web = toWeb(url);
        if (web != null && web.startsWith("http")) out.add(new Target(web, null));
        out.add(new Target(MARKET_WEB, null));
        return out;
    }

    private ExternalLinks() { }
}
