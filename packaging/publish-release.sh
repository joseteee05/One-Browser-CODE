#!/usr/bin/env bash
set -euo pipefail

version=$(node -p 'require("./package.json").version')
test "$version" = "$(cat mobile/version.txt)"
cd installers
git lfs pull --include="One-Browser-$version-Android.apk,One-Browser-$version-Windows-x64-Setup.exe,One-Browser-$version-linux-amd64.deb"
packages=(One-Browser-"$version"-*)
test "${#packages[@]}" = 4
sha256sum "${packages[@]}" > SHA256SUMS.txt
gh release upload "v$version" "${packages[@]}" SHA256SUMS.txt --clobber
gh release edit "v$version" --draft=false --latest
