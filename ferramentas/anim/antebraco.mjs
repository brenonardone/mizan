import {exercicio, completa, res, assentoSob, bancoReto, fasesSubida, texto} from './base.mjs';
import {EM_PE} from './ombros.mjs';

export default function antebraco(){
  const lista = [];
  /* Rosca de punho: sentado no banco, antebraços sobre as coxas */
  const base = {pelve: [0, 0.52, -0.1], corpo: [30, 0, 0], cabeca: -24, pes: [0.15, 0.08, 0.36], peAbre: 6, joelhoPolo: [0, 0.6, 1],
    braco: {ombro: [52, 2], cotovelo: 72}, barra: {modo: 'maos', modelo: 'curta'}};
  const r = res(completa(base));
  lista.push(exercicio({id: 'rosca-punho', nome: 'Rosca de punho',
    equipamentos: [...assentoSob(r, {id: 'banco', prof: 0.34}), {tipo: 'barra', modelo: 'curta'}],
    musculos: {principal: ['antebraco'], auxiliar: []},
    cena: {alvo: [0, 0.6, 0.1], dist: 2.6, vista: 'lado'},
    contato: {apoio: {banco: ['pelve']}, corpo: [['antebraco', 'coxa'], ['mao', 'coxa']]},
    base, quadros: [{punho: 45}, {punho: -50}], fases: fasesSubida(0.3, 0.3),
    texto: texto('Sentado no banco, antebraços apoiados nas coxas e punhos para fora dos joelhos, palmas para cima.',
      ['Mantenha os antebraços parados sobre as coxas.', 'Deixe a barra descer dobrando os punhos para baixo.',
       'Suba a barra flexionando só os punhos.'],
      'Solte o ar ao subir. Puxe o ar na descida.',
      ['Tirar os antebraços das coxas.', 'Usar peso demais e mover os cotovelos.'])}));

  /* Rosca inversa: palmas para baixo */
  lista.push(exercicio({id: 'rosca-inversa', nome: 'Rosca inversa',
    equipamentos: [{tipo: 'barra', modelo: 'curta'}],
    musculos: {principal: ['antebraco'], auxiliar: ['biceps']},
    cena: {alvo: [0, 1.0, 0], dist: 2.8}, base: {...EM_PE, barra: {modo: 'maos', modelo: 'curta'}, rotMao: 180},
    quadros: [{braco: {ombro: [9, 7], cotovelo: 6}}, {braco: {ombro: [14, 7], cotovelo: 128}}], fases: fasesSubida(0.4, 0.3),
    texto: texto('Em pé, barra na frente das coxas com as palmas viradas para trás.',
      ['Cole os cotovelos ao lado do corpo e trave os punhos retos.', 'Dobre os cotovelos e suba a barra até perto dos ombros.',
       'Desça devagar até estender os braços.'],
      'Solte o ar ao subir. Puxe o ar na descida.',
      ['Deixar os punhos dobrarem para trás.', 'Balançar o tronco para subir.'])}));
  return lista;
}
