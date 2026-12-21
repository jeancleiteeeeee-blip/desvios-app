// Troca o número da versão em todos os lugares de uma vez.
// Uso: node ferramentas/versao.mjs 1226-22
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const nova = process.argv[2];
if (!/^\d{4}-\d{2,}$/.test(nova || '')) { console.error('Informe a versão, por exemplo: 1226-22'); process.exit(1); }

const trocas = {
  'index.html': [/(const APP_VER=')[^']*/g, /(Versão )\d{4}-\d+/g, /((?:linhas|jgvoz)\.js\?v=)[^"]*/g],
  'guia/index.html': [/(Versão )\d{4}-\d+/g, /(jgvoz\.js\?v=)[^"]*/g, /(data\.json\?v=)[^']*/g],
  'sw.js': [/(const V = ')[^']*/g],
};
for (const [arq, regras] of Object.entries(trocas)) {
  const p = path.join(raiz, arq);
  let s = fs.readFileSync(p, 'utf8');
  for (const re of regras) {
    if (!s.match(re)) { console.error(`${arq}: não achei ${re}`); process.exit(1); }
    s = s.replace(re, (_, a) => a + nova);
  }
  fs.writeFileSync(p, s);
}
console.log('Versão', nova);
