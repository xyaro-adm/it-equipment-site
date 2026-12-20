#!/usr/bin/env bash
# Страницы GitHub Pages кэшируются до 10 минут (max-age=600). Сразу после публикации
# браузер или CDN может отдать старую страницу, а она ссылается на CSS/JS прошлой сборки,
# которых в новой уже нет, — и страница открывается без оформления.
# Скрипт докладывает в новую сборку CSS/JS из _astro прошлой версии сайта.
#
# Использование: scripts/keep-prev-assets.sh <адрес сайта с базовым путём> [папка сборки]
set -u
site="${1%/}"
dir="${2:-dist}/_astro"

# Список файлов этой сборки — по нему следующая публикация сохранит их.
ls "$dir" | grep -E '\.(css|js)$' > "$dir/assets.txt"

prev=$(curl -fsSL "$site/_astro/assets.txt" 2>/dev/null) || {
  # На сайте ещё нет списка: берём имена со страниц живого сайта.
  prev=$(for p in / /catalog/servery/ /search/ /request/ /product/dell-poweredge-r760/; do
    curl -fsSL "$site$p" 2>/dev/null
  done | grep -oE '_astro/[A-Za-z0-9._-]+\.(css|js)' | sed 's#^_astro/##' | sort -u)
}

kept=0
get() {
  [ -f "$dir/$1" ] && return 1
  curl -fsSL "$site/_astro/$1" -o "$dir/$1" 2>/dev/null || { rm -f "$dir/$1"; return 1; }
  kept=$((kept + 1))
}
for f in $prev; do get "$f"; done
# Скрипты прошлой сборки импортируют друг друга: докачиваем то, на что они ссылаются.
for f in $prev; do
  case "$f" in *.js) [ -f "$dir/$f" ] || continue ;; *) continue ;; esac
  for dep in $(grep -oE '"\./[A-Za-z0-9._-]+\.js"' "$dir/$f" | sed -E 's#^"\./(.*)"$#\1#' | sort -u); do get "$dep"; done
done
echo "Файлов прошлой сборки сохранено: $kept"
