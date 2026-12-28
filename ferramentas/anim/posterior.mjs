import {exercicio, completa, res, levar, baixo, naSuperficie, rolo, encostoSob, assentoSob, bancoReto, torre, caixa,
  fasesDescida, fasesSubida, fasesPuxar, texto, vec} from './base.mjs';
const {add, mul} = vec;
const S = r => mul(add(r.pts.Se, r.pts.Sd), 0.5);

const CURVA = [{nome: 'Flexão', seq: [0, 1, 2, 3], dur: 1.5, pausa: 0.4}, {nome: 'Volta', seq: [3, 2, 1, 0], dur: 2.5, pausa: 0.3}];

export default function posterior(){
  const lista = [];

  /* Terra romeno e stiff: quadril para trás, barra rente às pernas */
  const dobradica = ({id, nome, joelho, corpoFim, pelveFim, musc, txt}) => {
    const pes = [0.12, 0.08, 0];
    const base = {pes, peAbre: 6, joelhoPolo: [0.02, 0.2, 0], maos: {barra: 0.24, polo: [0.3, -1, -0.2]}, cabeca: 0};
    const cima = completa({...base, pelve: [0, 0.94, 0], corpo: [0, 0, 0]});
    const rc = res({...cima, barra: {modo: 'livre', pos: [0, 0.8, 0.1]}}), sc = S(rc);
    const fim = completa({...base, pelve: pelveFim, corpo: [corpoFim, 0, 0], cabeca: -corpoFim * 0.15, joelhoPolo: [0.02, 0.2, 0]});
    const barraPara = pose => {
      const r = res({...pose, barra: {modo: 'livre', pos: [0, 0.3, 0.1]}}), s = S(r);
      const pernaZ = Math.max(naSuperficie(r, 'canela', 0.3, 0.085)[2], naSuperficie(r, 'coxa', 0.6, 0.105)[2]);
      const z = Math.max(pernaZ, s[2] - 0.05);
      return [0, s[1] - Math.sqrt(Math.max(0.09, 0.552 ** 2 - (z - s[2]) ** 2 - 0.06 ** 2)), z];
    };
    const meio = completa({...base, pelve: mul(add(cima.pelve, fim.pelve), 0.5), corpo: [corpoFim / 2, 0, 0], cabeca: -corpoFim * 0.08});
    return exercicio({id, nome, equipamentos: [{tipo: 'barra', modelo: 'olimpica'}], musculos: musc,
      cena: {alvo: [0, 0.75, 0], dist: 3.2, vista: 'lado'}, contato: {barraToque: ['canela', 'coxa', 'pelve']},
      base, quadros: [{pelve: [0, 0.94, 0], corpo: [0, 0, 0], cabeca: 0, barra: {modo: 'livre', pos: [0, sc[1] - 0.55, Math.max(sc[2] + 0.05, 0.11)]}},
        {pelve: meio.pelve, corpo: meio.corpo, cabeca: meio.cabeca, barra: {modo: 'livre', pos: barraPara(meio)}},
        {pelve: fim.pelve, corpo: fim.corpo, cabeca: fim.cabeca, barra: {modo: 'livre', pos: barraPara(fim)}}],
      fases: [{nome: 'Descida', seq: [0, 1, 2], dur: 2.5, pausa: 0.3}, {nome: 'Subida', seq: [2, 1, 0], dur: 1.5, pausa: 0.4}], texto: txt});
  };
  lista.push(dobradica({id: 'terra-romeno', nome: 'Terra romeno', joelho: [0, 0], corpoFim: 62, pelveFim: [0, 0.86, -0.17],
    musc: {principal: ['posterior', 'gluteos'], auxiliar: ['lombar', 'trapezio', 'antebraco']},
    txt: texto('Em pé com a barra na frente das coxas, pés na largura do quadril e joelhos levemente flexionados.',
      ['Leve o quadril para trás mantendo a coluna neutra e a barra junto às pernas.', 'Desça até sentir alongar o posterior, por volta do meio da canela.',
       'Empurre o quadril para a frente e volte a ficar ereto.'],
      'Puxe o ar na descida. Solte o ar na subida.',
      ['Arredondar a coluna para descer mais.', 'Deixar a barra se afastar das pernas.'])}));
  lista.push(dobradica({id: 'stiff', nome: 'Stiff', joelho: [0, 0], corpoFim: 74, pelveFim: [0, 0.9, -0.12],
    musc: {principal: ['posterior'], auxiliar: ['gluteos', 'lombar']},
    txt: texto('Em pé com a barra na frente das coxas, pés na largura do quadril e joelhos quase estendidos.',
      ['Mantenha os joelhos quase retos e a coluna neutra.', 'Incline o tronco levando o quadril para trás, com a barra rente às pernas.',
       'Suba contraindo glúteos e posterior até ficar ereto.'],
      'Puxe o ar na descida. Solte o ar na subida.',
      ['Arredondar a lombar no fundo.', 'Dobrar os joelhos e transformar em agachamento.'])}));

  /* Mesa flexora: deitado de bruços, rolo atrás do tornozelo */
  {
    const base = {pelve: [0, 0.62, 0.1], corpo: [90, 0, 0], cabeca: -60, pes: null, braco: {ombro: [118, 24], cotovelo: 96}, rotMao: 90};
    const q = j => {
      const p = {perna: {quadril: [-4, 3], joelho: j, tornozelo: -20}};
      const r = res(completa({...base, ...p}));
      const c = rolo(r, 'canela', 0.86, -1, {id: 'rolo'});
      return {p, r, c};
    };
    const qs = [4, 40, 80, 118].map(q), a = qs[0];
    const yb = baixo(a.r, 'pelve');
    lista.push(exercicio({id: 'mesa-flexora', nome: 'Mesa flexora',
      equipamentos: [caixa([0, yb - 0.03, 0.05], [0.36, 0.06, 1.25], 'estofado', {id: 'banco'}),
        caixa([0, (yb - 0.06) / 2, 0.05], [0.1, yb - 0.06, 0.1]), caixa([0, 0.015, 0.05], [0.5, 0.03, 0.9]), a.c],
      musculos: {principal: ['posterior'], auxiliar: ['panturrilha', 'gluteos']},
      cena: {alvo: [0, 0.7, 0.2], dist: 3.2, vista: 'lado'}, contato: {apoio: {banco: ['pelve', 'torax']}, toque: {rolo: ['canela', 'pe'], banco: ['coxa', 'braco', 'antebraco', 'mao']}},
      base, quadros: qs.map(x => ({perna: x.p.perna, eq: {rolo: {a: x.c.a, b: x.c.b}}})), fases: CURVA,
      texto: texto('Deitado de bruços, joelhos logo após a ponta do banco e rolo apoiado atrás dos tornozelos.',
        ['Segure as alças e mantenha o quadril colado no banco.', 'Dobre os joelhos trazendo o rolo em direção aos glúteos.',
         'Desça devagar até quase estender as pernas.'],
        'Solte o ar ao subir. Puxe o ar na descida.',
        ['Levantar o quadril do banco.', 'Descer rápido e deixar o peso bater.'])}));
  }

  /* Cadeira flexora: sentado, rolo atrás do tornozelo */
  {
    const base = {pelve: [0, 0.58, 0], corpo: [-12, 0, 0], cabeca: 8, pes: null, braco: {ombro: [10, 22], cotovelo: 30}};
    const q = j => {
      const p = {perna: {quadril: [84, 3], joelho: j, tornozelo: 0}};
      const r = res(completa({...base, ...p}));
      return {p, r, c: rolo(r, 'canela', 0.86, -1, {id: 'rolo'}), t: rolo(r, 'coxa', 0.75, 1, {id: 'trava', forma: 0.078})};
    };
    const qs = [6, 38, 70, 100].map(q), a = qs[0];
    lista.push(exercicio({id: 'cadeira-flexora', nome: 'Cadeira flexora',
      equipamentos: [...assentoSob(a.r, {id: 'assento', prof: 0.46, dz: 0.12}), encostoSob(a.r, {comp: 0.6, t: 0.5, id: 'encosto'}), a.c, a.t],
      musculos: {principal: ['posterior'], auxiliar: ['panturrilha']},
      cena: {alvo: [0, 0.7, 0.15], dist: 3, vista: 'lado'}, contato: {apoio: {assento: ['pelve'], encosto: ['torax']}, toque: {rolo: ['canela', 'pe'], trava: ['coxa']}},
      base, quadros: qs.map(x => ({perna: x.p.perna, eq: {rolo: {a: x.c.a, b: x.c.b}}})), fases: CURVA,
      texto: texto('Sentado com as costas no encosto, coxas presas pela trava e rolo atrás dos tornozelos.',
        ['Alinhe os joelhos ao eixo da máquina e segure as alças.', 'Dobre os joelhos levando o rolo para baixo e para trás.',
         'Volte devagar até quase estender as pernas.'],
        'Solte o ar ao flexionar. Puxe o ar na volta.',
        ['Tirar o quadril do banco.', 'Voltar rápido, sem controle.'])}));
  }

  /* Elevação pélvica: costas no banco, barra sobre o quadril */
  {
    const base = {corpo: [-90, 0, 0], cabeca: 30, pes: [0.18, 0.08, 0.55], peAbre: 10, joelhoPolo: [0.1, 1, 0],
      barra: {modo: 'livre', pos: [0, 0.6, 0.3]}, maos: {barra: 0.34, polo: [0.4, 0.4, -1]}};
    const banco = 0.42;
    const q = (corpo, py) => {
      const pose = completa({...base, corpo: [corpo, 0, 0], pelve: [0, py, 0.3]});
      const r = res(pose);
      const omb = S(r), dz = -0.1 - omb[2];
      const p2 = {...pose, pelve: add(pose.pelve, [0, banco + 0.115 + 0.01 - omb[1], dz])};
      const r2 = res(p2);
      const bar = naSuperficie(r2, 'pelve', 0.55, 0.12 + 0.03);
      return {pelve: p2.pelve, corpo: p2.corpo, barra: {modo: 'livre', pos: [0, bar[1], bar[2]]}};
    };
    lista.push(exercicio({id: 'elevacao-pelvica', nome: 'Elevação pélvica',
      equipamentos: [caixa([0, banco - 0.03, -0.25], [1.1, 0.06, 0.3], 'estofado', {id: 'banco'}), caixa([0, (banco - 0.06) / 2, -0.25], [0.9, banco - 0.06, 0.2]),
        {tipo: 'barra', modelo: 'olimpica'}],
      musculos: {principal: ['gluteos'], auxiliar: ['posterior', 'quadriceps', 'lombar']},
      cena: {alvo: [0, 0.45, 0.2], dist: 3.2, vista: 'lado'}, contato: {toque: {banco: ['torax', 'braco']}, barraToque: ['pelve', 'coxa', 'abdomen']},
      base, quadros: [q(-58, 0.3), q(-92, 0.5)], fases: fasesSubida(0.6, 0.3),
      texto: texto('Parte alta das costas apoiada no banco, pés firmes no chão e barra acolchoada sobre o quadril.',
        ['Trave o abdômen e mantenha o queixo levemente baixo.', 'Empurre o quadril para cima até o tronco ficar alinhado com as coxas.',
         'Contraia os glúteos no alto e desça devagar.'],
        'Solte o ar ao subir. Puxe o ar na descida.',
        ['Arquear a lombar no alto em vez de usar os glúteos.', 'Pés longe demais, tirando o trabalho dos glúteos.'])}));
  }

  /* Coice na polia: tornozeleira, perna estendendo para trás */
  {
    const base = {pelve: [0, 0.93, 0.02], corpo: [22, 0, 0], cabeca: -10, pes: [0.12, 0.08, 0.08], peAbre: 4, joelhoPolo: [0, 0.3, 1],
      pesD: null, braco: {ombro: [52, 12], cotovelo: 20}};
    lista.push(exercicio({id: 'coice-polia', nome: 'Coice na polia',
      equipamentos: [...torre(0, 0.62, 2.2), caixa([0.25, 1.15, 0.6], [0.04, 0.04, 0.12], 'metal', {par: true, id: 'pegador'}),
        {id: 'cabo', tipo: 'cabo', de: [-0.14, 0.12, 0.56], para: 'Ad', pegador: 'tornozeleira'}],
      musculos: {principal: ['gluteos'], auxiliar: ['posterior', 'lombar']},
      cena: {alvo: [0, 0.8, 0.15], dist: 3.2, vista: 'lado'},
      base, quadros: [{pernaD: {quadril: [14, 2], joelho: 40, tornozelo: 0}}, {pernaD: {quadril: [-30, 2], joelho: 6, tornozelo: 0}}],
      fases: fasesPuxar(0.4).map(f => ({...f, nome: f.nome === 'Puxada' ? 'Extensão' : 'Volta'})),
      texto: texto('De frente para a polia baixa, tornozeleira no tornozelo, tronco levemente inclinado e mãos na estrutura.',
        ['Trave o abdômen e mantenha o quadril parado.', 'Leve a perna para trás estendendo o quadril, com o joelho quase reto.',
         'Volte devagar até a perna passar da linha do corpo.'],
        'Solte o ar ao levar a perna para trás. Puxe o ar na volta.',
        ['Arquear a lombar para subir mais a perna.', 'Girar o quadril e abrir a perna para o lado.'])}));
  }

  /* Cadeira abdutora e adutora */
  const abdutora = ({id, nome, abre, fecha, musc, txt, fases}) => {
    const base = {pelve: [0, 0.56, 0], corpo: [-14, 0, 0], cabeca: 6, pes: null, braco: {ombro: [2, 12], cotovelo: 12}};
    const q = a => {
      const p = {perna: {quadril: [80, a], joelho: 84, tornozelo: 0}};
      const r = res(completa({...base, ...p}));
      const k = r.segs.find(g => g.id === 'coxa' && g.s === 1), d = 0.075 + 0.022;
      const op = [naSuperficie(r, 'coxa', 0.86, 0, d), naSuperficie(r, 'coxa', 0.86, 0, -d)].sort((u, v) => v[0] - u[0]);
      const c = id === 'cadeira-abdutora' ? op[0] : op[1]; void k;
      return {p, r, c};
    };
    const a = q(abre[0]), b = q(abre[1]);
    const pad = (x, id) => caixa(x.c, [0.04, 0.2, 0.18], 'estofado', {id, rot: [0, 0, 0]});
    return exercicio({id, nome,
      equipamentos: [...assentoSob(a.r, {id: 'assento', prof: 0.46, dz: 0.12}), encostoSob(a.r, {comp: 0.6, t: 0.5, id: 'encosto'}),
        {...pad(a, 'apoio'), par: true}],
      musculos: musc, cena: {alvo: [0, 0.6, 0.2], dist: 2.8, vista: 'frente'},
      contato: {apoio: {assento: ['pelve'], encosto: ['torax']}, toque: {apoio: ['coxa', 'canela'], apoioD: ['coxa', 'canela']}, pes: 'livre'},
      base, quadros: [{perna: a.p.perna, eq: {apoio: {c: a.c}}}, {perna: b.p.perna, eq: {apoio: {c: b.c}}}], fases: fases || fasesSubida(0.4, 0.3), texto: txt});
    void fecha;
  };
  lista.push(abdutora({id: 'cadeira-abdutora', nome: 'Cadeira abdutora', abre: [4, 32],
    musc: {principal: ['abdutores'], auxiliar: ['gluteos']},
    fases: [{nome: 'Abertura', seq: [0, 1], dur: 1.5, pausa: 0.4}, {nome: 'Volta', seq: [1, 0], dur: 2.5, pausa: 0.3}],
    txt: texto('Sentado com as costas no encosto, pernas juntas e apoios na parte de fora dos joelhos.',
      ['Segure as alças e mantenha o quadril no banco.', 'Abra as pernas empurrando os apoios para fora.',
       'Volte devagar até quase juntar as pernas.'],
      'Solte o ar ao abrir. Puxe o ar na volta.',
      ['Inclinar o tronco à frente para usar o corpo.', 'Deixar o peso bater na volta.'])}));
  lista.push(abdutora({id: 'cadeira-adutora', nome: 'Cadeira adutora', abre: [32, 4],
    musc: {principal: ['adutores'], auxiliar: []},
    fases: [{nome: 'Fechamento', seq: [0, 1], dur: 1.5, pausa: 0.4}, {nome: 'Volta', seq: [1, 0], dur: 2.5, pausa: 0.3}],
    txt: texto('Sentado com as costas no encosto, pernas abertas e apoios na parte de dentro dos joelhos.',
      ['Segure as alças e mantenha o quadril no banco.', 'Feche as pernas empurrando os apoios para dentro.',
       'Volte devagar até a abertura inicial.'],
      'Solte o ar ao fechar. Puxe o ar na volta.',
      ['Abrir além do confortável e forçar a virilha.', 'Soltar o peso na volta.'])}));
  return lista;
}
void levar; void bancoReto;
