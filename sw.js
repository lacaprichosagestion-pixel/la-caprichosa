/* necesario para que el celular ofrezca instalar; no guarda nada, todo viene de internet */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
/* avisos: cuando sale la fecha de un torneo favorito */
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.titulo||'La Caprichosa',{body:d.texto||'Hay novedades.',icon:'icono-192.png',badge:'icono-192.png',tag:d.tag,renotify:!!d.tag,data:{url:d.url||''}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();
  const g=/^gestion\.html$/.test(e.notification.data?.url||'');
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const v=L.find(c=>c.url.startsWith(self.registration.scope)&&/gestion/.test(c.url)===g);return v?v.focus():self.clients.openWindow(self.registration.scope+(g?'gestion.html':''))}))});
