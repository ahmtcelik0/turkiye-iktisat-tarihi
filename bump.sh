#!/bin/sh
# sürüm numarasını artır (önbellek kırma)
v=$(date +%s); sed -i -E "s/\?v=[0-9]+/?v=$v/g" "$(dirname "$0")/index.html"
