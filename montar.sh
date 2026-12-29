#!/bin/bash
# Acrescenta a camada de compatibilidade do webOS 3.5 (Chromium 38) ao .ipk oficial do Saimo TV.
# Uso: montar.sh caminho/do/oficial.ipk [saida.ipk]
# Também aplica as correções de interface de melhorias.py (canais, último canal, legendas).
# A parte do app que baixa e lê as listas não é alterada. Precisa de: ar, tar, python3.
set -euo pipefail
[ $# -ge 1 ] || { echo "Uso: $0 oficial.ipk [saida.ipk]"; exit 1; }
AQUI="$(cd "$(dirname "$0")" && pwd)"
IPK="$(realpath "$1")"
SAIDA="$(realpath -m "${2:-$AQUI/dist/br.com.saimo.tv_webos35.ipk}")"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
cd "$TMP"
ar x "$IPK"
mkdir d && tar -xf data.tar.* -C d
APP="$TMP/d/usr/palm/applications/br.com.saimo.tv"
[ -f "$APP/saimo-tv.js" ] || { echo "Não parece o pacote oficial do Saimo TV."; exit 1; }
[ ! -f "$APP/polyfills.js" ] || { echo "Este pacote já traz um polyfills.js."; exit 1; }
cp "$AQUI/polyfills.js" "$APP/polyfills.js"
python3 -I "$AQUI/melhorias.py" "$APP/saimo-tv.js" "$TMP/novo.js" && cat "$TMP/novo.js" > "$APP/saimo-tv.js"
python3 -I - "$APP" <<'PY'
import sys, json, re, os
app = sys.argv[1]
p = app + "/index.html"
s = open(p, encoding="utf-8").read()
s, n = re.subn(r'([ \t]*)(<script defer src="\./saimo-tv\.js">)', r'\1<script src="./polyfills.js"></script>\n\1\2', s)
assert n == 1, "index.html diferente do esperado"
# Desde a 3.17.1 o oficial traz a própria camada (compat.js). Fica só a nossa: duas juntas fariam o
# trabalho em dobro, e a do autor ainda deixa a página do filme parada em "Carregando sinopse".
if os.path.exists(app + "/compat.js"):
    s, n = re.subn(r'[ \t]*<script(?: id="compat">(?:(?!</script>).)*| src="\./compat\.js">)</script>\n', '', s)
    assert n == 1 and "compat" not in s, "compat.js carregado de um jeito diferente do esperado"
    os.remove(app + "/compat.js")
open(p, "w", encoding="utf-8").write(s)
p = app + "/appinfo.json"
i = json.load(open(p, encoding="utf-8"))
REVISAO = 7  # aumente quando mudar polyfills.js ou melhorias.py: aparece no nome do app na TV
i["title"] = "Saimo TV %s r%d (webOS 3.5)" % (".".join(i["version"].split(".")[:2]), REVISAO)
json.dump(i, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
PY
mkdir -p "$(dirname "$SAIDA")"
python3 -I "$AQUI/tools/mkipk.py" "$APP" "$SAIDA"
echo "Pronto: $SAIDA"
