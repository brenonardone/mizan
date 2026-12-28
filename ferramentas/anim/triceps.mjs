import {exercicio, completa, res, bancoReto, assentoSob, torre, caixa, cil, fasesDescida, fasesEmpurrar, texto, vec} from './base.mjs';
import {DEITADO, supinoBarra} from './peito.mjs';
import {EM_PE} from './ombros.mjs';
const {add, mul} = vec;
const S = r => mul(add(r.pts.Se, r.pts.Sd), 0.5);

export default function triceps(){
  const lista = [];

  /* Tríceps na polia alta com barra */
  {
    const base = {...EM_PE, pelve: [0, 0.93, -0.03], corpo: [10, 0, 0], cabeca: -6, barra: {modo: 'maos', modelo: 'polia'}, rotMao: 180,
      braco: {ombro: [6, 6], cotovelo: 100}};
    const r = res(completa(base));
    lista.push(exercicio({id: 'triceps-polia', nome: 'Tríceps na polia',
      equipamentos: [...torre(0, 0.62, 2.3), {id: 'cabo', tipo: 'cabo', de: [0, 2.2, 0.55], para: 'M', pegador: 'nenhum'}],
      musculos: {principal: ['triceps'], auxiliar: ['antebraco']},
      cena: {alvo: [0, 1.15, 0.2], dist: 3.2, vista: 'lado'},
      base, quadros: [{braco: {ombro: [6, 6], cotovelo: 100}}, {braco: {ombro: [10, 6], cotovelo: 22}}], fases: fasesEmpurrar(0.4),
      texto: texto('Em pé de frente para a polia alta, tronco levemente inclinado e cotovelos colados ao corpo segurando a barra.',
        ['Trave os cotovelos ao lado do corpo; só os antebraços se movem.', 'Empurre a barra para baixo até estender os braços.',
         'Volte devagar até os antebraços passarem da horizontal.'],
        'Solte o ar ao empurrar. Puxe o ar na volta.',
        ['Abrir os cotovelos ou levá-los à frente.', 'Inclinar o tronco sobre a barra para usar o peso do corpo.'])}));
    void r;
  }

  /* Tríceps testa: deitado, barra até a testa */
  lista.push(exercicio({id: 'triceps-testa', nome: 'Tríceps testa',
    equipamentos: [...bancoReto(), {tipo: 'barra', modelo: 'curta'}],
    musculos: {principal: ['triceps'], auxiliar: []},
    cena: {alvo: [0, 0.7, 0], dist: 3, vista: 'lado'}, contato: {apoio: {banco: ['torax', 'pelve']}},
    base: {...DEITADO, barra: {modo: 'maos', modelo: 'curta'}, rotMao: 180, braco: {ombro: [96, 6], cotovelo: 4}},
    quadros: [{braco: {ombro: [96, 6], cotovelo: 4}}, {braco: {ombro: [104, 6], cotovelo: 112}}], fases: fasesDescida(0.3, 0.4),
    texto: texto('Deitado no banco, barra acima do peito com os braços estendidos e as mãos na largura dos ombros.',
      ['Mantenha os braços parados, apontando para o teto; só os cotovelos dobram.', 'Desça a barra devagar em direção à testa.',
       'Estenda os cotovelos e volte à posição inicial.'],
      'Puxe o ar na descida. Solte o ar ao estender.',
      ['Abrir os cotovelos para os lados.', 'Mexer os ombros e transformar em supino.'])}));

  /* Tríceps francês: sentado, barra atrás da cabeça */
  {
    const base = {pelve: [0, 0.56, 0], corpo: [0, 0, 0], pes: [0.18, 0.08, 0.44], peAbre: 10, joelhoPolo: [0.1, 0.6, 1],
      barra: {modo: 'maos', modelo: 'curta'}, rotMao: 180, braco: {ombro: [166, 8], cotovelo: 10}, cabeca: 6};
    const r = res(completa(base));
    lista.push(exercicio({id: 'triceps-frances', nome: 'Tríceps francês',
      equipamentos: assentoSob(r, {id: 'assento'}),
      musculos: {principal: ['triceps'], auxiliar: []},
      cena: {alvo: [0, 1.25, 0], dist: 3.2, vista: 'lado'}, contato: {apoio: {assento: ['pelve']}},
      base, quadros: [{braco: {ombro: [166, 8], cotovelo: 10}}, {braco: {ombro: [160, 8], cotovelo: 118}}], fases: fasesDescida(0.3, 0.4),
      texto: texto('Sentado com a coluna ereta, barra acima da cabeça com os braços estendidos.',
        ['Mantenha os cotovelos apontando para cima e perto da cabeça.', 'Desça a barra atrás da cabeça dobrando só os cotovelos.',
         'Estenda os cotovelos e volte ao alto.'],
        'Puxe o ar na descida. Solte o ar ao estender.',
        ['Abrir os cotovelos para os lados.', 'Arquear a lombar para ajudar.'])}));
  }

  /* Supino fechado */
  lista.push(supinoBarra({id: 'supino-fechado', nome: 'Supino fechado', pegada: 0.22, polo: [0.25, -0.6, -1], tPeito: 0.66,
    musc: {principal: ['triceps'], auxiliar: ['peitoral', 'deltoide_anterior']},
    txt: texto('Deitado no banco, mãos na barra na largura dos ombros, escápulas presas e pés firmes no chão.',
      ['Desça a barra até a parte baixa do peito com os cotovelos junto ao corpo.', 'Toque de leve no peito sem quicar.',
       'Empurre a barra para cima até estender os braços.'],
      'Puxe o ar na descida. Solte o ar ao empurrar.',
      ['Abrir os cotovelos para os lados.', 'Pegar com as mãos coladas, forçando os punhos.'])}));

  /* Mergulho nas paralelas */
  {
    const hb = 1.25, xb = 0.27;
    const pernas = {pes: null, perna: {quadril: [10, 4], joelho: 80, tornozelo: 10}};
    const cimaP = {pelve: [0, hb - 0.03, -0.02], corpo: [6, 0, 0], ...pernas};
    const rc = res(completa({...cimaP, maos: {alvo: [xb, hb, 0], polo: [0, 0, -1]}}));
    const dy = rc.pts.Se[1] - hb - 0.57;
    const topo = {pelve: [0, hb - 0.03 - dy, -0.02], corpo: [6, 0, 0]};
    const fundo = {pelve: [0, hb - 0.03 - dy - 0.28, -0.08], corpo: [20, 0, 0]};
    lista.push(exercicio({id: 'mergulho', nome: 'Mergulho',
      equipamentos: [cil([xb, hb - 0.0, -0.45], [xb, hb, 0.45], 0.02, 'metal', {id: 'paralela', par: true, pega: true}),
        caixa([xb, hb / 2, -0.4], [0.05, hb, 0.05], 'metal', {par: true}), caixa([xb, hb / 2, 0.4], [0.05, hb, 0.05], 'metal', {par: true}),
        caixa([xb, 0.015, 0], [0.12, 0.03, 0.9], 'metal', {par: true})],
      musculos: {principal: ['triceps'], auxiliar: ['peitoral', 'deltoide_anterior']},
      cena: {alvo: [0, 1.05, 0], dist: 3.4, vista: 'lado'}, contato: {pes: 'livre'},
      base: {...pernas, cabeca: -4, maos: {alvo: [xb, hb + 0.035, 0], polo: [0, 0.2, -1]}, maoEixo: [1, 0, 0]},
      quadros: [topo, fundo], fases: fasesDescida(0.3, 0.4),
      texto: texto('Suspenso nas paralelas com os braços estendidos, ombros longe das orelhas e pernas dobradas.',
        ['Mantenha o tronco quase reto e os cotovelos apontando para trás.', 'Desça dobrando os cotovelos até cerca de 90°.',
         'Empurre as barras e estenda os braços.'],
        'Puxe o ar na descida. Solte o ar ao subir.',
        ['Descer demais e forçar a frente dos ombros.', 'Abrir os cotovelos para os lados.'])}));
  }
  return lista;
}
