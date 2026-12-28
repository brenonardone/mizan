import {exercicio, completa, res, levar, apoiar, baixo, naSuperficie, rolo, bancoReto, encostoSob, assentoSob, suporteSupino, torre, caixa, cil,
  fasesDescida, fasesEmpurrar, texto, vec, r2} from './base.mjs';
const {add, mul, sub, norm, len} = vec;

/* Deitado no banco reto, cabeça para -Z. */
export const DEITADO = {pelve: [0, 0.557, 0.3], corpo: [-90, 0, 0], lombar: 0, torax: 0, cabeca: 0,
  pes: [0.3, 0.08, 0.66], peAbre: 15, joelhoPolo: [0.2, 1, 0]};
const ombros = r => mul(add(r.pts.Se, r.pts.Sd), 0.5);
/* Barra (ou mãos) sobre os ombros com braços quase estendidos. */
export function sobreOmbros(r, pegada, alc = 0.594, dz = 0.02){
  const S = ombros(r), lat = pegada - 0.18;
  const n = norm(r.segs.find(g => g.id === 'torax').f); // para cima do peito
  const h = Math.sqrt(alc * alc - lat * lat - dz * dz);
  return add(add(S, mul(n, h)), [0, 0, dz]);
}
export function noPeito(r, t, extra = 0.014){
  return naSuperficie(r, 'torax', t, 0.115 + 0.04 + extra);
}

export const supinoBarra = ({id, nome, corpo = -90, pegada = 0.4, polo = [0.75, -0.55, -1], tPeito = 0.72, musc, txt, pelve = [0, 0.557, 0.3], pes = [0.3, 0.08, 0.66], banco}) => {
  const base = {...DEITADO, corpo: [corpo, 0, 0], pelve, pes, maos: {barra: pegada, polo}};
  const r = res(completa(base));
  const topo = sobreOmbros(r, pegada), fundo = noPeito(r, tPeito);
  const eq = banco ? banco(r) : bancoReto();
  return exercicio({id, nome, equipamentos: [{tipo: 'barra', modelo: 'olimpica'}, ...eq, ...suporteSupino(-0.5 + (corpo + 90) * -0.004, topo[1] - 0.06)],
    musculos: musc, cena: {alvo: [0, 0.62, 0.05], dist: 3, vista: 'lado'},
    contato: {apoio: {banco: ['torax', 'pelve']}},
    base, quadros: [{barra: {modo: 'livre', pos: topo}}, {barra: {modo: 'livre', pos: fundo}}], fases: fasesDescida(), texto: txt});
};

export default function peito(){
  const lista = [];
  lista.push(supinoBarra({id: 'supino-reto', nome: 'Supino reto',
    musc: {principal: ['peitoral'], auxiliar: ['deltoide_anterior', 'triceps']},
    txt: texto('Deitado no banco, olhos sob a barra, escápulas presas para trás e pés firmes no chão.',
      ['Tire a barra do suporte e leve-a sobre os ombros com os braços estendidos.',
       'Desça com controle até tocar a parte baixa do peito, cotovelos a cerca de 45° do tronco.',
       'Empurre a barra para cima e um pouco para trás, de volta sobre os ombros.'],
      'Puxe o ar na descida e segure no fundo. Solte o ar enquanto empurra.',
      ['Soltar as escápulas e deixar os ombros subirem do banco.', 'Abrir os cotovelos a 90° ou quicar a barra no peito.'])}));

  /* Inclinado: encosto a 30°, assento sob a pelve. */
  {
    const base = {...DEITADO, corpo: [-60, 0, 0], pelve: [0, 0.56, 0.3], pes: [0.3, 0.08, 0.78], maos: {barra: 0.4, polo: [0.75, -0.5, -1]}};
    const r = res(completa(base));
    const topo = sobreOmbros(r, 0.4), fundo = noPeito(r, 0.86);
    lista.push(exercicio({id: 'supino-inclinado', nome: 'Supino inclinado',
      equipamentos: [{tipo: 'barra', modelo: 'olimpica'}, encostoSob(r, {comp: 0.8, t: 0.55, id: 'banco'}), ...assentoSob(r, {id: 'assento'}),
        ...suporteSupino(r.pts.T[2] - 0.32, topo[1] - 0.06)],
      musculos: {principal: ['peitoral'], auxiliar: ['deltoide_anterior', 'triceps']},
      cena: {alvo: [0, 0.85, 0], dist: 3.1, vista: 'lado'}, contato: {apoio: {banco: ['torax'], assento: ['pelve']}},
      base, quadros: [{barra: {modo: 'livre', pos: topo}}, {barra: {modo: 'livre', pos: fundo}}], fases: fasesDescida(),
      texto: texto('Encosto entre 30° e 45°, costas e glúteos apoiados, escápulas presas e pés no chão.',
        ['Tire a barra e leve-a sobre a linha dos ombros.', 'Desça até a parte alta do peito, logo abaixo da clavícula.',
         'Empurre a barra para cima até estender os braços, sem tirar as costas do encosto.'],
        'Puxe o ar na descida. Solte o ar ao empurrar.',
        ['Levantar o quadril do banco para empurrar mais peso.', 'Descer a barra na barriga em vez da parte alta do peito.'])}));
  }

  /* Declinado: cabeça mais baixa, pernas presas nos rolos. */
  {
    const base = {...DEITADO, corpo: [-112, 0, 0], pelve: [0, 0.66, 0.28], pes: [0.12, 0.42, 0.66], peFrente: [0, -0.25, 1], joelhoPolo: [0, 1.5, 0],
      maos: {barra: 0.4, polo: [0.75, -0.55, -1]}};
    const r = res(completa(base));
    const topo = sobreOmbros(r, 0.4), fundo = noPeito(r, 0.62);
    const A = r.pts.Ae, K = r.pts.Ke;
    lista.push(exercicio({id: 'supino-declinado', nome: 'Supino declinado',
      equipamentos: [{tipo: 'barra', modelo: 'olimpica'}, encostoSob(r, {comp: 0.95, t: 0.45, id: 'banco'}),
        encostoSob(r, {de: 'pelve', comp: 0.42, t: 0.3, id: 'assento'}),
        rolo(r, 'canela', 0.88, 1, {id: 'rolo'}),
        caixa([0, (A[1] + 0.04) / 2, A[2] + 0.05], [0.06, A[1] + 0.04, 0.06]),
        caixa([0, (baixo(r, 'pelve') - 0.07) / 2, r.pts.P[2]], [0.08, baixo(r, 'pelve') - 0.07, 0.08]), caixa([0, 0.015, 0.2], [0.5, 0.03, 1.0]),
        ...suporteSupino(r.pts.T[2] - 0.3, topo[1] - 0.06)],
      musculos: {principal: ['peitoral'], auxiliar: ['deltoide_anterior', 'triceps']},
      cena: {alvo: [0, 0.6, 0.05], dist: 3.1, vista: 'lado'}, contato: {apoio: {banco: ['torax'], rolo: ['canela']}, toque: {rolo: ['canela', 'pe']}, pes: 'livre'},
      base, quadros: [{barra: {modo: 'livre', pos: topo}}, {barra: {modo: 'livre', pos: fundo}}], fases: fasesDescida(),
      texto: texto('Deitado no banco declinado, pernas presas nos rolos, escápulas presas e cabeça apoiada.',
        ['Tire a barra e leve-a sobre os ombros com os braços estendidos.', 'Desça até a parte baixa do peito, cotovelos a cerca de 45°.',
         'Empurre de volta até estender os braços.'],
        'Puxe o ar na descida. Solte o ar ao empurrar.',
        ['Descer rápido demais e perder o controle da barra.', 'Abrir os cotovelos a 90°, sobrecarregando o ombro.'])}));
  }

  /* Supino com halteres */
  {
    const base = {...DEITADO, maos: {alvo: [0.2, 1, 0], polo: [0.75, -0.55, -1]}, maoEixo: [1, 0, 0]};
    const r = res(completa(base));
    const S = r.pts.Se;
    const topo = [0.2, S[1] + Math.sqrt(0.59 ** 2 - 0.02 ** 2 - 0.02 ** 2), S[2] + 0.02];
    const fundo = [0.36, 0.72, S[2] + 0.1];
    lista.push(exercicio({id: 'supino-halteres', nome: 'Supino com halteres',
      equipamentos: [...bancoReto(), {id: 'halter', tipo: 'halter', peso: 'medio'}],
      musculos: {principal: ['peitoral'], auxiliar: ['deltoide_anterior', 'triceps']},
      cena: {alvo: [0, 0.65, 0.05], dist: 3, vista: 'lado'}, contato: {apoio: {banco: ['torax', 'pelve']}},
      base, quadros: [{maos: {alvo: topo, polo: [0.75, -0.55, -1]}}, {maos: {alvo: fundo, polo: [0.75, -0.6, -1]}}], fases: fasesDescida(),
      texto: texto('Deitado no banco com um halter em cada mão, braços estendidos sobre o peito e escápulas presas.',
        ['Desça os halteres para os lados do peito, cotovelos a cerca de 45° do tronco.', 'Pare quando os halteres chegarem à altura do peito.',
         'Empurre para cima, aproximando os halteres no alto sem bater um no outro.'],
        'Puxe o ar na descida. Solte o ar ao empurrar.',
        ['Descer os halteres longe do corpo, na linha do pescoço.', 'Perder a estabilidade e deixar os punhos dobrarem para trás.'])}));
  }

  /* Crucifixo: arco com cotovelos levemente flexionados. */
  {
    const base = {...DEITADO, maos: {alvo: [0.2, 1, 0], polo: [0.2, -0.3, -1]}, maoEixo: [0, 0, 1]};
    const r = res(completa(base));
    const S = r.pts.Se;
    const topo = [0.13, S[1] + 0.565, S[2] + 0.03], fundo = [0.7, S[1] + 0.05, S[2] + 0.05];
    lista.push(exercicio({id: 'crucifixo', nome: 'Crucifixo',
      equipamentos: [...bancoReto(), {id: 'halter', tipo: 'halter', peso: 'leve'}],
      musculos: {principal: ['peitoral'], auxiliar: ['deltoide_anterior']},
      cena: {alvo: [0, 0.7, 0.05], dist: 3}, contato: {apoio: {banco: ['torax', 'pelve']}},
      base, quadros: [{maos: {alvo: topo, polo: [0.3, -0.2, -1]}}, {maos: {alvo: fundo, polo: [0.15, -0.1, -1]}}], fases: fasesDescida(),
      texto: texto('Deitado no banco, halteres acima do peito com as palmas voltadas uma para a outra.',
        ['Mantenha os cotovelos levemente flexionados durante todo o movimento.', 'Abra os braços em arco até sentir o peito alongar, na altura dos ombros.',
         'Feche o arco trazendo os halteres de volta sobre o peito.'],
        'Puxe o ar ao abrir. Solte o ar ao fechar.',
        ['Estender totalmente os cotovelos, forçando a articulação.', 'Descer os braços abaixo da linha do banco.'])}));
  }

  /* Peck deck: sentado, antebraços nos apoios, cotovelos na altura dos ombros. */
  {
    const base = {pelve: [0, 0.6, 0], corpo: [-6, 0, 0], pes: [0.16, 0.08, 0.42], peAbre: 10};
    const r0 = res(completa(base));
    const S = r0.pts.Se;
    const quadro = th => {
      const d = [Math.cos(th * Math.PI / 180), 0, Math.sin(th * Math.PI / 180)];
      const E = add(S, mul(d, 0.29)), M = add(E, [0, 0.31, 0]);
      const t = [-Math.sin(th * Math.PI / 180), 0, Math.cos(th * Math.PI / 180)];
      const pad = add(add(E, [0, 0.2, 0]), mul(t, 0.078));
      return {maos: {alvo: M, poloMundo: sub(E, mul(add(S, M), 0.5))}, eq: {apoio: {c: pad, rot: [0, -90 - th, 0]}}};
    };
    const assento = assentoSob(r0, {id: 'assento', dz: 0.05});
    const encosto = encostoSob(r0, {comp: 0.62, t: 0.6, id: 'encosto'});
    lista.push(exercicio({id: 'peck-deck', nome: 'Peck deck',
      equipamentos: [...assento, encosto, caixa([0, 0.8, r0.pts.P[2] - 0.32], [0.1, 1.6, 0.1]),
        caixa([0, 1.62, r0.pts.P[2] - 0.32], [1.0, 0.06, 0.08]),
        {id: 'apoio', tipo: 'caixa', c: [0.4, 1.5, 0.1], tam: [0.05, 0.3, 0.12], rot: [0, -90, 0], mat: 'estofado', par: true}],
      musculos: {principal: ['peitoral'], auxiliar: ['deltoide_anterior']},
      cena: {alvo: [0, 1.0, 0], dist: 3}, contato: {apoio: {assento: ['pelve'], encosto: ['torax']}, toque: {apoio: ['antebraco', 'mao']}},
      base, quadros: [quadro(-8), quadro(98)], fases: fasesEmpurrar(),
      texto: texto('Sentado com as costas no encosto, cotovelos na altura dos ombros e antebraços nos apoios.',
        ['Mantenha os cotovelos levemente flexionados e o peito aberto.', 'Feche os braços à frente do corpo, empurrando os apoios com os antebraços.',
         'Volte devagar até sentir o peito alongar, sem passar da linha dos ombros.'],
        'Solte o ar ao fechar. Puxe o ar ao abrir.',
        ['Tirar as costas do encosto para ajudar no movimento.', 'Deixar o peso voltar rápido e bater no fim do curso.'])}));
  }

  /* Crossover: polias altas, braços descem em arco à frente do quadril. */
  {
    const base = {pelve: [0, 0.94, 0], corpo: [12, 0, 0], pes: [0.15, 0.08, 0], peAbre: 8, maos: {alvo: [0.7, 1.55, 0], polo: [0.8, 0.2, -0.7]}, maoEixo: [0, 0.3, 1]};
    lista.push(exercicio({id: 'crossover', nome: 'Crossover',
      equipamentos: [...torre(1.06, -0.25, 2.2).map(p => ({...p, par: true})), {id: 'cabo', tipo: 'cabo', de: [1.0, 1.95, -0.25], para: 'Me', pegador: 'alca', par: true}],
      musculos: {principal: ['peitoral'], auxiliar: ['deltoide_anterior']},
      cena: {alvo: [0, 1.1, 0], dist: 3.4},
      base, quadros: [{maos: {alvo: [0.7, 1.55, 0.02], polo: [0.8, 0.25, -0.7]}}, {maos: {alvo: [0.1, 1.08, 0.42], polo: [0.8, 0.1, -0.8]}}], fases: fasesEmpurrar(),
      texto: texto('Entre as polias altas, uma alça em cada mão, tronco um pouco inclinado à frente e abdômen firme.',
        ['Mantenha os cotovelos levemente flexionados.', 'Traga as mãos em arco para baixo e para a frente, até se encontrarem na frente do quadril.',
         'Volte devagar até os braços ficarem na linha dos ombros.'],
        'Solte o ar ao fechar. Puxe o ar ao abrir.',
        ['Dobrar e esticar os cotovelos, virando um supino.', 'Deixar os ombros subirem e o tronco balançar.'])}));
  }

  /* Flexão: corpo em linha reta apoiado nas mãos e nas pontas dos pés. */
  {
    const prancha = (alvoSy, hz) => {
      let melhor = null;
      for (let th = 40; th <= 89; th += 0.25) {
        let p = completa({pelve: [0, 0.4, 0], corpo: [th, 0, 0], lombar: 0, torax: 0, cabeca: -6, pes: null, perna: {quadril: [0, 4], joelho: 0, tornozelo: 0},
          maos: {alvo: [0.26, -0.008, hz], polo: [0.4, 0, -1]}, maoDir: [0.1, 0, 1]});
        p = apoiar(p, 'pe', 0);
        const r = res(p), toe = r.segs.find(g => g.id === 'pe').b;
        p = {...p, pelve: add(p.pelve, [0, 0, -0.75 - toe[2]])};
        const r2_ = res(p), Sy = r2_.pts.Se[1];
        if (!melhor || Math.abs(Sy - alvoSy) < melhor.e) melhor = {e: Math.abs(Sy - alvoSy), p, r: r2_};
      }
      return melhor;
    };
    const cima = prancha(0.55, 0), hz = cima.r.pts.Se[2] + 0.02;
    const topo = prancha(0.55, hz), fundo = prancha(0.26, hz);
    const q = m => ({pelve: m.p.pelve, corpo: m.p.corpo, maos: {alvo: [0.26, -0.008, hz], polo: [0.4, 0, -1]}});
    lista.push(exercicio({id: 'flexao', nome: 'Flexão de braço',
      musculos: {principal: ['peitoral'], auxiliar: ['triceps', 'deltoide_anterior', 'abdomen']},
      cena: {alvo: [0, 0.3, -0.12], dist: 3.2, vista: 'lado'}, contato: {chao: ['mao', 'pe'], pes: 'livre'},
      base: {lombar: 0, torax: 0, cabeca: -6, pes: null, perna: {quadril: [0, 4], joelho: 0, tornozelo: 0}, maoDir: [0.1, 0, 1]},
      quadros: [q(topo), q(fundo)], fases: fasesDescida(0.2, 0.4),
      texto: texto('Mãos no chão um pouco além da largura dos ombros, corpo em linha reta da cabeça aos calcanhares.',
        ['Contraia o abdômen e os glúteos para manter o corpo alinhado.', 'Desça dobrando os cotovelos até o peito ficar perto do chão.',
         'Empurre o chão e volte estendendo os braços, sem quebrar a linha do corpo.'],
        'Puxe o ar na descida. Solte o ar ao subir.',
        ['Deixar o quadril cair ou subir demais.', 'Abrir os cotovelos a 90° do tronco.'])}));
  }
  return lista;
}
void r2; void len; void levar; void cil;
