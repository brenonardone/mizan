import {exercicio, completa, res, levar, baixo, naSuperficie, rolo, bancoReto, assentoSob, torre, caixa, cil,
  fasesPuxar, fasesSubida, texto, vec} from './base.mjs';
const {add, mul, sub} = vec;
const meio = (a, b) => mul(add(a, b), 0.5);
const S = r => meio(r.pts.Se, r.pts.Sd);

export default function costas(){
  const lista = [];

  /* Barra fixa */
  {
    const bar = [0, 2.3, 0.1];
    const base = {corpo: [-4, 0, 0], pes: null, perna: {quadril: [18, 6], joelho: 75, tornozelo: 10}, maos: {alvo: [0.4, bar[1], bar[2]], polo: [0.7, -1, 0.3]}, cabeca: 4};
    const baixoP = levar(completa(base), 'S', [0, bar[1] - 0.552, bar[2] - 0.03]);
    const cimaP = levar(completa({...base, corpo: [-14, 0, 0], cabeca: -6}), 'S', [0, bar[1] - 0.2, bar[2] - 0.12]);
    lista.push(exercicio({id: 'barra-fixa', nome: 'Barra fixa',
      equipamentos: [cil([-0.7, bar[1], bar[2]], [0.7, bar[1], bar[2]], 0.017, 'metal', {id: 'barra-fixa', pega: true}),
        caixa([0.7, 1.17, bar[2]], [0.06, 2.34, 0.06], 'metal', {par: true}), caixa([0.7, 0.015, bar[2]], [0.08, 0.03, 0.6], 'metal', {par: true})],
      musculos: {principal: ['dorsal'], auxiliar: ['biceps', 'costas_media', 'deltoide_posterior', 'antebraco']},
      cena: {alvo: [0, 1.55, 0], dist: 3.8}, contato: {pes: 'livre'},
      base, quadros: [{pelve: baixoP.pelve, corpo: baixoP.corpo, cabeca: 4}, {pelve: cimaP.pelve, corpo: cimaP.corpo, cabeca: -6}], fases: fasesPuxar(0.3),
      texto: texto('Pendurado na barra com as mãos um pouco além da largura dos ombros, palmas para a frente e braços estendidos.',
        ['Puxe os ombros para baixo e para trás antes de dobrar os braços.', 'Suba levando os cotovelos em direção ao quadril até o queixo passar da barra.',
         'Desça com controle até estender os braços.'],
        'Solte o ar ao subir. Puxe o ar na descida.',
        ['Balançar o corpo e as pernas para ganhar impulso.', 'Subir só até a metade, sem passar o queixo da barra.'])}));
  }

  /* Puxada frontal */
  {
    const base = {pelve: [0, 0.6, 0], corpo: [-10, 0, 0], pes: [0.17, 0.08, 0.46], peAbre: 10, joelhoPolo: [0, 0.6, 1],
      barra: {modo: 'maos', modelo: 'puxador'}, maos: {alvo: [0.42, 1.86, 0.12], polo: [0.6, -1, -0.3]}};
    const r = res(completa(base));
    const peito = naSuperficie(r, 'torax', 0.92, 0.115 + 0.06), s0 = r.pts.Se;
    const topo = [0.42, s0[1] + Math.sqrt(0.585 ** 2 - 0.24 ** 2 - 0.1 ** 2), s0[2] + 0.1];
    lista.push(exercicio({id: 'puxada-frente', nome: 'Puxada frontal',
      equipamentos: [...assentoSob(r, {id: 'assento'}), rolo(r, 'coxa', 0.8, 1, {id: 'rolo', forma: 0.078}),
        caixa([0, 1.2, -0.42], [0.12, 2.4, 0.12]), caixa([0, 2.38, -0.15], [0.1, 0.08, 0.6]), caixa([0, 0.015, -0.2], [0.6, 0.03, 0.9]),
        {id: 'cabo', tipo: 'cabo', de: [0, 2.36, s0[2] + 0.1], para: 'M', pegador: 'nenhum'}],
      musculos: {principal: ['dorsal'], auxiliar: ['biceps', 'costas_media', 'deltoide_posterior']},
      cena: {alvo: [0, 1.25, 0.05], dist: 3.6}, contato: {apoio: {assento: ['pelve']}, toque: {rolo: ['coxa']}},
      base, quadros: [{maos: {alvo: topo, polo: [0.6, -1, -0.3]}}, {maos: {alvo: [0.42, peito[1] + 0.02, peito[2]], polo: [0.6, -1, -0.5]}}],
      fases: fasesPuxar(),
      texto: texto('Sentado com as coxas presas no apoio, mãos na barra um pouco além dos ombros e tronco levemente inclinado para trás.',
        ['Abra o peito e puxe os ombros para baixo.', 'Traga a barra até a parte alta do peito, levando os cotovelos em direção ao quadril.',
         'Volte devagar até estender os braços, sem soltar os ombros.'],
        'Solte o ar ao puxar. Puxe o ar na volta.',
        ['Puxar a barra atrás da nuca.', 'Jogar o tronco para trás para mover o peso.'])}));
  }

  /* Remada curvada */
  {
    const base = {pelve: [0, 0.86, -0.13], corpo: [50, 0, 0], cabeca: -30, pes: [0.15, 0.08, 0.02], peAbre: 10, joelhoPolo: [0, 0.1, 0],
      maos: {barra: 0.3, polo: [0.3, -0.5, -1]}};
    const r = res(completa(base));
    const s = S(r), embaixo = [0, s[1] - 0.578, s[2] + 0.03];
    const cima = naSuperficie(r, 'abdomen', 0.75, 0.105 + 0.035);
    lista.push(exercicio({id: 'remada-curvada', nome: 'Remada curvada',
      equipamentos: [{tipo: 'barra', modelo: 'olimpica'}],
      musculos: {principal: ['dorsal', 'costas_media'], auxiliar: ['trapezio', 'deltoide_posterior', 'biceps', 'lombar']},
      cena: {alvo: [0, 0.8, 0], dist: 3.2, vista: 'lado'}, contato: {barraToque: ['coxa']},
      base, quadros: [{barra: {modo: 'livre', pos: embaixo}}, {barra: {modo: 'livre', pos: [0, cima[1] - 0.02, cima[2]]}}], fases: fasesPuxar(),
      texto: texto('Em pé, joelhos levemente flexionados, tronco inclinado à frente com a coluna neutra e a barra pendurada na frente das pernas.',
        ['Trave o abdômen e mantenha as costas retas.', 'Puxe a barra em direção ao umbigo, levando os cotovelos para trás.',
         'Desça a barra devagar até estender os braços.'],
        'Solte o ar ao puxar. Puxe o ar na descida.',
        ['Arredondar a coluna durante a puxada.', 'Levantar o tronco a cada repetição para ajudar.'])}));
  }

  /* Remada unilateral com halter: mão e joelho esquerdos no banco */
  {
    const base = {pelve: [0, 0.94, -0.2], corpo: [82, 0, 0], cabeca: -50, torcao: 0,
      pes: [0.17, 0.5, -0.62], peFrente: [0, -0.1, -1], peCima: [0, 1, 0], joelhoPolo: [0, -1.5, 2.2],
      pesD: [0.21, 0.08, -0.24], peFrenteD: [0, 0, 1], peCimaD: [0, 1, 0], joelhoPoloD: [0, 0.2, 1], peAbreD: 10,
      maos: {alvo: [0.22, 0.42, 0.36], polo: [0.4, 0, -1]}, maoDir: [0.1, 0, 1],
      maosD: {alvo: [0.22, 0.43, 0.32], polo: [0.2, -0.4, -1]}, maoDirD: null, maoEixoD: [0, 0, 1]};
    const r = res(completa(base));
    const sd = r.pts.Sd, cima = [0.27, sd[1] - 0.16, sd[2] - 0.3];
    lista.push(exercicio({id: 'remada-unilateral', nome: 'Remada unilateral',
      equipamentos: [...bancoReto({z: -0.12, comp: 1.2}).map(p => ({...p, c: [p.c[0] + 0.15, p.c[1], p.c[2]]})), {id: 'halter', tipo: 'halter', lado: 'd', peso: 'medio'}],
      musculos: {principal: ['dorsal'], auxiliar: ['costas_media', 'deltoide_posterior', 'biceps']},
      cena: {alvo: [0, 0.75, -0.05], dist: 3.1}, contato: {apoio: {banco: ['canela']}, toque: {banco: ['pe', 'mao', 'canela']}, pes: 'livre'},
      base, quadros: [{maosD: {alvo: [0.22, 0.43, 0.32], polo: [0.2, -0.4, -1]}}, {maosD: {alvo: cima, polo: [0.15, -0.6, -1]}}],
      fases: fasesPuxar(),
      texto: texto('Joelho e mão do mesmo lado apoiados no banco, outro pé no chão, tronco paralelo ao chão e halter pendurado.',
        ['Mantenha a coluna neutra e o abdômen firme.', 'Puxe o halter em direção ao quadril, com o cotovelo junto ao corpo.',
         'Desça devagar até estender o braço.'],
        'Solte o ar ao puxar. Puxe o ar na descida.',
        ['Girar o tronco para subir o halter.', 'Puxar com o braço em direção ao peito em vez do quadril.'])}));
  }

  /* Remada baixa na polia */
  {
    const base = {pelve: [0, 0.53, -0.1], corpo: [4, 0, 0], cabeca: -4, pes: [0.15, 0.24, 0.66], peFrente: [0, 1, 0.25], peCima: [0, 0.25, -1], joelhoPolo: [0, 1, 0],
      barra: {modo: 'maos', modelo: 'reta'}, maos: {alvo: [0.12, 0.86, 0.6], polo: [0.4, -1, -0.4]}, rotMao: 90};
    const r = res(completa(base));
    const barriga = naSuperficie(r, 'abdomen', 0.85, 0.105 + 0.07);
    const r12 = res(completa({...base, corpo: [12, 0, 0]})), s12 = r12.pts.Se, inicio = [0.12, s12[1] - 0.05, s12[2] + 0.56];
    const pe = r.segs.find(g => g.id === 'pe' && g.s === 1), nrm = vec.norm([0, -0.25, 1]);
    const placa = add(mul(add(pe.a, pe.b), 0.5), mul(nrm, 0.062));
    lista.push(exercicio({id: 'remada-baixa', nome: 'Remada baixa',
      equipamentos: [...assentoSob(r12, {id: 'assento', prof: 0.5}),
        caixa([0, placa[1], placa[2]], [0.5, 0.36, 0.04], 'metal', {id: 'apoio-pes', rot: [14, 0, 0]}),
        caixa([0, 0.6, 1.02], [0.14, 1.2, 0.14]), caixa([0, 0.015, 0.5], [0.6, 0.03, 1.3]),
        {id: 'cabo', tipo: 'cabo', de: [0, 0.86, 0.95], para: 'M', pegador: 'nenhum'}],
      musculos: {principal: ['dorsal', 'costas_media'], auxiliar: ['biceps', 'deltoide_posterior', 'trapezio']},
      cena: {alvo: [0, 0.65, 0.25], dist: 3.2, vista: 'lado'}, contato: {apoio: {assento: ['pelve'], 'apoio-pes': ['pe']}, pes: 'livre'},
      base, quadros: [{corpo: [12, 0, 0], maos: {alvo: inicio, polo: [0.4, -1, -0.4]}}, {corpo: [-4, 0, 0], maos: {alvo: [0.12, barriga[1] + 0.03, barriga[2] + 0.05], polo: [0.3, -1, -0.8]}}],
      fases: fasesPuxar(),
      texto: texto('Sentado com os pés no apoio, joelhos levemente flexionados, coluna ereta e braços estendidos segurando o puxador.',
        ['Abra o peito e mantenha o tronco quase parado.', 'Puxe o puxador até a barriga, levando os cotovelos para trás e juntando as escápulas.',
         'Volte devagar estendendo os braços.'],
        'Solte o ar ao puxar. Puxe o ar na volta.',
        ['Balançar o tronco para a frente e para trás.', 'Encolher os ombros em direção às orelhas.'])}));
  }

  /* Remada cavalinho (barra T) */
  {
    const base = {pelve: [0, 0.82, -0.2], corpo: [48, 0, 0], cabeca: -30, pes: [0.24, 0.08, -0.06], peAbre: 18, joelhoPolo: [0, 0.1, 0],
      maos: {alvo: [0.2, 0.3, 0.2], polo: [0.4, -0.6, -1]}, rotMao: 180};
    const r = res(completa(base));
    const s = S(r), embaixo = [0.2, s[1] - 0.555, s[2] + 0.06];
    const cima = naSuperficie(r, 'torax', 0.2, 0.115 + 0.08);
    lista.push(exercicio({id: 'remada-cavalinho', nome: 'Remada cavalinho',
      equipamentos: [{id: 'alavanca', tipo: 'alavanca', de: [0, 0.04, -1.25], para: 'M', anilha: 0.16, sobra: 0.14},
        caixa([0, 0.02, -1.25], [0.2, 0.04, 0.2])],
      musculos: {principal: ['dorsal', 'costas_media'], auxiliar: ['trapezio', 'deltoide_posterior', 'biceps', 'lombar']},
      cena: {alvo: [0, 0.75, -0.1], dist: 3.3, vista: 'lado'}, contato: {pes: 'chao'},
      base, quadros: [{maos: {alvo: embaixo, polo: [0.4, -0.6, -1]}}, {maos: {alvo: [0.2, cima[1] - 0.02, cima[2]], polo: [0.3, -0.7, -1]}}],
      fases: fasesPuxar(),
      texto: texto('Com a barra entre as pernas, joelhos flexionados, tronco inclinado com a coluna neutra e mãos no pegador.',
        ['Trave o abdômen e mantenha o peito aberto.', 'Puxe o pegador em direção ao peito, levando os cotovelos para trás.',
         'Desça devagar até estender os braços, sem perder a posição das costas.'],
        'Solte o ar ao puxar. Puxe o ar na descida.',
        ['Arredondar a lombar para alcançar o peso.', 'Usar o impulso das pernas para subir a barra.'])}));
  }

  /* Pulldown com braços estendidos */
  {
    const base = {pelve: [0, 0.93, -0.06], corpo: [24, 0, 0], cabeca: -12, pes: [0.13, 0.08, 0], peAbre: 8,
      barra: {modo: 'maos', modelo: 'polia'}, maos: {alvo: [0.3, 1.7, 0.4], polo: [0.4, 1, -0.5]}, rotMao: 180};
    const r = res(completa(base));
    const s = r.pts.Se, arco = g => [0.3, s[1] + 0.565 * Math.sin(g * Math.PI / 180), s[2] + 0.565 * Math.cos(g * Math.PI / 180)];
    lista.push(exercicio({id: 'pulldown', nome: 'Pulldown',
      equipamentos: [caixa([0, 1.15, 1.0], [0.14, 2.3, 0.14]), caixa([0, 0.015, 1.0], [0.5, 0.03, 0.5]),
        {id: 'cabo', tipo: 'cabo', de: [0, 2.2, 0.92], para: 'M', pegador: 'nenhum'}],
      musculos: {principal: ['dorsal'], auxiliar: ['triceps', 'deltoide_posterior', 'abdomen']},
      cena: {alvo: [0, 1.15, 0.2], dist: 3.4, vista: 'lado'},
      base, quadros: [{maos: {alvo: arco(55), polo: [0.4, 1, -0.5]}}, {maos: {alvo: arco(-62), polo: [0.4, 1, -0.6]}}],
      fases: fasesPuxar(),
      texto: texto('De frente para a polia alta, tronco um pouco inclinado, braços estendidos à frente segurando a barra.',
        ['Mantenha os cotovelos quase estendidos e travados.', 'Leve a barra em arco até a frente das coxas, usando as costas.',
         'Volte devagar até a barra passar da linha da cabeça.'],
        'Solte o ar ao descer a barra. Puxe o ar na volta.',
        ['Dobrar os cotovelos e transformar em tríceps.', 'Mexer o tronco para baixo a cada repetição.'])}));
  }

  /* Levantamento terra */
  {
    const pes = [0.12, 0.08, 0];
    const cimaP = completa({pelve: [0, 0.945, 0], corpo: [0, 0, 0], pes, peAbre: 10, maos: {barra: 0.32, polo: [0.3, -1, -0.2]}});
    const rc = res({...cimaP, barra: {modo: 'livre', pos: [0, 0.8, 0.1]}});
    const sc = S(rc), barTopo = [0, sc[1] - 0.55, Math.max(sc[2] + 0.05, 0.11)];
    const pose0 = completa({pelve: [0, 0.6, -0.27], corpo: [52, 0, 0], cabeca: -32, pes, peAbre: 10, joelhoPolo: [0.02, 0.2, 0], maos: {barra: 0.32, polo: [0.3, -1, -0.2]}});
    const baixoP = levar(pose0, 'S', [0, 0.225 + 0.57, 0.12], [1, 2]);
    const meioP = levar(completa({...pose0, pelve: [0, 0.78, -0.2], corpo: [38, 0, 0], cabeca: -20}), 'S', [0, 0.52 + 0.555, 0.12], [1, 2]);
    lista.push(exercicio({id: 'levantamento-terra', nome: 'Levantamento terra',
      equipamentos: [{tipo: 'barra', modelo: 'olimpica'}],
      musculos: {principal: ['gluteos', 'posterior', 'lombar'], auxiliar: ['quadriceps', 'trapezio', 'dorsal', 'antebraco']},
      cena: {alvo: [0, 0.75, 0], dist: 3.3, vista: 'lado'}, contato: {barraToque: ['canela', 'coxa', 'pelve']},
      base: {pes, peAbre: 10, joelhoPolo: [0.02, 0.2, 0], maos: {barra: 0.32, polo: [0.3, -1, -0.2]}},
      quadros: [{pelve: baixoP.pelve, corpo: baixoP.corpo, cabeca: -32, barra: {modo: 'livre', pos: [0, 0.225, 0.07]}},
                {pelve: meioP.pelve, corpo: meioP.corpo, cabeca: -20, barra: {modo: 'livre', pos: [0, 0.52, 0.1]}},
                {pelve: [0, 0.945, 0], corpo: [0, 0, 0], cabeca: 0, barra: {modo: 'livre', pos: barTopo}}],
      fases: [{nome: 'Subida', seq: [0, 1, 2], dur: 1.8, pausa: 0.4}, {nome: 'Descida', seq: [2, 1, 0], dur: 2.5, pausa: 0.3}],
      texto: texto('Barra no chão sobre o meio dos pés, pés na largura do quadril, mãos por fora das pernas e coluna neutra.',
        ['Puxe os ombros para trás e trave o abdômen antes de tirar a barra do chão.', 'Empurre o chão com as pernas e estenda o quadril, mantendo a barra junto ao corpo.',
         'No alto, fique ereto sem jogar o tronco para trás; desça pelo mesmo caminho.'],
        'Puxe o ar e trave o abdômen antes de subir. Solte o ar no alto.',
        ['Arredondar a coluna para tirar a barra do chão.', 'Deixar a barra se afastar das pernas.'])}));
  }
  return lista;
}
void cil; void sub; void baixo;
