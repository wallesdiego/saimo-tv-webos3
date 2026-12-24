import sys
src = open(sys.argv[1], encoding="utf-8").read()
def rep(a, b):
    global src
    assert src.count(a) == 1, (src.count(a), a[:80])
    src = src.replace(a, b)
# 9) Último canal: se ele não está na lista guardada (só 100 canais), espera a lista completa
#    em vez de sintonizar o 1º canal e sobrescrever a preferência.
rep('var _e48 = oe.getPrefs(), _t189 = C.channels.find(function (i) { return i.name === _e48.ultimoCanal; });\n                C.currentChannel = _t189 || C.channels[0];',
    'var _e48 = oe.getPrefs(), _t189 = C.channels.find(function (i) { return i.name === _e48.ultimoCanal; }); if (!_t189 && _e48.ultimoCanal && !this.__listaCompleta) { var __eu = this; this.__esperandoUltimo = !0; clearTimeout(this.__esperaT); this.__esperaT = setTimeout(function () { __eu.__esperandoUltimo && (__eu.__listaCompleta = !0, C.currentScreen === "live" && !C.currentChannel && __eu.tuneDefaultChannel()); }, 15e3); return; } this.__esperandoUltimo = !1; C.currentChannel = _t189 || C.channels[0];')
rep('var t = C.channels.length; if (C.channels = e, C.currentChannel) {',
    'var t = C.channels.length; if (_this220.__listaCompleta = !0, C.channels = e, C.currentChannel) {')
rep('C.currentScreen === "live" && (_this220.drawer.isOpen() && _this220.drawer.open(C.channels, C.currentChannel), t === 0 && !C.currentChannel && _this220.tuneDefaultChannel()); }).catch(function () { }), C.channels.length > 0 && this.tuneDefaultChannel()',
    'C.currentScreen === "live" && ((t === 0 || _this220.__esperandoUltimo) && !C.currentChannel && _this220.tuneDefaultChannel(), _this220.drawer.isOpen() && _this220.drawer.open(C.channels, C.currentChannel)); }).catch(function () { _this220.__listaCompleta = !0; _this220.__esperandoUltimo && C.currentScreen === "live" && !C.currentChannel && _this220.tuneDefaultChannel(); }), C.channels.length > 0 && this.tuneDefaultChannel()')
open(sys.argv[2], "w", encoding="utf-8").write(src); print("ok")
