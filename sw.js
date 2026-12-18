const shell='geci-ui-18a', media='geci-sounds-v17', root=self.registration.scope
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(shell)
 await c.addAll(['./index.html','./charis.woff2','./icon180.png','./icon192.png','./icon512.png','./app.webmanifest','./packs.json'].map(p=>new Request(new URL(p,root),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('geci-ui-')&&k!==shell)await caches.delete(k)
 await self.clients.claim()
})()))
async function resource(req){
 const c=await caches.open(media),key=req.url
 let res=await c.match(key)
 if(!res){
  res=await fetch(req)
  if(res.status===200&&!res.headers.get('Content-Type')?.includes('text/html'))try{await c.put(key,res.clone())}catch{}
  return res
 }
 const range=req.headers.get('range')
 if(!range)return res
 const match=/^bytes=(\d+)-(\d*)$/.exec(range)
 if(!match)return res
 const data=await res.blob(),a=Number(match[1]),b=Math.min(data.size-1,match[2]?Number(match[2]):Infinity)
 if(a>b)return new Response(null,{status:416})
 return new Response(data.slice(a,b+1),{status:206,headers:{'Accept-Ranges':'bytes','Content-Range':'bytes '+a+'-'+b+'/'+data.size,'Content-Length':String(b-a+1),'Content-Type':data.type||'audio/mp4'}})
}
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(root))return
 const p=r.url.slice(root.length).split('?')[0]
 if(/^(parts|de)\//.test(p)){e.respondWith(resource(r));return}
 if(['','index.html','app.webmanifest','charis.woff2','packs.json','icon180.png','icon192.png','icon512.png'].includes(p))
 e.respondWith(caches.open(shell).then(async c=>await c.match(root+(p||'index.html'))||fetch(r)))
})
