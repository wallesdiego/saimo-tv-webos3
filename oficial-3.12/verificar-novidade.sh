#!/bin/bash
# Procura novidades nos dois pacotes do autor e testa o que for novo no Chromium 38.
#   1. SaimoTV-LG.ipk (oficial): compara com versao.txt, monta com a camada de compatibilidade e testa.
#   2. SaimoTV-LG-webOS3.ipk (do autor, para LG antiga): compara com webos3.md5 e testa como veio.
# Uso: verificar-novidade.sh [pasta]     Saída: 10 = nada novo; 0 = novidade sem problemas; 1 = houve problema.
set -uo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"; DEST="$(realpath -m "${1:-$AQUI/../dist}")"; mkdir -p "$DEST"
REPO=https://github.com/SaimoTV/saimo-downloads
novo=0; ruim=0

echo "== Oficial"
ATUAL="$(tr -d ' \r\n' < "$AQUI/versao.txt")"
NOVA="$(git ls-remote --tags $REPO | grep -oE 'refs/tags/v[0-9]+(\.[0-9]+)+$' | sed 's#refs/tags/v##' | sort -V | tail -1)"
if [ -z "$NOVA" ]; then echo "PROBLEMA: não consegui consultar as versões."; ruim=1
elif [ "$(printf '%s\n%s\n' "$ATUAL" "$NOVA" | sort -V | tail -1)" = "$ATUAL" ]; then echo "Nada novo ($ATUAL)."
else
  novo=1; SAIDA="$DEST/br.com.saimo.tv_${NOVA}_webos35.ipk"; echo "NOVIDADE: $ATUAL -> $NOVA"
  if ! curl -fsSL --max-time 300 -o "$DEST/oficial.ipk" "$REPO/releases/download/v$NOVA/SaimoTV-LG.ipk"; then echo "PROBLEMA: não consegui baixar."; ruim=1
  elif ! "$AQUI/montar.sh" "$DEST/oficial.ipk" "$SAIDA"; then echo "PROBLEMA: a montagem falhou."; ruim=1
  else "$AQUI/teste/testar.sh" "$SAIDA" "$DEST/capturas-oficial" && echo "PRONTA: $SAIDA" || { echo "PROBLEMA: montada, mas não passou no teste: $SAIDA"; ruim=1; }
  fi
fi

echo "== Pacote do autor para webOS 3"
A="$DEST/SaimoTV-LG-webOS3.ipk"
if ! curl -fsSL --max-time 300 -o "$A" "$REPO/releases/download/lg-webos3/SaimoTV-LG-webOS3.ipk"; then echo "PROBLEMA: não consegui baixar."; ruim=1
elif [ "$(md5sum < "$A" | cut -d' ' -f1)" = "$(tr -d ' \r\n' < "$AQUI/webos3.md5")" ]; then echo "Nada novo."
else
  novo=1; echo "NOVIDADE: o arquivo mudou (md5 $(md5sum < "$A" | cut -d' ' -f1))"
  "$AQUI/teste/testar.sh" "$A" "$DEST/capturas-webos3" && echo "PASSOU: $A" || { echo "PROBLEMA: não passou no teste: $A"; ruim=1; }
fi
[ $ruim = 1 ] && exit 1; [ $novo = 1 ] && exit 0; exit 10
