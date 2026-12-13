import sys, re
src = open(sys.argv[1], encoding="utf-8").read()
def rep(a, b):
    global src
    pat = re.escape(a).replace(r'\ ', r'\s+')
    m = list(re.finditer(pat, src))
    assert len(m) == 1, (len(m), a[:70])
    src = src[:m[0].start()] + b + src[m[0].end():]
# 11) Legendas: motivo quando não há legendas, aviso quando uma legenda falha, português primeiro
rep('n = [], a = new Set(), o = function o(c, d, u) {',
    'n = [], n.__info = "nenhum addon de legendas ativo", a = new Set(), o = function o(c, d, u) {')
rep('_d6 = Ia(e, _c7);',
    '_d6 = Ia(e, _c7); n.__info = !_d6.length ? "título sem código IMDb" : !_c7 ? "título sem código IMDb; os addons não acharam legendas" : "os addons não encontraram legendas para este título";')
rep('case 5: return _context51.a(2, n);',
    'case 5: return _context51.a(2, window.__saimoOrdenarLegendas ? window.__saimoOrdenarLegendas(n) : n);')
rep('this.clearExternalSubtitles(), pe.fetchMediaSubtitles(',
    'this.__legInfo = "ainda buscando legendas nos addons", this.clearExternalSubtitles(), pe.fetchMediaSubtitles(')
rep('.then(function (S) { C.currentScreen === "player" && _this265.tituloAtual === a && (_this265.externalSubtitles = S); }).catch(function () { });',
    '.then(function (S) { C.currentScreen === "player" && _this265.tituloAtual === a && (_this265.externalSubtitles = S, _this265.__legInfo = S.__info || ""); }).catch(function (err) { _this265.__legInfo = "erro ao buscar legendas: " + (err && err.message ? err.message : String(err)); });')
rep('this.subtitleModal.abrir("Legendas", e);',
    'this.externalSubtitles.length || e.push({ rotulo: "Sem legendas externas (" + (this.__legInfo || "nenhuma encontrada") + ")", marcada: !1, aoEscolher: function () { } }), this.subtitleModal.abrir("Legendas", e);')
rep('if (_i208.ok) { _context115.n = 3; break; } return _context115.a(2);',
    'if (_i208.ok) { _context115.n = 3; break; } window.__saimoAvisoLegenda && window.__saimoAvisoLegenda(this, "A legenda não carregou (HTTP " + _i208.status + ")"); return _context115.a(2);')
rep('_context115.p = 5; _t212 = _context115.v;',
    '_context115.p = 5; _t212 = _context115.v; window.__saimoAvisoLegenda && window.__saimoAvisoLegenda(this, "A legenda não carregou (" + (_t212 && _t212.message ? _t212.message : String(_t212)) + ")");')
rep('this.currentSubCues = bA(_s195), this.currentExtSubIndex = e, this.player.setSubtitleTrack(-1),',
    'this.currentSubCues = bA(_s195), this.currentExtSubIndex = e, this.player.setSubtitleTrack(-1), this.currentSubCues.length || window.__saimoAvisoLegenda && window.__saimoAvisoLegenda(this, "Arquivo de legenda vazio ou em formato não suportado"),')
rep('_this266.subTextoEl.textContent !== a && (_this266.subTextoEl.textContent = a,',
    '!(_this266.__avisoAte > Date.now()) && _this266.subTextoEl.textContent !== a && (_this266.subTextoEl.textContent = a,')
open(sys.argv[2], "w", encoding="utf-8").write(src); print("ok")
