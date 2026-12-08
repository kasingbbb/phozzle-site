#!/usr/bin/env bash
# 把官网静态文件同步到 phozzle.notecapt.com（/var/www/phozzle）。只动这一个目录。
set -euo pipefail
cd "$(dirname "$0")/.."
HOST=root@101.47.159.9
rsync -av --delete --exclude '.*' --exclude '_deploy/' --exclude 'README*' \
  ./ "$HOST:/var/www/phozzle/"
for p in / /zh/ /sitemap.xml /robots.txt /llms.txt; do
  printf '%s ' "$p"; curl -s -o /dev/null -w '%{http_code}\n' "https://phozzle.notecapt.com$p"
done
