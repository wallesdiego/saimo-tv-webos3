#!/bin/bash
# Abre um .ipk já montado no Chromium 38 (mesmo motor do webOS 3.5) com listas de exemplo e percorre as telas.
# Uso: teste/testar.sh pacote.ipk [pasta-das-capturas]      Sai com 0 se tudo passou.
# Ubuntu 24.04 x64. Na primeira vez baixa o navegador (atom-shell 0.19.5, ~38 MB) para ~/.cache/saimo-c38.
set -uo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
[ $# -ge 1 ] || { echo "Uso: $0 pacote.ipk [capturas]"; exit 2; }
IPK="$(realpath "$1")"; OUT="$(realpath -m "${2:-$AQUI/../dist/capturas}")"; mkdir -p "$OUT"; rm -f "$OUT"/t-*.png
CX="$HOME/.cache/saimo-c38"; NAV="$CX/atom"
falta=(); for c in xvfb-run ffmpeg gcc ar unzip nm; do command -v $c >/dev/null || falta+=($c); done
ldconfig -p | grep -q libgtk-x11-2.0.so.0 || falta+=(gtk2)
if [ ${#falta[@]} -gt 0 ]; then
  echo "Instalando dependências: ${falta[*]}"
  S=""; [ "$(id -u)" = 0 ] || S=sudo
  $S apt-get update -qq; $S apt-get install -y -qq xvfb ffmpeg gcc binutils unzip libgtk2.0-0t64 >/dev/null || { echo "Não consegui instalar as dependências."; exit 2; }
fi
if [ ! -f "$CX/pronto" ]; then
  mkdir -p "$NAV"
  curl -fsSL --max-time 300 -o "$CX/n.zip" https://github.com/electron/electron/releases/download/v0.19.5/atom-shell-v0.19.5-linux-x64.zip || { echo "Não consegui baixar o navegador de teste."; exit 2; }
  unzip -qo "$CX/n.zip" -d "$NAV" && rm "$CX/n.zip"
  # a libgconf não existe mais no Ubuntu: uma biblioteca vazia basta para o teste
  nm -D --undefined-only "$NAV/atom" "$NAV"/*.so 2>/dev/null | awk '/gconf/{print $NF}' | sed 's/@.*//' | sort -u | awk '{print "void* "$1"(void){return 0;}"}' > "$CX/g.c"
  gcc -shared -fPIC -Wl,-soname,libgconf-2.so.4 -o "$NAV/libgconf-2.so.4" "$CX/g.c" && touch "$CX/pronto"
fi
TMP="$(mktemp -d)"; SRV=""; trap '[ -n "$SRV" ] && kill $SRV 2>/dev/null; rm -rf "$TMP"' EXIT
mkdir -p "$TMP/x/d" "$TMP/www"; ( cd "$TMP/x" && ar x "$IPK" && tar -xf data.tar.* -C d ) || { echo "Pacote inválido."; exit 2; }
APP="$(dirname "$(find "$TMP/x/d/usr/palm/applications" -maxdepth 2 -name appinfo.json | head -1)")"
cp -r "$APP" "$TMP/www/app"; cp -r "$AQUI/mock" "$TMP/www/mock"
( cd "$TMP/www" && exec python3 -I -m http.server 8765 --bind 127.0.0.1 ) >/dev/null 2>&1 & SRV=$!
sleep 1; kill -0 $SRV 2>/dev/null || { echo "A porta 8765 está ocupada."; exit 2; }
unset http_proxy https_proxy HTTP_PROXY HTTPS_PROXY all_proxy ALL_PROXY
export LD_LIBRARY_PATH="$NAV" OUT NOME=t
RUIM=0; : > "$OUT/log.txt"
rodada() { # nome, passos, parâmetros, dados do app (padrão: o nome)
  export PASSOS="$(cat "$AQUI/$2")" URL_T="http://localhost:8765/app/index.html?prefs$3" XDG_CONFIG_HOME="$TMP/cfg-${4:-$1}"
  timeout 150 xvfb-run -a -s "-screen 0 1920x1080x24" "$NAV/atom" "$AQUI/app" --no-sandbox --host-rules="MAP * 127.0.0.1:1, EXCLUDE localhost" > "$OUT/log-$1.txt" 2>&1
  echo "-- $1"; cat "$OUT/log-$1.txt" >> "$OUT/log.txt"
  sed -nE 's/.*"((OK|FALHA|ERRO|REJ|ERR-TESTE|CRASH|PEDIU)[^"]*)".*/\1/p' "$OUT/log-$1.txt" | grep -v '^ERRO recurso'
  local n; n=$(grep -cE '"(FALHA|ERR-TESTE|PEDIU)|"ERRO [^r]|^CRASH' "$OUT/log-$1.txt")
  grep -q 'FIM DO TESTE' "$OUT/log-$1.txt" || { echo "O teste não chegou ao fim."; n=$((n+1)); }
  RUIM=$((RUIM+n))
}
rodada telas passos.json ""
# As correções só existem nos pacotes montados aqui (com polyfills.js)
if [ -f "$TMP/www/app/polyfills.js" ]; then
  rodada melhorias passos-melhorias.json "&melhorias"
  rodada direto passos-direto.json "&melhorias&direto"
  rodada historico passos-historico.json "&melhorias&historico"
  rodada reabrir passos-reabrir.json "&melhorias&historico&lenta" historico
fi
[ "$RUIM" = 0 ] && echo "TESTE PASSOU. Capturas em $OUT" || { echo "TESTE FALHOU ($RUIM problema(s)). Log em $OUT/log.txt"; exit 1; }
