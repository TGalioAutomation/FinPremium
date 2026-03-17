#!/usr/bin/env bash
set -euo pipefail

ROOT="${1:-.}"
cd "$ROOT"

print_section() {
  printf '\n[%s]\n' "$1"
}

print_section "static-html"
if [ -d "site/public" ]; then
  while IFS= read -r file; do
    base="$(basename "$file")"
    route="/${base%.html}"
    if [ "$base" = "index.html" ]; then
      route="/"
    fi
    printf '%s -> %s\n' "$route" "$file"
  done < <(find site/public -maxdepth 1 -type f -name '*.html' | sort)
else
  echo "none"
fi

print_section "html-links"
rg -n -P \
  --glob 'site/public/*.html' \
  'href="(?!https?:\/\/|#|mailto:|tel:)[^"]+(\.html|\/)[^"]*"' \
  site/public 2>/dev/null || echo "none"

print_section "frontend-route-candidates"
rg -n \
  --glob '!**/node_modules/**' \
  --glob '!**/.next/**' \
  --glob '!**/dist/**' \
  --glob '!**/build/**' \
  --glob '!backend/venv/**' \
  --glob '!output/**' \
  --glob '!site/public/**' \
  '(<Route[^>]*path=|path\s*:\s*["'\''][^"'\'']+["'\'']|route\s*\(\s*["'\''][^"'\'']+["'\''])' \
  . 2>/dev/null || echo "none"

print_section "backend-url-candidates"
BACKEND_SCOPE="."
if [ -d "backend" ]; then
  BACKEND_SCOPE="backend"
fi

rg -n \
  --glob '!backend/venv/**' \
  --glob '!**/__pycache__/**' \
  'path\s*\(\s*["'\''][^"'\'']+["'\'']|re_path\s*\(\s*["'\''][^"'\'']+["'\'']|url\s*\(\s*r?["'\''][^"'\'']+["'\'']' \
  "$BACKEND_SCOPE" 2>/dev/null || echo "none"
