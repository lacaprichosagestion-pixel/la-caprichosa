/* Cartel "Instalar": solo aparece si el celular permite instalar y la app todavía no está instalada */
(()=>{
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
  if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
  const gestion=/gestion/.test(location.pathname),nombre=gestion?'La Caprichosa · Gestión':'La Caprichosa';
  const icono=gestion?'icono-gestion-192.png?v=2':'icono-192.png?v=2';
  const iphone=/iphone|ipad|ipod/i.test(navigator.userAgent);
  let pedido=null,caja=null,cerrado=false;
  const sacar=()=>{caja&&caja.remove();caja=null};
  function mostrar(){
    if(caja||cerrado)return;
    if(!document.body){addEventListener('DOMContentLoaded',mostrar,{once:true});return}
    caja=document.createElement('div');caja.id='instalar';
    caja.style.cssText='position:fixed;left:10px;right:10px;bottom:calc(88px + env(safe-area-inset-bottom));max-width:460px;margin:auto;z-index:2147483000;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:#0f1015;color:#fff;border:2px solid #E8500A;box-shadow:0 8px 24px rgba(0,0,0,.45);font:14px/1.25 system-ui,sans-serif';
    caja.innerHTML=`<img src="${icono}" alt="" width="40" height="40" style="border-radius:9px;flex:none"><div style="flex:1;min-width:0"><b>${nombre}</b><div style="opacity:.75;font-size:12px">${pedido?'Tenela como app en tu celular':'Tocá Compartir y después “Agregar a inicio”'}</div></div>`
      +(pedido?'<button type="button" data-si style="flex:none;border:0;border-radius:9px;padding:9px 14px;background:#E8500A;color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer">Instalar</button>':'')
      +'<button type="button" data-no aria-label="Cerrar" style="flex:none;border:0;background:none;color:#fff;font-size:22px;line-height:1;padding:4px;cursor:pointer">×</button>';
    caja.addEventListener('click',async e=>{e.stopPropagation();
      if(e.target.closest('[data-no]')){cerrado=true;sacar()}
      else if(e.target.closest('[data-si]')&&pedido){const p=pedido;pedido=null;sacar();p.prompt();await p.userChoice}});
    document.body.appendChild(caja);
  }
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();pedido=e;sacar();mostrar()});
  addEventListener('appinstalled',()=>{pedido=null;sacar()});
  if(iphone)mostrar();
})();
