/* Reisekosten App – Service Worker: offline nutzbar, Belegfotos aus dem Gerätespeicher */
const V="rk-30122026-1809";
const SHELL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png",
 "lib/jspdf.umd.min.js","lib/jspdf.plugin.autotable.min.js","lib/pdf.min.js","lib/pdf.worker.min.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=="rk-fonts").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function idbBlob(id){return new Promise(res=>{const r=indexedDB.open("reisekosten",1);
 r.onupgradeneeded=()=>{const d=r.result;["docs","blobs","meta"].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n)})};
 r.onsuccess=()=>{try{const q=r.result.transaction("blobs","readonly").objectStore("blobs").get(id);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}catch(e){res(null)}};r.onerror=()=>res(null)})}
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
 const m=u.origin===location.origin&&/\/blob\/([0-9a-f]{16,64})$/.exec(u.pathname);
 if(m){e.respondWith(idbBlob(m[1]).then(b=>b?new Response(b,{headers:{"Content-Type":b.type||"image/jpeg","Cache-Control":"no-store"}}):new Response("",{status:404})));return}
 if(u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com"){e.respondWith(caches.open("rk-fonts").then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{c.put(e.request,r.clone());return r}).catch(()=>hit))));return}
 if(u.origin!==location.origin)return;
 /* App-Seite: erst Netz (für Updates), sonst Zwischenspeicher; Bibliotheken: Zwischenspeicher zuerst */
 if(e.request.mode==="navigate"||u.pathname.endsWith("/index.html")){e.respondWith(fetch(u.href,{cache:"no-store",credentials:"same-origin"}).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put("index.html",c));return r}).catch(()=>caches.match("index.html")));return}
 e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)))});
