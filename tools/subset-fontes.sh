#!/usr/bin/env bash
# Reduz as fontes Roboto (≈500 KB cada) para ≈105 KB, mantendo latim (com acentos),
# pontuação, moedas, setas e os símbolos usados na interface (▶ ★ ✓ ✕ •).
# Requisito: pip install fonttools
set -euo pipefail
cd "$(dirname "$0")/.."
for f in Roboto-Regular Roboto-Medium; do
  python3 -m fontTools.subset "original/fonts/$f.ttf" \
    --unicodes="U+0000-024F,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+20A0-20CF,U+2100-215F,U+2190-21FF,U+2200-22FF,U+25A0-25FF,U+2600-26FF,U+2700-27BF,U+FEFF,U+FFFD" \
    --layout-features='*' --no-hinting --desubroutinize \
    --output-file="app/fonts/$f.ttf"
  echo "app/fonts/$f.ttf: $(wc -c < "app/fonts/$f.ttf") bytes"
done
