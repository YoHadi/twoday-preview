#!/bin/sh
# Copies the app's 3D tiles, its table of which place gets which, and its test cases into try/emoji3d.
# Run it again when any of them change in the app. SOURCE.txt records the commit they came from.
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

# swapped in at the end, so a failed run never leaves half a set
src=$(mktemp -d); new=$(mktemp -d "$out.XXXXXX"); trap 'rm -rf "$src" "$new"' EXIT
chmod 755 "$new"
git -C "$1" archive -o "$src/app.tar" "$commit" assets/emoji3d $test
tar xf "$src/app.tar" -C "$src"
cp "$src"/assets/emoji3d/*.json "$new/"
ls "$src"/assets/emoji3d/*.png >/dev/null 2>&1 || { echo "no tiles at $commit" >&2; exit 1; }
"$here/derive-tiles.sh" "$src/assets/emoji3d" "$new"

# a missing tile would leave a pin empty. The table's own keys are only looked up, so they need no tile.
{ grep -o '"[^"]*\.png":' "$new/manifest.json" | tr -d ':'; grep -v '\.png":' "$new/places.json" | grep -o '"[^"]*\.png"'; } | tr -d '"' | sort -u | while read -r p; do
  for d in "" 128/ 192/ 384/; do
    [ -f "$new/$d${p%.png}.webp" ] || { echo "the app names $p but there is no such tile in $d" >&2; exit 1; }
  done
done
python3 "$here/place-cases.py" "$src/$test" > "$new/cases.json"
git -C "$1" log -1 --format='twoday-mobile %H%n%cs %s' "$commit" > "$new/SOURCE.txt"
rm -rf "$out"; mv "$new" "$out"
echo "$(ls "$out" | grep -c webp) tiles, $(du -sh "$out" | cut -f1) in $out, from"; cat "$out/SOURCE.txt"
