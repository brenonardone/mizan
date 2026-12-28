import {exercicio, completa, res, levar, baixo, naSuperficie, rolo, encostoSob, assentoSob, bancoReto, caixa, cil,
  fasesDescida, fasesEmpurrar, fasesSubida, texto, vec} from './base.mjs';
const {add, mul, sub, norm} = vec;
const rad = d => d * Math.PI / 180;

const AGACHAR_TXT = (inicio, extra) => texto(inicio,
  ['Leve o quadril para trás e dobre os joelhos ao mesmo tempo.', 'Desça até a coxa ficar paralela ao chão, joelhos na direção dos pés.',
   'Empurre o chão com o pé inteiro e suba até estender as pernas.'],
  'Puxe o ar e trave o abdômen antes de descer. Solte o ar na subida.',
  extra || ['Deixar os joelhos caírem para dentro.', 'Tirar os calcanhares do chão ou arredondar a lombar.']);

export default function quadriceps(){
  const lista = [];
  const PES = {pes: [0.17, 0.08, 0], peAbre: 20, joelhoPolo: [0, 0.15, 0]};
  const topo = {pelve: [0, 0.94, 0], corpo: [6, 0, 0], cabeca: -6};

  /* Agachamento livre (barra nas costas) */
  lista.push(exercicio({id: 'agachamento', nome: 'Agachamento livre',
    equipamentos: [{tipo: 'barra', modelo: 'olimpica'}],
    musculos: {principal: ['quadriceps', 'gluteos'], auxiliar: ['posterior', 'adutores', 'lombar', 'abdomen', 'panturrilha']},
    cena: {alvo: [0, 0.85, 0], dist: 3.1}, contato: {barraApoio: ['torax']},
    base: {...PES, barra: {modo: 'costas', pos: [0, -0.02, -0.135]}, maos: {barra: 0.42, polo: [0.35, -1, -0.5]}},
    quadros: [topo, {pelve: [0, 0.5, -0.2], corpo: [42, 0, 0], cabeca: -28}], fases: fasesDescida(),
    texto: AGACHAR_TXT('Barra apoiada no trapézio, pés na largura dos ombros e pontas um pouco para fora.')}));

  /* Agachamento no Smith: barra presa em trilhos verticais */
  {
    const base = {...PES, pes: [0.17, 0.08, 0.12], barra: {modo: 'costas', pos: [0, -0.02, -0.135]}, maos: {barra: 0.42, polo: [0.35, -1, -0.5]}};
    const a = completa({...base, ...topo, corpo: [2, 0, 0]}), b = completa({...base, pelve: [0, 0.52, -0.12], corpo: [28, 0, 0], cabeca: -18});
    const za = res(a).eq.barra.c, zb = res(b).eq.barra.c;
    const bz = (za[2] + zb[2]) / 2;
    const qa = levar(a, r => r.eq.barra.c, [0, za[1], bz], [2]), qb = levar(b, r => r.eq.barra.c, [0, zb[1], bz], [2]);
    lista.push(exercicio({id: 'agachamento-smith', nome: 'Agachamento no Smith',
      equipamentos: [{tipo: 'barra', modelo: 'olimpica'}, caixa([0.86, 1.15, bz], [0.06, 2.3, 0.06], 'metal', {par: true, colide: false}),
        caixa([0.86, 0.015, bz], [0.12, 0.03, 0.8], 'metal', {par: true}), caixa([0, 2.28, bz], [1.78, 0.05, 0.06])],
      musculos: {principal: ['quadriceps', 'gluteos'], auxiliar: ['posterior', 'adutores', 'abdomen']},
      cena: {alvo: [0, 1.0, 0], dist: 3.6}, contato: {barraApoio: ['torax']},
      base, quadros: [{pelve: qa.pelve, corpo: qa.corpo, cabeca: -6}, {pelve: qb.pelve, corpo: qb.corpo, cabeca: -18}], fases: fasesDescida(),
      texto: AGACHAR_TXT('Barra do Smith no trapézio, pés um pouco à frente da linha da barra e na largura dos ombros.',
        ['Deixar os joelhos caírem para dentro.', 'Colocar os pés atrás da barra e forçar os joelhos.'])}));
  }

  /* Agachamento frontal: barra na frente dos ombros, cotovelos altos */
  lista.push(exercicio({id: 'agachamento-frontal', nome: 'Agachamento frontal',
    equipamentos: [{tipo: 'barra', modelo: 'olimpica'}],
    musculos: {principal: ['quadriceps'], auxiliar: ['gluteos', 'abdomen', 'adutores', 'lombar']},
    cena: {alvo: [0, 0.9, 0], dist: 3.1, vista: 'lado'}, contato: {barraApoio: ['torax'], barraToque: ['braco']},
    base: {...PES, barra: {modo: 'frente', pos: [0, 0.03, 0.135]}, maos: {barra: 0.24, polo: [0.4, 0.2, 1]}, rotMao: 180},
    quadros: [{pelve: [0, 0.94, 0], corpo: [2, 0, 0], cabeca: 0}, {pelve: [0, 0.48, -0.12], corpo: [22, 0, 0], cabeca: -10}], fases: fasesDescida(),
    texto: AGACHAR_TXT('Barra apoiada na frente dos ombros, cotovelos altos apontando para a frente e pés na largura dos ombros.',
      ['Deixar os cotovelos caírem e a barra rolar para a frente.', 'Inclinar demais o tronco.'])}));

  /* Agachamento goblet: halter seguro junto ao peito */
  {
    const base = {...PES, peAbre: 25, rotMao: 90, maoEixo: [0, 1, 0]};
    const q = p => {
      const r = res(completa({...base, ...p}));
      const alvo = naSuperficie(r, 'torax', 0.55, 0.115 + 0.155);
      const tx = r.segs.find(g => g.id === 'torax'), up = norm(sub(tx.b, tx.a));
      return {...p, maos: {alvo: [0.045, alvo[1], alvo[2]], polo: [0.5, -1, 0.2]}, maoEixo: up};
    };
    lista.push(exercicio({id: 'agachamento-goblet', nome: 'Agachamento goblet',
      equipamentos: [{id: 'halter', tipo: 'halter', lado: 'e', peso: 'pesado'}],
      musculos: {principal: ['quadriceps', 'gluteos'], auxiliar: ['adutores', 'abdomen']},
      cena: {alvo: [0, 0.85, 0], dist: 3.0, vista: 'lado'}, contato: {corpo: [['mao', 'mao'], ['antebraco', 'antebraco'], ['antebraco', 'coxa']]},
      base, quadros: [q({pelve: [0, 0.94, 0], corpo: [2, 0, 0], cabeca: 0}), q({pelve: [0, 0.47, -0.15], corpo: [30, 0, 0], cabeca: -16})],
      fases: fasesDescida(),
      texto: AGACHAR_TXT('Em pé, pés um pouco além dos ombros, halter seguro na vertical junto ao peito com as duas mãos.',
        ['Afastar o halter do peito e curvar as costas.', 'Deixar os joelhos caírem para dentro.'])}));
  }

  /* Agachamento hack: costas no encosto inclinado, ombros sob as almofadas */
  {
    const inc = 22, u = [0, Math.cos(rad(inc)), -Math.sin(rad(inc))];
    const base = {corpo: [-inc, 0, 0], cabeca: 4, pes: [0.16, 0.14, 0.3], peAbre: 15, joelhoPolo: [0, 0.3, 0.2],
      braco: {ombro: [14, 30], cotovelo: 118}, rotMao: 90};
    const p0 = [0, 0.9, -0.05], p1 = add(p0, mul(u, -0.42));
    const q = P => {
      const r = res(completa({...base, pelve: P}));
      const enc = encostoSob(r, {comp: 1.0, t: 0.3, id: 'encosto'});
      const s = mul(add(r.pts.Se, r.pts.Sd), 0.5);
      return {pelve: P, eq: {encosto: {c: enc.c}, almofada: {c: add(add(s, mul(u, 0.17)), [0.15 - s[0], 0, 0])}}, _enc: enc};
    };
    const a = q(p0), b = q(p1);
    lista.push(exercicio({id: 'agachamento-hack', nome: 'Agachamento hack',
      equipamentos: [a._enc, caixa(a.eq.almofada.c, [0.13, 0.06, 0.14], 'estofado', {id: 'almofada', rot: [-inc, 0, 0], par: true}),
        caixa([0, 0.03, 0.25], [0.6, 0.06, 0.55], 'metal', {id: 'plataforma'}),
        caixa([0.32, 0.75, -0.45], [0.06, 1.5, 0.06], 'metal', {par: true, rot: [-inc, 0, 0]}), caixa([0, 0.015, -0.2], [0.8, 0.03, 1.2])],
      musculos: {principal: ['quadriceps'], auxiliar: ['gluteos', 'adutores']},
      cena: {alvo: [0, 0.85, 0], dist: 3.3, vista: 'lado'}, contato: {apoio: {encosto: ['torax'], plataforma: ['pe']}, toque: {almofada: ['torax', 'braco']}, pes: 'livre'},
      base, quadros: [{pelve: a.pelve, eq: a.eq}, {pelve: b.pelve, eq: b.eq}], fases: fasesDescida(),
      texto: AGACHAR_TXT('Costas apoiadas no encosto, ombros sob as almofadas e pés no meio da plataforma, na largura dos ombros.',
        ['Tirar a lombar do encosto no fundo.', 'Travar os joelhos com força no alto.'])}));
  }

  /* Leg press 45° */
  {
    const d = [0, Math.SQRT1_2, Math.SQRT1_2], nrm = mul(d, -1);
    const base = {pelve: [0, 0.42, 0], corpo: [-48, 0, 0], cabeca: 20, peAbre: 12, peFrente: [0, Math.SQRT1_2, -Math.SQRT1_2], peCima: nrm,
      joelhoPolo: [0.15, 0.8, -0.2], braco: {ombro: [20, 22], cotovelo: 20}};
    const H = [0, 0.42, 0.02];
    const q = dist => {
      const pes = add(add(H, mul(d, dist)), [0.15, 0, 0]);
      const r = res(completa({...base, pes}));
      const pe = r.segs.find(g => g.id === 'pe' && g.s === 1);
      const c = add(mul(add(pe.a, pe.b), 0.5), mul(d, 0.06));
      return {pes, eq: {plataforma: {c: [0, c[1], c[2]]}}};
    };
    const a = q(0.84), b = q(0.5);
    const r = res(completa({...base, pes: a.pes}));
    lista.push(exercicio({id: 'leg-press', nome: 'Leg press',
      equipamentos: [...assentoSob(r, {id: 'assento', base: false, prof: 0.36}), encostoSob(r, {comp: 0.75, t: 0.45, id: 'encosto', de: 'torax'}),
        caixa(a.eq.plataforma.c, [0.52, 0.46, 0.04], 'metal', {id: 'plataforma', rot: [-45, 0, 0]}),
        caixa([0.42, 0.95, 0.85], [0.06, 0.06, 1.6], 'metal', {par: true, rot: [45, 0, 0], colide: false}),
        caixa([0, (baixo(r, 'pelve') - 0.06) / 2, 0], [0.3, baixo(r, 'pelve') - 0.06, 0.3]), caixa([0, 0.015, 0.5], [0.95, 0.03, 1.6])],
      musculos: {principal: ['quadriceps', 'gluteos'], auxiliar: ['posterior', 'adutores']},
      cena: {alvo: [0, 0.75, 0.35], dist: 3.4, vista: 'lado'},
      contato: {apoio: {assento: ['pelve'], encosto: ['torax'], plataforma: ['pe']}, pes: 'livre'},
      base, quadros: [{pes: a.pes, eq: a.eq}, {pes: b.pes, eq: b.eq}], fases: fasesDescida(0.3, 0.4),
      texto: texto('Sentado com a lombar e as costas apoiadas, pés no meio da plataforma na largura dos ombros.',
        ['Destrave a plataforma e mantenha a lombar colada no encosto.', 'Desça dobrando os joelhos até cerca de 90°, na direção dos pés.',
         'Empurre a plataforma com o pé inteiro, sem travar os joelhos no alto.'],
        'Puxe o ar na descida. Solte o ar ao empurrar.',
        ['Descer demais e tirar a lombar do encosto.', 'Estender os joelhos até travar.'])}));
  }

  /* Cadeira extensora */
  {
    const base = {pelve: [0, 0.58, 0], corpo: [-8, 0, 0], cabeca: 6, pes: null, braco: {ombro: [10, 22], cotovelo: 30}};
    const q = j => {
      const p = {perna: {quadril: [82, 3], joelho: j, tornozelo: 0}};
      const r = res(completa({...base, ...p}));
      const c = rolo(r, 'canela', 0.88, 1, {id: 'rolo'});
      return {...p, eq: {rolo: {a: c.a, b: c.b}}, _r: r, _c: c};
    };
    const a = q(92), b = q(6);
    lista.push(exercicio({id: 'cadeira-extensora', nome: 'Cadeira extensora',
      equipamentos: [...assentoSob(a._r, {id: 'assento', prof: 0.46, dz: 0.12}), encostoSob(a._r, {comp: 0.6, t: 0.5, id: 'encosto'}), a._c],
      musculos: {principal: ['quadriceps'], auxiliar: []},
      cena: {alvo: [0, 0.7, 0.15], dist: 3, vista: 'lado'}, contato: {apoio: {assento: ['pelve'], encosto: ['torax']}, toque: {rolo: ['canela']}},
      base, quadros: [{perna: a.perna, eq: a.eq}, {perna: b.perna, eq: b.eq}], fases: fasesSubida(0.5, 0.3),
      texto: texto('Sentado com as costas no encosto, joelhos alinhados ao eixo da máquina e rolo apoiado acima do tornozelo.',
        ['Segure as alças e mantenha o quadril no banco.', 'Estenda os joelhos até as pernas ficarem quase retas.',
         'Segure um instante no alto e desça devagar.'],
        'Solte o ar ao subir. Puxe o ar na descida.',
        ['Tirar o quadril do banco para subir mais peso.', 'Descer rápido e deixar o peso bater.'])}));
  }

  /* Afundo: passo à frente, joelho de trás em direção ao chão */
  {
    const base = {pes: [0.12, 0.08, 0.36], pesD: [0.13, 0.08, -0.42], ergueD: 50, peAbre: 4, joelhoPolo: [0, 0.4, 1], joelhoPoloD: [0, -0.2, 1],
      braco: {ombro: [0, 8], cotovelo: 8}, maoEixo: [0, 0, 1], rotMao: 90};
    lista.push(exercicio({id: 'afundo', nome: 'Afundo',
      equipamentos: [{id: 'halter', tipo: 'halter', peso: 'leve'}],
      musculos: {principal: ['quadriceps', 'gluteos'], auxiliar: ['posterior', 'adutores', 'panturrilha']},
      cena: {alvo: [0, 0.75, 0], dist: 3.2, vista: 'lado'},
      base, quadros: [{pelve: [0, 0.82, -0.03], corpo: [0, 0, 0]}, {pelve: [0, 0.5, -0.06], corpo: [4, 0, 0]}], fases: fasesDescida(0.3, 0.4),
      texto: texto('Em pé, um pé à frente e outro atrás, na largura do quadril, com o calcanhar de trás elevado.',
        ['Mantenha o tronco ereto e o abdômen firme.', 'Desça até o joelho de trás quase tocar o chão e a coxa da frente ficar paralela.',
         'Empurre o chão com o pé da frente e suba.'],
        'Puxe o ar na descida. Solte o ar na subida.',
        ['Deixar o joelho da frente cair para dentro.', 'Dar um passo curto e jogar o joelho muito à frente do pé.'])}));
  }

  /* Passada: dá o passo, desce e volta */
  {
    const em = {pelve: [0, 0.94, 0], corpo: [0, 0, 0], pes: [0.12, 0.08, 0], ergueD: 0, joelhoPolo: [0, 0.4, 1]};
    const base = {pesD: [0.13, 0.08, 0], peAbre: 4, joelhoPoloD: [0, -0.1, 1], braco: {ombro: [0, 8], cotovelo: 8}, maoEixo: [0, 0, 1], rotMao: 90};
    lista.push(exercicio({id: 'passada', nome: 'Passada',
      equipamentos: [{id: 'halter', tipo: 'halter', peso: 'leve'}],
      musculos: {principal: ['quadriceps', 'gluteos'], auxiliar: ['posterior', 'adutores', 'panturrilha']},
      cena: {alvo: [0, 0.8, 0.3], dist: 3.4, vista: 'lado'}, contato: {pes: 'livre'},
      base, quadros: [em,
        {pelve: [0, 0.9, 0.18], pes: [0.12, 0.2, 0.36], ergueD: 20},
        {pelve: [0, 0.83, 0.36], pes: [0.12, 0.08, 0.74], ergueD: 50},
        {pelve: [0, 0.5, 0.32], corpo: [4, 0, 0], pes: [0.12, 0.08, 0.74], ergueD: 50}],
      fases: [{nome: 'Passo', seq: [0, 1, 2], dur: 1.2, pausa: 0}, {nome: 'Descida', seq: [2, 3], dur: 2.2, pausa: 0.3},
              {nome: 'Subida', seq: [3, 2], dur: 1.4, pausa: 0}, {nome: 'Volta', seq: [2, 1, 0], dur: 1.2, pausa: 0.4}],
      texto: texto('Em pé, pés juntos na largura do quadril, halteres ao lado do corpo.',
        ['Dê um passo longo à frente, mantendo o tronco ereto.', 'Desça até o joelho de trás quase tocar o chão.',
         'Empurre com o pé da frente e volte à posição inicial (ou siga andando).'],
        'Puxe o ar na descida. Solte o ar na subida.',
        ['Passo curto demais, com o joelho muito à frente do pé.', 'Inclinar o tronco à frente.'])}));
  }

  /* Agachamento búlgaro: peito do pé de trás sobre o banco */
  {
    const base = {pes: [0.13, 0.08, 0.32], pesD: [0.13, 0.5, -0.56], peFrenteD: [0, -0.35, -1], peCimaD: [0, -1, 0.3], peAbre: 4,
      joelhoPolo: [0, 0.4, 1], joelhoPoloD: [0, -0.4, 1], braco: {ombro: [0, 8], cotovelo: 8}, maoEixo: [0, 0, 1], rotMao: 90};
    const r = res(completa({...base, pelve: [0, 0.84, -0.02]}));
    const pe = r.segs.find(g => g.id === 'pe' && g.s === -1);
    const topoB = Math.min(pe.a[1], pe.b[1]) - 0.035;
    lista.push(exercicio({id: 'bulgaro', nome: 'Agachamento búlgaro',
      equipamentos: [...bancoReto({z: -0.88, altura: topoB, comp: 0.6}).map(p => ({...p, c: [p.c[0] - 0.13, p.c[1], p.c[2]]})), {id: 'halter', tipo: 'halter', peso: 'leve'}],
      musculos: {principal: ['quadriceps', 'gluteos'], auxiliar: ['posterior', 'adutores']},
      cena: {alvo: [0, 0.75, -0.1], dist: 3.3, vista: 'lado'}, contato: {toque: {banco: ['pe', 'canela']}, pes: 'livre'},
      base, quadros: [{pelve: [0, 0.84, -0.02], corpo: [4, 0, 0]}, {pelve: [0, 0.55, -0.08], corpo: [12, 0, 0]}], fases: fasesDescida(0.3, 0.4),
      texto: texto('De costas para o banco, peito do pé de trás apoiado nele e o pé da frente um passo à frente.',
        ['Mantenha o tronco ereto e o peso no pé da frente.', 'Desça até a coxa da frente ficar paralela ao chão.',
         'Empurre o chão com o pé da frente e suba.'],
        'Puxe o ar na descida. Solte o ar na subida.',
        ['Pé da frente perto demais do banco.', 'Deixar o joelho da frente cair para dentro.'])}));
  }
  return lista;
}
void cil; void sub; void norm; void fasesEmpurrar;
