/* Peças e ajudantes para escrever os arquivos de animação do boneco.
   Rode `node ferramentas/gerar-animacoes.mjs` para gerar exercicios/anim/*.json e conferir as poses. */
import {resolver, capsulas, POSE_PADRAO, ESQ, vec} from '../../js/boneco-pose.js';
export {ESQ, vec};
const {add, sub, mul, norm, cross, dot} = vec;
export const r2 = v => Array.isArray(v) ? v.map(r2) : typeof v === 'number' ? Math.round(v * 1000) / 1000 : v;
export const rad = d => d * Math.PI / 180;

/* Pose completa (padrão + base + quadro) e resolução */
export const completa = (base, q = {}) => ({...POSE_PADRAO, ...base, ...q});
export const res = (pose, anim) => resolver(pose, anim);

/* Desloca a pelve para levar um ponto do corpo até um alvo (só nos eixos pedidos). */
export function levar(pose, ponto, alvo, eixos = [0, 1, 2], anim){
  const r = resolver(pose, anim);
  const p = typeof ponto === 'function' ? ponto(r) : ponto === 'S' ? mul(add(r.pts.Se, r.pts.Sd), 0.5) : r.pts[ponto];
  const d = [0, 0, 0];
  for (const i of eixos) d[i] = alvo[i] - p[i];
  return {...pose, pelve: add(pose.pelve, d)};
}
/* Ponto mais baixo de uma parte do corpo (cápsula), para apoiar no chão ou num banco. */
export function baixo(r, parte){
  return Math.min(...capsulas(r).filter(c => c.id === parte).map(c => Math.min(c.a[1], c.b[1]) - c.r));
}
export function apoiar(pose, parte, y, anim){
  const r = resolver(pose, anim);
  return {...pose, pelve: add(pose.pelve, [0, y - baixo(r, parte), 0])};
}
/* Ponto na superfície de um segmento: t ao longo dele, desloc. lateral x e frontal z (fração da forma). */
export function naSuperficie(r, seg, t, frente, lado = 0){
  const g = r.segs.find(s => s.id === seg && (s.s === 0 || s.s === 1));
  const y = norm(sub(g.b, g.a)), f = norm(sub(g.f, mul(y, dot(g.f, y)))), x = cross(y, f);
  return add(add(add(g.a, mul(y, t * vec.len(sub(g.b, g.a)))), mul(f, frente)), mul(x, lado));
}

/* ---------- Peças ---------- */
let n = 0;
const nid = p => p + (++n);
export const caixa = (c, tam, mat = 'metal', extra = {}) => ({id: nid('cx'), tipo: 'caixa', c: r2(c), tam: r2(tam), mat, ...extra});
export const cil = (a, b, r, mat = 'metal', extra = {}) => ({id: nid('cl'), tipo: 'cilindro', a: r2(a), b: r2(b), r, mat, ...extra});

/* Banco reto: estofado com topo em `altura`, centrado em z. */
export function bancoReto({z = 0, altura = 0.44, comp = 1.15, larg = 0.28, id = 'banco'} = {}){
  const meio = comp / 2 - 0.14;
  return [
    caixa([0, altura - 0.03, z], [larg, 0.06, comp], 'estofado', {id}),
    caixa([0, (altura - 0.06) / 2, z - meio], [0.08, altura - 0.06, 0.06]),
    caixa([0, (altura - 0.06) / 2, z + meio], [0.08, altura - 0.06, 0.06]),
    caixa([0, altura - 0.08, z], [0.06, 0.04, comp - 0.28]),
    caixa([0, 0.015, z - meio], [0.42, 0.03, 0.06]),
    caixa([0, 0.015, z + meio], [0.42, 0.03, 0.06])
  ];
}
/* Estofado inclinado (encosto): centro, ângulo em X e tamanho. */
export const estofado = (c, ang, tam = [0.28, 0.06, 0.7], id) => caixa(c, tam, 'estofado', {rot: [ang, 0, 0], ...(id ? {id} : {})});
/* Encosto que segue um segmento do tronco: placa sob as costas, encostada na superfície. */
export function encostoSob(r, {comp = 0.75, t = 0.5, folga = 0, id = 'encosto', larg = 0.3, de = 'torax'} = {}){
  const g = r.segs.find(s => s.id === de);
  const y = norm(sub(g.b, g.a)), f = norm(g.f);
  const centro = add(add(g.a, mul(y, t * vec.len(sub(g.b, g.a)))), mul(f, -(0.115 + 0.03 + folga)));
  const ang = Math.atan2(-y[1], y[2]) * 180 / Math.PI; // eixo Z local da caixa ao longo do tronco
  return caixa(centro, [larg, 0.06, comp], 'estofado', {rot: [ang, 0, 0], id});
}
/* Assento horizontal sob a pelve. */
export function assentoSob(r, {larg = 0.34, prof = 0.4, id = 'assento', base = true, dz = 0.05} = {}){
  const y = baixo(r, 'pelve');
  const c = [0, y - 0.03, r.pts.P[2] + dz];
  const pecas = [caixa(c, [larg, 0.06, prof], 'estofado', {id})];
  if (base) pecas.push(caixa([0, (y - 0.06) / 2, c[2]], [0.08, y - 0.06, 0.08]), caixa([0, 0.015, c[2]], [0.45, 0.03, 0.4]));
  return pecas;
}
/* Rolo acolchoado atravessado (eixo X) encostado num segmento: t ao longo dele, lado da frente (+1) ou de trás (-1). */
export function rolo(r, seg, t, lado = 1, {id = 'rolo', raio = 0.045, larg = 0.25, folga = 0.002, forma = 0.056} = {}){
  const c = naSuperficie(r, seg, t, lado * (forma + raio + folga));
  return cil([-larg, c[1], c[2]], [larg, c[1], c[2]], raio, 'estofado', {id});
}
/* Torre de polia: coluna e polia no alto/baixo. */
export function torre(x, z, altura = 2.2, larg = 0.12){
  return [caixa([x, altura / 2, z], [larg, altura, larg]), caixa([x, 0.015, z], [0.5, 0.03, 0.5])];
}
/* Suporte de supino (dois postes com ganchos) */
export function suporteSupino(z = -0.5, gancho = 1.04){
  return [
    caixa([0.58, 0.56, z], [0.05, 1.12, 0.05], 'metal', {par: true}),
    caixa([0.58, gancho, z + 0.05], [0.05, 0.05, 0.09], 'metal', {par: true}),
    caixa([0, 0.015, z], [1.46, 0.03, 0.08])
  ];
}
export const tapete = (c = [0, 0.005, 0], tam = [0.7, 0.01, 1.9]) => caixa(c, tam, 'chao', {id: 'tapete', colide: false});

/* Fases padrão: descida controlada (2,5 s) e subida (1,5 s). */
export const fasesDescida = (pausaFundo = 0.3, pausaTopo = 0.5) => [
  {nome: 'Descida', seq: [0, 1], dur: 2.5, pausa: pausaFundo},
  {nome: 'Subida', seq: [1, 0], dur: 1.5, pausa: pausaTopo}
];
/* Para exercícios que começam embaixo (rosca, remada): subida (1,5 s) e descida (2,5 s). */
export const fasesSubida = (pausaTopo = 0.4, pausaBaixo = 0.3, nomes = ['Subida', 'Descida']) => [
  {nome: nomes[0], seq: [0, 1], dur: 1.5, pausa: pausaTopo},
  {nome: nomes[1], seq: [1, 0], dur: 2.5, pausa: pausaBaixo}
];
export const fasesPuxar = (pausa = 0.4) => fasesSubida(pausa, 0.3, ['Puxada', 'Volta']);
export const fasesEmpurrar = (pausa = 0.4) => fasesSubida(pausa, 0.3, ['Empurrada', 'Volta']);

export function texto(inicio, passos, respiracao, erros){ return {inicio, passos, respiracao, erros}; }

/* Monta o arquivo final, arredondando números. */
export function exercicio(o){
  return r2({
    id: o.id, nome: o.nome, equipamentos: o.equipamentos || [], musculos: o.musculos,
    cena: o.cena || {alvo: [0, 0.9, 0], dist: 3}, contato: o.contato || {}, base: o.base || {},
    quadros: o.quadros, fases: o.fases, texto: o.texto, ...(o.equipNomes ? {equipNomes: o.equipNomes} : {})
  });
}
