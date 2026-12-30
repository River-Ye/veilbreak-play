// A revision becomes available only after every response is stored.
const prefix = self.registration.scope+'::'
const name = prefix+'veilbreak-3e6d3e8f3b5c32'
const paths = ['index.html','guide.html','manifest.webmanifest',...["favicon.ico","favicon-32.png","favicon.svg","apple-touch-icon.png","icon-192.png","icon-512.png","game-5f88a4cf539ff8.webp","game-081c4a4f1b637b.webp","game-a3102ad64abcc7.css","game-23eadaece850f2.js","game-de4aca5cb0b23f.js"]]
const absolute = rel=>new URL(rel,self.registration.scope).href
self.addEventListener('install', e=>e.waitUntil((async()=>{
 const cache=await caches.open(name)
 await cache.addAll(paths.map(p=>new Request(absolute(p),{cache:'reload'})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const n of await caches.keys())if(n.startsWith(prefix+'veilbreak-')&&n!==name)await caches.delete(n)
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 // Deep links select an in-page movie. They use the same cached document.
 const url=new URL(e.request.url);url.search='';url.hash=''
 const href=url.href===self.registration.scope?absolute('index.html'):url.href
 if(!paths.some(p=>absolute(p)===href))return
 e.respondWith((async()=>{
  const cache=await caches.open(name)
  const response=await cache.match(href)
  if(response)return response
  const next=await fetch(e.request)
  if(next.ok)await cache.put(href,next.clone()).catch(()=>{})
  return next
 })())
})
self.addEventListener('message',e=>{
 if(e.data==='ready'&&e.ports[0])e.waitUntil((async()=>{
   const cache=await caches.open(name)
   try{
     const results=await Promise.all(paths.map(async p=>{
       if(!await cache.match(absolute(p)))await cache.add(new Request(absolute(p),{cache:'reload'}))
       return !!(await cache.match(absolute(p)))
     }))
     e.ports[0].postMessage(results.every(Boolean))
   }catch{e.ports[0].postMessage(false)}
 })())
})
