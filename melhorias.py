#!/usr/bin/env python3
"""Correções da interface aplicadas ao saimo-tv.js oficial (já compactado).

Uso: melhorias.py entrada.js saida.js
Os nomes curtos do arquivo mudam a cada versão, por isso cada correção procura a FORMA do
trecho e reaproveita os nomes que encontrar. Se um trecho não for achado exatamente uma vez,
aquela correção inteira é deixada de fora (e avisada) e as outras seguem.
A parte do app que baixa e lê as listas não é alterada.
"""
import re, sys

src = open(sys.argv[1], encoding="utf-8").read()
falhas = []

def correcao(nome, trocas):
    global src
    novo = src
    for i, (padrao, por, vezes) in enumerate(trocas):
        n = len(re.findall(padrao, novo))
        if n != vezes:
            falhas.append(nome)
            print("MELHORIA NAO APLICADA: %s (trecho %d achado %d vez(es), esperado %d)" % (nome, i + 1, n, vezes))
            return
        novo = re.sub(padrao, por, novo)
    src = novo
    print("MELHORIA OK: " + nome)

W = r"[\w$]+"

def nome_de(padrao):
    return re.search(padrao, src).group(1)

# --- Ao vivo: 5 canais por vez (antes 3), com linhas, logos e textos menores
def css(sel, a, b):
    return (re.escape(sel + "{") + r"([^}]*?)" + re.escape(a), lambda m: sel + "{" + m.group(1) + b, 1)
correcao("5 canais por vez no Ao vivo", [
    (r"var (%s)=3,(%s)=\"__lista\"" % (W, W), r'var \1=5,\2="__lista"', 1),
    css(".tv-canal", "height:172px", "height:108px"),
    css(".tv-canal .l", "width:116px;height:112px;margin:0 28px 0 20px", "width:88px;height:80px;margin:0 22px 0 16px"),
    css(".tv-canal .l img", "max-width:100px;max-height:96px", "max-width:76px;max-height:68px"),
    css(".tv-canal .n", "width:80px;text-align:right;font-size:34px", "width:72px;text-align:right;font-size:30px"),
    css(".tv-canal b", "font-size:38px", "font-size:31px;line-height:1.15"),
    css(".tv-canal em", "font-size:30px", "font-size:24px;line-height:1.2"),
    css(".tv-canal i", "font-size:22px", "font-size:17px;line-height:1.2"),
    css(".tv-canal u", "height:6px;margin-top:8px", "height:5px;margin-top:5px"),
])

# --- Último canal: o app guarda só os 100 primeiros canais. Se o último não está entre eles,
#     espera a lista completa em vez de abrir o primeiro e apagar a escolha.
correcao("abrir no ultimo canal", [
    (r"if\(!(%s)\.currentChannel&&\1\.channels\.length>0\)\{var (%s)=(%s)\.getPrefs\(\),(%s)=\1\.channels\.find\(function\((%s)\)\{return \5\.name===\2\.ultimoCanal;\}\);\1\.currentChannel=\4\|\|\1\.channels\[0\];\}" % (W, W, W, W, W),
     r'if(!\1.currentChannel&&\1.channels.length>0){var \2=\3.getPrefs(),\4=\1.channels.find(function(\5){return \5.name===\2.ultimoCanal;});'
     r'if(!\4&&\2.ultimoCanal&&!this.__listaCompleta){var __eu=this;this.__esperandoUltimo=!0;clearTimeout(this.__esperaT);this.__esperaT=setTimeout(function(){__eu.__esperandoUltimo&&(__eu.__listaCompleta=!0,\1.currentScreen==="live"&&!\1.currentChannel&&__eu.tuneDefaultChannel());},15e3);return;}'
     r'this.__esperandoUltimo=!1;\1.currentChannel=\4||\1.channels[0];}', 1),
    (r"var (%s)=(%s)\.channels\.length;if\(\2\.channels=(%s),\2\.currentChannel\)\{(.{0,200}?)\}\2\.currentScreen===\"live\"&&\((%s)\.drawer\.isOpen\(\)&&\5\.drawer\.open\(\2\.channels,\2\.currentChannel\),\1===0&&!\2\.currentChannel&&\5\.tuneDefaultChannel\(\)\);" % (W, W, W, W),
     r'var \1=\2.channels.length;if(\5.__listaCompleta=!0,\2.channels=\3,\2.currentChannel){\4}\2.currentScreen==="live"&&((\1===0||\5.__esperandoUltimo)&&!\2.currentChannel&&\5.tuneDefaultChannel(),\5.drawer.isOpen()&&\5.drawer.open(\2.channels,\2.currentChannel));', 1),
])

# --- Início, "Ao vivo agora": primeiro o último canal, depois os mais usados, depois o que já
#     aparecia. O histórico fica em window.__saimoCanais (polyfills.js), separado por perfil.
correcao("ultimo canal e mais usados no inicio", [
    (r"(new Set\(\[[^\]]*?\"saimo_tv_ultimo_canal\")", r'\1,"saimo_tv_canais_usados"', 1),
    (r"(clearInterval\((%s)\.vigia\),\2\.confirmada=!0,)(.{0,120}?\.setFonteCanal\((%s)\.name,)" % (W, W),
     r'\1window.__saimoCanais.tocando(\4,function(){return __ESTADO__.currentScreen==="live"&&__ESTADO__.currentChannel;}),\3', 1),
    (r"(var (%s)=(%s)\.filter\(function\((%s)\)\{return (%s)\.has\(\4\.name\)\|\|\4\.category\.includes\(\"Aberta\"\)\|\|\4\.category\.includes\(\"Esporte\"\);\}\)\.slice\(0,16\);.{0,160}?)var (%s)=\2\.map\(function\((%s)\)\{(.{0,120}?)title:\7\.name," % ((W,) * 6),
     r'\1var __ult=__PREFS__.getPrefs().ultimoCanal;\2=window.__saimoCanais.ordenar(\3,\2,__ult);var \6=\2.map(function(\7){\8title:\7.name,badge:\7.name===__ult?"ÚLTIMO":void 0,', 1),
    (r"var (%s)=(%s)\.slice\(0,100\);localStorage\.setItem\(this\.CACHED_CHANNELS_KEY," % (W, W),
     r'var \1=window.__saimoCanais.guardar(\2,\2.slice(0,100),this.getPrefs().ultimoCanal);localStorage.setItem(this.CACHED_CHANNELS_KEY,', 1),
    # nomes do estado do app e das preferências, tirados do próprio código
    (r"__ESTADO__", lambda m: nome_de(r"(%s)\.currentScreen===\"live\"&&" % W), 2),
    (r"__PREFS__", lambda m: nome_de(r"(%s)\.savePrefs\(\{ultimoCanal:" % W), 1),
])

# --- Legenda externa: a caixa vai direto na página, acima do vídeo (dentro da tela do player
#     a TV não a desenha). Some fora do player e com um menu aberto.
correcao("legenda visivel sobre o video", [
    (r"this\.subOverlayEl\.appendChild\(this\.subTextoEl\),this\.element\.appendChild\(this\.subOverlayEl\)",
     r"this.subOverlayEl.appendChild(this.subTextoEl),document.body.appendChild(this.subOverlayEl)", 1),
    (r"pointer-events:none; z-index:45;", "pointer-events:none; z-index:150; -webkit-transform:translateZ(0); transform:translateZ(0);", 2),
    (r"var (%s)=(%s)\.player\.getCurrentTime\(\);var (%s)=\"\";for\(" % (W, W, W),
     r'var \1=\2.player.getCurrentTime();var \3="";\2.subOverlayEl.style.visibility=\2.element.classList.contains("hidden")||document.querySelector(".tv-modal-overlay:not(.hidden)")?"hidden":"visible";for(', 1),
    (r"this\.currentExtSubIndex=-1,this\.subTextoEl\.textContent=\"\";",
     r'this.currentExtSubIndex=-1,this.subTextoEl.textContent="",this.subTextoEl.style.display="none";', 1),
])

# --- Legenda que falha diz o motivo, em vez de não acontecer nada
AV = "window.__saimoAvisoLegenda&&window.__saimoAvisoLegenda(this,"
correcao("aviso quando a legenda falha", [
    (r"return fetch\((%s)\.url\);case 2:(%s)=(%s)\.v;if\(\2\.ok\)\{\3\.n=3;break;\}return \3\.a\(2\);case 3:\3\.n=4;return \2\.text\(\);case 4:(%s)=\3\.v;this\.currentSubCues=(%s)\(\4\),this\.currentExtSubIndex=(%s)," % (W, W, W, W, W, W),
     r'return fetch(\1.url);case 2:\2=\3.v;if(\2.ok){\3.n=3;break;}' + AV + r'"A legenda não carregou (HTTP "+\2.status+")");return \3.a(2);case 3:\3.n=4;return \2.text();case 4:\4=\3.v;this.currentSubCues=\5(\4),this.currentExtSubIndex=\6,this.currentSubCues.length||' + AV + r'"Arquivo de legenda vazio ou em formato não suportado"),', 1),
    (r"(subTextoEl\.style\.display=%s\?\"\":\"none\"\);\},250\);(%s)\.n=6;break;case 5:\2\.p=5;(%s)=\2\.v;)" % (W, W, W),
     r'\1' + AV + r'"A legenda não carregou ("+(\3&&\3.message||\3)+")");', 1),
])

# --- Sinopse: se a consulta falha ou o título não tem texto, a página ficava em "Carregando
#     sinopse..." para sempre. Agora diz que não há sinopse.
correcao("sinopse que nao existe ou falha", [
    (r"(this\.mostrarCapa\((%s)\),)\2\.overview&&\(this\.synopsisEl\.textContent=\2\.overview\),(this\.renderBadges\(\2\))" % W,
     r'\1this.synopsisEl.textContent=\2.overview||"Sinopse não disponível.",\3', 1),
])

# --- Sem aviso de atualização: instalar a oficial por cima tiraria estas correções
#     Desliga só a consulta automática (15 s após abrir e a cada 12 h). Desde a 3.17 há também um
#     botão nos ajustes para conferir na hora, e ele continua funcionando.
correcao("sem aviso de atualizacao", [
    (r"(function %s\(\)\{)(setTimeout\(function\(\)\{(%s)\(\)\.catch\(function\(\)\{\}\);\},15e3\),setInterval\(function\(\)\{\3\(\)\.catch\(function\(\)\{\}\);\},12\*3600\*1e3\);\})" % (W, W),
     r"\1return;\2", 1),
])

# --- Da 3.13 à 3.17.0 o pacote oficial mostrava "Esta TV usa outra versão" em navegador anterior ao 68 e
#     não abria. Aqui a compatibilidade vem do polyfills.js, então o app pode seguir. Não ligamos
#     SAIMO_LG_ANTIGA porque ela troca o endereço do serviço de rede para o do outro pacote.
#     A 3.17.1 tirou essa trava; a correção só é usada se ela voltar.
if "Esta TV usa outra vers" in src: correcao("abrir em TV antiga", [
    (r"(function %s\(\)\{)(if\(!/web0s\|webos/i\.test\(navigator\.userAgent\)\|\|window\.SAIMO_LG_ANTIGA\)return!1;)" % W,
     r"\1return!1;\2", 1),
])

open(sys.argv[2], "w", encoding="utf-8").write(src)
print("MELHORIAS: %d nao entraram" % len(falhas) if falhas else "MELHORIAS: todas aplicadas")
