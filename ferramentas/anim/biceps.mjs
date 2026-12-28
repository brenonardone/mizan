import {exercicio, completa, res, naSuperficie, assentoSob, bancoReto, caixa, estofado, fasesSubida, texto, vec} from './base.mjs';
import {EM_PE, SENTADO} from './ombros.mjs';
const {add, mul, sub, norm} = vec;
const BAIXO = {ombro: [9, 7], cotovelo: 6}, CIMA = {ombro: [14, 7], cotovelo: 138};
const COTOVELO = 'Mantenha os cotovelos colados ao lado do corpo durante todo o movimento.';

export default function biceps(){
  const lista = [];

  lista.push(exercicio({id: 'rosca-direta', nome: 'Rosca direta',
    equipamentos: [{tipo: 'barra', modelo: 'curta'}],
    musculos: {principal: ['biceps'], auxiliar: ['antebraco', 'deltoide_anterior']},
    cena: {alvo: [0, 1.0, 0], dist: 2.8}, base: {...EM_PE, barra: {modo: 'maos', modelo: 'curta'}},
    quadros: [{braco: BAIXO}, {braco: CIMA}], fases: fasesSubida(0.4, 0.3),
    texto: texto('Em pé, pés na largura do quadril, barra na frente das coxas com as palmas para a frente.',
      ['Cole os cotovelos ao lado do corpo e trave o abdômen.', 'Dobre os cotovelos e suba a barra até perto dos ombros, sem mexer os braços.',
       'Desça devagar até estender os braços quase por completo.'],
      'Solte o ar ao subir. Puxe o ar na descida.',
      ['Balançar o tronco ou jogar o quadril para ajudar a subir.', 'Levar os cotovelos para a frente durante a subida.'])}));

  /* Rosca alternada: um braço por vez, girando a palma para cima */
  lista.push(exercicio({id: 'rosca-alternada', nome: 'Rosca alternada',
    equipamentos: [{id: 'halter', tipo: 'halter', peso: 'medio'}],
    musculos: {principal: ['biceps'], auxiliar: ['antebraco']},
    cena: {alvo: [0, 1.0, 0], dist: 2.8},
    base: {...EM_PE, braco: {ombro: [6, 9], cotovelo: 6}, rotMao: 90},
    quadros: [{braco: {ombro: [6, 9], cotovelo: 6}, rotMao: 90, bracoD: {ombro: [6, 9], cotovelo: 6}, rotMaoD: 90},
              {braco: {ombro: [14, 9], cotovelo: 136}, rotMao: 0},
              {braco: {ombro: [6, 9], cotovelo: 6}, rotMao: 90, bracoD: {ombro: [14, 9], cotovelo: 136}, rotMaoD: 0}],
    fases: [{nome: 'Subida · esq.', seq: [0, 1], dur: 1.5, pausa: 0.3}, {nome: 'Descida · esq.', seq: [1, 0], dur: 2.5, pausa: 0.2},
            {nome: 'Subida · dir.', seq: [0, 2], dur: 1.5, pausa: 0.3}, {nome: 'Descida · dir.', seq: [2, 0], dur: 2.5, pausa: 0.2}],
    texto: texto('Em pé, um halter em cada mão ao lado do corpo, palmas viradas para as coxas.',
      [COTOVELO, 'Suba um halter girando a palma para cima até perto do ombro.', 'Desça devagar e repita com o outro braço.'],
      'Solte o ar ao subir. Puxe o ar na descida.',
      ['Balançar o tronco a cada repetição.', 'Descer o halter rápido, sem controle.'])}));

  lista.push(exercicio({id: 'rosca-martelo', nome: 'Rosca martelo',
    equipamentos: [{id: 'halter', tipo: 'halter', peso: 'medio'}],
    musculos: {principal: ['biceps', 'antebraco'], auxiliar: []},
    cena: {alvo: [0, 1.0, 0], dist: 2.8, vista: 'lado'},
    base: {...EM_PE, rotMao: 90}, quadros: [{braco: {ombro: [6, 9], cotovelo: 6}}, {braco: {ombro: [14, 9], cotovelo: 132}}], fases: fasesSubida(0.4, 0.3),
    texto: texto('Em pé, halteres ao lado do corpo com as palmas viradas para as coxas, como quem segura um martelo.',
      [COTOVELO, 'Suba os halteres sem girar os punhos, até perto dos ombros.', 'Desça devagar até estender os braços.'],
      'Solte o ar ao subir. Puxe o ar na descida.',
      ['Girar os punhos durante a subida.', 'Afastar os cotovelos do corpo.'])}));

  /* Rosca scott: braços apoiados no banco inclinado */
  {
    const base = {...SENTADO, pelve: [0, 0.6, -0.05], corpo: [8, 0, 0], braco: {ombro: [56, 10], cotovelo: 20}, barra: {modo: 'maos', modelo: 'curta'}, cabeca: -8};
    const r = res(completa(base));
    const br = r.segs.find(g => g.id === 'braco' && g.s === 1), y = norm(sub(br.b, br.a));
    const atras = norm(vec.cross([1, 0, 0], y)); // normal do apoio, para baixo/trás do braço
    const c = add(add(mul(add(br.a, br.b), 0.5), mul(y, 0.2)), mul(atras, 0.048 + 0.035 + 0.003));
    const ang = Math.atan2(-y[1], y[2]) * 180 / Math.PI;
    lista.push(exercicio({id: 'rosca-scott', nome: 'Rosca scott',
      equipamentos: [...assentoSob(r, {id: 'assento'}), caixa([0, c[1], c[2]], [0.46, 0.07, 0.2], 'estofado', {id: 'apoio', rot: [ang, 0, 0]}),
        caixa([0, (c[1] - 0.06) / 2, c[2] + 0.06], [0.08, c[1] - 0.06, 0.08])],
      musculos: {principal: ['biceps'], auxiliar: ['antebraco']},
      cena: {alvo: [0, 0.95, 0.1], dist: 3, vista: 'lado'}, contato: {apoio: {assento: ['pelve']}, toque: {apoio: ['braco', 'antebraco']}},
      base, quadros: [{braco: {ombro: [56, 10], cotovelo: 22}}, {braco: {ombro: [56, 10], cotovelo: 128}}], fases: fasesSubida(0.3, 0.3),
      texto: texto('Sentado no banco scott, axilas encaixadas no apoio e a parte de trás dos braços apoiada na almofada.',
        ['Segure a barra com as palmas para cima e os braços quase estendidos.', 'Dobre os cotovelos e suba a barra sem tirar os braços do apoio.',
         'Desça devagar até quase estender, sem travar os cotovelos.'],
        'Solte o ar ao subir. Puxe o ar na descida.',
        ['Tirar os cotovelos do apoio para ajudar.', 'Soltar o peso no fim da descida e estender de vez os cotovelos.'])}));
  }

  /* Rosca concentrada: sentado, cotovelo direito apoiado na parte interna da coxa */
  {
    const base = {pelve: [0, 0.52, 0], corpo: [36, 0, 0], cabeca: -24, pes: [0.3, 0.08, 0.42], pesD: [0.42, 0.08, 0.36], peAbre: 25, joelhoPolo: [0.6, 0.6, 1],
      braco: {ombro: [30, 30], cotovelo: 30}, bracoD: {ombro: [40, -4], cotovelo: 24}, rotMaoD: 0};
    const r = res(completa(base));
    lista.push(exercicio({id: 'rosca-concentrada', nome: 'Rosca concentrada',
      equipamentos: [...assentoSob(r, {id: 'banco', larg: 0.9, prof: 0.3}),
        {id: 'halter', tipo: 'halter', lado: 'd', peso: 'medio'}],
      musculos: {principal: ['biceps'], auxiliar: ['antebraco']},
      cena: {alvo: [0, 0.7, 0.15], dist: 2.8},
      contato: {apoio: {banco: ['pelve']}, corpo: [['braco', 'coxa'], ['antebraco', 'coxa'], ['mao', 'coxa']]},
      base, quadros: [{bracoD: {ombro: [40, -4], cotovelo: 24}}, {bracoD: {ombro: [40, -4], cotovelo: 130}}], fases: fasesSubida(0.4, 0.3),
      texto: texto('Sentado na ponta do banco, pernas afastadas, tronco inclinado e o cotovelo apoiado na parte interna da coxa.',
        ['Comece com o braço estendido e a palma para cima.', 'Suba o halter em direção ao ombro sem tirar o cotovelo da coxa.',
         'Desça devagar até estender o braço.'],
        'Solte o ar ao subir. Puxe o ar na descida.',
        ['Usar o tronco para levantar o halter.', 'Tirar o cotovelo do apoio na coxa.'])}));
    void r;
  }
  return lista;
}
void naSuperficie; void estofado;
