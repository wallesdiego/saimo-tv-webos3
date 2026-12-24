import sys, re
src = open(sys.argv[1], encoding="utf-8").read()
def rep(a, b):
    global src
    pat = re.escape(a).replace(r'\ ', r'\s+')
    m = list(re.finditer(pat, src)); assert len(m) == 1, (len(m), a[:70])
    src = src[:m[0].start()] + b + src[m[0].end():]
# 13) Legenda: aviso de sucesso com nº de falas, 1ª fala e tempo atual do vídeo (para diagnóstico)
rep('this.currentSubCues.length || window.__saimoAvisoLegenda && window.__saimoAvisoLegenda(this, "Arquivo de legenda vazio ou em formato não suportado"),',
    'window.__saimoAvisoLegenda && (this.currentSubCues.length ? window.__saimoAvisoLegenda(this, "Legenda carregada: " + this.currentSubCues.length + " falas · 1ª fala em " + window.__saimoHora(this.currentSubCues[0].start) + " · vídeo em " + window.__saimoHora(this.player.getCurrentTime()), !0) : window.__saimoAvisoLegenda(this, "Arquivo de legenda vazio ou em formato não suportado (" + String(_s195 || "").length + " caracteres recebidos)")),')
open(sys.argv[2], "w", encoding="utf-8").write(src); print("ok")
