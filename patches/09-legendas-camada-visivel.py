import sys, re
src = open(sys.argv[1], encoding="utf-8").read()
def rep(a, b):
    global src
    pat = re.escape(a).replace(r'\ ', r'\s+')
    m = list(re.finditer(pat, src)); assert len(m) == 1, (len(m), a[:70])
    src = src[:m[0].start()] + b + src[m[0].end():]
# 14) Caixa da legenda direto na página (como o aviso, que aparece na TV), acima das telas;
#     some fora do player e quando um menu (legendas/fontes) está aberto.
rep('this.subOverlayEl.appendChild(this.subTextoEl), this.element.appendChild(this.subOverlayEl),',
    'this.subOverlayEl.appendChild(this.subTextoEl), document.body.appendChild(this.subOverlayEl),')
rep('text-align:center; pointer-events:none; z-index:45; font-size:").concat(t,',
    'text-align:center; pointer-events:none; z-index:150; -webkit-transform:translateZ(0); transform:translateZ(0); font-size:").concat(t,')
rep('var n = _this266.player.getCurrentTime(); var a = "";',
    'var n = _this266.player.getCurrentTime(); var a = ""; _this266.subOverlayEl.style.visibility = C.currentScreen === "player" && !document.querySelector(".tv-modal-overlay:not(.hidden)") ? "visible" : "hidden";')
open(sys.argv[2], "w", encoding="utf-8").write(src); print("ok")
