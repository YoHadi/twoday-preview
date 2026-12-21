#!/bin/sh
# Makes the map's WebP tiles from the app's 384 px PNGs, one set per drawn size (tools/sync-emoji3d.sh calls it).
# A pin is drawn 64 to 100 px wide, so 1x screens take 128, 2x screens 192 (or 256 for the widest), and a 3x phone 256,
# its median pin (80 px) times three. 384 is the full tile, kept for the details page, where one is drawn about 215 px wide,
# and as the fallback when a smaller one fails. The 256 set stays at the top of the folder, where it has always been.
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
