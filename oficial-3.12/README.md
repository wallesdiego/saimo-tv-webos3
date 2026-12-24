# Saimo TV oficial 3.12.0 no webOS 3.5

O app oficial 3.12.0 não abre em TVs LG com webOS 3.5 (ex.: UJ6300), porque o navegador delas (Chromium 38) não tem várias funções que o app usa. Aqui está a camada de compatibilidade que resolve isso.

O app oficial **não** está neste repositório. Baixe o `.ipk` com o autor e monte o pacote:

```bash
oficial-3.12/montar.sh SaimoTV-LG.ipk
```

O resultado sai em `dist/br.com.saimo.tv_webos35.ipk`. Ele usa o mesmo ID do oficial (`br.com.saimo.tv`), entra no lugar dele e pode ficar ao lado do fork 3.5.11.

## O que muda

- `polyfills.js`: funções de JavaScript e do navegador que faltam no Chromium 38, variáveis de CSS (`var(--x)`) trocadas pelos valores, e fundos em tela cheia escondidos.
- `index.html`: carrega o `polyfills.js` antes do app.
- `appinfo.json`: só o título.
- `saimo-tv.js`: **nenhuma alteração**.

## Observações

- Não instale a atualização oficial por cima: ela remove a camada. Rode o script de novo com o `.ipk` novo.
- As melhorias do fork 3.5.11 (5 canais por vez, último canal, legendas, On Demand em lotes) ainda não estão nesta versão.

## Teste e acompanhamento de versões

- `teste/testar.sh pacote.ipk`: abre o pacote no Chromium 38, com listas de exemplo, percorre as telas e diz se passou (Ubuntu 24.04 x64).
- `verificar-novidade.sh`: vê se o autor publicou algo novo, monta e testa. Compara com `versao.txt` (oficial) e `webos3.md5` (pacote do autor para LG antiga); atualize os dois depois de instalar a versão nova.

O pacote `SaimoTV-LG-webOS3.ipk` do autor usa o mesmo ID do fork 3.5.11 (`br.com.saimo.tv.webos3`): instalar um substitui o outro.
