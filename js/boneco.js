/* Mizan · Boneco 3D — visor (three.js, carregado só quando a tela do exercício abre). */
import * as THREE from '../vendor/three/three.module.min.js';
import {OrbitControls} from '../vendor/three/OrbitControls.js';
import {resolver, amostra, quadrosCompletos, duracaoCiclo, FORMA, MUSCULOS, ESQ} from './boneco-pose.js';

const V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
/* Lado em 3/4: perfil legível sem que as anilhas escondam o corpo. */
const VISTAS = {frente: [0, 0.3, 1], lado: [0.92, 0.3, 0.42], costas: [-0.12, 0.3, -1]};

export function criarVisor(el, anim, opcoes = {}){
  const cores = opcoes.cores;
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: !!opcoes.captura});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(cores.fundo);
  el.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 30);
  const alvo = V3(anim.cena?.alvo || [0, 0.9, 0]), dist = anim.cena?.dist || 3;

  /* Luz: céu quente + uma luz principal com sombra suave, para ler volume sem contorno. */
  cena.add(new THREE.HemisphereLight(cores.ceu, cores.chao, 1.25));
  const sol = new THREE.DirectionalLight(cores.luz, 1.9);
  sol.position.set(1.6, 3.4, 2.2);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, {left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 8});
  sol.shadow.radius = 4;
  sol.shadow.bias = -0.0008;
  cena.add(sol);
  const contra = new THREE.DirectionalLight(cores.luz, 0.45);
  contra.position.set(-2, 2, -2.5);
  cena.add(contra);

  /* Chão sem borda: some no fundo com neblina da mesma cor, sem linha de horizonte. */
  cena.fog = new THREE.Fog(cores.fundo, dist + 1.2, dist + 5);
  const chao = new THREE.Mesh(new THREE.CircleGeometry(12, 64), new THREE.MeshStandardMaterial({color: cores.chao, roughness: 1}));
  chao.rotation.x = -Math.PI / 2;
  chao.receiveShadow = true;
  cena.add(chao);

  const descartar = [];
  const mat = (cor, extra = {}) => { const m = new THREE.MeshStandardMaterial({color: cor, roughness: 0.62, metalness: 0, ...extra}); descartar.push(m); return m; };
  const esfera = new THREE.SphereGeometry(1, 36, 24);
  descartar.push(esfera);
  const mCorpo = mat(cores.corpo), mJunta = mat(cores.junta);
  const mPrincipal = mat(cores.principal, {roughness: 0.55}), mAux = mat(cores.auxiliar, {roughness: 0.6});
  const mMetal = mat(cores.metal, {roughness: 0.35, metalness: 0.55}), mAnilha = mat(cores.anilha, {roughness: 0.7});
  const mEstofado = mat(cores.estofado, {roughness: 0.85});

  const malha = (m, sombra = true) => { const o = new THREE.Mesh(esfera, m); o.castShadow = sombra; o.receiveShadow = true; cena.add(o); return o; };

  /* ---------- Corpo: um elipsoide por segmento + juntas ---------- */
  const partes = {};
  /* Só os músculos do exercício aparecem; o resto do boneco fica liso, sem ruído visual. */
  const papel = id => anim.musculos.principal.includes(id) ? mPrincipal : anim.musculos.auxiliar.includes(id) ? mAux : null;
  const chave = (id, s) => id + ':' + s;
  for (const id of ['pelve', 'abdomen', 'torax', 'pescoco', 'cabeca']) partes[chave(id, 0)] = {m: malha(mCorpo), musc: []};
  for (const s of [1, -1]) for (const id of ['coxa', 'canela', 'pe', 'braco', 'antebraco', 'mao'])
    partes[chave(id, s)] = {m: malha(id === 'mao' || id === 'pe' ? mJunta : mCorpo), musc: []};
  const juntas = {};
  for (const s of [1, -1]) for (const [id, r] of [['joelho', 0.058], ['tornozelo', 0.045], ['cotovelo', 0.045], ['punho', 0.036], ['ombro', 0.058], ['quadril', 0.07]]) {
    const o = malha(mJunta); o.scale.setScalar(r); juntas[id + s] = o;
  }
  for (const [id, mu] of Object.entries(MUSCULOS)) {
    if (!papel(id)) continue;
    for (const pt of mu.partes) {
      for (const s of [1, -1]) {
        const dono = ['coxa', 'canela', 'braco', 'antebraco'].includes(pt.seg) ? partes[chave(pt.seg, s)] : partes[chave(pt.seg, 0)];
        const o = malha(papel(id));
        o.scale.set(pt.r[0], pt.r[1], pt.r[2]);
        dono.musc.push({o, pt, s, torso: !['coxa', 'canela', 'braco', 'antebraco'].includes(pt.seg)});
      }
    }
  }

  /* ---------- Equipamento ---------- */
  const tiposEq = new Set((anim.equipamentos || []).map(e => e.tipo));
  let barra = null;
  if (tiposEq.has('barra')) {
    const modelo = (anim.equipamentos.find(e => e.tipo === 'barra').modelo) || 'olimpica';
    const curta = modelo === 'curta';
    barra = new THREE.Group();
    const cil = (r, comp, m, x) => {
      const g = new THREE.CylinderGeometry(r, r, comp, 32); descartar.push(g);
      const o = new THREE.Mesh(g, m); o.rotation.z = Math.PI / 2; o.position.x = x; o.castShadow = true; barra.add(o); return o;
    };
    const meio = curta ? 0.5 : 0.655, ponta = curta ? 0.72 : 1.0;
    cil(0.014, meio * 2, mMetal, 0);
    for (const s of [1, -1]) {
      cil(0.032, 0.025, mMetal, s * (meio + 0.0125));
      cil(0.025, ponta - meio - 0.025, mMetal, s * (meio + 0.025 + (ponta - meio - 0.025) / 2));
      if (curta) cil(0.13, 0.03, mAnilha, s * (meio + 0.06 + 0.015));
      else { cil(0.225, 0.045, mAnilha, s * (0.7 + 0.0225)); cil(0.16, 0.03, mAnilha, s * (0.745 + 0.015)); }
    }
    cena.add(barra);
  }
  for (const e of anim.equipamentos || []) {
    if (e.tipo === 'banco') {
      const a = e.altura || 0.44, c = e.comprimento || 1.15, [x, , z] = e.pos;
      const caixa = (w, h, d, m, px, py, pz) => {
        const g = new THREE.BoxGeometry(w, h, d); descartar.push(g);
        const o = new THREE.Mesh(g, m); o.position.set(px, py, pz); o.castShadow = true; o.receiveShadow = true; cena.add(o); return o;
      };
      caixa(0.28, 0.06, c, mEstofado, x, a - 0.03, z);
      caixa(0.08, a - 0.06, 0.06, mMetal, x, (a - 0.06) / 2, z - c / 2 + 0.14);
      caixa(0.08, a - 0.06, 0.06, mMetal, x, (a - 0.06) / 2, z + c / 2 - 0.14);
      caixa(0.06, 0.04, c - 0.28, mMetal, x, a - 0.08, z);
      caixa(0.42, 0.03, 0.06, mMetal, x, 0.015, z - c / 2 + 0.14);
      caixa(0.42, 0.03, 0.06, mMetal, x, 0.015, z + c / 2 - 0.14);
    }
    if (e.tipo === 'suporte') {
      for (const s of [1, -1]) {
        const g = new THREE.BoxGeometry(0.05, e.altura, 0.05); descartar.push(g);
        const o = new THREE.Mesh(g, mMetal); o.position.set(e.pos[0] + s * e.largura, e.altura / 2, e.pos[2]); o.castShadow = true; cena.add(o);
        const gh = new THREE.BoxGeometry(0.05, 0.05, 0.09); descartar.push(gh);
        const h = new THREE.Mesh(gh, mMetal); h.position.set(e.pos[0] + s * e.largura, e.gancho, e.pos[2] + 0.05); h.castShadow = true; cena.add(h);
      }
      const gb = new THREE.BoxGeometry(e.largura * 2 + 0.3, 0.03, 0.08); descartar.push(gb);
      const b = new THREE.Mesh(gb, mMetal); b.position.set(e.pos[0], 0.015, e.pos[2]); cena.add(b);
    }
  }

  /* ---------- Atualização por quadro ---------- */
  const tmpM = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
  function orientar(o, a, b, f, rx, ry, rz, extra = 0){
    Y.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const l = Y.length(); Y.normalize();
    Z.set(f[0], f[1], f[2]); Z.addScaledVector(Y, -Z.dot(Y)).normalize();
    X.crossVectors(Y, Z);
    tmpM.makeBasis(X, Y, Z);
    o.quaternion.setFromRotationMatrix(tmpM);
    o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    o.scale.set(rx, ry ?? l / 2 + extra, rz);
    return l;
  }
  const local = new THREE.Vector3();
  function posicionarMusculos(p, centro, l, s){
    for (const mu of p.musc) {
      const lat = mu.torso ? mu.pt.x * mu.s : -s * mu.pt.x;
      local.set(lat, (mu.pt.t - 0.5) * l, mu.pt.z).applyQuaternion(centro.quaternion).add(centro.position);
      mu.o.position.copy(local);
      mu.o.quaternion.copy(centro.quaternion);
    }
  }
  const qs = quadrosCompletos(anim), total = duracaoCiclo(anim);
  let faseAtual = null;
  function aplicar(t){
    const {pose, fase, prog} = amostra(anim, t, qs);
    const r = resolver(pose);
    for (const g of r.segs) {
      const p = partes[chave(g.id, g.s)], fm = FORMA[g.id];
      let l;
      if (g.id === 'pelve') { l = orientar(p.m, g.a, g.b, g.f, fm[0], fm[1], fm[2]); p.m.position.set(...[0, 1, 2].map(i => g.a[i] + (g.b[i] - g.a[i]) * 0.45)); }
      else if (g.id === 'cabeca') l = orientar(p.m, g.a, g.b, g.f, fm[0], fm[1], fm[2]);
      else if (g.id === 'torax') { l = orientar(p.m, g.a, g.b, g.f, fm[0], undefined, fm[2], 0.05); }
      else if (g.id === 'abdomen') l = orientar(p.m, g.a, g.b, g.f, fm[0], undefined, fm[2], 0.03);
      else if (g.id === 'mao') l = orientar(p.m, g.a, g.b, g.f, fm[0], fm[1], fm[2]);
      else if (g.id === 'pe') l = orientar(p.m, g.a, g.b, g.f, fm[0], undefined, fm[2], 0.01);
      else l = orientar(p.m, g.a, g.b, g.f, fm[0], undefined, fm[2], 0.015);
      posicionarMusculos(p, p.m, l, g.s);
    }
    for (const s of [1, -1]) {
      const k = s > 0 ? 'e' : 'd', P = r.pts;
      juntas['joelho' + s].position.copy(V3(P['K' + k]));
      juntas['tornozelo' + s].position.copy(V3(P['A' + k]));
      juntas['cotovelo' + s].position.copy(V3(P['E' + k]));
      juntas['ombro' + s].position.copy(V3(P['S' + k]));
      juntas['quadril' + s].position.copy(V3(P['H' + k]));
      const mao = r.segs.find(g => g.id === 'mao' && g.s === s);
      juntas['punho' + s].position.copy(V3(mao.a));
    }
    if (barra && r.eq.barra) {
      barra.position.copy(V3(r.eq.barra.c));
      barra.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), V3(r.eq.barra.eixo).normalize());
    }
    if (fase !== faseAtual) { faseAtual = fase; opcoes.aoMudarFase?.(fase); }
    opcoes.aoAvancar?.(fase, prog);
  }

  /* ---------- Câmera e controles ---------- */
  const controles = new OrbitControls(camera, renderer.domElement);
  controles.target.copy(alvo);
  controles.enableDamping = !reduzir;
  controles.dampingFactor = 0.12;
  controles.enablePan = false;
  controles.minDistance = 1.3; controles.maxDistance = dist * 1.8;
  controles.maxPolarAngle = Math.PI * 0.495;
  let voo = null;
  function vista(nome, instantaneo = reduzir){
    const d = V3(VISTAS[nome] || VISTAS.frente).normalize().multiplyScalar(dist);
    const destino = alvo.clone().add(d);
    if (instantaneo) { camera.position.copy(destino); controles.update(); return; }
    voo = {de: camera.position.clone(), para: destino, t0: performance.now(), dur: 420};
  }
  vista(opcoes.vista || anim.cena?.vista || 'frente', true);

  function tamanho(){
    const w = el.clientWidth || 1, h = el.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(tamanho);
  ro.observe(el);
  tamanho();

  let t = opcoes.inicio ?? 0, vel = 1, pausado = reduzir && !opcoes.captura, ultimo = performance.now(), raf = 0, ativo = true;
  aplicar(t);
  function quadro(agora){
    raf = requestAnimationFrame(quadro);
    const dt = Math.min((agora - ultimo) / 1000, 0.1); ultimo = agora;
    if (!pausado) { t = (t + dt * vel) % total; aplicar(t); }
    if (voo) {
      const k = Math.min((agora - voo.t0) / voo.dur, 1), e = 1 - Math.pow(1 - k, 3);
      const de = voo.de.clone().sub(alvo), para = voo.para.clone().sub(alvo);
      const r = THREE.MathUtils.lerp(de.length(), para.length(), e);
      camera.position.copy(alvo).add(de.normalize().lerp(para.normalize(), e).normalize().multiplyScalar(r));
      if (k === 1) voo = null;
    }
    controles.update();
    renderer.render(cena, camera);
  }
  if (!opcoes.captura) raf = requestAnimationFrame(quadro);
  const visivel = () => {
    if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; }
    else if (!document.hidden && !raf && ativo && !opcoes.captura) { ultimo = performance.now(); raf = requestAnimationFrame(quadro); }
  };
  document.addEventListener('visibilitychange', visivel);

  return {
    vista,
    pausar(v = !pausado){ pausado = v; ultimo = performance.now(); return pausado; },
    get pausado(){ return pausado; },
    velocidade(v){ vel = v; },
    irPara(seg){ t = seg; aplicar(t); renderer.render(cena, camera); },
    desenhar(){ controles.update(); renderer.render(cena, camera); },
    duracao: total,
    destruir(){
      ativo = false;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', visivel);
      ro.disconnect();
      controles.dispose();
      for (const d of descartar) d.dispose();
      chao.geometry.dispose(); chao.material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
void ESQ;
