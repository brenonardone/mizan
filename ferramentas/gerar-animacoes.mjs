/* Gera exercicios/anim/<id>.json a partir de ferramentas/anim/*.mjs e confere cada pose.
   Uso: node ferramentas/gerar-animacoes.mjs [grupo ...]   (sem argumentos: todos) */
import fs from 'node:fs';
import path from 'node:path';
import {validar} from '../js/boneco-pose.js';

const GRUPOS = ['peito', 'costas', 'ombros', 'biceps', 'triceps', 'antebraco', 'quadriceps', 'posterior', 'panturrilha', 'core', 'cardio', 'funcional'];
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const pedidos = process.argv.slice(2).filter(a => !a.startsWith('-'));
const indice = {};
let falhas = 0, total = 0;
for (const g of GRUPOS) {
  const arq = path.join(raiz, 'ferramentas/anim', g + '.mjs');
  if (!fs.existsSync(arq)) continue;
  const lista = (await import(arq)).default();
  for (const a of lista) indice[a.id] = {nome: a.nome, grupo: g};
  if (pedidos.length && !pedidos.includes(g)) continue;
  for (const a of lista) {
    total++;
    fs.writeFileSync(path.join(raiz, 'exercicios/anim', a.id + '.json'), JSON.stringify(a) + '\n');
    const p = validar(a, 120);
    if (p.length) falhas++;
    console.log((p.length ? '✗ ' : '✓ ') + g + '/' + a.id + (p.length ? '' : ''));
    for (const x of p.slice(0, 8)) console.log('    t=' + x.t + '  ' + x.msg);
  }
}
if (!pedidos.length) fs.writeFileSync(path.join(raiz, 'exercicios/anim/indice.json'), JSON.stringify(indice, null, 1) + '\n');
console.log(`\n${total - falhas}/${total} sem problemas`);
