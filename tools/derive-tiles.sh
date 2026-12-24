#!/bin/sh
# Makes the map's WebP tiles from the app's PNGs. sync-emoji3d.sh runs this.
# Four sizes, so each screen loads the smallest sharp one. The 256 set is at the top of the folder; 384 is for the details page.
#   tools/derive-tiles.sh <folder of PNG tiles> <tile folder>
set -eu
[ $# -eq 2 ] || { echo 'usage: tools/derive-tiles.sh <folder of PNG tiles> <tile folder>' >&2; exit 1; }
command -v cwebp >/dev/null || { echo 'cwebp is missing: brew install webp' >&2; exit 1; }
mkdir -p "$2/128" "$2/192" "$2/384"
for f in "$1"/*.png; do
  [ -f "$f" ] || { echo "no PNG tiles in $1" >&2; exit 1; }
  n=$(basename "$f" .png)
  for s in 128 192 256 384; do
    d="$2/$s/"; [ $s = 256 ] && d="$2/"
    cwebp -quiet -q 80 -alpha_q 100 -resize $s $s "$f" -o "$d$n.webp"
  done
done
