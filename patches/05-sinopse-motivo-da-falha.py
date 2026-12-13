import sys, re
src = open(sys.argv[1], encoding="utf-8").read()
def rep(a, b):
    global src
    pat = re.escape(a).replace(r'\ ', r'\s+')
    m = list(re.finditer(pat, src))
    assert len(m) == 1, (len(m), a[:70])
    src = src[:m[0].start()] + b + src[m[0].end():]
# 10) Sinopse: registra em que etapa a busca no TMDB parou e mostra o motivo em vez de "Carregando" eterno
rep('case 0: t = this.fichasMap.get(e.title);',
    'case 0: e.__erroTmdb = "buscando o código do título"; t = this.fichasMap.get(e.title);')
rep('if (!e.tmdbId) { _context65.n = 10;',
    'if (!e.tmdbId) { e.__erroTmdb = "título não encontrado no TMDB"; _context65.n = 10;')
rep('_context65.n = 6; return fetch(l);',
    'e.__erroTmdb = "sem resposta do TMDB"; _context65.n = 6; return fetch(l);')
rep('if (_c0.ok) { _context65.n = 7; break; } return _context65.a(2);',
    'if (_c0.ok) { e.__erroTmdb = "resposta do TMDB ilegível"; _context65.n = 7; break; } e.__erroTmdb = "TMDB respondeu HTTP " + _c0.status; return _context65.a(2);')
rep('_context65.p = 9; _t80 = _context65.v;',
    '_context65.p = 9; _t80 = _context65.v; e.__erroTmdb = "erro: " + (_t80 && _t80.message ? _t80.message : String(_t80));')
rep('(i = d.external_ids) != null && i.imdb_id && !e.imdbId',
    '(e.__erroTmdb = d.overview ? "" : "o TMDB não tem sinopse em português", (i = d.external_ids) != null && i.imdb_id && !e.imdbId)')
rep('if (!(e.backdrop && (this.backdropEl.src = e.backdrop), e.overview && (this.synopsisEl.textContent = e.overview), this.renderBadges(e)',
    'if (!(e.backdrop && (this.backdropEl.src = e.backdrop), e.overview ? (this.synopsisEl.textContent = e.overview) : (this.synopsisEl.textContent = "Sinopse indisponível." + (e.__erroTmdb ? " (" + e.__erroTmdb + ")" : "")), this.renderBadges(e)')
rep('this.synopsisEl.textContent = e.overview || "Carregando sinopse e detalhes do título...",',
    'this.synopsisEl.textContent = e.overview || "Carregando sinopse e detalhes do título...", (function (fx, it) { clearTimeout(fx.__sinT); it.overview || (fx.__sinT = setTimeout(function () { fx.currentItem === it && /^Carregando sinopse/.test(fx.synopsisEl.textContent) && (fx.synopsisEl.textContent = "Sinopse indisponível (" + (it.__erroTmdb || "sem resposta") + ", 20 s).") }, 2e4)); })(this, e),')
open(sys.argv[2], "w", encoding="utf-8").write(src); print("ok")
