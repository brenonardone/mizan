import {exercicio, completa, res, apoiar, tapete, texto, vec} from './base.mjs';
const {add, mul, norm} = vec;
const cos = d => Math.cos(d * Math.PI / 180), sin = d => Math.sin(d * Math.PI / 180);
const S = r => mul(add(r.pts.Se, r.pts.Sd), 0.5);

export default function funcional(){
  const lista = [];

  /* Polichinelo */
  {
    const q = a => {
      const k = (1 - cos(a)) / 2, h = 0.045 * Math.abs(sin(a));
      return {pelve: [0, 0.935 - 0.03 * k + h, 0], pes: [0.12 + 0.24 * k, 0.08 + h + 0.02 * Math.abs(sin(a)), 0], ergue: 12 * Math.abs(sin(a)),
        braco: {ombro: [6, 10 + 155 * k], cotovelo: 12}};
    };
    lista.push(exercicio({id: 'polichinelo', nome: 'Polichinelo',
      musculos: {principal: ['panturrilha', 'deltoide_lateral'], auxiliar: ['quadriceps', 'abdutores', 'adutores']},
      cena: {alvo: [0, 1.0, 0], dist: 3.6, vista: 'frente'}, contato: {pes: 'livre'},
      base: {peAbre: 10, joelhoPolo: [0.3, 0.2, 1], rotMao: 90}, quadros: Array.from({length: 9}, (_, i) => q(i * 45)),
      fases: [{nome: 'Salto', seq: [0, 1, 2, 3, 4, 5, 6, 7, 8], dur: 1.1, pausa: 0, curva: 'linear'}],
      texto: texto('Em pé, pés juntos e braços ao lado do corpo.',
        ['Salte abrindo as pernas além da largura dos ombros.', 'Ao mesmo tempo, suba os braços pelas laterais até acima da cabeça.',
         'Salte de novo fechando pernas e braços.'],
        'Respire de forma ritmada, sem prender o ar.',
        ['Aterrissar com os joelhos travados.', 'Dobrar os braços pela metade.'])}));
  }

  /* Kettlebell swing: o quadril leva o peso, os braços só conduzem */
  {
    const base = {pes: [0.2, 0.08, 0], peAbre: 18, joelhoPolo: [0.25, 0.2, 0], rotMao: 90};
    const q = (pelve, corpo, cabeca, ang) => {
      const r = res(completa({...base, pelve, corpo: [corpo, 0, 0], cabeca})), s = S(r);
      const d = norm([0, -cos(ang), sin(ang)]);
      const m = add(s, mul(d, 0.575));
      return {pelve, corpo: [corpo, 0, 0], cabeca, maos: {alvo: [0.04, m[1], m[2]], polo: [0.5, 0.3, -1]}};
    };
    const fundo = q([0, 0.8, -0.18], 60, -30, -12), meio = q([0, 0.9, -0.08], 28, -14, 20), topo = q([0, 0.945, 0], 0, 0, 88);
    lista.push(exercicio({id: 'kettlebell', nome: 'Kettlebell swing',
      equipamentos: [{id: 'kettlebell', tipo: 'kettlebell', para: 'M'}],
      musculos: {principal: ['gluteos', 'posterior'], auxiliar: ['lombar', 'abdomen', 'deltoide_anterior', 'antebraco']},
      cena: {alvo: [0, 0.85, 0.1], dist: 3.3, vista: 'lado'},
      contato: {corpo: [['mao', 'mao'], ['antebraco', 'antebraco'], ['mao', 'coxa'], ['antebraco', 'coxa']]},
      base, quadros: [fundo, meio, topo],
      fases: [{nome: 'Subida', seq: [0, 1, 2], dur: 0.8, pausa: 0.15}, {nome: 'Descida', seq: [2, 1, 0], dur: 0.8, pausa: 0.05}],
      texto: texto('Pés um pouco além dos ombros, kettlebell seguro com as duas mãos e braços estendidos.',
        ['Leve o quadril para trás e deixe o kettlebell passar entre as pernas.', 'Estenda o quadril com força, projetando o peso até a altura do peito.',
         'Deixe o peso descer guiado e repita o movimento do quadril.'],
        'Solte o ar quando o quadril estende. Puxe o ar na descida.',
        ['Agachar em vez de levar o quadril para trás.', 'Levantar o peso com os braços e os ombros.'])}));
  }

  /* Burpee: agacha, prancha, volta e salta */
  {
    const em = {pelve: [0, 0.945, 0], corpo: [0, 0, 0], cabeca: 0, pes: [0.13, 0.08, 0], peFrente: [0, 0, 1], peCima: [0, 1, 0], ergue: 0, joelhoPolo: [0, 0.2, 1]};
    const maoDe = (pose, braco) => {
      const r = res(completa({...pose, braco, maos: null}));
      return {alvo: r.pts.Me, polo: [0.3, -1, -0.6]};
    };
    const hz = 0.36;
    const agacha = {pelve: [0, 0.45, -0.12], corpo: [52, 0, 0], cabeca: -24, pes: [0.15, 0.08, 0], ergue: 0, joelhoPolo: [0.2, 0.4, 1],
      maos: {alvo: [0.22, 0.024, hz], polo: [0.5, 0, -1]}, maoDir: [0.1, 0, 1]};
    /* prancha: corpo reto, pontas dos pés, ombros sobre as mãos */
    let prancha = null;
    for (let th = 62; th <= 80; th += 0.25) {
      let p = completa({pelve: [0, 0.5, 0], corpo: [th, 0, 0], cabeca: -6, pes: null, perna: {quadril: [0, 4], joelho: 0, tornozelo: 0}});
      p = apoiar(p, 'pe', 0);
      let r = res(p);
      p = {...p, pelve: add(p.pelve, [0, 0, hz - 0.02 - r.pts.Se[2]])};
      r = res(p);
      const e = Math.abs(r.pts.Se[1] - 0.56);
      if (!prancha || e < prancha.e) prancha = {e, p, r};
    }
    const pe = prancha.r.segs.find(g => g.id === 'pe' && g.s === 1);
    const plank = {pelve: prancha.p.pelve, corpo: prancha.p.corpo, cabeca: -6, pes: prancha.r.pts.Ae, peFrente: norm(vec.sub(pe.b, pe.a)), peCima: norm(pe.f || [0, 0, -1]),
      ergue: 0, joelhoPolo: [0, -0.2, 1], maos: {alvo: [0.22, 0.024, hz], polo: [0.4, 0, -1]}, maoDir: [0.1, 0, 1]};
    const med = (a, b) => mul(add(a, b), 0.5);
    const pulo = {pelve: add(med(agacha.pelve, plank.pelve), [0, 0.15, 0]), corpo: med(agacha.corpo, plank.corpo), cabeca: -14,
      pes: add(med([0.15, 0.08, 0], plank.pes), [0, 0.16, 0]), peFrente: norm(med([0, 0, 1], plank.peFrente)), peCima: norm(med([0, 1, 0], plank.peCima)),
      joelhoPolo: [0.1, 0.1, 1], maos: agacha.maos};
    const salto = {...em, pelve: [0, 1.06, 0], pes: [0.13, 0.17, 0], ergue: 35, maos: maoDe({...em, pelve: [0, 1.06, 0]}, {ombro: [168, 10], cotovelo: 6}), maoDir: null};
    const pe0 = {...em, maos: maoDe(em, {ombro: [4, 8], cotovelo: 8}), maoDir: null};
    const meioP = {...em, pelve: [0, 0.6, -0.1], corpo: [42, 0, 0], cabeca: -18, joelhoPolo: [0.2, 0.4, 1]};
    const desce = {...meioP, maos: maoDe(meioP, {ombro: [72, 10], cotovelo: 4}), maoDir: null};
    const sobe = {...meioP, maos: maoDe(meioP, {ombro: [120, 10], cotovelo: 10}), maoDir: null};
    lista.push(exercicio({id: 'burpee', nome: 'Burpee',
      equipamentos: [tapete([0, 0.005, -0.35], [0.8, 0.01, 1.8])],
      musculos: {principal: ['quadriceps', 'peitoral'], auxiliar: ['gluteos', 'triceps', 'abdomen', 'deltoide_anterior', 'panturrilha']},
      cena: {alvo: [0, 0.7, -0.25], dist: 4.0, vista: 'lado'}, contato: {pes: 'livre', maosLivres: true, corpo: [['coxa', 'torax'], ['coxa', 'abdomen'], ['braco', 'coxa'], ['antebraco', 'coxa'], ['antebraco', 'canela'], ['braco', 'canela']]},
      base: {peAbre: 8, rotMao: 0}, quadros: [pe0, desce, agacha, plank, sobe, salto, pulo, {...em, maos: maoDe(em, {ombro: [10, 95], cotovelo: 8}), maoDir: null}],
      fases: [{nome: 'Agachamento', seq: [0, 1, 2], dur: 0.8, pausa: 0.05}, {nome: 'Prancha', seq: [2, 6, 3], dur: 0.5, pausa: 0.25},
              {nome: 'Volta', seq: [3, 6, 2], dur: 0.5, pausa: 0.05}, {nome: 'Salto', seq: [2, 4, 5, 7, 0], dur: 1.1, pausa: 0.4}],
      texto: texto('Em pé, pés na largura do quadril e braços ao lado do corpo.',
        ['Agache e apoie as mãos no chão à frente dos pés.', 'Leve os pés para trás e fique em prancha, corpo em linha.',
         'Traga os pés de volta, levante e salte com os braços acima da cabeça.'],
        'Solte o ar no salto e respire de forma ritmada entre as repetições.',
        ['Deixar o quadril cair na prancha.', 'Aterrissar com os joelhos travados.'])}));
  }
  return lista;
}
