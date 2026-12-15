const VERSION='expedicao-local-20261215-br1'
const base=new URL('./',self.location.href).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(VERSION)
 const response=await fetch(base,{cache:'reload'})
 if(!response.ok||!(await response.clone().text()).includes('expedicao-offline-ready'))throw Error('Aplicativo incompleto')
 await cache.put(base,response)
 await cache.addAll(['./manifest.webmanifest','./icon.svg'])
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 for(const key of await caches.keys())if(key.startsWith('expedicao-local-')&&key!==VERSION)await caches.delete(key)
})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||!url.href.startsWith(base))return
 const path=url.pathname.slice(new URL(base).pathname.length)
 if(!['','index.html','manifest.webmanifest','icon.svg'].includes(path))return
 const key=path===''||path==='index.html'?base:base+path
 event.respondWith((async()=>{
  const cache=await caches.open(VERSION)
  const saved=await cache.match(key)
  if(self.navigator.onLine===false&&saved)return saved
  try{
   const response=await fetch(event.request,{cache:'no-cache',signal:AbortSignal.timeout(6000)})
   if(!response.ok&&saved)return saved
   return response
  }catch{if(saved)return saved;throw Error('Sem cópia local')}
 })())
})

