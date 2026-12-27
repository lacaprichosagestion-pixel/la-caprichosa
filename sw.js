/* necesario para que el celular ofrezca instalar; no guarda nada, todo viene de internet */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
