# Kuźnia Formy

Plan treningowy na 4 tygodnie (siłownia, dom, kalistenika lub MMA), jadłospis na 28 dni z przepisami i **Twój własny trener** stworzony w kreatorze — wygląd, strój, tatuaże, głos, imię i charakter.

- **Android:** pobierz APK z [najnowszego wydania](https://github.com/5hady8unny/kuzniaformy/releases/latest)
  - `kuzniaformy-1.0.0.apk` — wersja standardowa (~21 MB); filmy MMA „z partnerem” i rozgrzewki odtwarzane z internetu albo z Pakietu wideo (Ustawienia → Pakiet wideo).
  - `kuzniaformy-1.0.0-hq.apk` — wersja HQ (~88 MB): wszystkie filmy wbudowane, wyższa jakość wideo i zdjęć dań.
- **iPhone / przeglądarka (PWA):** https://5hady8unny.github.io/kuzniaformy/ — w Safari: Udostępnij → Do ekranu początkowego.

Czat AI działa z Twoim własnym kluczem (Gemini, Grok lub OpenAI) — klucz zostaje na urządzeniu.

## Struktura
- `site/` — aplikacja webowa (HTML/CSS/JS), ta sama w APK (`assets/www`) i w PWA
- `android/` — projekt Androida (WebView, pakiet `pl.kuzniaformy.app`)
- `tools/` — skrypty budowania (`build-std.sh`, `build-hq.sh`, `make-pwa.py`)
- `brand/` — ikona i logotyp

Klucz podpisu APK nie jest częścią repozytorium.
