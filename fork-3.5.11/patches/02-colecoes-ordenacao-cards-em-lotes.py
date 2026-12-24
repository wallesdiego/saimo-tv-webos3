import sys
src = open(sys.argv[1], encoding="utf-8").read()
def rep(old, new, count=1):
    global src
    n = src.count(old)
    assert n == count, (n, old[:70])
    src = src.replace(old, new)
# 5) buscas por título com memória (mesmo resultado, sem refazer texto/regex a cada chamada)
rep('return; var i = e.isSeries ? "s|" : "f|"; return t.get(i + e.title) || t.get(i + e.title.replace(/\\s*\\(\\d{4}\\)\\s*$/, "")); }',
    'return; return window.__saimoBusca ? window.__saimoBusca(t, e) : t.get((e.isSeries ? "s|" : "f|") + e.title) || t.get((e.isSeries ? "s|" : "f|") + e.title.replace(/\\s*\\(\\d{4}\\)\\s*$/, "")); }')
rep('return !1; var s = e.isSeries ? "s|" : "f|", n = i.get(s + e.title) || i.get(s + e.title.replace(/\\s*\\(\\d{4}\\)\\s*$/, "")); return !!n && n.includes(t); }',
    'return !1; var s = e.isSeries ? "s|" : "f|", n = window.__saimoBusca ? window.__saimoBusca(i, e) : i.get(s + e.title) || i.get(s + e.title.replace(/\\s*\\(\\d{4}\\)\\s*$/, "")); return !!n && n.includes(t); }', 2)
# 6) fileiras de coleções: um índice coleção -> títulos montado numa única passada
rep('u = n.filter(function (f) { return N.temColecao(f, c.id); })',
    'u = (window.__saimoBalde ? window.__saimoBalde(N, n, s, t, c.id) : n.filter(function (f) { return N.temColecao(f, c.id); }))')
# 7) cards: cada fileira cria só os primeiros e vai acrescentando conforme o foco anda para a direita
rep('this.itemsContainer.innerHTML = "", e.forEach(function (t, i) {',
    'this.itemsContainer.innerHTML = "", (function (__lista, __criar) { var __feitos = 0, __lote = _this227.__semLote ? __lista.length : 14, __cx = _this227.itemsContainer; var __mais = function (q) { var fim = Math.min(__lista.length, __feitos + q); for (; __feitos < fim; __feitos++) __criar(__lista[__feitos], __feitos); }; __cx.__restantes = function () { return __lista.length - __feitos; }; __cx.__mais = function () { var a = __feitos; __mais(14); window.__saimoLazy && window.__saimoLazy(); return __feitos > a; }; __mais(__lote); })(e, function (t, i) {')
rep('this.episodesRail = new Re("Episódios", !1), ', 'this.episodesRail = new Re("Episódios", !1), this.episodesRail.__semLote = !0, ')
rep('this.castRail = new Re("Elenco Principal", !1), ', 'this.castRail = new Re("Elenco Principal", !1), this.castRail.__semLote = !0, ')
rep('this.similarRail = new Re("Títulos Parecidos", !1), ', 'this.similarRail = new Re("Títulos Parecidos", !1), this.similarRail.__semLote = !0, ')
open(sys.argv[2], "w", encoding="utf-8").write(src)
print("ok")
