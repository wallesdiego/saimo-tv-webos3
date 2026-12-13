import sys
src = open(sys.argv[1], encoding="utf-8").read()
def rep(old, new):
    global src
    n = src.count(old)
    assert n == 1, (n, old[:60])
    src = src.replace(old, new)
# 1) capas dos cards: carregamento sob demanda (data-src) em vez de baixar todas de uma vez
rep('"\\" src=\\"").concat(ii(t.image)', '"\\" data-src=\\"").concat(ii(t.image)')
rep('<img class=\\"tv-card-img par\\" src=\\"', '<img class=\\"tv-card-img par\\" data-src=\\"')
rep('<img class=\\"tv-card-img\\" src=\\"', '<img class=\\"tv-card-img\\" data-src=\\"')
rep('_this227.itemsContainer.appendChild(s); }); } }',
    '_this227.itemsContainer.appendChild(s); }); window.__saimoLazy && window.__saimoLazy(); } }')
# 2) navegação: atalho que evita medir todos os cards da tela a cada tecla
rep('var i = this.getRect(this.currentElement), s = this.getFocusables()',
    'if (!this.trapContainer && window.__saimoMover) { var __rap = window.__saimoMover(this, e); if (__rap) return (this.focus(__rap), !0); } var i = this.getRect(this.currentElement), s = this.getFocusables()')
# 3) fundo do hero: só troca a imagem quando o foco para (evita baixar/decodificar a cada seta)
rep('e.poster && (this.bgEl.src = e.poster, this.bgEl.style.display = "block")',
    'e.poster && (function (h, u) { clearTimeout(h.__bgT); h.__bgT = setTimeout(function () { h.bgEl.src = u; h.bgEl.style.display = "block"; }, 350); })(this, e.poster)')
rep('this.titleEl.textContent = e, this.metaEl.textContent = t, this.synopsisEl.textContent = i, s ?',
    'clearTimeout(this.__bgT), this.titleEl.textContent = e, this.metaEl.textContent = t, this.synopsisEl.textContent = i, s ?')
# 4) On Demand: ao voltar de um filme, não remonta o catálogo inteiro se nada mudou, e volta o foco ao card
rep('C.on("extras-unlocked", function () { return _this236.listaMudou(); })',
    '["addons-changed", "listas-mudaram", "minhas-listas-mudou", "conta-sincronizou", "extras-unlocked", "perfis-voltar", "abrir-perfis"].forEach(function (ev) { C.on(ev, function () { _this236.__montado = null; }); }), C.on("extras-unlocked", function () { return _this236.listaMudou(); })')
rep('key: "filterAndPopulateRails", value: function filterAndPopulateRails() { var _this250 = this;',
    'key: "filterAndPopulateRails", value: function filterAndPopulateRails() { var _this250 = this; this.__montado = N.getCachedDestaquesSync(); this.__montadoFiltro = this.currentFilter;')
rep('this.filterAndPopulateRails(); var e = this.filterBar.querySelector("#chip-".concat(this.currentFilter)) || this.filterBar.querySelector(".tv-btn");',
    '(this.__pode = !!(this.__montado && this.__montado === N.getCachedDestaquesSync() && this.__montadoFiltro === this.currentFilter && !this.filtrando() && this.railsContainer.firstChild), this.__pode || this.filterAndPopulateRails()); var e = (this.__pode && this.__ultimoFoco && this.railsContainer.contains(this.__ultimoFoco) ? this.__ultimoFoco : null) || this.filterBar.querySelector("#chip-".concat(this.currentFilter)) || this.filterBar.querySelector(".tv-btn");')
rep('_this248.filterAndPopulateRails(); }).catch(function () { })); } }, { key: "leave", value: function leave() { this.element.classList.add("hidden");',
    '_this248.filterAndPopulateRails(); }).catch(function () { })); } }, { key: "leave", value: function leave() { this.__ultimoFoco = B.getCurrent(); this.element.classList.add("hidden");')
open(sys.argv[2], "w", encoding="utf-8").write(src)
print("ok")
