// Change the version after editing any file or ledger.json
const V = 'recallscan-v4';
const FILES = ['./','index.html','match.js','app.js','ledger.json','manifest.json','icon.png',
 'vendor/tesseract.min.js','vendor/worker.min.js','vendor/lang/eng.traineddata.gz',
 'vendor/core/tesseract-core-lstm.wasm.js','vendor/core/tesseract-core-simd-lstm.wasm.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))));
