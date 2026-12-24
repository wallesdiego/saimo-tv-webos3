# Saimo TV 3.5.11 para webOS 3 (fork otimizado)

Versão do **Saimo TV 3.5.11** (pacote `br.com.saimo.tv.webos3`) ajustada para TVs LG antigas com **webOS 3.x**, cujo navegador interno é um Chromium 38. Testada numa LG UJ6300 (webOS 3.5, UHD). Também ajustada para os modelos Full HD da mesma geração, como a LJ5500.

Fork não oficial, mantido para uso próprio. O app e o conteúdo são do Saimo TV.

## Instalação

1. Baixe o `.ipk` certo para a sua TV, em [`releases/`](releases/):
   - `br.com.saimo.tv.webos3_3.5.11_all.ipk`: para TVs **4K/UHD**, como a UJ6300. A interface fica em 1920×1080.
   - `br.com.saimo.tv.webos3_3.5.11_fhd_all.ipk`: para TVs **Full HD**, como a LJ5500. O app declara 1280×720, a TV amplia para a tela toda e a interface abre reduzida a 2/3.

   Os dois usam o mesmo ID, então um substitui o outro.
2. Com a TV em modo desenvolvedor, rode:
   ```
   ares-install --device tv br.com.saimo.tv.webos3_3.5.11_all.ipk
   ```
   Também dá para arrastar o arquivo para o webOS Dev Manager. A instalação por cima mantém perfis, favoritos e listas.

## O que mudou em relação ao original

### Desempenho
- **Código compactado:** 1,76 MB → 1,19 MB, ainda em ES5.
- **Fontes Roboto reduzidas:** 1 MB → 210 KB. Ficaram latim com acentos e os símbolos da interface.
- **Capas sob demanda:** só baixam as capas das fileiras visíveis, já em 185 px. Antes eram todas de uma vez, em 500 px.
- **Cards em lotes:** cada fileira monta 14 cards e acrescenta mais conforme o foco anda.
- **Navegação mais rápida:** as setas consultam só o card vizinho ou a fileira de cima e de baixo, em vez de medir a tela inteira.
- **Coleções num índice:** uma única passada pelo acervo, em vez de uma por coleção.
- **Buscas por título com memória:** a ordenação por popularidade e nota não refaz texto e regex a cada comparação.
- **Retorno ao catálogo:** ao voltar de um filme, o On Demand não é remontado e o foco volta ao mesmo card.
- **Sem fundos em tela cheia:** o pôster esticado atrás do topo e da página do filme foi removido.
- **Rotinas paradas durante o vídeo:** as tarefas de fundo que rodavam o tempo todo pararam de rodar com o vídeo tocando.

### Visual
- **Topo do On Demand:** não fica mais sobreposto ao rolar. O `clip-path` com `var()` é ignorado no Chromium 38.
- **Ao vivo:** mostra 5 canais por vez, em vez de 3.

### Defeitos corrigidos
- **TVs Full HD (ex.: LJ5500):** a interface aparecia cortada em 2/3, porque esses modelos dão ao app uma janela de 1280×720. A correção é o pacote `_fhd`, que declara `resolution: 1280x720` (assim a TV amplia para a tela toda) e reduz a interface a 2/3. O pacote normal também detecta TVs Full HD e reduz a interface, mas nelas ela fica no canto da tela, sem ocupar tudo. Para forçar a escala, use `localStorage.saimo_escala_tela` = `0.6667` ou `1`.
- **Página do filme:** sinopse, elenco, fontes e código IMDb não carregavam. `NodeList` e `HTMLCollection` não são iteráveis no Chromium 38.
- **"Iniciar no último canal":** voltava sempre para a Band. A lista guardada tinha só 100 canais, e a preferência era sobrescrita.
- **Legendas:**
  - a caixa de texto não aparecia sobre o vídeo, porque `position:fixed` dentro da tela do player não era desenhado;
  - o rótulo mostrava "undefined";
  - agora o português aparece primeiro;
  - as falhas viram avisos com o motivo.
- **Sinopse indisponível:** mostra o motivo, em vez de "Carregando" para sempre.
- **Aviso de atualização desligado:** o app não consulta mais as versões oficiais no GitHub do Saimo TV e não mostra o aviso "Saimo TV x.y.z disponível", que não se aplica a este fork.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `app/` | App pronto, o que vai dentro do `.ipk` |
| `original/` | `saimo-tv.js`, `polyfills.js` e fontes originais da 3.5.11 |
| `patches/` | Correções aplicadas em ordem sobre `original/saimo-tv.js` (scripts Python, cada um com comentários) |
| `tools/` | Empacotador `.ipk`, gerador do pacote Full HD, verificador de compatibilidade com o Chromium 38 e redutor de fontes |
| `releases/` | `.ipk` pronto para instalar |

O `app/polyfills.js` foi editado diretamente. As mudanças estão marcadas com `[otimizado]`, `[corrigido]` e `[desempenho]`.

## Como reconstruir

```
npm install
bash build.sh        # aplica patches/, compacta, verifica e gera dist/*_all.ipk e dist/*_fhd_all.ipk
```

`build.sh` reproduz exatamente o `app/saimo-tv.js` deste repositório. Ele também gera `dist/saimo-tv.legivel.js`, a versão legível, para consulta.

Antes de publicar qualquer mudança, rode `npm run verificar`. Funções declaradas dentro de `if` e chaves repetidas em objetos passam no Chrome atual, mas quebram o app inteiro na TV.

## App oficial 3.12.0 no webOS 3.5

A pasta [`oficial-3.12/`](oficial-3.12/) tem a camada de compatibilidade e o script que fazem o app oficial 3.12.0 abrir no webOS 3.5.
