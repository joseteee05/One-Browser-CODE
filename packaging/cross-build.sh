#!/usr/bin/env bash
set -euo pipefail

project=$(cd "$(dirname "$0")/.." && pwd)
cd "$project"
platform=${1:?Indica linux, windows o mac}
cache=${ONE_ELECTRON_CACHE:-"$project/.build/electron"}
output=${ONE_OUTPUT_DIR:-"$project/dist"}
mkdir -p "$cache" "$output"
cache=$(cd "$cache" && pwd)
output=$(cd "$output" && pwd)
version=$(node -p 'require("./package.json").version')
electron=$(node -p 'require("./package.json").devDependencies.electron')
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
base="https://github.com/electron/electron/releases/download/v$electron"

case "$platform" in
  linux) target=linux-x64 ;;
  windows) target=win32-x64 ;;
  mac) target=darwin-arm64 ;;
  *) exit 2 ;;
esac
runtime="electron-v$electron-$target.zip"
for asset in "$runtime" SHASUMS256.txt; do
  if [[ ! -s "$cache/$asset" ]]; then
    curl -fsSL --retry 2 "$base/$asset" -o "$work/$asset"
    mv "$work/$asset" "$cache/$asset"
  fi
done
expected=$(awk -v file="$runtime" '$2 == "*"file {print $1}' "$cache/SHASUMS256.txt")
if command -v sha256sum >/dev/null; then
  actual=$(sha256sum "$cache/$runtime" | cut -d ' ' -f1)
else
  actual=$(shasum -a 256 "$cache/$runtime" | cut -d ' ' -f1)
fi
if [[ -z "$expected" || "$actual" != "$expected" ]]; then
  printf 'La descarga de Electron no coincide con su SHA-256.\n' >&2
  exit 1
fi
unzip -q "$cache/$runtime" -d "$work/runtime"
node packaging/pack-app.cjs "$work/app.asar"

if [[ "$platform" == linux ]]; then
  root="$work/deb"
  mkdir -p "$root"/{DEBIAN,opt,usr/bin,usr/share/applications,usr/share/pixmaps}
  mv "$work/runtime" "$root/opt/one-browser"
  app="$root/opt/one-browser"
  mv "$app/electron" "$app/one-browser"
  rm -f "$app/resources/default_app.asar"
  install -m 644 "$work/app.asar" "$app/resources/app.asar"
  node packaging/fuses.mjs "$app/one-browser"
  chmod 4755 "$app/chrome-sandbox"
  ln -s /opt/one-browser/one-browser "$root/usr/bin/one-browser"
  install -m 644 ui/brand.png "$root/usr/share/pixmaps/com.ione.onebrowser.png"
  install -m 644 packaging/com.ione.onebrowser.desktop "$root/usr/share/applications/"
  cat > "$root/DEBIAN/control" <<CONTROL
Package: one-browser
Version: $version
Architecture: amd64
Maintainer: iOne Spain Holding SL
Installed-Size: $(du -sk "$root" | cut -f1)
Section: web
Priority: optional
Depends: libasound2t64 | libasound2, libatk-bridge2.0-0t64 | libatk-bridge2.0-0, libatk1.0-0t64 | libatk1.0-0, libatspi2.0-0t64 | libatspi2.0-0, libc6, libcairo2, libcups2t64 | libcups2, libdbus-1-3, libdrm2, libexpat1, libgbm1, libglib2.0-0t64 | libglib2.0-0, libgtk-3-0t64 | libgtk-3-0, libnspr4, libnss3, libpango-1.0-0, libudev1, libx11-6, libx11-xcb1, libxcb1, libxcomposite1, libxdamage1, libxext6, libxfixes3, libxkbcommon0, libxrandr2, xdg-utils
Description: One Browser web browser
 Browse in independent windows, organise tabs and manage local profiles.
CONTROL
  find "$root" -type d -exec chmod 755 {} +
  chmod 644 "$root/DEBIAN/control"
  artifact="One-Browser-$version-linux-amd64.deb"
  dpkg-deb --build --root-owner-group -Zxz -z3 --threads-max=2 "$root" "$work/$artifact"
elif [[ "$platform" == windows ]]; then
  app="$work/runtime"
  mv "$app/electron.exe" "$app/One Browser.exe"
  rm -f "$app/resources/default_app.asar"
  cp "$work/app.asar" "$app/resources/app.asar"
  node packaging/fuses.mjs "$app/One Browser.exe"
  magick ui/brand.png -define icon:auto-resize=256,128,64,48,32,16 "$work/icon.ico"
  magick ui/sunset.jpg -resize '164x314^' -gravity center -extent 164x314 -brightness-contrast '-24x-12' \
    \( ui/brand.png -resize 78x78 \) -gravity north -geometry +0+54 -composite -alpha remove "BMP3:$work/welcome.bmp"
  magick -size 150x57 gradient:'#211837-#523367' \( ui/brand.png -resize 39x39 \) \
    -gravity east -geometry +12+0 -composite -alpha remove "BMP3:$work/header.bmp"
  python3 - "$app" "$work/remove.nsh" <<'PY'
from pathlib import Path
import sys
root, result = map(Path, sys.argv[1:])
with result.open("w") as stream:
    for item in sorted(root.rglob("*"), key=lambda p: (-len(p.parts), str(p))):
        name = str(item.relative_to(root)).replace("/", "\\")
        verb = "RMDir" if item.is_dir() else "Delete"
        print(f'  {verb} "$INSTDIR\\{name}"', file=stream)
PY
  artifact="One-Browser-$version-Windows-x64-Setup.exe"
  "${ONE_MAKENSIS:-makensis}" -V2 "-DOUTPUT=$work/$artifact" "-DSTAGE=$app" "-DICON=$work/icon.ico" \
    "-DVERSION=$version" "-DREMOVE_ITEMS=$work/remove.nsh" "-DWELCOME=$work/welcome.bmp" \
    "-DHEADER=$work/header.bmp" packaging/windows.nsi
else
  mkdir "$work/image"
  app="$work/image/One Browser.app"
  mv "$work/runtime/Electron.app" "$app"
  for size in 128 256 512; do magick ui/brand.png -resize "${size}x$size" "$work/icon-$size.png"; done
  python3 - "$work" <<'PY'
import struct
import sys
from pathlib import Path
root = Path(sys.argv[1])
chunks = []
for size, kind in [(128, b"ic07"), (256, b"ic08"), (512, b"ic09")]:
    image = (root / f"icon-{size}.png").read_bytes()
    chunks.append(kind + struct.pack(">I", len(image) + 8) + image)
body = b"".join(chunks)
(root / "OneBrowser.icns").write_bytes(b"icns" + struct.pack(">I", len(body) + 8) + body)
PY
  python3 packaging/mac-bundle.py "$app" "$version" "$work/OneBrowser.icns"
  rm -f "$app/Contents/Resources/default_app.asar"
  cp "$work/app.asar" "$app/Contents/Resources/app.asar"
  node packaging/fuses.mjs "$app/Contents/MacOS/One Browser"
  artifact="One-Browser-$version-macOS-arm64.dmg"
  if [[ $(uname -s) == Darwin ]]; then
    helper="$app/Contents/MacOS/one-default-browser"
    xcrun clang -arch arm64 -fobjc-arc -mmacosx-version-min=13.0 -framework AppKit -framework CoreServices \
      packaging/mac-default-browser.m -o "$helper"
    codesign --force --sign - "$helper"
    codesign --force --deep --sign - "$app"
    codesign --verify --deep --strict "$app"
    if command -v create-dmg >/dev/null; then
      font=/System/Library/Fonts/Supplemental/Arial.ttf
      magick ui/sunset.jpg -resize '640x380^' -gravity center -extent 640x380 -brightness-contrast '-35x-20' \
        -font "$font" -fill white -gravity north -pointsize 30 -annotate +0+38 'Instala One Browser' \
        -pointsize 17 -annotate +0+82 'Arrastra One Browser a Aplicaciones' \
        -gravity center -stroke '#ffffffd0' -strokewidth 3 -fill none \
        -draw 'line 295,228 345,228 line 334,217 345,228 line 334,239 345,228' "$work/background.png"
      create-dmg --volname 'One Browser' --volicon "$work/OneBrowser.icns" --background "$work/background.png" \
        --window-size 640 405 --icon-size 92 --icon 'One Browser.app' 165 228 --hide-extension 'One Browser.app' \
        --app-drop-link 475 228 --no-internet-enable "$work/$artifact" "$work/image"
    else
      ln -s /Applications "$work/image/Applications"
      hdiutil create -quiet -volname 'One Browser' -srcfolder "$work/image" -format UDZO "$work/$artifact"
    fi
  else
    chmod -R a+rX "$app"
    "${ONE_RCODESIGN:-rcodesign}" sign --timestamp-url none "$app"
    ln -s /Applications "$work/image/Applications"
    truncate -s 460M "$work/volume.hfs"
    "${ONE_MKFS_HFS:-mkfs.hfsplus}" -s -U 0 -G 80 -v 'One Browser' "$work/volume.hfs"
    "${ONE_HFSPLUS:-hfsplus}" "$work/volume.hfs" addall "$work/image"
    "${ONE_FSCK_HFS:-fsck.hfsplus}" -fy "$work/volume.hfs"
    "${ONE_FSCK_HFS:-fsck.hfsplus}" -fn "$work/volume.hfs"
    "${ONE_DMG_TOOL:-dmg}" build "$work/volume.hfs" "$work/$artifact"
  fi
fi
mv "$work/$artifact" "$output/$artifact"
printf '%s\n' "$output/$artifact"
