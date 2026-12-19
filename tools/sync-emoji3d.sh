#!/bin/sh
# Copies the app's 3D emoji tiles, and the table of which place gets which, into the map (try/emoji3d): 384 px PNG in, 256 px WebP out, which covers 2x screens at
# the size pins are drawn. Run it again whenever the app's tiles change. Needs cwebp (brew install webp).
#   tools/sync-emoji3d.sh [path to the app's assets/emoji3d]
set -eu
src=$(cd "${1:-$(dirname "$0")/../../twoday-mobile/assets/emoji3d}" && pwd)
out=$(cd "$(dirname "$0")/../try" && pwd)/emoji3d
command -v cwebp >/dev/null || { echo 'cwebp is missing: brew install webp' >&2; exit 1; }
for j in manifest.json places.json; do [ -f "$src/$j" ] || { echo "no $j in $src" >&2; exit 1; }; done

# built beside the old set and swapped in at the end, so a failed run never leaves half a set
new=$(mktemp -d "$out.XXXXXX"); trap 'rm -rf "$new"' EXIT
chmod 755 "$new"
cp "$src/manifest.json" "$src/places.json" "$new/"
for f in "$src"/*.png; do cwebp -quiet -q 80 -alpha_q 100 -resize 256 256 "$f" -o "$new/$(basename "$f" .png).webp"; done

# every tile either file names must be there, or its pins would come up empty
cat "$new"/*.json | grep -o '"[^"]*\.png"' | tr -d '"' | while read -r p; do
  [ -f "$new/${p%.png}.webp" ] || { echo "the app names $p but there is no such tile" >&2; exit 1; }
done
rm -rf "$out"; mv "$new" "$out"; trap - EXIT
echo "$(ls "$out" | grep -c webp) tiles, $(du -sh "$out" | cut -f1) in $out"
