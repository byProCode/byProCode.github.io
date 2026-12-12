#!/bin/bash
# 把 art/*.js 里的底稿用笔触画出来，导出成 public/art/*.webp。需要本机有 Chrome 和 cwebp。
# 用法：bash art/export.sh            导出全部
#       bash art/export.sh home-day   只导出一幅
set -e
cd "$(dirname "$0")"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
cp brush.js props.js *.js "$TMP"/
list=("$@"); [ ${#list[@]} -eq 0 ] && for f in *.js; do n=${f%.js}; [[ $n == brush || $n == props ]] || list+=("$n"); done
for n in "${list[@]}"; do
  cat > "$TMP/$n.html" <<HTML
<!doctype html><meta charset="utf-8"><style>html,body{margin:0;overflow:hidden;background:transparent}canvas{width:1440px;height:860px;display:block}</style><canvas id="o"></canvas>
<script src="brush.js"></script><script src="props.js"></script><script src="$n.js"></script><script>setTimeout(()=>{const o=document.getElementById('o');paintAll(o,fl,{calm:CALM});if(typeof DONE==='function')DONE(o)},50)</script>
HTML
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --user-data-dir="$TMP/chrome" --default-background-color=00000000 --window-size=1440,860 --force-device-scale-factor=2 --timeout=60000 --virtual-time-budget=30000 --screenshot="$TMP/$n.png" "file://$TMP/$n.html" >/dev/null 2>&1
  if [ "$n" = leaf ]; then cwebp -quiet -q 86 -alpha_q 90 -crop 100 160 2700 1400 -resize 480 0 "$TMP/$n.png" -o ../public/art/leaf.webp
  else cwebp -quiet -q 76 -m 6 "$TMP/$n.png" -o "../public/art/$n@2x.webp"; cwebp -quiet -q 80 -m 6 -resize 1440 0 "$TMP/$n.png" -o "../public/art/$n.webp"; fi
  echo "$n"
done
