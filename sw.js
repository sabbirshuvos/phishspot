// Limit both caching and cleanup to PhishSpot, which shares an origin with the portfolio.
const prefix='phishspot-shell-';
const version=prefix+'4-001';
const files=[
 './','index.html','manifest.webmanifest','icon-192.png','icon-512.png','mark.svg',
 'angler.webp','receiver.webp','style.css','calls.css','studio.css',
 'app.js','calls.js','call-rules.js','cases.js','engine.js','icons.js','intelligence.js',
 'scanner.js','records.js','coach.js','media.js','ui.js','listen.js',
 'qr.js','tesseract.min.js','worker.min.js',
 'fonts/DMSans_400Regular.ttf','fonts/DMSans_700Bold.ttf','fonts/SpaceGrotesk_700Bold.ttf',
 'fonts/DMMono_400Regular.ttf','fonts/NotoSansBengali-Regular.ttf',
 'fonts/NotoSansBengali-Bold.ttf','fonts/NotoSansDevanagari-Regular.ttf'
].map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(version).then(cache=>cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
 const address=new URL(request.url);address.search='';address.hash='';
 if(!files.includes(address.href))return;
 event.respondWith(caches.open(version).then(async cache=>(await cache.match(address.href))||fetch(request)));
});
