/* Chords offline: guarda o app no aparelho e abre sem internet.
   As músicas ficam no localStorage; aqui só entram os arquivos do app. */
const CACHE='chords-app';
const FILES=['./','manifest.webmanifest','icon-180.png','icon-512.png'];
const WAIT=2500; /* com sinal fraco, não espera mais que isso */
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin)return;
 const key=r.mode==='navigate'?new URL('./',self.registration.scope).href:u.origin+u.pathname;
 const saved=caches.open(CACHE).then(c=>c.match(key));
 const net=fetch(r.mode==='navigate'?new Request(key,{cache:'no-cache'}):r).then(async res=>{
  if(res.ok&&!res.redirected&&await saved)await (await caches.open(CACHE)).put(key,res.clone());
  return res});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{
  const old=await saved;
  if(!old)return net;
  const good=net.then(x=>x.ok?x:old,()=>old);
  return Promise.race([good,new Promise(k=>setTimeout(()=>k(old),WAIT))])})())});
