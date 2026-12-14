#!/usr/bin/env bash
# Kuźnia Formy standard: domyślnie 1.0.0 (vc1); VN=1.0.1 VC=3 dla poprawki -> /workspace/newapp/release/kuzniaformy-${VN:-1.0.0}.apk
# Filmy MMA „Z partnerem” i rozgrzewki (poza „wykrokiem”) nie są w APK: odtwarzane z GitHub Pages lub z Pakietu wideo (Cache API).
set -euo pipefail
. /workspace/trening-android/toolchain/env.sh >/dev/null
P=/workspace/newapp/app/android; SITE=/workspace/newapp/app/site; WWW=$P/app/src/main/assets/www
OUT=/workspace/newapp/release/kuzniaformy-${VN:-1.0.0}.apk
rm -rf "$WWW"; mkdir -p "$WWW"; cp -r "$SITE"/. "$WWW"/
rm -f "$WWW"/video/ex/mma-*-p.mp4
find "$WWW"/video/warm -name 'rozg-*.mp4' ! -name 'rozg-sil-wykrok.mp4' -delete
echo "window.KF_BUILD = { pack: \"remote\", v: \"${VN:-1.0.0}\" };" > "$WWW"/js/build.js
rm -rf "$P"/app/build
cd "$P"
gradle --no-daemon -q assembleRelease -PapkVersionName=${VN:-1.0.0} -PapkVersionCode=${VC:-1}
APK=app/build/outputs/apk/release/app-release.apk
zipalign -c -p -v 4 "$APK" >/dev/null && echo "zipalign: OK"
apksigner verify --verbose "$APK" | grep -E "Verifies|Verified using v2"
cp "$APK" "$OUT"; stat -c '%s %n' "$OUT"
