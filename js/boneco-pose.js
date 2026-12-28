/* Mizan · Boneco — matemática da pose (sem dependências, roda no navegador e no Node).
   Um único esqueleto articulado. Cada exercício é só um arquivo de dados (quadros-chave):
   ângulos de coluna e cabeça, posição da pelve e alvos de pés e mãos, resolvidos com
   cinemática inversa de dois ossos, para pés no apoio e mãos no equipamento por construção.

   Eixos: Y para cima, o boneco olha para +Z, o lado esquerdo dele é +X. Unidades em metros.
   Ângulos em graus: flexão positiva = para a frente (coluna, ombro, quadril, cotovelo);
   joelho positivo dobra para trás. Valores de um lado são escritos como se fossem do lado
   esquerdo (x positivo = para fora); o direito espelha. Chave com sufixo D vale só para o
   lado direito (ex.: pesD, bracoD). */

/* ---------- Vetores e matrizes 3x3 ---------- */
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]);
const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const RAD = Math.PI / 180;
const rotX = d => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const rotY = d => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rotZ = d => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const mm = (A, B) => {
  const r = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
    r[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
  return r;
};
const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
const mtv = (M, v) => [M[0] * v[0] + M[3] * v[1] + M[6] * v[2], M[1] * v[0] + M[4] * v[1] + M[7] * v[2], M[2] * v[0] + M[5] * v[1] + M[8] * v[2]];
export const euler = e => mm(rotY(e?.[1] || 0), mm(rotX(e?.[0] || 0), rotZ(e?.[2] || 0)));
const girar = (v, eixo, g) => { // Rodrigues
  const k = norm(eixo), c = Math.cos(g * RAD), s = Math.sin(g * RAD);
  return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)));
};
export const vec = {add, sub, mul, dot, cross, len, norm};

/* ---------- Esqueleto (1,75 m) ---------- */
export const ESQ = {
  quadril: 0.09, baseColuna: 0.06, lombar: 0.16, torax: 0.30, pescoco: 0.08, cabeca: 0.11,
  ombroX: 0.18, ombroY: -0.04,
  coxa: 0.44, canela: 0.43, tornozelo: 0.08, calcanhar: 0.06, dedos: 0.18,
  braco: 0.29, antebraco: 0.255, palma: 0.055
};

/* Formas (semi-eixos em m) usadas no desenho e na checagem de colisão. */
export const FORMA = {
  pelve: [0.165, 0.10, 0.11], abdomen: [0.14, 0, 0.105], torax: [0.165, 0, 0.115],
  pescoco: [0.05, 0, 0.05], cabeca: [0.085, 0.112, 0.1],
  braco: [0.048, 0, 0.05], antebraco: [0.04, 0, 0.04], mao: [0.042, 0.06, 0.035],
  coxa: [0.075, 0, 0.08], canela: [0.055, 0, 0.058], pe: [0.045, 0, 0.04]
};

/* Músculos: segmento, posição ao longo dele (t), deslocamento lateral (x, positivo = para fora)
   e frontal (z), e semi-eixos. "par" duplica no tronco (esquerda e direita). */
export const MUSCULOS = {
  peitoral:           {nome: 'Peitoral', partes: [{seg: 'torax', t: 0.7, x: 0.075, z: 0.09, r: [0.075, 0.075, 0.04], par: true}]},
  deltoide_anterior:  {nome: 'Deltoide anterior', partes: [{seg: 'braco', t: 0.12, x: 0.004, z: 0.03, r: [0.038, 0.075, 0.035]}]},
  deltoide_lateral:   {nome: 'Deltoide lateral', partes: [{seg: 'braco', t: 0.1, x: 0.034, z: 0, r: [0.035, 0.075, 0.04]}]},
  deltoide_posterior: {nome: 'Deltoide posterior', partes: [{seg: 'braco', t: 0.12, x: 0.004, z: -0.03, r: [0.038, 0.075, 0.035]}]},
  biceps:             {nome: 'Bíceps', partes: [{seg: 'braco', t: 0.56, x: 0, z: 0.03, r: [0.034, 0.1, 0.03]}]},
  triceps:            {nome: 'Tríceps', partes: [{seg: 'braco', t: 0.5, x: 0, z: -0.032, r: [0.037, 0.11, 0.03]}]},
  antebraco:          {nome: 'Antebraço', partes: [{seg: 'antebraco', t: 0.32, x: 0, z: 0.018, r: [0.037, 0.09, 0.03]}]},
  trapezio:           {nome: 'Trapézio', partes: [{seg: 'torax', t: 0.95, x: 0.06, z: -0.05, r: [0.075, 0.05, 0.045], par: true},
                                                   {seg: 'torax', t: 0.72, x: 0.03, z: -0.1, r: [0.035, 0.12, 0.025], par: true}]},
  costas_media:       {nome: 'Romboides', partes: [{seg: 'torax', t: 0.68, x: 0.065, z: -0.095, r: [0.04, 0.075, 0.03], par: true}]},
  dorsal:             {nome: 'Dorsal', partes: [{seg: 'torax', t: 0.45, x: 0.105, z: -0.07, r: [0.06, 0.14, 0.045], par: true}]},
  abdomen:            {nome: 'Abdômen', partes: [{seg: 'abdomen', t: 0.6, x: 0.035, z: 0.085, r: [0.035, 0.11, 0.03], par: true},
                                                  {seg: 'torax', t: 0.14, x: 0.035, z: 0.09, r: [0.035, 0.07, 0.03], par: true}]},
  obliquos:           {nome: 'Oblíquos', partes: [{seg: 'abdomen', t: 0.55, x: 0.11, z: 0.03, r: [0.035, 0.1, 0.06], par: true}]},
  lombar:             {nome: 'Lombar', partes: [{seg: 'abdomen', t: 0.5, x: 0.035, z: -0.085, r: [0.035, 0.12, 0.03], par: true}]},
  gluteos:            {nome: 'Glúteos', partes: [{seg: 'pelve', t: 0.38, x: 0.075, z: -0.08, r: [0.08, 0.085, 0.05], par: true}]},
  abdutores:          {nome: 'Glúteo médio', partes: [{seg: 'pelve', t: 0.62, x: 0.14, z: -0.02, r: [0.04, 0.06, 0.06], par: true}]},
  quadriceps:         {nome: 'Quadríceps', partes: [{seg: 'coxa', t: 0.47, x: 0.004, z: 0.04, r: [0.06, 0.17, 0.045]}]},
  posterior:          {nome: 'Posterior de coxa', partes: [{seg: 'coxa', t: 0.52, x: 0, z: -0.045, r: [0.055, 0.16, 0.04]}]},
  adutores:           {nome: 'Adutores', partes: [{seg: 'coxa', t: 0.32, x: -0.04, z: 0, r: [0.035, 0.12, 0.05]}]},
  panturrilha:        {nome: 'Panturrilha', partes: [{seg: 'canela', t: 0.3, x: 0, z: -0.034, r: [0.042, 0.1, 0.035]}]}
};

/* ---------- Pose padrão (em pé, braços soltos) ---------- */
export const POSE_PADRAO = {
  pelve: [0, 0.945, 0], corpo: [0, 0, 0], lombar: 0, lombarLat: 0, torax: 0, torcao: 0, cabeca: 0,
  pes: [0.12, 0.08, 0], peAbre: 8, joelhoPolo: [0, 0.2, 1],
  braco: {ombro: [0, 6], cotovelo: 8}
};

/* Cinemática inversa de dois ossos: raiz, alvo, comprimentos e direção de dobra. */
function ik(raiz, alvo, a, b, polo){
  const d = sub(alvo, raiz), dist = len(d), u = mul(d, 1 / (dist || 1));
  const dc = Math.min(Math.max(dist, Math.abs(a - b) + 1e-4), a + b - 1e-4);
  const x = (a * a - b * b + dc * dc) / (2 * dc), h = Math.sqrt(Math.max(0, a * a - x * x));
  let v = sub(polo, mul(u, dot(polo, u)));
  if (len(v) < 1e-6) v = Math.abs(u[1]) < 0.9 ? cross(u, [0, 1, 0]) : cross(u, [1, 0, 0]);
  v = norm(v);
  return {meio: add(add(raiz, mul(u, x)), mul(v, h)), fim: add(raiz, mul(u, dc)), v, erro: Math.max(0, dist - dc)};
}

const lado = (v, s) => [v[0] * s, v[1], v[2]];
const ladoR = (e, s) => [e[0] || 0, (e[1] || 0) * s, (e[2] || 0) * s]; // rotação espelhada
const pontoNomeado = (res, nome) => {
  if (nome === 'M') return mul(add(res.pts.Me, res.pts.Md), 0.5);
  if (nome === 'A') return mul(add(res.pts.Ae, res.pts.Ad), 0.5);
  return res.pts[nome];
};

/* Resolve uma pose: devolve pontos, segmentos com orientação e equipamento. */
export function resolver(pose, anim){
  const p = {...POSE_PADRAO, ...pose};
  const val = (k, s) => (s < 0 && (k + 'D') in p) ? p[k + 'D'] : p[k];
  const Rp = euler(p.corpo);
  const Rl = mm(Rp, mm(rotX(p.lombar), rotZ(p.lombarLat || 0)));
  const Rt = mm(Rl, mm(rotX(p.torax), rotY(p.torcao || 0)));
  const Rh = mm(Rt, rotX(p.cabeca));
  const P = p.pelve;
  const B0 = add(P, mv(Rp, [0, ESQ.baseColuna, 0]));
  const L = add(B0, mv(Rl, [0, ESQ.lombar, 0]));
  const T = add(L, mv(Rt, [0, ESQ.torax, 0]));
  const N = add(T, mv(Rh, [0, ESQ.pescoco, 0]));
  const C = add(N, mv(Rh, [0, ESQ.cabeca, 0]));
  const frente = R => mv(R, [0, 0, 1]);
  const segs = [];
  const seg = (id, s, a, b, f, extra = {}) => segs.push({id, s, a, b, f, ...extra});
  seg('pelve', 0, add(P, mv(Rp, [0, -0.08, 0])), add(P, mv(Rp, [0, 0.13, 0])), frente(Rp));
  seg('abdomen', 0, B0, L, frente(Rl));
  seg('torax', 0, L, T, frente(Rt));
  seg('pescoco', 0, T, N, frente(Rh));
  seg('cabeca', 0, add(C, mv(Rh, [0, -0.112, 0])), add(C, mv(Rh, [0, 0.112, 0])), frente(Rh));

  /* Barra que serve de referência para as mãos */
  const eq = {};
  const b = p.barra;
  if (b) {
    if (b.modo === 'costas') eq.barra = {c: add(T, mv(Rt, b.pos || [0, -0.02, -0.135])), eixo: mv(Rt, [1, 0, 0])};
    else if (b.modo === 'frente') eq.barra = {c: add(T, mv(Rt, b.pos || [0, 0.02, 0.15])), eixo: mv(Rt, [1, 0, 0])};
    else if (b.modo === 'livre') eq.barra = {c: b.pos, eixo: b.eixo || [1, 0, 0]};
  }

  const pts = {P, B0, L, T, N, C};
  const juntas = {};
  for (const s of [1, -1]) {
    const k = s > 0 ? 'e' : 'd';
    /* Pernas */
    const H = add(P, mv(Rp, [ESQ.quadril * s, 0, 0]));
    let K, A, v, peDir, peCima, plantado = false, erroPe = 0;
    const pes = val('pes', s), perna = val('perna', s), pedal = val('pedal', s);
    if (pes || pedal) {
      peDir = norm(mv(rotY((val('peAbre', s) || 0) * s), lado(val('peFrente', s) || [0, 0, 1], s)));
      peCima = norm(lado(val('peCima', s) || [0, 1, 0], s));
      peCima = norm(sub(peCima, mul(peDir, dot(peCima, peDir))));
      if (pedal) {
        const ang = (pedal.ang + (s < 0 ? 180 : 0)) * RAD, c = lado(pedal.c, s);
        A = add(c, [0, (pedal.r[1] ?? pedal.r[0]) * Math.sin(ang), pedal.r[0] * Math.cos(ang)]);
        A = add(A, mul(peCima, ESQ.tornozelo));
      } else A = lado(pes, s);
      const ergue = val('ergue', s) || 0;
      if (ergue) { // calcanhar sobe girando em torno da ponta do pé
        const base0 = add(A, mul(peCima, -ESQ.tornozelo + 0.04)), ponta = add(base0, mul(peDir, ESQ.dedos));
        const eixo = cross(peCima, peDir);
        A = add(ponta, girar(sub(A, ponta), eixo, ergue));
        peDir = girar(peDir, eixo, ergue); peCima = girar(peCima, eixo, ergue);
      }
      const polo = norm(add(peDir, lado(val('joelhoPolo', s), s)));
      const r = ik(H, A, ESQ.coxa, ESQ.canela, polo);
      K = r.meio; v = r.v; erroPe = r.erro; A = r.fim; plantado = !pedal && !ergue;
    } else {
      const pe = perna || {quadril: [0, 0], joelho: 0, tornozelo: 0};
      const Rc = mm(Rp, mm(rotX(-pe.quadril[0]), rotZ((pe.quadril[1] || 0) * s)));
      K = add(H, mv(Rc, [0, -ESQ.coxa, 0]));
      const Rs = mm(Rc, rotX(pe.joelho || 0));
      A = add(K, mv(Rs, [0, -ESQ.canela, 0]));
      v = mv(Rc, [0, 0, 1]);
      const Rf = mm(Rs, rotX(-(pe.tornozelo || 0)));
      peDir = mv(Rf, [0, 0, 1]); peCima = mv(Rf, [0, 1, 0]);
    }
    const u1 = norm(sub(K, H)), u2 = norm(sub(A, K));
    const f1 = v, dob = norm(cross(u1, f1)), f2 = cross(dob, u2);
    seg('coxa', s, H, K, f1);
    seg('canela', s, K, A, f2);
    const base = add(A, mul(peCima, -ESQ.tornozelo + 0.04));
    seg('pe', s, add(base, mul(peDir, -ESQ.calcanhar)), add(base, mul(peDir, ESQ.dedos)), peCima, {plantado, erroPe});
    juntas['joelho_' + k] = {u1, u2, f1, tipo: 'joelho'};
    pts['H' + k] = H; pts['K' + k] = K; pts['A' + k] = A;

    /* Braços */
    const esc = val('escapula', s) || [0, 0];
    const S = add(T, mv(Rt, [ESQ.ombroX * s, ESQ.ombroY + esc[0], -0.01 + esc[1]]));
    let E, M, fb, erroMao = 0;
    const chegada = ESQ.antebraco + ESQ.palma;
    const maos = val('maos', s), braco = val('braco', s);
    const usaIK = maos && ((maos.barra != null && eq.barra) || maos.alvo);
    if (usaIK) {
      const alvoMao = maos.barra != null && eq.barra ? add(eq.barra.c, mul(eq.barra.eixo, maos.barra * s)) : lado(maos.alvo, s);
      const polo = maos.poloMundo ? lado(maos.poloMundo, s) : mv(Rt, lado(maos.polo || [0.3, -1, -0.6], s));
      const r = ik(S, alvoMao, ESQ.braco, chegada, norm(polo));
      E = r.meio; M = r.fim; fb = mul(r.v, -1); erroMao = r.erro;
    } else {
      const br = braco || POSE_PADRAO.braco;
      const Ru = mm(Rt, mm(rotX(-br.ombro[0]), mm(rotZ((br.ombro[1] || 0) * s), rotY((br.ombro[2] || 0) * s))));
      E = add(S, mv(Ru, [0, -ESQ.braco, 0]));
      const Rf = mm(Ru, rotX(-(br.cotovelo || 0)));
      M = add(E, mv(Rf, [0, -chegada, 0]));
      fb = mv(Ru, [0, 0, 1]);
    }
    const a1 = norm(sub(E, S)), a2 = norm(sub(M, E));
    const db = norm(cross(a1, fb));
    const fa = cross(db, a2);
    const rot = val('rotMao', s) || 0;
    let palma = rot ? girar(fa, a2, s * rot) : fa;
    const W = add(E, mul(a2, ESQ.antebraco));
    /* Punho: flexão positiva leva a palma em direção ao antebraço (só no modo por ângulos). */
    let dm = a2;
    const punho = val('punho', s) || 0;
    if (punho) {
      const eixoP = norm(cross(a2, palma));
      dm = girar(a2, eixoP, punho); palma = girar(palma, eixoP, punho);
      M = add(W, mul(dm, ESQ.palma));
    }
    /* Mão apoiada (flexão, prancha): direção dos dedos e da palma dadas no mundo. */
    const maoDir = val('maoDir', s);
    if (maoDir) {
      dm = norm(lado(maoDir, s));
      M = add(W, mul(dm, ESQ.palma));
      const pm = lado(val('maoPalma', s) || [0, -1, 0], s);
      palma = norm(sub(pm, mul(dm, dot(pm, dm))));
    }
    const eixoMundo = val('maoEixo', s);
    if (eixoMundo) {
      const ex = lado(eixoMundo, s), ax = norm(sub(ex, mul(dm, dot(ex, dm))));
      palma = cross(ax, dm);
    }
    seg('braco', s, S, E, fb);
    seg('antebraco', s, E, W, fa);
    seg('mao', s, W, add(W, mul(dm, 2 * ESQ.palma)), palma, {erroMao});
    juntas['cotovelo_' + k] = {u1: a1, u2: a2, f1: fb, tipo: 'cotovelo'};
    pts['S' + k] = S; pts['E' + k] = E; pts['M' + k] = M; pts['W' + k] = W;
    pts['eixoMao' + k] = norm(cross(dm, palma));
  }
  if (b && b.modo === 'maos') eq.barra = {c: mul(add(pts.Me, pts.Md), 0.5), eixo: norm(sub(pts.Me, pts.Md))};
  if (eq.barra) eq.barra.modelo = (b && b.modelo) || 'olimpica';
  const res = {pts, segs, juntas, eq, R: {Rp, Rl, Rt, Rh}};
  res.pecas = resolverPecas(anim, p, res);
  return res;
}

/* ---------- Peças do cenário (fixas, por quadro, ou presas ao corpo) ---------- */
function resolverPecas(anim, p, res){
  const out = [];
  for (const e0 of (anim && anim.equipamentos) || []) {
    const e = p.eq && e0.id && p.eq[e0.id] ? {...e0, ...p.eq[e0.id]} : e0;
    const copias = e.par ? [1, -1] : [1];
    for (const s of copias) {
      const id = (e.id || e.tipo) + (e.par && s < 0 ? 'D' : ''), base = {id, tipo: e.tipo, mat: e.mat, colide: e.colide !== false, pega: !!e.pega};
      if (e.tipo === 'caixa') out.push({...base, c: lado(e.c, s), tam: e.tam, rot: ladoR(e.rot || [0, 0, 0], s)});
      else if (e.tipo === 'cilindro') out.push({...base, a: lado(e.a, s), b: lado(e.b, s), r: e.r});
      else if (e.tipo === 'alavanca') {
        const fim = pontoNomeado(res, e.para), dir = norm(sub(fim, e.de));
        out.push({...base, tipo: 'alavanca', a: e.de, b: add(fim, mul(dir, e.sobra ?? 0.12)), r: 0.025, anilha: e.anilha || 0.225, fim});
      } else if (e.tipo === 'kettlebell') {
        const c = pontoNomeado(res, e.para || 'M'), dir = norm(sub(mul(add(res.pts.We, res.pts.Wd), 0.5), c));
        out.push({...base, tipo: 'kettlebell', c: add(c, mul(dir, -0.15)), alca: c, r: 0.1});
      }
      else if (e.tipo === 'halter') {
        for (const k of e.lado ? [e.lado] : ['e', 'd']) {
          const c = res.pts['M' + k], ax = res.pts['eixoMao' + k];
          out.push({...base, tipo: 'halter', id: id + k, c, eixo: ax, mao: k, peso: e.peso || 'medio'});
        }
      } else if (e.tipo === 'cabo') {
        const para = s < 0 ? e.para.replace(/e$/, 'd') : e.para, fim = pontoNomeado(res, para);
        out.push({...base, id: id + (s < 0 ? 'D' : ''), tipo: 'cabo', colide: false, a: lado(e.de, s), b: fim, pegador: e.pegador || 'alca', para});
      } else if (e.tipo === 'corda') {
        out.push({...base, tipo: 'corda', colide: false, ang: p.cordaAng || 0, e: res.pts.Me, d: res.pts.Md, fundo: Math.min(res.pts.Ae[1], res.pts.Ad[1]) - 0.1});
      }
    }
  }
  return out;
}

/* ---------- Tempo: quadros-chave e fases ---------- */
const suave = t => 0.5 - 0.5 * Math.cos(Math.PI * t);
function misturar(a, b, t){
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => misturar(x, b[i], t));
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) {
    const r = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) r[k] = k in a && k in b ? misturar(a[k], b[k], t) : (k in a ? a[k] : b[k]);
    return r;
  }
  return t < 0.5 ? a : b;
}
/* Quadros herdam do anterior: só se escreve o que muda. */
export function quadrosCompletos(anim){
  const out = [];
  let atual = JSON.parse(JSON.stringify({...POSE_PADRAO, ...(anim.base || {})}));
  for (const q of anim.quadros) { atual = {...atual, ...JSON.parse(JSON.stringify(q))}; out.push(atual); }
  return out;
}
export function duracaoCiclo(anim){ return anim.fases.reduce((s, f) => s + f.dur + (f.pausa || 0), 0); }

/* Pose no instante t (s) do ciclo, e a fase em curso. */
export function amostra(anim, t, cache){
  const qs = cache || quadrosCompletos(anim);
  const total = duracaoCiclo(anim);
  let r = ((t % total) + total) % total;
  for (const f of anim.fases) {
    if (r <= f.dur) {
      const seq = f.seq, n = seq.length - 1, x = (r / f.dur) * n, i = Math.min(Math.floor(x), n - 1);
      const k = f.curva === 'linear' ? x - i : suave(x - i);
      return {pose: misturar(qs[seq[i]], qs[seq[i + 1]], k), fase: f, prog: r / f.dur};
    }
    r -= f.dur;
    if (r <= (f.pausa || 0)) return {pose: qs[f.seq[f.seq.length - 1]], fase: f, prog: 1};
    r -= f.pausa || 0;
  }
  const f = anim.fases[0];
  return {pose: qs[f.seq[0]], fase: f, prog: 0};
}

/* ---------- Validação ---------- */
function distSegSeg(p1, q1, p2, q2){
  const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2);
  const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s, t;
  if (a < 1e-9 && e < 1e-9) return len(r);
  if (a < 1e-9) { s = 0; t = Math.min(Math.max(f / e, 0), 1); }
  else {
    const c = dot(d1, r);
    if (e < 1e-9) { t = 0; s = Math.min(Math.max(-c / a, 0), 1); }
    else {
      const b = dot(d1, d2), den = a * e - b * b;
      s = den > 1e-9 ? Math.min(Math.max((b * f - c * e) / den, 0), 1) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = Math.min(Math.max(-c / a, 0), 1); }
      else if (t > 1) { t = 1; s = Math.min(Math.max((b - c) / a, 0), 1); }
    }
  }
  return len(sub(add(p1, mul(d1, s)), add(p2, mul(d2, t))));
}
const angulo = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) / RAD;

/* Cápsulas aproximadas de cada segmento (o tronco vira duas cápsulas lado a lado). */
export function capsulas(res){
  const c = [];
  for (const g of res.segs) {
    const fm = FORMA[g.id];
    if (g.id === 'torax' || g.id === 'abdomen' || g.id === 'pelve') {
      const y = norm(sub(g.b, g.a)), x = norm(cross(y, g.f)), r = fm[2] * 0.92, o = fm[0] - r;
      for (const sx of [1, -1]) c.push({id: g.id, s: 0, a: add(g.a, mul(x, o * sx)), b: add(g.b, mul(x, o * sx)), r});
    } else if (g.id === 'cabeca') c.push({id: g.id, s: 0, a: add(g.a, mul(norm(sub(g.b, g.a)), 0.085)), b: add(g.b, mul(norm(sub(g.a, g.b)), 0.085)), r: 0.088});
    else if (g.id === 'pe') c.push({id: g.id, s: g.s, a: g.a, b: g.b, r: FORMA.pe[2]});
    else c.push({id: g.id, s: g.s, a: g.a, b: g.b, r: Math.min(fm[0], fm[2]) * 0.85});
  }
  return c;
}
function distPontoCaixa(p, cx){
  const R = euler(cx.rot), q = mtv(R, sub(p, cx.c)), h = cx.tam.map(x => x / 2);
  const d = [0, 1, 2].map(i => Math.max(Math.abs(q[i]) - h[i], 0));
  if (d.some(x => x > 0)) return len(d);
  return -Math.min(...[0, 1, 2].map(i => h[i] - Math.abs(q[i])));
}
function distCapsCaixa(c, cx){
  let m = Infinity;
  for (let i = 0; i <= 12; i++) m = Math.min(m, distPontoCaixa(add(c.a, mul(sub(c.b, c.a), i / 12)), cx));
  return m - c.r;
}
export function partesBarra(b){
  const M = {olimpica: [0.655, 1.0, 0.225, 0.7], curta: [0.5, 0.72, 0.13, 0.56], polia: [0.6, 0.6, 0, 0], puxador: [0.6, 0.6, 0, 0], reta: [0.25, 0.25, 0, 0]}[b.modelo] || [0.655, 1.0, 0.225, 0.7];
  const [, ponta, rd, fora] = M;
  const caps = [{id: 'barra', a: add(b.c, mul(b.eixo, -ponta)), b: add(b.c, mul(b.eixo, ponta)), r: 0.014}];
  if (rd) for (const s of [1, -1]) caps.push({id: 'anilha', disco: true, c: add(b.c, mul(b.eixo, s * (fora + 0.03))), eixo: b.eixo, raio: rd, esp: 0.03});
  return caps;
}
function distCapsDisco(c, d){
  let m = Infinity;
  for (let i = 0; i <= 10; i++) {
    const p = add(c.a, mul(sub(c.b, c.a), i / 10)), w = sub(p, d.c), ax = dot(w, d.eixo);
    const rad = len(sub(w, mul(d.eixo, ax)));
    m = Math.min(m, Math.hypot(Math.max(Math.abs(ax) - d.esp, 0), Math.max(rad - d.raio, 0)));
  }
  return m - c.r;
}
const HALTER = {leve: [0.06, 0.13], medio: [0.075, 0.15], pesado: [0.09, 0.17]};
export const halterDims = p => HALTER[p] || HALTER.medio;
function formasPeca(pc){
  if (pc.tipo === 'caixa') return [{caixa: pc}];
  if (pc.tipo === 'cilindro') return [{a: pc.a, b: pc.b, r: pc.r}];
  if (pc.tipo === 'alavanca') return [{a: pc.a, b: sub(pc.fim, mul(norm(sub(pc.fim, pc.a)), 0.15)), r: pc.r}];
  if (pc.tipo === 'kettlebell') return [{a: pc.c, b: add(pc.c, [0, 0.001, 0]), r: pc.r}];
  if (pc.tipo === 'halter') {
    const [r, meia] = halterDims(pc.peso), o = meia - 0.03;
    return [{a: add(pc.c, mul(pc.eixo, -o)), b: add(pc.c, mul(pc.eixo, -o + 0.001)), r, disco: true},
            {a: add(pc.c, mul(pc.eixo, o)), b: add(pc.c, mul(pc.eixo, o + 0.001)), r, disco: true}];
  }
  return [];
}

/* Confere a animação em muitos instantes. Devolve a lista de problemas (vazia = ok). */
export function validar(anim, passos = 80){
  const problemas = [], cache = quadrosCompletos(anim), total = duracaoCiclo(anim);
  const reg = (t, msg) => { if (!problemas.some(p => p.msg === msg)) problemas.push({t: +t.toFixed(2), msg}); };
  const ct = anim.contato || {};
  const nomeLado = s => s > 0 ? '(lado esquerdo)' : s < 0 ? '(lado direito)' : '';
  const corpoOk = (ct.corpo || []).map(par => par.join('|'));
  const parLivre = (a, b) => corpoOk.includes(a + '|' + b) || corpoOk.includes(b + '|' + a);
  const apoio = ct.apoio || {}, toque = ct.toque || {};
  const chaoApoio = ct.chao || [];
  for (let i = 0; i <= passos; i++) {
    const t = total * i / passos, {pose} = amostra(anim, t, cache), res = resolver(pose, anim);
    /* Articulações no sentido certo e dentro da amplitude */
    for (const [k, j] of Object.entries(res.juntas)) {
      const flex = angulo(j.u1, j.u2), sentido = dot(j.u2, j.f1) * (j.tipo === 'joelho' ? -1 : 1);
      if (flex > 4 && sentido < -1e-3) reg(t, `${k}: dobra ao contrário`);
      if (flex > 152) reg(t, `${k}: flexão de ${flex.toFixed(0)}°, acima do limite`);
    }
    for (const s of [1, -1]) {
      const coxa = res.segs.find(g => g.id === 'coxa' && g.s === s);
      const up = mv(res.R.Rp, [0, 1, 0]), fr = mv(res.R.Rp, [0, 0, 1]), u = norm(sub(coxa.b, coxa.a));
      const flexQ = Math.atan2(dot(u, fr), -dot(u, up)) / RAD;
      if (flexQ < -35 || flexQ > 140) reg(t, `quadril ${nomeLado(s)}: ${flexQ.toFixed(0)}° fora da amplitude`);
      if (dot(coxa.f, fr) < -0.2 && flexQ < 100) reg(t, `joelho ${nomeLado(s)} virado para trás`);
      const pe = res.segs.find(g => g.id === 'pe' && g.s === s), mao = res.segs.find(g => g.id === 'mao' && g.s === s);
      if (pe.erroPe > 0.005) reg(t, `pé ${nomeLado(s)} não alcança o apoio (${(pe.erroPe * 100).toFixed(1)} cm)`);
      if (pe.plantado && ct.pes !== 'livre') {
        const sola = Math.min(pe.a[1], pe.b[1]) - FORMA.pe[2];
        if (Math.abs(sola) > 0.006) reg(t, `pé ${nomeLado(s)} fora do chão (${(sola * 100).toFixed(1)} cm)`);
      }
      if (mao.erroMao > 0.008 && !ct.maosLivres) reg(t, `mão ${nomeLado(s)} fora do equipamento (${(mao.erroMao * 100).toFixed(1)} cm)`);
    }
    /* Chão */
    const caps = capsulas(res);
    for (const c of caps) {
      const baixo = Math.min(c.a[1], c.b[1]) - c.r;
      if (baixo < -(chaoApoio.includes(c.id) ? 0.02 : 0.008)) reg(t, `${c.id} ${nomeLado(c.s)} abaixo do chão (${(-baixo * 100).toFixed(1)} cm)`);
    }
    for (const id of chaoApoio) {
      const g = Math.min(...caps.filter(c => c.id === id).map(c => Math.min(c.a[1], c.b[1]) - c.r));
      if (g > 0.02) reg(t, `${id} não toca o chão (${(g * 100).toFixed(1)} cm)`);
    }
    /* Corpo contra o próprio corpo */
    const tronco = caps.filter(c => c.id === 'torax' || c.id === 'abdomen' || c.id === 'pelve');
    const pernas = caps.filter(c => c.id === 'coxa' || c.id === 'canela');
    const bracos = caps.filter(c => c.id === 'braco' || c.id === 'antebraco' || c.id === 'mao');
    const cabeca = caps.filter(c => c.id === 'cabeca');
    const folga = ct.folgaCorpo ?? 0.012;
    const testa = (a, b, lim = folga) => {
      if (parLivre(a.id, b.id)) return;
      const d = distSegSeg(a.a, a.b, b.a, b.b) - a.r - b.r;
      if (d < -lim) reg(t, `${a.id} ${nomeLado(a.s)} atravessa ${b.id} ${nomeLado(b.s)} (${(-d * 100).toFixed(1)} cm)`);
    };
    for (const a of bracos) {
      for (const b of tronco) if (a.id !== 'braco' || b.id !== 'torax') testa(a, b);
      for (const b of pernas) testa(a, b);
      for (const b of cabeca) testa(a, b);
    }
    for (const a of bracos.filter(c => c.s > 0)) for (const b of bracos.filter(c => c.s < 0)) testa(a, b);
    for (const a of pernas.filter(c => c.s > 0)) for (const b of pernas.filter(c => c.s < 0)) testa(a, b);
    /* coxa: o terço junto ao quadril encosta no tronco por natureza */
    for (const a of pernas) for (const b of tronco.filter(c => c.id !== 'pelve')) {
      const c = a.id === 'coxa' ? {...a, a: add(a.a, mul(sub(a.b, a.a), 0.5))} : a;
      testa(c, b, 0.02);
    }
    /* Barra */
    const semMaos = caps.filter(c => c.id !== 'mao');
    if (res.eq.barra) {
      const pb = partesBarra(res.eq.barra);
      for (const q of pb) for (const c of semMaos) {
        const ap = (ct.barraApoio || []).includes(c.id);
        if (q.disco) { if (distCapsDisco(c, q) < -0.005) reg(t, `anilha atravessa ${c.id} ${nomeLado(c.s)}`); }
        else {
          if (c.id === 'antebraco') continue;
          if ((ct.barraToque || []).includes(c.id)) continue;
          const d = distSegSeg(q.a, q.b, c.a, c.b) - q.r - c.r;
          if (d < -(ap ? 0.03 : 0.004)) reg(t, `barra atravessa ${c.id} ${nomeLado(c.s)} (${(-d * 100).toFixed(1)} cm)`);
        }
      }
      for (const q of pb) if (q.disco && q.c[1] - q.raio < -0.003) reg(t, 'anilha abaixo do chão');
      if (ct.barraApoio) {
        const q = pb[0];
        const g = Math.min(...caps.filter(c => ct.barraApoio.includes(c.id)).map(c => distSegSeg(q.a, q.b, c.a, c.b) - q.r - c.r));
        if (g > 0.02) reg(t, `barra solta do corpo (${(g * 100).toFixed(1)} cm)`);
      }
    }
    /* Peças do cenário */
    const formasBarra = res.eq.barra ? partesBarra(res.eq.barra).filter(q => !q.disco) : [];
    for (const pc of res.pecas) {
      if (!pc.colide) continue;
      const formas = formasPeca(pc);
      for (const f of formas) for (const c of caps) {
        if (pc.tipo === 'halter' && (c.id === 'mao' || c.id === 'antebraco') && c.s === (pc.mao === 'e' ? 1 : -1)) continue;
        if (pc.pega && c.id === 'mao') continue;
        if (pc.tipo === 'kettlebell' && c.id === 'mao') continue;
        const d = f.caixa ? distCapsCaixa(c, f.caixa) : distSegSeg(c.a, c.b, f.a, f.b) - c.r - f.r;
        const pid = pc.id.replace(/(D|e|d)$/, '');
        const lista = k => (k[pc.id] || k[pid] || []);
        const lim = lista(apoio).includes(c.id) ? 0.02 : lista(toque).includes(c.id) ? 0.035 : 0.004;
        if (d < -lim) reg(t, `${c.id} ${nomeLado(c.s)} atravessa ${pc.id} (${(-d * 100).toFixed(1)} cm)`);
      }
      if (pc.tipo !== 'halter') for (const f of formas) for (const q of formasBarra) {
        const d = f.caixa ? distCapsCaixa({a: q.a, b: q.b, r: q.r}, f.caixa) : distSegSeg(q.a, q.b, f.a, f.b) - q.r - f.r;
        if (d < 0 && !pc.pega) reg(t, `barra atravessa ${pc.id}`);
      }
      if (pc.tipo === 'halter') for (const f of formas) if (Math.min(f.a[1], f.b[1]) - f.r < -0.003) reg(t, 'halter abaixo do chão');
    }
    for (const [pid, partes] of Object.entries(apoio)) {
      const pcs = res.pecas.filter(pc => pc.id === pid || pc.id === pid + 'D' || pc.id === pid + 'e' || pc.id === pid + 'd');
      if (!pcs.length) { reg(t, `apoio sem peça: ${pid}`); continue; }
      for (const parte of partes) {
        const lados = caps.filter(c => c.id === parte);
        const g = Math.min(...lados.map(c => Math.min(...pcs.flatMap(formasPeca).map(f => f.caixa ? distCapsCaixa(c, f.caixa) : distSegSeg(c.a, c.b, f.a, f.b) - c.r - f.r))));
        if (g > 0.02) reg(t, `${parte} solto de ${pid} (${(g * 100).toFixed(1)} cm)`);
      }
    }
  }
  return problemas;
}
