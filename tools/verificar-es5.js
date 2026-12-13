// Verifica se os arquivos JS rodam no navegador da TV (Chromium 38, webOS 3.x):
//  - sintaxe ES5 pura (sem let/const/arrow/template/class);
//  - nenhuma função declarada dentro de bloco (if/for) — erro de sintaxe em modo estrito no Chromium 38;
//  - nenhuma chave repetida em objeto literal — erro em modo estrito no ES5.
// Uso: node tools/verificar-es5.js app/saimo-tv.js app/polyfills.js
const acorn = require("acorn");
const walk = require("acorn-walk");
const fs = require("fs");

let falhou = false;
for (const arquivo of process.argv.slice(2)) {
  const src = fs.readFileSync(arquivo, "utf8");
  let ast;
  try {
    ast = acorn.parse(src, { ecmaVersion: 5, sourceType: "script" });
  } catch (e) {
    console.log(`${arquivo}: NÃO é ES5 — ${e.message}`);
    falhou = true;
    continue;
  }
  let funcoesEmBloco = 0, chavesRepetidas = 0;
  walk.fullAncestor(ast, (node, _st, anc) => {
    if (node.type === "FunctionDeclaration") {
      const pai = anc[anc.length - 2], avo = anc[anc.length - 3];
      const ok = pai.type === "Program" || (pai.type === "BlockStatement" && avo && /Function/.test(avo.type));
      if (!ok) funcoesEmBloco++;
    }
    if (node.type === "ObjectExpression") {
      const vistas = new Set();
      for (const p of node.properties) {
        if (p.kind !== "init") continue;
        const k = p.key.type === "Identifier" ? p.key.name : String(p.key.value);
        if (vistas.has(k)) chavesRepetidas++;
        vistas.add(k);
      }
    }
  });
  const ok = !funcoesEmBloco && !chavesRepetidas;
  if (!ok) falhou = true;
  console.log(`${arquivo}: ES5 ok · funções em bloco: ${funcoesEmBloco} · chaves repetidas: ${chavesRepetidas}${ok ? "" : "  <-- CORRIGIR"}`);
}
process.exit(falhou ? 1 : 0);
