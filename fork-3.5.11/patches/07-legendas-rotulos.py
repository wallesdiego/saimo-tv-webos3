import sys, re
src = open(sys.argv[1], encoding="utf-8").read()
pat = r'm = String\(p\.subtitle\.lang \|\| "und"\)\.toUpperCase\(\);(\s+)o\(p\.subtitle\.url, p\.subtitle\.lang \|\| "und", ""\.concat\(m, " \("\)\.concat\(p\.addon\.name, "\)"\)\);'
assert len(re.findall(pat, src)) == 1
# 12) Rótulo da legenda: idioma por extenso + nome do addon (que fica em manifest.name)
src = re.sub(pat, lambda mm: 'm = String(p.subtitle.lang || "und").toUpperCase();' + mm.group(1) +
    'o(p.subtitle.url, p.subtitle.lang || "und", window.__saimoRotuloLegenda ? window.__saimoRotuloLegenda(p) : "".concat(m, " (").concat(p.addon.name || p.addon.manifest && p.addon.manifest.name || "addon", ")"));', src)
open(sys.argv[2], "w", encoding="utf-8").write(src); print("ok")
