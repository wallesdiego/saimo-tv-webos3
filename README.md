# Saimo TV para LG com webOS 3.5

Faz o app oficial **Saimo TV 3.12.0** abrir em TVs LG antigas com **webOS 3.5**, como a UJ6300. O navegador interno delas (Chromium 38) não tem várias funções que o app usa, e o pacote oficial quebra logo na abertura. Este projeto acrescenta a camada de compatibilidade que falta, sem alterar o código do app.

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
- `saimo-tv.js`: **nenhuma alteração**.

## Teste e versões novas

- `teste/testar.sh pacote.ipk`: abre o pacote no Chromium 38 com listas de exemplo, percorre as telas e diz se passou (Ubuntu 24.04 x64).
- `verificar-novidade.sh`: vê se o autor publicou algo novo, monta e testa. Compara com `versao.txt` (oficial) e `webos3.md5` (pacote do autor para LG antiga). Atualize os dois depois de instalar a versão nova.

## Estrutura

| Item | Conteúdo |
|---|---|
| `polyfills.js` | Camada de compatibilidade |
| `montar.sh` | Monta o pacote a partir do `.ipk` oficial |
| `verificar-novidade.sh` | Procura, monta e testa versões novas |
| `teste/` | Teste automático no Chromium 38 |
| `tools/` | Empacotador `.ipk` |
| [`fork-3.5.11/`](fork-3.5.11/) | Versão anterior: fork otimizado da 3.5.11, com os `.ipk` prontos |

As melhorias do fork 3.5.11 (5 canais por vez, último canal, legendas e On Demand em lotes) ainda não estão na 3.12.

O pacote `SaimoTV-LG-webOS3.ipk` do autor usa o mesmo ID do fork 3.5.11 (`br.com.saimo.tv.webos3`): instalar um substitui o outro.
