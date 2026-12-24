# Saimo TV para LG com webOS 3.5

Faz o app oficial **Saimo TV 3.12.0** abrir em TVs LG antigas com **webOS 3.5**, como a UJ6300. O navegador interno delas (Chromium 38) não tem várias funções que o app usa, e o pacote oficial quebra logo na abertura. Este projeto acrescenta a camada de compatibilidade que falta e corrige alguns defeitos da interface. A parte do app que baixa e lê as listas não é alterada.

Projeto não oficial, mantido para uso próprio. O app e o conteúdo são do Saimo TV. O `.ipk` do app **não** está neste repositório: baixe com o autor, em [SaimoTV/saimo-downloads](https://github.com/SaimoTV/saimo-downloads/releases).

## Como montar e instalar

```bash
./montar.sh SaimoTV-LG.ipk        # gera dist/br.com.saimo.tv_webos35.ipk
ares-install --device tv dist/br.com.saimo.tv_webos35.ipk
```

Também dá para instalar pelo webOS Dev Manager. O pacote usa o mesmo ID do oficial (`br.com.saimo.tv`) e entra no lugar dele. Não instale a atualização oficial por cima, porque ela remove a camada: rode o script de novo com o `.ipk` novo.

## O que muda no pacote

- `polyfills.js` (novo): funções que faltam no Chromium 38, variáveis de CSS (`var(--x)`) trocadas pelos valores, e fundos em tela cheia escondidos para ficar mais leve.
- `index.html`: carrega o `polyfills.js` antes do app.
- `appinfo.json`: só o título.
- `saimo-tv.js`: recebe as correções de `melhorias.py`:
  - **Ao vivo:** 5 canais por vez, em vez de 3.
  - **Último canal:** o app guarda só 100 canais e, se o último não estava entre eles, abria o primeiro e apagava a escolha. Agora espera a lista completa.
  - **Legendas:** o texto aparece sobre o vídeo, e uma legenda que falha mostra o motivo.
  - **Atualização:** o aviso de versão nova foi desligado.

As correções procuram a forma do código, não os nomes, para continuar valendo nas próximas versões. Se uma não encaixar, `montar.sh` avisa `MELHORIA NAO APLICADA`, as outras seguem e o teste reprova o pacote.

## Teste e versões novas

- `teste/testar.sh pacote.ipk`: abre o pacote no Chromium 38 com listas de exemplo, percorre as telas, confere o último canal, os 5 canais e a legenda num filme de exemplo, e diz se passou (Ubuntu 24.04 x64).
- `verificar-novidade.sh`: vê se o autor publicou algo novo, monta e testa. Compara com `versao.txt` (oficial) e `webos3.md5` (pacote do autor para LG antiga). Atualize os dois depois de instalar a versão nova.

## Estrutura

| Item | Conteúdo |
|---|---|
| `polyfills.js` | Camada de compatibilidade |
| `melhorias.py` | Correções da interface aplicadas em cada versão |
| `montar.sh` | Monta o pacote a partir do `.ipk` oficial |
| `verificar-novidade.sh` | Procura, monta e testa versões novas |
| `teste/` | Teste automático no Chromium 38 |
| `tools/` | Empacotador `.ipk` |
| [`fork-3.5.11/`](fork-3.5.11/) | Versão anterior: fork otimizado da 3.5.11, com os `.ipk` prontos |

As otimizações do On Demand do fork 3.5.11 (cards em lotes, capas sob demanda) ainda não estão na 3.12.

O pacote `SaimoTV-LG-webOS3.ipk` do autor usa o mesmo ID do fork 3.5.11 (`br.com.saimo.tv.webos3`): instalar um substitui o outro.
