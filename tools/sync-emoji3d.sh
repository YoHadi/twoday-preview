#!/bin/sh
# Copies the app's 3D emoji tiles, the table of which place gets which, and the app's own test cases for it, into the map
# (try/emoji3d): 384 px PNG in, WebP out in four sizes by tools/derive-tiles.sh. Run it again whenever the app's tiles,
# table or lookup change. Reads one commit, not the working files, and writes it to try/emoji3d/SOURCE.txt.
# Needs cwebp (brew install webp).
#   tools/sync-emoji3d.sh <twoday-mobile checkout> [branch or commit, default HEAD]
set -eu
[ $# -ge 1 ] || { echo 'usage: tools/sync-emoji3d.sh <twoday-mobile checkout> [branch or commit]' >&2; exit 1; }
command -v cwebp >/dev/null || { echo 'cwebp is missing: brew install webp' >&2; exit 1; }
here=$(cd "$(dirname "$0")" && pwd)
out=$(cd "$here/../try" && pwd)/emoji3d
commit=$(git -C "$1" rev-parse --verify "${2:-HEAD}^{commit}")
test=test/place_tiles_test.dart
for f in assets/emoji3d/manifest.json assets/emoji3d/places.json $test; do
  git -C "$1" cat-file -e "$commit:$f" 2>/dev/null || { echo "no $f at $commit" >&2; exit 1; }
done

# built beside the old set and swapped in at the end, so a failed run never leaves half a set
src=$(mktemp -d); new=$(mktemp -d "$out.XXXXXX"); trap 'rm -rf "$src" "$new"' EXIT
chmod 755 "$new"
git -C "$1" archive -o "$src/app.tar" "$commit" assets/emoji3d $test
tar xf "$src/app.tar" -C "$src"
cp "$src"/assets/emoji3d/*.json "$new/"
ls "$src"/assets/emoji3d/*.png >/dev/null 2>&1 || { echo "no tiles at $commit" >&2; exit 1; }
"$here/derive-tiles.sh" "$src/assets/emoji3d" "$new"

# every tile the map can end on must be there, or its pins would come up empty: what the manifest lists and what the table points at
# (a key of the table's "finer" is only looked up, so one with no tile is harmless)
{ grep -o '"[^"]*\.png":' "$new/manifest.json" | tr -d ':'; grep -v '\.png":' "$new/places.json" | grep -o '"[^"]*\.png"'; } | tr -d '"' | sort -u | while read -r p; do
  for d in "" 128/ 192/ 384/; do
    [ -f "$new/$d${p%.png}.webp" ] || { echo "the app names $p but there is no such tile in $d" >&2; exit 1; }
  done
done
python3 "$here/place-cases.py" "$src/$test" > "$new/cases.json"
git -C "$1" log -1 --format='twoday-mobile %H%n%cs %s' "$commit" > "$new/SOURCE.txt"
rm -rf "$out"; mv "$new" "$out"
echo "$(ls "$out" | grep -c webp) tiles, $(du -sh "$out" | cut -f1) in $out, from"; cat "$out/SOURCE.txt"
