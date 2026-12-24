#!/bin/bash
# Acrescenta a camada de compatibilidade do webOS 3.5 (Chromium 38) ao .ipk oficial do Saimo TV.
# Uso: oficial-3.12/montar.sh caminho/do/oficial.ipk [saida.ipk]
# O saimo-tv.js oficial não é alterado. Precisa de: ar, tar, python3.
set -euo pipefail
[ $# -ge 1 ] || { echo "Uso: $0 oficial.ipk [saida.ipk]"; exit 1; }
AQUI="$(cd "$(dirname "$0")" && pwd)"
IPK="$(realpath "$1")"
SAIDA="$(realpath -m "${2:-$AQUI/../dist/br.com.saimo.tv_webos35.ipk}")"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
cd "$TMP"
ar x "$IPK"
mkdir d && tar -xf data.tar.* -C d
APP="$TMP/d/usr/palm/applications/br.com.saimo.tv"
[ -f "$APP/saimo-tv.js" ] || { echo "Não parece o pacote oficial do Saimo TV."; exit 1; }
[ ! -f "$APP/polyfills.js" ] || { echo "Este pacote já traz um polyfills.js."; exit 1; }
cp "$AQUI/polyfills.js" "$APP/polyfills.js"
python3 -I - "$APP" <<'PY'
import sys, json, re
app = sys.argv[1]
p = app + "/index.html"
s = open(p, encoding="utf-8").read()
s, n = re.subn(r'([ \t]*)(<script defer src="\./saimo-tv\.js">)', r'\1<script src="./polyfills.js"></script>\n\1\2', s)
assert n == 1, "index.html diferente do esperado"
open(p, "w", encoding="utf-8").write(s)
p = app + "/appinfo.json"
i = json.load(open(p, encoding="utf-8"))
i["title"] = "Saimo TV %s (webOS 3.5)" % ".".join(i["version"].split(".")[:2])
json.dump(i, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
PY
mkdir -p "$(dirname "$SAIDA")"
python3 -I "$AQUI/../tools/mkipk.py" "$APP" "$SAIDA"
echo "Pronto: $SAIDA"
