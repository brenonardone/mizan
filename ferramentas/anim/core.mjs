import {exercicio, completa, res, apoiar, levar, naSuperficie, rolo, torre, caixa, cil, tapete,
  fasesSubida, fasesPuxar, texto, vec} from './base.mjs';
const {add, mul, sub, norm} = vec;
const meio = (a, b) => mul(add(a, b), 0.5);

export default function core(){
  const lista = [];
  const DEITADO_CHAO = {corpo: [-90, 0, 0], cabeca: 0, peAbre: 6};

  /* Abdominal (crunch): deitado, joelhos dobrados, sobe só o tronco */
  {
    const base = {...DEITADO_CHAO, pes: [0.14, 0.08, 0.42], joelhoPolo: [0, 1, 0], braco: {ombro: [30, 8], cotovelo: 4}};
    const p0 = apoiar(completa({...base, pelve: [0, 0.3, 0]}), 'pelve', 0.012);
    lista.push(exercicio({id: 'abdominal', nome: 'Abdominal',
      equipamentos: [tapete([0, 0.005, -0.1])],
      musculos: {principal: ['abdomen'], auxiliar: ['obliquos']},
      cena: {alvo: [0, 0.25, 0], dist: 2.8, vista: 'lado'}, contato: {chao: ['pelve'], pes: 'chao'},
      base: {...base, pelve: p0.pelve}, quadros: [{lombar: 0, torax: 0, cabeca: 0, braco: {ombro: [30, 8], cotovelo: 4}},
        {lombar: 16, torax: 22, cabeca: 14, braco: {ombro: [12, 8], cotovelo: 4}}], fases: fasesSubida(0.4, 0.3),
      texto: texto('Deitado de costas, joelhos dobrados, pés apoiados no chão e braços estendidos ao lado do corpo.',
        ['Contraia o abdômen colando a lombar no chão.', 'Tire as escápulas do chão enrolando o tronco em direção aos joelhos.',
         'Desça devagar até apoiar os ombros de novo.'],
        'Solte o ar ao subir. Puxe o ar na descida.',
        ['Puxar o pescoço com as mãos.', 'Subir com impulso, sem controlar a descida.'])}));
  }

  /* Abdominal infra: pernas estendidas sobem até a vertical */
  {
    const base = {...DEITADO_CHAO, pes: null, braco: {ombro: [0, 14], cotovelo: 0}, rotMao: 180};
    const p0 = apoiar(completa({...base, pelve: [0, 0.3, 0], perna: {quadril: [6, 2], joelho: 8, tornozelo: 0}}), 'pelve', 0.012);
    lista.push(exercicio({id: 'abdominal-infra', nome: 'Abdominal infra',
      equipamentos: [tapete([0, 0.005, -0.1])],
      musculos: {principal: ['abdomen'], auxiliar: ['obliquos']},
      cena: {alvo: [0, 0.3, 0.1], dist: 3, vista: 'lado'}, contato: {chao: ['pelve', 'torax'], pes: 'livre'},
      base: {...base, pelve: p0.pelve}, quadros: [{perna: {quadril: [10, 2], joelho: 8, tornozelo: 0}}, {perna: {quadril: [88, 2], joelho: 8, tornozelo: 0}}],
      fases: fasesSubida(0.4, 0.3),
      texto: texto('Deitado de costas, braços ao lado do corpo e pernas estendidas um pouco acima do chão.',
        ['Cole a lombar no chão e contraia o abdômen.', 'Suba as pernas quase estendidas até a vertical.',
         'Desça devagar sem encostar os pés no chão.'],
        'Solte o ar ao subir. Puxe o ar na descida.',
        ['Arquear a lombar na descida.', 'Jogar as pernas com impulso.'])}));
  }

  /* Abdominal na polia: ajoelhado, corda junto à cabeça */
  {
    const perna = {quadril: [2, 4], joelho: 92, tornozelo: -85};
    const base = {corpo: [6, 0, 0], pes: null, perna, cabeca: -6, rotMao: 90};
    const p0 = apoiar(completa({...base, pelve: [0, 0.6, 0]}), 'canela', 0.01);
    const q = (lombar, torax, cabeca) => {
      const pose = completa({...base, pelve: p0.pelve, lombar, torax, cabeca});
      const r = res(pose);
      const t = r.segs.find(g => g.id === 'torax'), up = norm(sub(t.b, t.a)), f = norm(t.f);
      const alvo = add(add(r.pts.N || t.b, mul(f, 0.13)), mul(up, 0.06));
      return {lombar, torax, cabeca, maos: {alvo: [0.095, alvo[1], alvo[2]], polo: [0.8, -0.3, 0.3]}};
    };
    lista.push(exercicio({id: 'abdominal-polia', nome: 'Abdominal na polia',
      equipamentos: [...torre(0, 0.75, 2.3), {id: 'cabo', tipo: 'cabo', de: [0, 2.2, 0.68], para: 'M', pegador: 'corda'}, tapete([0, 0.005, -0.1], [0.6, 0.01, 0.8])],
      musculos: {principal: ['abdomen'], auxiliar: ['obliquos']},
      cena: {alvo: [0, 0.8, 0.2], dist: 3.2, vista: 'lado'}, contato: {chao: ['canela'], pes: 'livre', corpo: [['mao', 'cabeca'], ['antebraco', 'cabeca'], ['mao', 'mao'], ['mao', 'torax']]},
      base: {...base, pelve: p0.pelve}, quadros: [q(0, 0, -6), q(30, 34, -10)], fases: fasesPuxar(0.4),
      texto: texto('Ajoelhado de frente para a polia alta, segurando a corda junto às laterais da cabeça.',
        ['Mantenha o quadril parado.', 'Enrole o tronco levando os cotovelos em direção às coxas.',
         'Volte devagar até alongar o abdômen.'],
        'Solte o ar ao descer. Puxe o ar na volta.',
        ['Sentar sobre os calcanhares para mover o peso.', 'Puxar com os braços em vez do abdômen.'])}));
  }

  /* Prancha: antebraços e pontas dos pés, corpo em linha */
  {
    const prancha = alvoSy => {
      let melhor = null;
      for (let th = 60; th <= 89; th += 0.25) {
        let p = completa({pelve: [0, 0.4, 0], corpo: [th, 0, 0], cabeca: -6, pes: null, perna: {quadril: [0, 3], joelho: 0, tornozelo: -2}});
        p = apoiar(p, 'pe', 0);
        const r = res(p);
        if (!melhor || Math.abs(r.pts.Se[1] - alvoSy) < melhor.e) melhor = {e: Math.abs(r.pts.Se[1] - alvoSy), p, r};
      }
      return melhor;
    };
    const m = prancha(0.35), S0 = m.r.pts.Se;
    const maos = {alvo: [0.1, 0.035, S0[2] + 0.3], poloMundo: [0.2, -1, -0.2]};
    lista.push(exercicio({id: 'prancha', nome: 'Prancha',
      equipamentos: [tapete([0, 0.005, m.r.pts.P[2]], [0.7, 0.01, 2.0])],
      musculos: {principal: ['abdomen'], auxiliar: ['obliquos', 'lombar', 'deltoide_anterior', 'gluteos']},
      cena: {alvo: [0, 0.25, m.r.pts.P[2]], dist: 3, vista: 'lado'}, contato: {chao: ['antebraco', 'pe'], pes: 'livre', corpo: [['mao', 'mao']]},
      base: {pes: null, perna: {quadril: [0, 3], joelho: 0, tornozelo: -2}, maos, maoDir: [-0.1, 0, 1], cabeca: -6, corpo: m.p.corpo},
      quadros: [{pelve: m.p.pelve}, {pelve: add(m.p.pelve, [0, 0.006, 0])}],
      fases: [{nome: 'Sustentação', seq: [0, 1], dur: 2, pausa: 0, curva: 'linear'}, {nome: 'Sustentação', seq: [1, 0], dur: 2, pausa: 0}],
      texto: texto('Antebraços no chão com os cotovelos sob os ombros e pontas dos pés apoiadas.',
        ['Contraia abdômen e glúteos para alinhar cabeça, quadril e calcanhares.', 'Empurre o chão com os antebraços, sem deixar os ombros afundarem.',
         'Mantenha a posição pelo tempo da série.'],
        'Respire de forma curta e contínua, sem prender o ar.',
        ['Deixar o quadril cair e forçar a lombar.', 'Subir demais o quadril.'])}));
  }

  /* Prancha lateral: antebraço direito no chão, corpo de lado */
  {
    const tenta = rolar => {
      let p = completa({pelve: [0, 0.6, 0], corpo: [0, 0, rolar], cabeca: 0, pes: null, perna: {quadril: [0, 0], joelho: 0, tornozelo: 0},
        braco: {ombro: [0, 4], cotovelo: 0}});
      p = apoiar(p, 'pe', 0);
      return {p, r: res(p)};
    };
    let m = null;
    for (let a = 60; a <= 80; a += 0.25) { const t = tenta(a); const e = Math.abs(t.r.pts.Sd[1] - 0.34); if (!m || e < m.e) m = {...t, e}; }
    const Sd = m.r.pts.Sd, alvoD = [-(Sd[0] + 0.02), 0.035, Sd[2] + 0.3];
    lista.push(exercicio({id: 'prancha-lateral', nome: 'Prancha lateral',
      equipamentos: [tapete([0, 0.005, 0], [2.0, 0.01, 0.7])],
      musculos: {principal: ['obliquos'], auxiliar: ['abdomen', 'abdutores', 'lombar']},
      cena: {alvo: [m.r.pts.P[0], 0.3, 0], dist: 3, vista: 'frente'}, contato: {chao: ['pe'], pes: 'livre'},
      base: {corpo: m.p.corpo, pes: null, perna: {quadril: [0, 0], joelho: 0, tornozelo: 0}, braco: {ombro: [0, 4], cotovelo: 0},
        maosD: {alvo: alvoD, poloMundo: [0.2, -1, -0.1]}, maoDirD: [0, 0, 1]},
      quadros: [{pelve: m.p.pelve}, {pelve: add(m.p.pelve, [0, 0.006, 0])}],
      fases: [{nome: 'Sustentação', seq: [0, 1], dur: 2, pausa: 0}, {nome: 'Sustentação', seq: [1, 0], dur: 2, pausa: 0}],
      texto: texto('Deitado de lado, antebraço no chão com o cotovelo sob o ombro e pés um sobre o outro.',
        ['Suba o quadril até alinhar cabeça, quadril e pés.', 'Mantenha o abdômen firme e o ombro longe da orelha.',
         'Segure pelo tempo da série e troque de lado.'],
        'Respire de forma curta e contínua, sem prender o ar.',
        ['Deixar o quadril cair em direção ao chão.', 'Girar o tronco para a frente ou para trás.'])}));
  }

  /* Rotação na polia: de lado para a polia, braços estendidos girando o tronco */
  {
    const base = {pelve: [0, 0.92, 0], corpo: [0, 0, 0], pes: [0.2, 0.08, 0], peAbre: 8, joelhoPolo: [0, 0.2, 0], rotMao: 90};
    const q = giro => {
      const pose = completa({...base, torcao: giro});
      const r = res(pose);
      const t = r.segs.find(g => g.id === 'torax'), f = norm(t.f);
      const s = meio(r.pts.Se, r.pts.Sd), c = add(add(s, mul(f, 0.5)), [0, -0.08, 0]);
      const lat = norm(sub(r.pts.Se, r.pts.Sd));
      const pe = add(c, mul(lat, 0.03)), pd = add(c, mul(lat, -0.03));
      return {torcao: giro, maos: {alvo: pe, polo: [0.4, -1, -0.3]}, maosD: {alvo: [-pd[0], pd[1], pd[2]], polo: [0.4, -1, -0.3]}, _c: c};
    };
    const a = q(48), b = q(-40);
    lista.push(exercicio({id: 'rotacao-polia', nome: 'Rotação na polia',
      equipamentos: [...torre(1.1, 0.25, 2.3), {id: 'cabo', tipo: 'cabo', de: [1.02, a._c[1], 0.25], para: 'M', pegador: 'alca'}],
      musculos: {principal: ['obliquos'], auxiliar: ['abdomen', 'deltoide_anterior']},
      cena: {alvo: [0.3, 1.1, 0.2], dist: 3.4, vista: 'frente'}, contato: {corpo: [['mao', 'mao'], ['antebraco', 'antebraco']]},
      base, quadros: [{torcao: a.torcao, maos: a.maos, maosD: a.maosD}, {torcao: b.torcao, maos: b.maos, maosD: b.maosD}], fases: fasesPuxar(0.4)
        .map(f => ({...f, nome: f.nome === 'Puxada' ? 'Rotação' : 'Volta'})),
      texto: texto('Em pé de lado para a polia na altura do peito, pés afastados e braços estendidos segurando a alça.',
        ['Trave o abdômen e mantenha o quadril de frente.', 'Gire o tronco para longe da polia, levando a alça com os braços estendidos.',
         'Volte devagar resistindo ao cabo.'],
        'Solte o ar ao girar. Puxe o ar na volta.',
        ['Girar o quadril junto com o tronco.', 'Dobrar os braços e puxar com eles.'])}));
  }

  /* Hiperextensão no banco 45° */
  {
    const c0 = 46, perna = q => ({quadril: [q, 3], joelho: 0, tornozelo: 10});
    const p0 = completa({pelve: [0, 1.0, 0], corpo: [c0, 0, 0], cabeca: -10, pes: null, perna: perna(0), braco: {ombro: [10, 20], cotovelo: 120}, rotMao: 90});
    const pAj = apoiar(p0, 'pe', 0.07);
    const fundo = 112, r0 = res(pAj);
    const quad = (c, cab) => ({corpo: [c, 0, 0], perna: perna(c - c0), cabeca: cab});
    const coxa = r0.segs.find(g => g.id === 'coxa' && g.s === 1);
    const fr = norm(coxa.f);
    const padC = add(naSuperficie(r0, 'coxa', 0.45, 0), mul(fr, 0.078 + 0.037));
    const yv = norm(sub(coxa.b, coxa.a)), ang = Math.atan2(-yv[1], yv[2]) * 180 / Math.PI;
    const roloP = rolo(r0, 'canela', 0.82, -1, {id: 'rolo'});
    lista.push(exercicio({id: 'hiperextensao', nome: 'Hiperextensão',
      equipamentos: [caixa(padC, [0.4, 0.07, 0.22], 'estofado', {id: 'apoio', rot: [ang, 0, 0]}), roloP,
        caixa([0, padC[1] / 2, padC[2] - 0.05], [0.08, padC[1], 0.08], 'metal'),
        cil([0, 0.05, roloP.a[2]], [0, padC[1] - 0.1, padC[2] - 0.1], 0.03, 'metal', {colide: false}),
        caixa([0, 0.015, (padC[2] + roloP.a[2]) / 2], [0.5, 0.03, 1.1])],
      musculos: {principal: ['lombar'], auxiliar: ['gluteos', 'posterior']},
      cena: {alvo: [0, 0.75, 0], dist: 3.2, vista: 'lado'}, contato: {pes: 'livre', toque: {apoio: ['coxa', 'pelve'], rolo: ['canela', 'pe']}},
      base: {pelve: pAj.pelve, pes: null, braco: {ombro: [10, 20], cotovelo: 120}, rotMao: 90},
      quadros: [quad(fundo, -30), quad(c0, -10)], fases: fasesSubida(0.5, 0.3),
      texto: texto('No banco de 45°, quadril logo acima do apoio, calcanhares presos sob o rolo e mãos junto ao peito.',
        ['Comece com o tronco inclinado para baixo e a coluna neutra.', 'Suba o tronco usando lombar e glúteos até alinhar com as pernas.',
         'Desça devagar até alongar o posterior.'],
        'Solte o ar ao subir. Puxe o ar na descida.',
        ['Subir além da linha do corpo e arquear a lombar.', 'Subir com impulso.'])}));
  }
  return lista;
}
void levar; void cil;
