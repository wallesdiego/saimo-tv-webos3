import sys, re
src = open(sys.argv[1], encoding="utf-8").read()
def rep(a, b):
    global src
    pat = re.escape(a).replace(r'\ ', r'\s+')
    m = list(re.finditer(pat, src)); assert len(m) == 1, (len(m), a[:70])
    src = src[:m[0].start()] + b + src[m[0].end():]
# 16) Sem aviso de atualização: este fork não segue as versões oficiais, então o aviso
#     "Saimo TV x.y.z disponível" não se aplica. Desliga o agendamento que, 15 s depois de abrir
#     e a cada 12 h, consultava api.github.com/repos/SaimoTV/saimo-downloads/releases/latest.
rep('function av() { setTimeout(function () { Cd().catch(function () { }); }, 15e3), setInterval(function () { Cd().catch(function () { }); }, 12 * 3600 * 1e3); }',
    'function av() { }')
open(sys.argv[2], "w", encoding="utf-8").write(src); print("ok")
