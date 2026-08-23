#!/usr/bin/env bash
set -euo pipefail

ROOT="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
cd "$ROOT"

fail=0
check() {
  if "$@"; then
    printf '  ✓ %s\n' "$1"
  else
    printf '  ✗ %s\n' "$1"
    fail=1
  fi
}

printf 'mymind structure\n'
check test "$(find . -maxdepth 1 -type f -name '*.php' | wc -l)" -eq 1
check test "$(find . -maxdepth 1 -type f -name '*.css' | wc -l)" -eq 1
check test "$(find . -maxdepth 1 -type f -name '*.js' ! -name 'sw.js' | wc -l)" -eq 1
check test "$(find . -maxdepth 1 -type f -name '*.html' | wc -l)" -eq 1
check test -f index.php
check test -f index.html
check test -f styles.css
check test -f app.js
check test -f sw.js
check test -f manifest.webmanifest

printf '\nsyntax and contracts\n'
check php -l index.php
check node --check app.js
check node --check sw.js
check jq empty manifest.webmanifest
check grep -q "readfile(__DIR__ . '/index.html')" index.php
check grep -q 'href="styles.css"' index.html
check grep -q 'src="app.js"' index.html
check grep -q 'href="manifest.webmanifest"' index.html
check grep -q "register('sw.js')" app.js
check grep -q "localStorage" app.js

if [ "$fail" -ne 0 ]; then
  printf '\nLint failed.\n'
  exit 1
fi
printf '\nLint passed.\n'
