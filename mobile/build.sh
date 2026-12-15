#!/usr/bin/env bash
set -euo pipefail

project=$(cd "$(dirname "$0")/.." && pwd)
cd "$project"
sdk=${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}
tools=${ONE_ANDROID_BUILD_TOOLS:-"$sdk/build-tools/36.0.0"}
platform=${ONE_ANDROID_JAR:-"$sdk/platforms/android-36/android.jar"}
cache=${ONE_ANDROID_CACHE:-"$project/.build/android"}
mkdir -p "$cache" "${ONE_OUTPUT_DIR:-"$project/dist"}"
cache=$(cd "$cache" && pwd)
output=$(cd "${ONE_OUTPUT_DIR:-"$project/dist"}" && pwd)
src="$project/mobile/app/src/main"
version=$(node -p 'require("./package.json").version')
version_code=$(node -p 'const [year, minor, fix] = require("./package.json").version.split(".").map(Number); year * 10000 + minor * 100 + fix')
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
mkdir "$work/classes" "$work/dex"
fetch() {
  local url=$1 file=$2
  if [[ ! -s "$file" ]]; then
    curl -fsSL --retry 2 "$url" -o "$work/download"
    mv "$work/download" "$file"
  fi
}
maven=https://dl.google.com/dl/android/maven2/androidx
fetch "$maven/webkit/webkit/1.13.0/webkit-1.13.0.aar" "$cache/webkit.aar"
fetch "$maven/core/core/1.1.0/core-1.1.0.aar" "$cache/core.aar"
unzip -p "$cache/webkit.aar" classes.jar > "$work/webkit.jar"
unzip -p "$cache/core.aar" classes.jar > "$work/core.jar"

"$tools/aapt2" compile --dir "$src/res" -o "$work/resources.zip"
"$tools/aapt2" link -I "$platform" --manifest "$src/AndroidManifest.xml" \
  --java "$work" --min-sdk-version 30 --target-sdk-version 36 \
  --version-code "$version_code" --version-name "$version" -o "$work/unaligned.apk" "$work/resources.zip"
find "$src/java" "$work/com" -name '*.java' -print > "$work/sources"
deps="$work/webkit.jar:$work/core.jar"
if command -v javac >/dev/null && [[ -z "${ONE_ANDROID_ECJ:-}" ]]; then
  javac -source 8 -target 8 -bootclasspath "$platform:$tools/core-lambda-stubs.jar" \
    -classpath "$deps" -d "$work/classes" @"$work/sources"
else
  ecj=${ONE_ANDROID_ECJ:-"$cache/ecj.jar"}
  fetch https://repo.maven.apache.org/maven2/org/eclipse/jdt/ecj/3.40.0/ecj-3.40.0.jar "$ecj"
  java -jar "$ecj" -1.8 -nowarn -proc:none -bootclasspath "$platform:$tools/core-lambda-stubs.jar" \
    -classpath "$deps" -d "$work/classes" @"$work/sources"
fi
(cd "$work/classes" && zip -qr "$work/classes.jar" com)
java -cp "$tools/lib/d8.jar" com.android.tools.r8.D8 --release --min-api 30 --lib "$platform" \
  --output "$work/dex" "$work/classes.jar" "$work/webkit.jar" "$work/core.jar"
(cd "$work/dex" && zip -q "$work/unaligned.apk" classes*.dex)
"$tools/zipalign" -f -p 4 "$work/unaligned.apk" "$work/aligned.apk"
artifact="One-Browser-$version-Android.apk"

if [[ -z "${ONE_ANDROID_KEYSTORE:-}" ]]; then
  keystore="$cache/local-signing.p12"
  export ONE_ANDROID_KEY_PASSWORD=android
  alias_name=onebrowser
  if [[ ! -f "$keystore" ]]; then
    (umask 077; keytool -genkeypair -storetype PKCS12 -keystore "$keystore" -storepass:env ONE_ANDROID_KEY_PASSWORD \
      -alias "$alias_name" -dname 'CN=One Browser Local Build' -keyalg RSA -keysize 3072 -validity 10000)
  fi
else
  keystore=$ONE_ANDROID_KEYSTORE
  alias_name=${ONE_ANDROID_KEY_ALIAS:?Define ONE_ANDROID_KEY_ALIAS}
  : "${ONE_ANDROID_KEY_PASSWORD:?Define ONE_ANDROID_KEY_PASSWORD}"
  export ONE_ANDROID_KEY_PASSWORD
fi
java -jar "$tools/lib/apksigner.jar" sign --ks "$keystore" --ks-key-alias "$alias_name" \
  --ks-pass env:ONE_ANDROID_KEY_PASSWORD --out "$work/$artifact" "$work/aligned.apk"
java -jar "$tools/lib/apksigner.jar" verify --verbose "$work/$artifact"
mv "$work/$artifact" "$output/$artifact"
printf '%s\n' "$output/$artifact"
