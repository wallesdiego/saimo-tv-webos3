#!/usr/bin/env bash
# Reconstrói o app a partir do original 3.5.11 e gera o .ipk.
#   1. aplica as correções de patches/ (em ordem) sobre original/saimo-tv.js
#   2. compacta o resultado (esbuild, alvo ES5) em app/saimo-tv.js
#   3. verifica a compatibilidade com o Chromium 38
#   4. empacota app/ em dist/<id>_<versão>_all.ipk (UHD) e dist/<id>_<versão>_fhd_all.ipk (Full HD)
# Requisitos: python3, node e `npm install` (esbuild, acorn, acorn-walk).
set -euo pipefail
cd "$(dirname "$0")"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

cp original/saimo-tv.js "$TMP/passo0.js"
i=0
for p in patches/*.py; do
  python3 "$p" "$TMP/passo$i.js" "$TMP/passo$((i+1)).js" >/dev/null
  echo "aplicado: $(basename "$p")"
  i=$((i+1))
done

mkdir -p dist
cp "$TMP/passo$i.js" dist/saimo-tv.legivel.js   # versão legível, só para consulta
npx esbuild "$TMP/passo$i.js" --minify --target=es5 --legal-comments=none \
  --outfile=app/saimo-tv.js --log-level=warning

node tools/verificar-es5.js app/saimo-tv.js app/polyfills.js

BASE="dist/$(node -p "require('./app/appinfo.json').id")_$(node -p "require('./app/appinfo.json').version")"
python3 tools/mkipk.py app "${BASE}_all.ipk"              # TVs UHD/4K (ex.: UJ6300)
bash tools/variante-fhd.sh "${BASE}_fhd_all.ipk"         # TVs Full HD (ex.: LJ5500)
