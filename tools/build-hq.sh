#!/usr/bin/env bash
# Kuźnia Formy 1.0.0-HQ (versionCode 2): pełna jakość, wszystkie filmy wbudowane (MMA solo + z partnerem, rozgrzewki 480p), zdjęcia dań 640x480.
# Zasoby HQ czytane (tylko odczyt) z /workspace/apexfit-144 (hq141, hq/food, wenc) — bez postaci trenerów.
set -euo pipefail
. /workspace/trening-android/toolchain/env.sh >/dev/null
P=/workspace/newapp/app/android; SITE=/workspace/newapp/app/site; WWW=$P/app/src/main/assets/www
H1=/workspace/apexfit-144/hq141/assets/www; H2=/workspace/apexfit-144/hq; W=/workspace/apexfit-144/wenc
OUT=/workspace/newapp/release/kuzniaformy-${VN:-1.0.0}-hq.apk
rm -rf "$WWW"; mkdir -p "$WWW"; cp -r "$SITE"/. "$WWW"/
cp $H1/video/ex/*.mp4 "$WWW"/video/ex/
cp $H1/video/*.mp4 "$WWW"/video/
cp $H1/img/ex/*.webp "$WWW"/img/ex/
cp $H1/video/warm/rozg-sil-wykrok.mp4 "$WWW"/video/warm/
cp $W/hq/*.mp4 "$WWW"/video/warm/
cp $W/poster-hq/*.webp "$WWW"/img/warm/
cp $H2/food/*.webp "$WWW"/img/food/
echo "window.KF_BUILD = { pack: \"local\", v: \"${VN:-1.0.0}-HQ\" };" > "$WWW"/js/build.js
rm -rf "$P"/app/build
cd "$P"
gradle --no-daemon -q assembleRelease -PapkVersionName=${VN:-1.0.0}-HQ -PapkVersionCode=${VC:-2}
APK=app/build/outputs/apk/release/app-release.apk
zipalign -c -p -v 4 "$APK" >/dev/null && echo "zipalign: OK"
apksigner verify --verbose "$APK" | grep -E "Verifies|Verified using v2"
cp "$APK" "$OUT"; stat -c '%s %n' "$OUT"
