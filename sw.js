// Network-first so updates show right away; falls back to cache when offline.
const C='afm-v5';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./hq.js','./vendor/leaflet.js','./vendor/leaflet.css','./vendor/maplibre-gl.js','./vendor/maplibre-gl.css','./vendor/leaflet-maplibre-gl.js','./map-style.json','./fonts/oswald-latin.woff2','./fonts/montserrat-latin.woff2','./icon-192.png'])))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});

// Web Push. Mission alerts send {title, body, url, mission, tag} and open the missions app.
// Older Classic reminders (Fix Its, nudges) send {title, body, go, tag} and keep opening their Classic screen as before.
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data&&e.data.text()}}
 const data=d.url?{url:d.url,mission:d.mission||''}:{go:d.go||'home'};
 e.waitUntil(Promise.all([self.registration.showNotification(d.title||'Arpero Family',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'arpero',data}),
  self.navigator&&self.navigator.setAppBadge?self.navigator.setAppBadge(1).catch(()=>{}):0]))});
self.addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data||{},scope=self.registration.scope;
 if(d.url){const url=new URL(d.url,scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{const c=cs.find(x=>x.url.startsWith(scope)&&!x.url.includes('/classic/'));if(c){c.postMessage({mission:d.mission||''});return c.focus()}return self.clients.openWindow(url)}));return}
 const go=d.go||'home',url=new URL('./classic/?go='+go,scope).href;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{const c=cs.find(x=>x.url.startsWith(scope));if(c){c.postMessage({go});return c.focus()}return self.clients.openWindow(url)}))});
