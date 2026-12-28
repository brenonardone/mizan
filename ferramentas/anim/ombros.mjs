import {exercicio, completa, res, levar, naSuperficie, assentoSob, encostoSob, torre, caixa,
  fasesSubida, fasesPuxar, fasesEmpurrar, texto, vec} from './base.mjs';
const {add, mul} = vec;
const S = r => mul(add(r.pts.Se, r.pts.Sd), 0.5);
export const EM_PE = {pes: [0.13, 0.08, 0], peAbre: 8};
export const SENTADO = {pelve: [0, 0.56, 0], corpo: [0, 0, 0], pes: [0.18, 0.08, 0.44], peAbre: 10, joelhoPolo: [0.1, 0.6, 1]};
const HALTER_PE = q => ({...EM_PE, ...q});

export default function ombros(){
  const lista = [];

  /* Desenvolvimento com barra, em pé */
  {
    const base = {...EM_PE, maos: {barra: 0.29, polo: [0.8, -1, -0.2]}, cabeca: 0};
    const r = res(completa(base)), s = S(r);
    const baixoB = [0, s[1] + 0.02, s[2] + 0.15], cimaB = [0, s[1] + 0.54, s[2] + 0.02];
    lista.push(exercicio({id: 'desenvolvimento', nome: 'Desenvolvimento com barra',
      equipamentos: [{tipo: 'barra', modelo: 'olimpica'}],
      musculos: {principal: ['deltoide_anterior', 'deltoide_lateral'], auxiliar: ['triceps', 'trapezio', 'abdomen']},
      cena: {alvo: [0, 1.25, 0], dist: 3.4, vista: 'lado'},
      base, quadros: [{barra: {modo: 'livre', pos: baixoB}, cabeca: -6, corpo: [-3, 0, 0]}, {barra: {modo: 'livre', pos: cimaB}, cabeca: 0, corpo: [0, 0, 0]}],
      fases: fasesEmpurrar(),
      texto: texto('Em pé, pés na largura do quadril, barra apoiada na frente dos ombros com as mãos um pouco além deles.',
        ['Trave o abdômen e os glúteos para não arquear a lombar.', 'Empurre a barra para cima, passando rente ao rosto, até estender os braços.',
         'Desça devagar até a altura do queixo.'],
        'Solte o ar ao empurrar. Puxe o ar na descida.',
        ['Arquear a lombar para trás para subir a barra.', 'Usar impulso das pernas.'])}));
  }

  /* Desenvolvimento com halteres, sentado com encosto */
  {
    const base = {...SENTADO, corpo: [-6, 0, 0], braco: {ombro: [10, 82], cotovelo: 92}, rotMao: 90, cabeca: 4};
    const r = res(completa(base));
    lista.push(exercicio({id: 'desenvolvimento-halteres', nome: 'Desenvolvimento com halteres',
      equipamentos: [...assentoSob(r, {id: 'assento'}), encostoSob(r, {comp: 0.6, t: 0.55, id: 'encosto'}), {id: 'halter', tipo: 'halter', peso: 'medio'}],
      musculos: {principal: ['deltoide_anterior', 'deltoide_lateral'], auxiliar: ['triceps', 'trapezio']},
      cena: {alvo: [0, 1.05, 0.05], dist: 3.2}, contato: {apoio: {assento: ['pelve'], encosto: ['torax']}},
      base, quadros: [{braco: {ombro: [10, 82], cotovelo: 92}}, {braco: {ombro: [8, 158], cotovelo: 12}}], fases: fasesEmpurrar(),
      texto: texto('Sentado com as costas no encosto, halteres na altura das orelhas e cotovelos um pouco à frente do corpo.',
        ['Trave o abdômen e mantenha a lombar no encosto.', 'Empurre os halteres para cima até quase estender os braços.',
         'Desça devagar até os cotovelos ficarem na altura dos ombros.'],
        'Solte o ar ao empurrar. Puxe o ar na descida.',
        ['Tirar as costas do encosto e arquear a lombar.', 'Descer os halteres só até a metade.'])}));
  }

  /* Elevação lateral */
  lista.push(exercicio({id: 'elevacao-lateral', nome: 'Elevação lateral',
    equipamentos: [{id: 'halter', tipo: 'halter', peso: 'leve'}],
    musculos: {principal: ['deltoide_lateral'], auxiliar: ['trapezio', 'deltoide_anterior']},
    cena: {alvo: [0, 1.15, 0], dist: 3.1, vista: 'frente'},
    base: HALTER_PE({braco: {ombro: [8, 12, -20], cotovelo: 14}, corpo: [4, 0, 0]}),
    quadros: [{braco: {ombro: [8, 12, -20], cotovelo: 14}}, {braco: {ombro: [14, 86, -20], cotovelo: 14}}], fases: fasesSubida(0.3, 0.3),
    texto: texto('Em pé, tronco levemente inclinado à frente, um halter em cada mão ao lado do corpo e cotovelos levemente flexionados.',
      ['Trave o abdômen e não balance o tronco.', 'Suba os braços pelas laterais até a altura dos ombros, conduzindo pelos cotovelos.',
       'Desça devagar até perto das coxas.'],
      'Solte o ar ao subir. Puxe o ar na descida.',
      ['Balançar o corpo para jogar o peso.', 'Subir os halteres acima da linha dos ombros, encolhendo o trapézio.'])}));

  /* Elevação frontal */
  lista.push(exercicio({id: 'elevacao-frontal', nome: 'Elevação frontal',
    equipamentos: [{id: 'halter', tipo: 'halter', peso: 'leve'}],
    musculos: {principal: ['deltoide_anterior'], auxiliar: ['deltoide_lateral', 'peitoral']},
    cena: {alvo: [0, 1.15, 0], dist: 3.1, vista: 'lado'},
    base: HALTER_PE({braco: {ombro: [12, 10], cotovelo: 8}, rotMao: 180}),
    quadros: [{braco: {ombro: [12, 10], cotovelo: 8}}, {braco: {ombro: [88, 10], cotovelo: 8}}], fases: fasesSubida(0.3, 0.3),
    texto: texto('Em pé, um halter em cada mão na frente das coxas, palmas para trás.',
      ['Trave o abdômen e mantenha o tronco parado.', 'Suba os braços à frente até a altura dos ombros, com os cotovelos levemente flexionados.',
       'Desça devagar até a frente das coxas.'],
      'Solte o ar ao subir. Puxe o ar na descida.',
      ['Jogar o tronco para trás para subir o peso.', 'Subir rápido e deixar o peso cair na descida.'])}));

  /* Crucifixo inverso, tronco inclinado */
  {
    const base = {pelve: [0, 0.86, -0.15], corpo: [62, 0, 0], cabeca: -34, pes: [0.15, 0.08, 0.02], peAbre: 10, joelhoPolo: [0, 0.1, 0],
      braco: {ombro: [62, 8, 0], cotovelo: 18}, rotMao: 90};
    lista.push(exercicio({id: 'crucifixo-inverso', nome: 'Crucifixo inverso',
      equipamentos: [{id: 'halter', tipo: 'halter', peso: 'leve'}],
      musculos: {principal: ['deltoide_posterior'], auxiliar: ['costas_media', 'trapezio']},
      cena: {alvo: [0, 0.95, 0], dist: 3.2},
      base, quadros: [{braco: {ombro: [62, 8, 0], cotovelo: 18}}, {braco: {ombro: [62, 84, 0], cotovelo: 18}}], fases: fasesPuxar(0.3),
      texto: texto('Em pé, joelhos levemente flexionados, tronco inclinado à frente com a coluna neutra e halteres pendurados.',
        ['Mantenha o tronco parado e os cotovelos levemente flexionados.', 'Abra os braços pelas laterais até a linha dos ombros, juntando as escápulas.',
         'Desça devagar até os halteres se encontrarem embaixo.'],
        'Solte o ar ao abrir. Puxe o ar na volta.',
        ['Levantar o tronco a cada repetição.', 'Dobrar os cotovelos e transformar em remada.'])}));
  }

  /* Face pull na polia alta com corda */
  {
    const base = {pelve: [0, 0.94, -0.04], corpo: [-6, 0, 0], ...EM_PE, pes: [0.13, 0.08, -0.04], maos: {alvo: [0.1, 1.5, 0.62], polo: [1, -0.4, 0]}, rotMao: 90};
    const r = res(completa(base)), s = S(r);
    const longe = [0.07, s[1] + 0.08, s[2] + 0.57], perto = [0.2, s[1] + 0.2, s[2] + 0.16];
    lista.push(exercicio({id: 'face-pull', nome: 'Face pull',
      equipamentos: [...torre(0, 1.25, 2.3), {id: 'cabo', tipo: 'cabo', de: [0, s[1] + 0.2, 1.18], para: 'M', pegador: 'corda'}],
      musculos: {principal: ['deltoide_posterior'], auxiliar: ['costas_media', 'trapezio', 'biceps']},
      cena: {alvo: [0, 1.25, 0.4], dist: 3.4, vista: 'lado'},
      base, quadros: [{maos: {alvo: longe, polo: [1, -0.4, 0]}}, {maos: {alvo: perto, polo: [1, 0.15, -0.5]}}], fases: fasesPuxar(),
      texto: texto('Em pé de frente para a polia na altura do rosto, segurando a corda com as palmas viradas uma para a outra.',
        ['Abra o peito e trave o abdômen.', 'Puxe a corda em direção ao rosto, abrindo as mãos e mantendo os cotovelos altos.',
         'Volte devagar até estender os braços.'],
        'Solte o ar ao puxar. Puxe o ar na volta.',
        ['Puxar com os cotovelos baixos, como uma remada.', 'Jogar o corpo para trás para mover o peso.'])}));
  }

  /* Encolhimento com halteres */
  lista.push(exercicio({id: 'encolhimento', nome: 'Encolhimento',
    equipamentos: [{id: 'halter', tipo: 'halter', peso: 'pesado'}],
    musculos: {principal: ['trapezio'], auxiliar: ['antebraco']},
    cena: {alvo: [0, 1.2, 0], dist: 2.8, vista: 'frente'},
    base: HALTER_PE({braco: {ombro: [0, 9], cotovelo: 4}, rotMao: 90}),
    quadros: [{escapula: [0, 0]}, {escapula: [0.055, -0.005]}], fases: fasesSubida(0.6, 0.3),
    texto: texto('Em pé, halteres ao lado do corpo, braços estendidos e ombros relaxados.',
      ['Mantenha os braços estendidos e o pescoço neutro.', 'Suba os ombros em direção às orelhas, sem girá-los.',
       'Segure um instante no alto e desça devagar.'],
      'Solte o ar ao subir. Puxe o ar na descida.',
      ['Girar os ombros para a frente ou para trás.', 'Dobrar os cotovelos para ajudar.'])}));
  return lista;
}
void levar; void naSuperficie; void caixa;
