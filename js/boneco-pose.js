/* Mizan · Boneco — matemática da pose (sem dependências, roda no navegador e no Node).
   Um único esqueleto articulado. Cada exercício é só um arquivo de dados (quadros-chave):
   ângulos de coluna e cabeça, posição da pelve e alvos de pés e mãos, resolvidos com
   cinemática inversa de dois ossos, para pés no chão e mãos no equipamento por construção.

   Eixos: Y para cima, o boneco olha para +Z, o lado esquerdo dele é +X. Unidades em metros.
   Ângulos em graus: flexão positiva = para a frente (coluna, ombro, quadril, cotovelo);
   joelho positivo dobra para trás. */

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
const euler = e => mm(rotY(e[1] || 0), mm(rotX(e[0] || 0), rotZ(e[2] || 0)));
export const vec = {add, sub, mul, dot, cross, len, norm};

/* ---------- Esqueleto (1,75 m) ---------- */
export const ESQ = {
  quadril: 0.09,          // meia distância entre as articulações do quadril
  baseColuna: 0.06, lombar: 0.16, torax: 0.30, pescoco: 0.08, cabeca: 0.11,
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
  pelve: [0, 0.945, 0], corpo: [0, 0, 0], lombar: 0, torax: 0, cabeca: 0,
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

/* Mistura ângulos: o lado direito espelha o esquerdo (x trocado de sinal). */
const lado = (v, s) => [v[0] * s, v[1], v[2]];

/* Resolve uma pose: devolve pontos, segmentos com orientação e equipamento. */
export function resolver(pose){
  const p = {...POSE_PADRAO, ...pose};
  const Rp = euler(p.corpo), Rl = mm(Rp, rotX(p.lombar)), Rt = mm(Rl, rotX(p.torax)), Rh = mm(Rt, rotX(p.cabeca));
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

  /* Equipamento que serve de referência para as mãos */
  const eq = {};
  const b = p.barra;
  if (b) {
    if (b.modo === 'costas') eq.barra = {c: add(T, mv(Rt, b.pos || [0, -0.02, -0.135])), eixo: mv(Rt, [1, 0, 0])};
    else if (b.modo === 'livre') eq.barra = {c: b.pos, eixo: [1, 0, 0]};
    if (eq.barra) eq.barra.tipo = b.tipo || 'olimpica';
  }

  const pts = {P, B0, L, T, N, C};
  const juntas = {};
  const maos = {};
  for (const s of [1, -1]) {
    const k = s > 0 ? 'e' : 'd';
    /* Pernas */
    const H = add(P, mv(Rp, [ESQ.quadril * s, 0, 0]));
    let K, A, v, peDir, peCima, plantado = false, erroPe = 0;
    if (p.pes) {
      A = lado(p.pes, s);
      peDir = mv(rotY((p.peAbre || 0) * s), p.peFrente || [0, 0, 1]);
      peCima = [0, 1, 0];
      const polo = norm(add(peDir, lado(p.joelhoPolo, s)));
      const r = ik(H, A, ESQ.coxa, ESQ.canela, polo);
      K = r.meio; v = r.v; erroPe = r.erro; A = r.fim; plantado = true;
    } else {
      const pe = p.perna || {quadril: [0, 0], joelho: 0, tornozelo: 0};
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
    const S = add(T, mv(Rt, [ESQ.ombroX * s, ESQ.ombroY, -0.01]));
    let E, M, fb, erroMao = 0, alvoMao = null;
    const chegada = ESQ.antebraco + ESQ.palma;
    if (p.maos && (p.maos.barra || p.maos.alvo)) {
      if (p.maos.barra && eq.barra) alvoMao = add(eq.barra.c, mul(eq.barra.eixo, p.maos.barra * s));
      else alvoMao = lado(p.maos.alvo, s);
      const polo = mv(Rt, lado(p.maos.polo || [0.3, -1, -0.6], s));
      const r = ik(S, alvoMao, ESQ.braco, chegada, norm(polo));
      E = r.meio; M = r.fim; fb = mul(r.v, -1); erroMao = r.erro;
    } else {
      const br = p.braco;
      const Ru = mm(Rt, mm(rotX(-br.ombro[0]), rotZ((br.ombro[1] || 0) * s)));
      E = add(S, mv(Ru, [0, -ESQ.braco, 0]));
      const Rf = mm(Ru, rotX(-(br.cotovelo || 0)));
      M = add(E, mv(Rf, [0, -chegada, 0]));
      fb = mv(Ru, [0, 0, 1]);
    }
    const a1 = norm(sub(E, S)), a2 = norm(sub(M, E));
    const db = norm(cross(a1, fb)), fa = cross(db, a2);
    const W = add(E, mul(a2, ESQ.antebraco));
    seg('braco', s, S, E, fb);
    seg('antebraco', s, E, W, fa);
    seg('mao', s, W, add(W, mul(a2, 2 * ESQ.palma)), fa, {erroMao});
    juntas['cotovelo_' + k] = {u1: a1, u2: a2, f1: fb, tipo: 'cotovelo'};
    pts['S' + k] = S; pts['E' + k] = E; pts['M' + k] = M;
    maos[k] = M;
  }
  if (b && b.modo === 'maos') eq.barra = {c: mul(add(maos.e, maos.d), 0.5), eixo: norm(sub(maos.e, maos.d)), tipo: b.tipo || 'curta'};
  return {pts, segs, juntas, eq, R: {Rp, Rl, Rt, Rh}};
}

/* ---------- Tempo: quadros-chave e fases ---------- */
const suave = t => 0.5 - 0.5 * Math.cos(Math.PI * t);
function misturar(a, b, t){
  if (typeof a === 'number') return a + (b - a) * t;
  if (Array.isArray(a)) return a.map((x, i) => misturar(x, b[i], t));
  if (a && typeof a === 'object') {
    const r = {};
    for (const k of Object.keys(a)) r[k] = k in b ? misturar(a[k], b[k], t) : a[k];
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
      return {pose: misturar(qs[seq[i]], qs[seq[i + 1]], suave(x - i)), fase: f, prog: r / f.dur};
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
function capsulas(res){
  const c = [];
  for (const g of res.segs) {
    const fm = FORMA[g.id];
    if (g.id === 'torax' || g.id === 'abdomen' || g.id === 'pelve') {
      const y = norm(sub(g.b, g.a)), x = norm(cross(y, g.f)), r = fm[2] * 0.92, o = fm[0] - r;
      const enc = g.id === 'pelve' ? 0.02 : 0;
      for (const sx of [1, -1]) c.push({id: g.id, s: 0, a: add(add(g.a, mul(x, o * sx)), mul(y, enc)), b: add(g.b, mul(x, o * sx)), r});
    } else if (g.id === 'cabeca') c.push({id: g.id, s: 0, a: add(g.a, mul(norm(sub(g.b, g.a)), 0.085)), b: add(g.b, mul(norm(sub(g.a, g.b)), 0.085)), r: 0.088});
    else c.push({id: g.id, s: g.s, a: g.a, b: g.b, r: Math.min(fm[0], fm[2]) * 0.85});
  }
  return c;
}

/* Peças fixas do cenário em formato de caixas e cápsulas, para checar atravessamentos. */
export function pecasCena(anim){
  const pecas = [];
  for (const e of anim.equipamentos || []) {
    if (e.tipo === 'banco') {
      const [cx, , cz] = e.pos, a = e.altura || 0.44, c = e.comprimento || 1.15;
      pecas.push({id: 'banco', caixa: {min: [cx - 0.14, a - 0.06, cz - c / 2], max: [cx + 0.14, a, cz + c / 2]}});
      pecas.push({id: 'banco-base', caixa: {min: [cx - 0.05, 0, cz - c / 2 + 0.12], max: [cx + 0.05, a - 0.06, cz + c / 2 - 0.12]}});
    }
    if (e.tipo === 'suporte') for (const s of [1, -1])
      pecas.push({id: 'suporte', a: [e.pos[0] + e.largura * s, 0, e.pos[2]], b: [e.pos[0] + e.largura * s, e.altura, e.pos[2]], r: 0.03});
  }
  return pecas;
}
function distPontoCaixa(p, cx){
  const d = [0, 1, 2].map(i => Math.max(cx.min[i] - p[i], 0, p[i] - cx.max[i]));
  const dentro = d.every(x => x === 0);
  if (!dentro) return len(d);
  return -Math.min(...[0, 1, 2].map(i => Math.min(p[i] - cx.min[i], cx.max[i] - p[i])));
}
function distCapsCaixa(c, cx){
  let m = Infinity;
  for (let i = 0; i <= 10; i++) m = Math.min(m, distPontoCaixa(add(c.a, mul(sub(c.b, c.a), i / 10)), cx));
  return m - c.r;
}
function barraCaps(b){
  const meio = b.tipo === 'curta' ? 0.5 : 0.655, ponta = b.tipo === 'curta' ? 0.72 : 1.0, rd = b.tipo === 'curta' ? 0.13 : 0.225;
  const fora = b.tipo === 'curta' ? 0.56 : 0.7;
  const caps = [{id: 'barra', a: add(b.c, mul(b.eixo, -ponta)), b: add(b.c, mul(b.eixo, ponta)), r: 0.014}];
  for (const s of [1, -1]) caps.push({id: 'anilha', disco: true, c: add(b.c, mul(b.eixo, s * (fora + 0.03))), eixo: b.eixo, raio: rd, esp: 0.03});
  return caps;
}
function distCapsDisco(c, d){
  let m = Infinity;
  for (let i = 0; i <= 10; i++) {
    const p = add(c.a, mul(sub(c.b, c.a), i / 10)), w = sub(p, d.c), ax = dot(w, d.eixo);
    const rad = len(sub(w, mul(d.eixo, ax)));
    const dx = Math.max(Math.abs(ax) - d.esp, 0), dr = Math.max(rad - d.raio, 0);
    m = Math.min(m, Math.hypot(dx, dr));
  }
  return m - c.r;
}

/* Confere a animação em muitos instantes. Devolve a lista de problemas (vazia = ok). */
export function validar(anim, passos = 80){
  const problemas = [], cache = quadrosCompletos(anim), total = duracaoCiclo(anim), cena = pecasCena(anim);
  const reg = (t, msg) => { if (!problemas.some(p => p.msg === msg)) problemas.push({t: +t.toFixed(2), msg}); };
  const contato = anim.contato || {};
  const nomeLado = s => s > 0 ? '(lado esquerdo)' : s < 0 ? '(lado direito)' : '';
  for (let i = 0; i <= passos; i++) {
    const t = total * i / passos, {pose} = amostra(anim, t, cache), res = resolver(pose);
    /* Articulações no sentido certo e dentro da amplitude */
    for (const [k, j] of Object.entries(res.juntas)) {
      const flex = angulo(j.u1, j.u2), sentido = dot(j.u2, j.f1) * (j.tipo === 'joelho' ? -1 : 1);
      if (flex > 4 && sentido < -1e-3) reg(t, `${k}: dobra ao contrário`);
      if (flex > 152) reg(t, `${k}: flexão de ${flex.toFixed(0)}°, acima do limite`);
    }
    for (const s of [1, -1]) {
      const k = s > 0 ? 'e' : 'd', coxa = res.segs.find(g => g.id === 'coxa' && g.s === s);
      const up = mv(res.R.Rp, [0, 1, 0]), fr = mv(res.R.Rp, [0, 0, 1]), u = norm(sub(coxa.b, coxa.a));
      const flexQ = Math.atan2(dot(u, fr), -dot(u, up)) / RAD;
      if (flexQ < -30 || flexQ > 135) reg(t, `quadril ${nomeLado(s)}: ${flexQ.toFixed(0)}° fora da amplitude`);
      if (dot(coxa.f, fr) < -0.2 && flexQ < 100) reg(t, `joelho ${nomeLado(s)} virado para trás`);
      const pe = res.segs.find(g => g.id === 'pe' && g.s === s), mao = res.segs.find(g => g.id === 'mao' && g.s === s);
      if (pe.plantado) {
        const sola = Math.min(pe.a[1], pe.b[1]) - FORMA.pe[2];
        if (pe.erroPe > 0.005) reg(t, `pé ${nomeLado(s)} não alcança o chão (${(pe.erroPe * 100).toFixed(1)} cm)`);
        if (Math.abs(sola) > 0.006) reg(t, `pé ${nomeLado(s)} fora do chão (${(sola * 100).toFixed(1)} cm)`);
      }
      if (mao.erroMao > 0.008) reg(t, `mão ${nomeLado(s)} fora do equipamento (${(mao.erroMao * 100).toFixed(1)} cm)`);
      void k;
    }
    /* Chão */
    const caps = capsulas(res);
    for (const c of caps) {
      const baixo = Math.min(c.a[1], c.b[1]) - c.r;
      if (baixo < -0.008 && c.id !== 'pe') reg(t, `${c.id} ${nomeLado(c.s)} abaixo do chão`);
    }
    /* Corpo contra o próprio corpo (pares que não se tocam numa execução correta) */
    const tronco = caps.filter(c => c.id === 'torax' || c.id === 'abdomen' || c.id === 'pelve');
    const pernas = caps.filter(c => c.id === 'coxa' || c.id === 'canela');
    const bracos = caps.filter(c => c.id === 'braco' || c.id === 'antebraco' || c.id === 'mao');
    const folga = contato.folgaCorpo ?? 0.012;
    for (const a of bracos) {
      for (const b of tronco) if (a.id !== 'braco' || b.id !== 'torax') {
        const d = distSegSeg(a.a, a.b, b.a, b.b) - a.r - b.r;
        if (d < -folga) reg(t, `${a.id} ${nomeLado(a.s)} atravessa ${b.id} (${(-d * 100).toFixed(1)} cm)`);
      }
      for (const b of pernas) {
        const d = distSegSeg(a.a, a.b, b.a, b.b) - a.r - b.r;
        if (d < -folga) reg(t, `${a.id} ${nomeLado(a.s)} atravessa ${b.id} ${nomeLado(b.s)} (${(-d * 100).toFixed(1)} cm)`);
      }
    }
    for (const a of pernas.filter(c => c.s > 0)) for (const b of pernas.filter(c => c.s < 0)) {
      const d = distSegSeg(a.a, a.b, b.a, b.b) - a.r - b.r;
      if (d < -folga) reg(t, `${a.id} esquerda atravessa ${b.id} direita`);
    }
    /* Equipamento */
    const corpoSemMaos = caps.filter(c => c.id !== 'mao');
    if (res.eq.barra) {
      for (const pb of barraCaps(res.eq.barra)) for (const c of corpoSemMaos) {
        const apoio = (contato.barraApoio || []).includes(c.id);
        if (pb.disco) {
          const d = distCapsDisco(c, pb);
          if (d < -0.005) reg(t, `anilha atravessa ${c.id} ${nomeLado(c.s)}`);
        } else {
          if (c.id === 'antebraco') continue;
          const d = distSegSeg(pb.a, pb.b, c.a, c.b) - pb.r - c.r;
          if (d < -(apoio ? 0.03 : 0.004)) reg(t, `barra atravessa ${c.id} ${nomeLado(c.s)} (${(-d * 100).toFixed(1)} cm)`);
        }
      }
      for (const pb of barraCaps(res.eq.barra)) if (pb.disco && pb.c[1] - pb.raio < -0.003) reg(t, 'anilha abaixo do chão');
      for (const pc of cena) if (pc.a) for (const pb of barraCaps(res.eq.barra)) if (!pb.disco) {
        const d = distSegSeg(pb.a, pb.b, pc.a, pc.b) - pb.r - pc.r;
        if (d < 0) reg(t, `barra atravessa o ${pc.id}`);
      }
    }
    for (const pc of cena) for (const c of caps) {
      const d = pc.caixa ? distCapsCaixa(c, pc.caixa) : distSegSeg(c.a, c.b, pc.a, pc.b) - c.r - pc.r;
      const apoio = (contato.bancoApoio || []).includes(c.id) && pc.id === 'banco';
      if (d < -(apoio ? 0.02 : 0.004)) reg(t, `${c.id} ${nomeLado(c.s)} atravessa o ${pc.id} (${(-d * 100).toFixed(1)} cm)`);
    }
    if (contato.bancoApoio) {
      const banco = cena.find(pc => pc.id === 'banco');
      const g = Math.min(...caps.filter(c => contato.bancoApoio.includes(c.id)).map(c => distCapsCaixa(c, banco.caixa)));
      if (g > 0.02) reg(t, `corpo flutua ${(g * 100).toFixed(1)} cm acima do banco`);
    }
    if (contato.barraApoio && res.eq.barra) {
      const b = barraCaps(res.eq.barra)[0];
      const g = Math.min(...caps.filter(c => contato.barraApoio.includes(c.id)).map(c => distSegSeg(b.a, b.b, c.a, c.b) - b.r - c.r));
      if (g > 0.02) reg(t, `barra solta das costas (${(g * 100).toFixed(1)} cm)`);
    }
  }
  return problemas;
}
