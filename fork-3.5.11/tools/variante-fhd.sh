#!/usr/bin/env bash
# Gera o pacote para TVs LG Full HD (ex.: 32/43LJ5500), a partir de app/.
# Esses modelos mostram só 1280x720: o app declara resolution 1280x720 (a TV então amplia
# para a tela toda) e abre com a interface reduzida a 2/3 (1920 -> 1280).
# Uso: bash tools/variante-fhd.sh <saida.ipk>
set -euo pipefail
cd "$(dirname "$0")/.."
SAIDA="$1"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
cp -r app/. "$TMP/"
python3 - "$TMP" <<'PY'
import json, sys, os
d = sys.argv[1]
ai = os.path.join(d, "appinfo.json")
info = json.load(open(ai, encoding="utf-8"))
info["resolution"] = "1280x720"
info["title"] = info["title"].replace("(webOS 3.5)", "(webOS 3.5 FHD)")
json.dump(info, open(ai, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
ix = os.path.join(d, "index.html")
html = open(ix, encoding="utf-8").read()
alvo = '<script src="./polyfills.js"></script>'
assert alvo in html
html = html.replace(alvo, '<script>window.__saimoEscalaFixa = 0.6667;</script>\n  ' + alvo)
open(ix, "w", encoding="utf-8").write(html)
PY
python3 tools/mkipk.py "$TMP" "$SAIDA"
