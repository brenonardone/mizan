/* Gera exercicios/anim/<id>.json a partir de ferramentas/anim/*.mjs e confere cada pose.
   Uso: node ferramentas/gerar-animacoes.mjs [grupo ...]   (sem argumentos: todos) */
import fs from 'node:fs';
import path from 'node:path';
import {validar} from '../js/boneco-pose.js';

const GRUPOS = ['peito', 'costas', 'ombros', 'biceps', 'triceps', 'antebraco', 'quadriceps', 'posterior', 'panturrilha', 'core', 'cardio', 'funcional'];
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const pedidos = process.argv.slice(2).filter(a => !a.startsWith('-'));
const indice = {};
/* Nomes do equipamento mostrados na tela do exercício */
const EQUIP_FIXO = {esteira: ['Esteira'], corrida: ['Esteira'], bicicleta: ['Bicicleta ergométrica'], eliptico: ['Elíptico'], remo: ['Remo ergômetro'],
  escada: ['Simulador de escada'], 'pular-corda': ['Corda'], 'barra-fixa': ['Barra fixa'], mergulho: ['Paralelas'], 'agachamento-smith': ['Smith'],
  'leg-press': ['Leg press'], 'panturrilha-leg-press': ['Leg press'], 'agachamento-hack': ['Hack'], 'rosca-scott': ['Banco scott', 'Barra'],
  'hiperextensao': ['Banco de hiperextensão'], 'remada-cavalinho': ['Barra T'], flexao: [], prancha: ['Colchonete'], 'prancha-lateral': ['Colchonete'],
  'supino-declinado': ['Barra', 'Banco declinado'], 'triceps-frances': ['Barra', 'Banco'], 'triceps-polia': ['Polia', 'Barra'], 'puxada-frente': ['Polia', 'Barra'],
  abdominal: ['Colchonete'], 'abdominal-infra': ['Colchonete'], burpee: [], polichinelo: [], 'elevacao-pelvica': ['Banco', 'Barra']};
function equipNomes(a){
  if (EQUIP_FIXO[a.id]) return EQUIP_FIXO[a.id];
  const n = [], tem = t => a.equipamentos.some(e => e.tipo === t), ids = a.equipamentos.map(e => e.id || '');
  if (tem('barra')) n.push('Barra');
  if (tem('halter')) n.push(a.equipamentos.find(e => e.tipo === 'halter').lado ? 'Halter' : 'Halteres');
  if (tem('kettlebell')) n.push('Kettlebell');
  if (tem('cabo')) n.push('Polia');
  if (ids.some(i => /^(banco|assento)$/.test(i)) && !ids.some(i => /^(rolo|apoio|almofada|plataforma|trava|encosto)$/.test(i)) || ids.includes('encosto') && !ids.some(i => /^(rolo|apoio|trava)$/.test(i)) && n.length) n.push('Banco');
  if (ids.some(i => /^(rolo|apoio|almofada|plataforma|trava|apoio-pes|degrau)$/.test(i)) && !n.includes('Polia')) n.push(ids.includes('degrau') && !ids.includes('apoio') ? 'Degrau' : 'Máquina');
  return [...new Set(n)];
}
let falhas = 0, total = 0;
for (const g of GRUPOS) {
  const arq = path.join(raiz, 'ferramentas/anim', g + '.mjs');
  if (!fs.existsSync(arq)) continue;
  const lista = (await import(arq)).default();
  for (const a of lista) indice[a.id] = {nome: a.nome, grupo: g};
  if (pedidos.length && !pedidos.includes(g)) continue;
  for (const a of lista) {
    total++;
    a.equipNomes = equipNomes(a);
    fs.writeFileSync(path.join(raiz, 'exercicios/anim', a.id + '.json'), JSON.stringify(a) + '\n');
    const p = validar(a, 120);
    if (p.length) falhas++;
    console.log((p.length ? '✗ ' : '✓ ') + g + '/' + a.id + (p.length ? '' : ''));
    for (const x of p.slice(0, 8)) console.log('    t=' + x.t + '  ' + x.msg);
  }
}
if (!pedidos.length) {
  fs.writeFileSync(path.join(raiz, 'exercicios/anim/indice.json'), JSON.stringify(indice, null, 1) + '\n');
  /* Lista de animações no app e no cache offline */
  const ids = Object.keys(indice).sort();
  const html = path.join(raiz, 'index.html');
  fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace(/const ANIMS = new Set\(\[[^\]]*\]\);/, `const ANIMS = new Set(${JSON.stringify(ids)});`));
  const sw = path.join(raiz, 'sw.js');
  fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/\/\* anim:inicio \*\/[\s\S]*?\/\* anim:fim \*\//,
    '/* anim:inicio */\n' + ids.map(i => `  './exercicios/anim/${i}.json',`).join('\n') + '\n  /* anim:fim */'));
}
console.log(`\n${total - falhas}/${total} sem problemas`);
