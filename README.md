# Saimo TV para LG com webOS 3.5

Faz o app oficial **Saimo TV** abrir em TVs LG antigas com **webOS 3.5**, como a UJ6300. Última versão testada e em uso: **3.17.1** (revisão r7).

O navegador interno dessas TVs (Chromium 38) não tem várias funções que o app usa. Da 3.13 à 3.17.0, o pacote oficial mostrava "Esta TV usa outra versão do Saimo TV" e não abria nelas. Desde a 3.17.1 ele traz uma camada própria (`compat.js`) e abre, mas no nosso teste a página do filme ainda fica parada em "Carregando sinopse". Este projeto usa uma camada de compatibilidade própria e corrige alguns defeitos da interface. A parte do app que baixa e lê as listas não é alterada.

Projeto não oficial, mantido para uso próprio. O app e o conteúdo são do Saimo TV. O `.ipk` do app **não** está neste repositório: baixe com o autor, em [SaimoTV/saimo-downloads](https://github.com/SaimoTV/saimo-downloads/releases).

## Como montar e instalar

```bash
./montar.sh SaimoTV-LG.ipk        # gera dist/br.com.saimo.tv_webos35.ipk
ares-install --device tv dist/br.com.saimo.tv_webos35.ipk
```

Também dá para instalar pelo webOS Dev Manager. O pacote usa o mesmo ID do oficial (`br.com.saimo.tv`) e entra no lugar dele. Não instale a atualização oficial por cima, porque ela remove a camada: rode o script de novo com o `.ipk` novo.

## O que muda no pacote

- `polyfills.js` (novo): funções que faltam no Chromium 38, variáveis de CSS (`var(--x)`) trocadas pelos valores, e fundos em tela cheia escondidos para ficar mais leve.
- `index.html`: carrega o `polyfills.js` antes do app. A camada do autor (`compat.js`) é retirada, para não rodarem duas juntas.
- `appinfo.json`: só o título, que mostra a versão e a revisão (ex.: "Saimo TV 3.17 r7 (webOS 3.5)").
- Serviço de rede do autor (desde a 3.13): vai junto, sem alteração. Ele ajuda TVs antigas a abrir endereços que o navegador delas recusa.
- `saimo-tv.js`: recebe as correções de `melhorias.py`:
  - **Ao vivo:** 5 canais por vez, em vez de 3.
  - **Último canal:** o app guarda só 100 canais e, se o último não estava entre eles, abria o primeiro e apagava a escolha. Agora espera a lista completa.
  - **Início, "Ao vivo agora":** primeiro o último canal aberto (selo ÚLTIMO), depois os mais usados, depois o que o app já mostrava. Um canal conta como usado depois de 1 minuto tocando; voltar a ele em menos de 30 minutos não conta de novo. O histórico fica só na TV, separado por perfil, e canais adultos não entram.
  - **Legendas:** o texto aparece sobre o vídeo, e uma legenda que falha mostra o motivo.
  - **Sinopse:** quando o título não tem sinopse ou a consulta falha, aparece "Sinopse não disponível." em vez de ficar em "Carregando sinopse". A página do filme, que travava no Chromium 38, é corrigida pelo `polyfills.js`.
  - **TV antiga:** a trava "Esta TV usa outra versão" é desligada nas versões que a têm (3.13 a 3.17.0).
  - **Atualização:** o aviso automático de versão nova foi desligado.

As correções procuram a forma do código, não os nomes, para continuar valendo nas próximas versões. Se uma não encaixar, `montar.sh` avisa `MELHORIA NAO APLICADA`, as outras seguem e o teste reprova o pacote.

## Teste e versões novas

- `teste/testar.sh pacote.ipk`: abre o pacote no Chromium 38 com listas de exemplo, percorre as telas, confere o último canal, os 5 canais, a ordem do "Ao vivo agora" e a legenda num filme de exemplo, e diz se passou (Ubuntu 24.04 x64).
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

As otimizações do On Demand do fork 3.5.11 (cards em lotes, capas sob demanda) não foram trazidas para este projeto.

O pacote `SaimoTV-LG-webOS3.ipk` do autor usa o mesmo ID do fork 3.5.11 (`br.com.saimo.tv.webos3`): instalar um substitui o outro. Ele não tem as correções daqui e, no nosso teste da 3.17.1, a página do filme ainda ficava parada em "Carregando sinopse".
