import sys, re
src = open(sys.argv[1], encoding="utf-8").read()
def rep(a, b):
    global src
    pat = re.escape(a).replace(r'\ ', r'\s+')
    m = list(re.finditer(pat, src)); assert len(m) == 1, (len(m), a[:70])
    src = src[:m[0].start()] + b + src[m[0].end():]
# 15) TVs LG Full HD (ex.: LJ5500) só mostram 1280x720 da tela gráfica, mas a janela continua
#     informando 1920x1080, então o ajuste automático do app (Nn) calculava escala 1 e a interface
#     ficava cortada em 2/3. O polyfills.js detecta o modelo e define window.__saimoEscalaTela;
#     aqui o ajuste do app passa a respeitá-la.
rep('i = Math.max(.4, Math.min(4, Math.min(e / 1920, t / 1080)));',
    'i = window.__saimoEscalaTela || Math.max(.4, Math.min(4, Math.min(e / 1920, t / 1080)));')
open(sys.argv[2], "w", encoding="utf-8").write(src); print("ok")
