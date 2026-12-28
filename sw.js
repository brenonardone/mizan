// Mizan — service worker. Mude VERSAO a cada publicação para atualizar o cache.
const VERSAO = 'mizan-v10';
const ARQUIVOS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './fonts/plex-sans-400.woff2',
  './fonts/plex-sans-500.woff2',
  './fonts/plex-sans-600.woff2',
  './js/boneco.js',
  './js/boneco-pose.js',
  './vendor/three/three.module.min.js',
  './vendor/three/three.core.min.js',
  './vendor/three/OrbitControls.js',
  './exercicios/biblioteca.json',
  /* anim:inicio */
  './exercicios/anim/abdominal.json',
  './exercicios/anim/abdominal-infra.json',
  './exercicios/anim/abdominal-polia.json',
  './exercicios/anim/afundo.json',
  './exercicios/anim/agachamento.json',
  './exercicios/anim/agachamento-frontal.json',
  './exercicios/anim/agachamento-goblet.json',
  './exercicios/anim/agachamento-hack.json',
  './exercicios/anim/agachamento-smith.json',
  './exercicios/anim/barra-fixa.json',
  './exercicios/anim/bicicleta.json',
  './exercicios/anim/bulgaro.json',
  './exercicios/anim/burpee.json',
  './exercicios/anim/cadeira-abdutora.json',
  './exercicios/anim/cadeira-adutora.json',
  './exercicios/anim/cadeira-extensora.json',
  './exercicios/anim/cadeira-flexora.json',
  './exercicios/anim/coice-polia.json',
  './exercicios/anim/corrida.json',
  './exercicios/anim/crossover.json',
  './exercicios/anim/crucifixo.json',
  './exercicios/anim/crucifixo-inverso.json',
  './exercicios/anim/desenvolvimento.json',
  './exercicios/anim/desenvolvimento-halteres.json',
  './exercicios/anim/elevacao-frontal.json',
  './exercicios/anim/elevacao-lateral.json',
  './exercicios/anim/elevacao-pelvica.json',
  './exercicios/anim/eliptico.json',
  './exercicios/anim/encolhimento.json',
  './exercicios/anim/escada.json',
  './exercicios/anim/esteira.json',
  './exercicios/anim/face-pull.json',
  './exercicios/anim/flexao.json',
  './exercicios/anim/hiperextensao.json',
  './exercicios/anim/kettlebell.json',
  './exercicios/anim/leg-press.json',
  './exercicios/anim/levantamento-terra.json',
  './exercicios/anim/mergulho.json',
  './exercicios/anim/mesa-flexora.json',
  './exercicios/anim/panturrilha.json',
  './exercicios/anim/panturrilha-leg-press.json',
  './exercicios/anim/panturrilha-sentado.json',
  './exercicios/anim/passada.json',
  './exercicios/anim/peck-deck.json',
  './exercicios/anim/polichinelo.json',
  './exercicios/anim/prancha.json',
  './exercicios/anim/prancha-lateral.json',
  './exercicios/anim/pular-corda.json',
  './exercicios/anim/pulldown.json',
  './exercicios/anim/puxada-frente.json',
  './exercicios/anim/remada-baixa.json',
  './exercicios/anim/remada-cavalinho.json',
  './exercicios/anim/remada-curvada.json',
  './exercicios/anim/remada-unilateral.json',
  './exercicios/anim/remo.json',
  './exercicios/anim/rosca-alternada.json',
  './exercicios/anim/rosca-concentrada.json',
  './exercicios/anim/rosca-direta.json',
  './exercicios/anim/rosca-inversa.json',
  './exercicios/anim/rosca-martelo.json',
  './exercicios/anim/rosca-punho.json',
  './exercicios/anim/rosca-scott.json',
  './exercicios/anim/rotacao-polia.json',
  './exercicios/anim/stiff.json',
  './exercicios/anim/supino-declinado.json',
  './exercicios/anim/supino-fechado.json',
  './exercicios/anim/supino-halteres.json',
  './exercicios/anim/supino-inclinado.json',
  './exercicios/anim/supino-reto.json',
  './exercicios/anim/terra-romeno.json',
  './exercicios/anim/triceps-frances.json',
  './exercicios/anim/triceps-polia.json',
  './exercicios/anim/triceps-testa.json',
  /* anim:fim */
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(chaves => Promise.all(chaves.filter(k => k !== VERSAO && !k.endsWith('-img')).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Imagens da biblioteca (free-exercise-db no GitHub): cache conforme são vistas, para abrir offline depois.
  if (url.hostname === 'raw.githubusercontent.com' && url.pathname.startsWith('/yuhonas/free-exercise-db/')) {
    e.respondWith(caches.open(VERSAO + '-img').then(c => c.match(req).then(r => r || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }))));
    return;
  }
  if (url.origin !== location.origin) return;

  // Páginas: rede primeiro (pega atualizações), cache se estiver offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(r => { const copia = r.clone(); caches.open(VERSAO).then(c => c.put('./index.html', copia)); return r; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Demais arquivos: cache primeiro, rede como reserva.
  e.respondWith(
    caches.match(req).then(cache => cache || fetch(req).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then(c => c.put(req, copia)); }
      return r;
    }))
  );
});
