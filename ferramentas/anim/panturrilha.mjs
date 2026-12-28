import {exercicio, completa, res, rolo, assentoSob, encostoSob, caixa, fasesSubida, texto, vec} from './base.mjs';
const {add, mul} = vec;

const TXT_ERRO = ['Fazer meia amplitude, sem descer o calcanhar.', 'Quicar no fundo do movimento.'];

export default function panturrilha(){
  const lista = [];
  /* Em pé, na ponta de um degrau */
  {
    const deg = 0.1;
    const base = {pes: [0.12, 0.08 + deg, 0], peAbre: 6, braco: {ombro: [4, 10], cotovelo: 6}, rotMao: 90};
    const r = res(completa({...base, pelve: [0, 0.94 + deg, 0]}));
    const pe = r.segs.find(g => g.id === 'pe' && g.s === 1);
    const frente = pe.b[2] + 0.03;
    lista.push(exercicio({id: 'panturrilha', nome: 'Panturrilha em pé',
      equipamentos: [caixa([0, deg / 2, frente - 0.07], [0.6, deg, 0.14], 'metal', {id: 'degrau'}), {id: 'halter', tipo: 'halter', peso: 'medio'}],
      musculos: {principal: ['panturrilha'], auxiliar: []},
      cena: {alvo: [0, 0.95, 0], dist: 3.3, vista: 'lado'}, contato: {pes: 'livre', toque: {degrau: ['pe']}},
      base, quadros: [{pelve: [0, 0.94 + deg - 0.045, 0], ergue: -14}, {pelve: [0, 0.94 + deg + 0.06, 0], ergue: 30}], fases: fasesSubida(0.6, 0.4),
      texto: texto('Em pé na ponta de um degrau, só a parte da frente dos pés apoiada, halteres ao lado do corpo.',
        ['Desça os calcanhares abaixo do degrau, alongando a panturrilha.', 'Suba na ponta dos pés o mais alto que conseguir.',
         'Segure um instante no alto e desça devagar.'],
        'Solte o ar ao subir. Puxe o ar na descida.', TXT_ERRO)}));
  }

  /* Sentado: joelhos sob o apoio */
  {
    const deg = 0.08;
    const base = {pelve: [0, 0.6, -0.12], corpo: [6, 0, 0], cabeca: -6, pes: [0.13, 0.08 + deg, 0.3], peAbre: 4, joelhoPolo: [0, 1, 0.2],
      braco: {ombro: [22, 26], cotovelo: 78}, rotMao: 90};
    const q = e => {
      const r = res(completa({...base, ergue: e}));
      return {r, c: rolo(r, 'coxa', 0.92, 1, {id: 'apoio', forma: 0.078})};
    };
    const a = q(-12), b = q(30);
    const pe = a.r.segs.find(g => g.id === 'pe' && g.s === 1);
    lista.push(exercicio({id: 'panturrilha-sentado', nome: 'Panturrilha sentado',
      equipamentos: [...assentoSob(a.r, {id: 'assento'}), caixa([0, deg / 2, pe.b[2] - 0.04], [0.5, deg, 0.14], 'metal', {id: 'degrau'}), a.c],
      musculos: {principal: ['panturrilha'], auxiliar: []},
      cena: {alvo: [0, 0.5, 0.15], dist: 2.6, vista: 'lado'}, contato: {pes: 'livre', apoio: {assento: ['pelve']}, toque: {degrau: ['pe'], apoio: ['coxa', 'antebraco', 'mao']}},
      base, quadros: [{ergue: -12, eq: {apoio: {a: a.c.a, b: a.c.b}}}, {ergue: 30, eq: {apoio: {a: b.c.a, b: b.c.b}}}], fases: fasesSubida(0.6, 0.4),
      texto: texto('Sentado com a ponta dos pés no apoio e o rolo da máquina sobre a parte de baixo das coxas.',
        ['Destrave o apoio e deixe os calcanhares descerem.', 'Suba os calcanhares o mais alto que conseguir.',
         'Desça devagar até alongar a panturrilha.'],
        'Solte o ar ao subir. Puxe o ar na descida.', TXT_ERRO)}));
  }

  /* No leg press: pernas estendidas, só os tornozelos se movem */
  {
    const d = [0, Math.SQRT1_2, Math.SQRT1_2], nrm = mul(d, -1);
    const base = {pelve: [0, 0.42, 0], corpo: [-48, 0, 0], cabeca: 20, peAbre: 8, peFrente: [0, Math.SQRT1_2, -Math.SQRT1_2], peCima: nrm,
      joelhoPolo: [0.1, 0.8, -0.2], braco: {ombro: [20, 22], cotovelo: 20}};
    const H = [0, 0.42, 0.02];
    /* calcanhar fora da plataforma: o pé gira em torno da ponta, que empurra a plataforma */
    const q = e => {
      const pes = add(add(H, mul(d, 0.8 - e * 0.0012)), [0.13, 0, 0]);
      const r = res(completa({...base, pes, ergue: e}));
      const pe = r.segs.find(g => g.id === 'pe' && g.s === 1);
      const c = add(add(pe.b, mul(d, 0.064)), mul([0, Math.SQRT1_2, -Math.SQRT1_2], 0.2));
      return {pes, ergue: e, eq: {plataforma: {c: [0, c[1], c[2]]}}, r};
    };
    const a = q(-10), b = q(28);
    lista.push(exercicio({id: 'panturrilha-leg-press', nome: 'Panturrilha no leg press',
      equipamentos: [...assentoSob(a.r, {id: 'assento', base: false, prof: 0.36}), encostoSob(a.r, {comp: 0.75, t: 0.45, id: 'encosto'}),
        caixa(a.eq.plataforma.c, [0.52, 0.46, 0.04], 'metal', {id: 'plataforma', rot: [-45, 0, 0]}),
        caixa([0.42, 0.95, 0.85], [0.06, 0.06, 1.6], 'metal', {par: true, rot: [45, 0, 0], colide: false}),
        caixa([0, 0.13, 0], [0.3, 0.2, 0.3]), caixa([0, 0.015, 0.5], [0.95, 0.03, 1.6])],
      musculos: {principal: ['panturrilha'], auxiliar: []},
      cena: {alvo: [0, 0.75, 0.35], dist: 3.4, vista: 'lado'},
      contato: {apoio: {assento: ['pelve'], encosto: ['torax']}, toque: {plataforma: ['pe']}, pes: 'livre'},
      base, quadros: [{pes: a.pes, ergue: a.ergue, eq: a.eq}, {pes: b.pes, ergue: b.ergue, eq: b.eq}], fases: fasesSubida(0.6, 0.4),
      texto: texto('Sentado no leg press, pernas quase estendidas e só a ponta dos pés na parte de baixo da plataforma.',
        ['Mantenha os joelhos quase retos e parados.', 'Empurre a plataforma com a ponta dos pés, estendendo os tornozelos.',
         'Volte devagar, deixando os calcanhares passarem da plataforma.'],
        'Solte o ar ao empurrar. Puxe o ar na volta.', TXT_ERRO)}));
  }
  return lista;
}
