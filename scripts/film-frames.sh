#!/bin/sh
# Convert rendered PNG frames (f_0001.png ... f_0270.png) into the two WebP sequences the site plays.
set -eu
src=${1:?usage: film-frames.sh <dir with f_0001.png...>}
out=public/film
rm -rf "$out/one" "$out/two"; mkdir -p "$out/one" "$out/two"
for i in $(seq 1 270); do
  f=$(printf '%s/f_%04d.png' "$src" "$i")
  if [ "$i" -le 200 ]; then d="$out/one/$(printf %03d "$i")"; else d="$out/two/$(printf %03d $((i-200)))"; fi
  cwebp -quiet -q 72 -m 6 "$f" -o "$d.webp"
done
du -sh "$out/one" "$out/two"
