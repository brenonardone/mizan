import {exercicio, completa, res, baixo, caixa, cil, assentoSob, texto, vec} from './base.mjs';
const {add, mul} = vec;
const cos = d => Math.cos(d * Math.PI / 180), sin = d => Math.sin(d * Math.PI / 180);
const ciclo = (nome, dur, n = 4) => [{nome, seq: Array.from({length: n + 1}, (_, i) => i), dur, pausa: 0, curva: 'linear'}];
const passos = (n, f) => Array.from({length: n + 1}, (_, i) => f(360 * i / n, i));

/* Esteira: correia, laterais, colunas e painel */
const esteira = (inclina = 0) => [
  caixa([0, 0.07, 0.05], [0.56, 0.08, 1.6], 'metal', {id: 'correia', rot: [-inclina, 0, 0]}),
  caixa([0.36, 0.09, 0.05], [0.1, 0.12, 1.7], 'metal', {par: true, rot: [-inclina, 0, 0]}),
  caixa([0.36, 0.62, 0.82], [0.05, 1.05, 0.05], 'metal', {par: true, rot: [-12, 0, 0]}),
  caixa([0, 1.18, 0.92], [0.7, 0.14, 0.12], 'metal'),
  cil([0.36, 1.02, 0.4], [0.36, 1.06, 0.78], 0.02, 'metal', {par: true})
];

export default function cardio(){
  const lista = [];

  /* Caminhada na esteira */
  {
    const r = {c: [0.11, 0.105 + 0.04, 0.02], r: [0.25, 0.04]};
    const q = a => ({pedal: {...r, ang: a}, pelve: [0, 1.01 + 0.012 * Math.abs(sin(a)), 0.02], corpo: [3, 0, 0],
      braco: {ombro: [-18 * cos(a), 8], cotovelo: 18 + 8 * Math.max(0, -cos(a))}, bracoD: {ombro: [18 * cos(a), 8], cotovelo: 18 + 8 * Math.max(0, cos(a))}});
    lista.push(exercicio({id: 'esteira', nome: 'Caminhada na esteira', equipamentos: esteira(),
      musculos: {principal: ['quadriceps', 'gluteos', 'panturrilha'], auxiliar: ['posterior']},
      cena: {alvo: [0, 0.95, 0.1], dist: 3.4, vista: 'lado'}, contato: {pes: 'livre', toque: {correia: ['pe']}},
      base: {peAbre: 4, joelhoPolo: [0, 0.2, 1], cabeca: -4}, quadros: passos(8, q), fases: ciclo('Passada', 1.2, 8),
      texto: texto('Em pé no centro da esteira, olhando para a frente, com a velocidade ainda baixa.',
        ['Comece devagar e aumente a velocidade aos poucos.', 'Pise primeiro com o calcanhar e role até a ponta do pé.',
         'Balance os braços de forma natural, opostos às pernas.'],
        'Respire de forma ritmada, pelo nariz e pela boca.',
        ['Segurar no painel e deixar o corpo inclinado para trás.', 'Passos longos demais, batendo o calcanhar com força.'])}));
  }

  /* Corrida na esteira */
  {
    const r = {c: [0.1, 0.105 + 0.1, 0.0], r: [0.34, 0.1]};
    const q = a => ({pedal: {...r, ang: a}, pelve: [0, 0.99 + 0.035 * Math.abs(sin(a)), 0], corpo: [8, 0, 0],
      braco: {ombro: [-30 * cos(a), 10], cotovelo: 88}, bracoD: {ombro: [30 * cos(a), 10], cotovelo: 88}});
    lista.push(exercicio({id: 'corrida', nome: 'Corrida na esteira', equipamentos: esteira(),
      musculos: {principal: ['quadriceps', 'gluteos', 'panturrilha'], auxiliar: ['posterior', 'abdomen']},
      cena: {alvo: [0, 0.95, 0.1], dist: 3.4, vista: 'lado'}, contato: {pes: 'livre', toque: {correia: ['pe']}},
      base: {peAbre: 4, joelhoPolo: [0, 0.4, 1], cabeca: -4, rotMao: 90}, quadros: passos(8, q), fases: ciclo('Passada', 0.75, 8),
      texto: texto('Em pé no centro da esteira, tronco levemente inclinado à frente e cotovelos dobrados a 90°.',
        ['Aqueça caminhando antes de aumentar a velocidade.', 'Pise embaixo do corpo, com passos curtos e rápidos.',
         'Mova os braços para a frente e para trás, sem cruzar na frente do peito.'],
        'Respire de forma ritmada; diminua a velocidade se não conseguir falar frases curtas.',
        ['Passada longa, pisando muito à frente do corpo.', 'Ombros tensos e encolhidos.'])}));
  }

  /* Bicicleta ergométrica */
  {
    const eixo = [0.11, 0.34, 0.38], sela = 0.92;
    const base = {pelve: [0, sela + 0.06, 0], corpo: [24, 0, 0], cabeca: -14, peAbre: 0, joelhoPolo: [0.05, 0.5, 1],
      maos: {alvo: [0.2, 1.05, 0.62], polo: [0.5, -1, -0.4]}, rotMao: 90};
    const q = a => ({pedal: {c: eixo, r: [0.17], ang: a}});
    const r0 = res(completa({...base, pedal: {c: eixo, r: [0.17], ang: 0}}));
    lista.push(exercicio({id: 'bicicleta', nome: 'Bicicleta ergométrica',
      equipamentos: [caixa([0, baixo(r0, 'pelve') - 0.03, r0.pts.P[2] - 0.04], [0.14, 0.06, 0.26], 'estofado', {id: 'sela'}),
        caixa([0, (baixo(r0, 'pelve') - 0.06) / 2, 0.02], [0.06, baixo(r0, 'pelve') - 0.06, 0.06], 'metal', {rot: [-14, 0, 0], colide: false}),
        cil([-0.16, eixo[1], eixo[2]], [0.16, eixo[1], eixo[2]], 0.12, 'metal', {colide: false}),
        caixa([0, 0.6, 0.6], [0.08, 0.9, 0.08], 'metal', {rot: [18, 0, 0]}),
        cil([-0.24, 1.05, 0.62], [0.24, 1.05, 0.62], 0.016, 'metal', {pega: true}),
        caixa([0, 0.03, 0.2], [0.5, 0.06, 0.9], 'metal')],
      musculos: {principal: ['quadriceps', 'gluteos'], auxiliar: ['posterior', 'panturrilha']},
      cena: {alvo: [0, 0.8, 0.25], dist: 3.2, vista: 'lado'}, contato: {pes: 'livre', apoio: {sela: ['pelve']}, toque: {sela: ['coxa']}},
      base, quadros: passos(8, q), fases: ciclo('Pedalada', 1.0, 8),
      texto: texto('Sentado com a sela na altura do quadril, joelho quase estendido quando o pedal está embaixo.',
        ['Ajuste a sela e o guidão antes de começar.', 'Pedale empurrando com o meio do pé, joelhos alinhados aos pés.',
         'Mantenha o tronco estável e os ombros relaxados.'],
        'Respire de forma ritmada, acompanhando a cadência.',
        ['Sela baixa demais, forçando os joelhos.', 'Balançar o quadril de um lado para o outro.'])}));
    void r0;
  }

  /* Elíptico */
  {
    const pc = [0.13, 0.27, 0.05];
    const base = {pelve: [0, 1.15, -0.02], corpo: [4, 0, 0], cabeca: -4, peAbre: 0, joelhoPolo: [0, 0.3, 1], rotMao: 90};
    const q = a => ({pedal: {c: pc, r: [0.22, 0.07], ang: a}, pelve: [0, 1.15 + 0.01 * sin(2 * a), -0.02],
      maos: {alvo: [0.3, 1.36, 0.3 - 0.12 * cos(a)], polo: [0.5, -1, -0.3]}, maosD: {alvo: [0.3, 1.36, 0.3 + 0.12 * cos(a)], polo: [0.5, -1, -0.3]}});
    lista.push(exercicio({id: 'eliptico', nome: 'Elíptico',
      equipamentos: [caixa([0, 0.06, 0.1], [0.6, 0.12, 1.4], 'metal'), caixa([0, 0.7, 0.62], [0.12, 1.2, 0.12], 'metal'),
        caixa([0.3, 0.85, 0.42], [0.04, 1.0, 0.04], 'metal', {par: true, colide: false, rot: [-10, 0, 0]})],
      musculos: {principal: ['quadriceps', 'gluteos'], auxiliar: ['posterior', 'panturrilha', 'deltoide_anterior', 'dorsal']},
      cena: {alvo: [0, 1.05, 0.15], dist: 3.4, vista: 'lado'}, contato: {pes: 'livre'},
      base, quadros: passos(8, q), fases: ciclo('Movimento', 1.2, 8),
      texto: texto('Em pé nos pedais, pés inteiros apoiados e mãos nas alças móveis.',
        ['Mantenha o tronco ereto e o abdômen firme.', 'Empurre os pedais em movimento contínuo, sem tirar os calcanhares.',
         'Puxe e empurre as alças junto com as pernas.'],
        'Respire de forma ritmada.',
        ['Apoiar o peso do corpo nas alças.', 'Ficar na ponta dos pés o tempo todo.'])}));
  }

  /* Remo ergômetro: pegada, empurrada das pernas, puxada dos braços e volta */
  {
    const trilho = 0.3, pes = [0.12, 0.36, 0.72];
    const pos = {pes, peFrente: [0, 0.55, 1], peCima: [0, 0.6, -0.55], peAbre: 6, joelhoPolo: [0.15, 1, 0], barra: {modo: 'maos', modelo: 'reta'}, rotMao: 180};
    const pega = {pelve: [0, trilho + 0.1, -0.08], corpo: [16, 0, 0], cabeca: -8, maos: {alvo: [0.22, 0.68, 0.64], polo: [0.8, -1, -0.3]}};
    const meio = {pelve: [0, trilho + 0.1, -0.12], corpo: [6, 0, 0], cabeca: -4, maos: {alvo: [0.12, 0.66, 0.42], polo: [0.4, -1, -0.5]}};
    const fim = {pelve: [0, trilho + 0.1, -0.12], corpo: [-14, 0, 0], cabeca: 0, maos: {alvo: [0.14, 0.8, 0.06], polo: [0.5, -1.4, -1]}};
    const estende = q => {
      const rr = res(completa({...pos, ...q})), sh = rr.pts.Se, d = vec.norm([0, -0.3, 1]);
      const m = add(sh, mul(d, 0.56));
      return {...q, maos: {alvo: [0.22, m[1], m[2]], polo: [0.8, -1, -0.3]}};
    };
    Object.assign(pega, estende(pega)); Object.assign(meio, estende(meio));
    const r = res(completa({...pos, ...pega}));
    const seat = id => caixa([0, trilho + 0.02, 0.12], [0.3, 0.05, 0.3], 'estofado', {id});
    const yb = baixo(r, 'pelve');
    lista.push(exercicio({id: 'remo', nome: 'Remo ergômetro',
      equipamentos: [{...seat('banco'), c: [0, yb - 0.025, 0.12]}, caixa([0, 0.12, -0.3], [0.12, 0.2, 1.6], 'metal'),
        caixa([0, 0.3, 0.8], [0.45, 0.3, 0.04], 'metal', {id: 'apoio-pes', rot: [-58, 0, 0], colide: false}),
        cil([-0.05, 0.55, 1.12], [0.05, 0.55, 1.12], 0.26, 'metal', {colide: false}),
        {id: 'cabo', tipo: 'cabo', de: [0, 0.6, 1.0], para: 'M', pegador: 'nenhum'}],
      musculos: {principal: ['quadriceps', 'dorsal', 'costas_media'], auxiliar: ['gluteos', 'posterior', 'biceps', 'lombar']},
      cena: {alvo: [0, 0.6, 0.25], dist: 3.4, vista: 'lado'}, contato: {pes: 'livre'},
      base: pos,
      quadros: [pega, meio, fim, meio, pega].map(q => ({...q, eq: {banco: {c: [0, yb - 0.025, q.pelve[2]]}}})),
      fases: [{nome: 'Puxada', seq: [0, 1, 2], dur: 1.0, pausa: 0.1, curva: 'linear'}, {nome: 'Volta', seq: [2, 3, 4], dur: 1.6, pausa: 0.1, curva: 'linear'}],
      texto: texto('Sentado no carrinho com os pés presos, joelhos dobrados e braços estendidos segurando o puxador.',
        ['Empurre com as pernas primeiro, mantendo os braços estendidos.', 'Incline o tronco um pouco para trás e puxe o puxador até a parte baixa do peito.',
         'Volte na ordem inversa: braços, tronco e, por último, joelhos.'],
        'Solte o ar na puxada. Puxe o ar na volta.',
        ['Puxar com os braços antes de empurrar com as pernas.', 'Arredondar as costas na pegada.'])}));
  }

  /* Pular corda */
  {
    const base = {peAbre: 6, joelhoPolo: [0, 0.4, 1], braco: {ombro: [14, 24, -30], cotovelo: 72}, rotMao: 90, cabeca: -4};
    const q = (a, i) => {
      const h = Math.max(0, sin(a)) * 0.05;
      return {pes: [0.1, 0.08 + h + 0.03, 0.02], ergue: 24, pelve: [0, 0.915 + h, 0], cordaAng: a, braco: {ombro: [14, 24, -30], cotovelo: 72 - 4 * cos(a)}, _i: i};
    };
    lista.push(exercicio({id: 'pular-corda', nome: 'Pular corda',
      equipamentos: [{id: 'corda', tipo: 'corda'}],
      musculos: {principal: ['panturrilha'], auxiliar: ['quadriceps', 'deltoide_lateral', 'antebraco']},
      cena: {alvo: [0, 0.95, 0], dist: 3.4, vista: 'lado'}, contato: {pes: 'livre'},
      base, quadros: passos(8, q).map(({_i, ...x}) => x), fases: ciclo('Salto', 0.55, 8),
      texto: texto('Em pé, pés juntos, cotovelos perto do corpo e corda atrás dos calcanhares.',
        ['Gire a corda com os punhos, não com os braços.', 'Salte baixo, só o suficiente para a corda passar.',
         'Aterrisse na ponta dos pés com os joelhos levemente dobrados.'],
        'Respire de forma ritmada, sem prender o ar.',
        ['Saltar alto demais e cansar rápido.', 'Abrir os braços e girar a corda com os ombros.'])}));
  }

  /* Simulador de escada */
  {
    const base = {corpo: [10, 0, 0], cabeca: -6, peAbre: 4, joelhoPolo: [0, 0.4, 1], maos: {alvo: [0.3, 1.05, 0.25], polo: [0.4, -1, -0.4]}, rotMao: 90};
    const q = a => ({pedal: {c: [0.12, 0.3, 0.12], r: [0.06, 0.13], ang: a}, pelve: [0, 1.05 + 0.03 * Math.abs(cos(a)), -0.02]});
    lista.push(exercicio({id: 'escada', nome: 'Simulador de escada',
      equipamentos: [caixa([0, 0.08, 0.1], [0.6, 0.16, 0.9], 'metal'), caixa([0.32, 0.55, 0.25], [0.04, 1.0, 0.04], 'metal', {par: true, colide: false}),
        cil([0.32, 1.05, -0.05], [0.32, 1.05, 0.45], 0.018, 'metal', {par: true, pega: true, colide: false}), caixa([0, 0.5, 0.62], [0.5, 0.84, 0.1], 'metal')],
      musculos: {principal: ['gluteos', 'quadriceps'], auxiliar: ['posterior', 'panturrilha']},
      cena: {alvo: [0, 1.05, 0.1], dist: 3.4, vista: 'lado'}, contato: {pes: 'livre'},
      base, quadros: passos(8, q), fases: ciclo('Passo', 1.1, 8),
      texto: texto('Em pé nos pedais, mãos leves nos corrimãos e tronco quase ereto.',
        ['Pise com o pé inteiro em cada degrau.', 'Empurre com a perna de apoio até quase estender o joelho.',
         'Mantenha um ritmo constante, sem se apoiar nos braços.'],
        'Respire de forma ritmada.',
        ['Pendurar o peso do corpo nos corrimãos.', 'Passos curtos, só com a ponta dos pés.'])}));
  }
  return lista;
}
void add; void mul; void assentoSob;
