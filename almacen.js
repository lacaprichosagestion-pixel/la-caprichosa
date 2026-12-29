/* Guarda comprimidos en este navegador los datos grandes (fixture, equipos, copia de la base).
   El navegador da unos 5 MB por sitio y con las estadísticas no entraban sin comprimir.
   Las páginas siguen usando localStorage igual que antes: esto solo cambia cómo se guarda adentro.
   Compresión: lz-string 1.5.0 de pieroxy, licencia MIT (abajo). */
var LZString=function(){var r=String.fromCharCode,o="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",n="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$",e={};function t(r,o){if(!e[r]){e[r]={};for(var n=0;n<r.length;n++)e[r][r.charAt(n)]=n}return e[r][o]}var i={compressToBase64:function(r){if(null==r)return"";var n=i._compress(r,6,function(r){return o.charAt(r)});switch(n.length%4){default:case 0:return n;case 1:return n+"===";case 2:return n+"==";case 3:return n+"="}},decompressFromBase64:function(r){return null==r?"":""==r?null:i._decompress(r.length,32,function(n){return t(o,r.charAt(n))})},compressToUTF16:function(o){return null==o?"":i._compress(o,15,function(o){return r(o+32)})+" "},decompressFromUTF16:function(r){return null==r?"":""==r?null:i._decompress(r.length,16384,function(o){return r.charCodeAt(o)-32})},compressToUint8Array:function(r){for(var o=i.compress(r),n=new Uint8Array(2*o.length),e=0,t=o.length;e<t;e++){var s=o.charCodeAt(e);n[2*e]=s>>>8,n[2*e+1]=s%256}return n},decompressFromUint8Array:function(o){if(null==o)return i.decompress(o);for(var n=new Array(o.length/2),e=0,t=n.length;e<t;e++)n[e]=256*o[2*e]+o[2*e+1];var s=[];return n.forEach(function(o){s.push(r(o))}),i.decompress(s.join(""))},compressToEncodedURIComponent:function(r){return null==r?"":i._compress(r,6,function(r){return n.charAt(r)})},decompressFromEncodedURIComponent:function(r){return null==r?"":""==r?null:(r=r.replace(/ /g,"+"),i._decompress(r.length,32,function(o){return t(n,r.charAt(o))}))},compress:function(o){return i._compress(o,16,function(o){return r(o)})},_compress:function(r,o,n){if(null==r)return"";var e,t,i,s={},u={},a="",p="",c="",l=2,f=3,h=2,d=[],m=0,v=0;for(i=0;i<r.length;i+=1)if(a=r.charAt(i),Object.prototype.hasOwnProperty.call(s,a)||(s[a]=f++,u[a]=!0),p=c+a,Object.prototype.hasOwnProperty.call(s,p))c=p;else{if(Object.prototype.hasOwnProperty.call(u,c)){if(c.charCodeAt(0)<256){for(e=0;e<h;e++)m<<=1,v==o-1?(v=0,d.push(n(m)),m=0):v++;for(t=c.charCodeAt(0),e=0;e<8;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1}else{for(t=1,e=0;e<h;e++)m=m<<1|t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t=0;for(t=c.charCodeAt(0),e=0;e<16;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1}0==--l&&(l=Math.pow(2,h),h++),delete u[c]}else for(t=s[c],e=0;e<h;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1;0==--l&&(l=Math.pow(2,h),h++),s[p]=f++,c=String(a)}if(""!==c){if(Object.prototype.hasOwnProperty.call(u,c)){if(c.charCodeAt(0)<256){for(e=0;e<h;e++)m<<=1,v==o-1?(v=0,d.push(n(m)),m=0):v++;for(t=c.charCodeAt(0),e=0;e<8;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1}else{for(t=1,e=0;e<h;e++)m=m<<1|t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t=0;for(t=c.charCodeAt(0),e=0;e<16;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1}0==--l&&(l=Math.pow(2,h),h++),delete u[c]}else for(t=s[c],e=0;e<h;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1;0==--l&&(l=Math.pow(2,h),h++)}for(t=2,e=0;e<h;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1;for(;;){if(m<<=1,v==o-1){d.push(n(m));break}v++}return d.join("")},decompress:function(r){return null==r?"":""==r?null:i._decompress(r.length,32768,function(o){return r.charCodeAt(o)})},_decompress:function(o,n,e){var t,i,s,u,a,p,c,l=[],f=4,h=4,d=3,m="",v=[],g={val:e(0),position:n,index:1};for(t=0;t<3;t+=1)l[t]=t;for(s=0,a=Math.pow(2,2),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;switch(s){case 0:for(s=0,a=Math.pow(2,8),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;c=r(s);break;case 1:for(s=0,a=Math.pow(2,16),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;c=r(s);break;case 2:return""}for(l[3]=c,i=c,v.push(c);;){if(g.index>o)return"";for(s=0,a=Math.pow(2,d),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;switch(c=s){case 0:for(s=0,a=Math.pow(2,8),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;l[h++]=r(s),c=h-1,f--;break;case 1:for(s=0,a=Math.pow(2,16),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;l[h++]=r(s),c=h-1,f--;break;case 2:return v.join("")}if(0==f&&(f=Math.pow(2,d),d++),l[c])m=l[c];else{if(c!==h)return null;m=i+i.charAt(0)}v.push(m),l[h++]=i+m.charAt(0),i=m,0==--f&&(f=Math.pow(2,d),d++)}}};return i}();"function"==typeof define&&define.amd?define(function(){return LZString}):"undefined"!=typeof module&&null!=module?module.exports=LZString:"undefined"!=typeof angular&&null!=angular&&angular.module("LZString",[]).factory("LZString",function(){return LZString});
(()=>{
  /* Los datos grandes (fixture, equipos, torneos) se guardan en IndexedDB, que tiene mucho más lugar que localStorage.
     localStorage queda solo con una marca ("null") para esas claves, así una versión vieja de la app ve "sin datos" y los vuelve a bajar.
     Como la app lee los datos sin esperar, los scripts de la página (type="text/x-almacen") se ejecutan recién cuando IndexedDB ya cargó.
     Si IndexedDB no está o tarda demasiado, sigue como antes: comprimido en localStorage. */
  let ls;try{ls=window.localStorage}catch(e){}
  const P=Storage.prototype;
  if(P.__lzAlmacen)return;
  const get0=P.getItem,set0=P.setItem,del0=P.removeItem,clr0=P.clear;
  const LZ='\u0001LZ1:',MARCA='null',MIN=50000,mem=new Map(),enIDB=new Set();
  const PRUEBA=/[?&#]almacen=prueba\b/.test(location.href)||!!window.__ALMACEN_PRUEBA;
  let db=null;
  const st=m=>db.transaction('kv',m).objectStore('kv');
  const put=(k,v)=>{try{st('readwrite').put(v,k)}catch(e){}};
  const del=k=>{try{st('readwrite').delete(k)}catch(e){}};
  const lzGet=(k)=>{const v=get0.call(ls,k);if(v===null||v.slice(0,LZ.length)!==LZ)return v;
    let d=null;try{d=LZString.decompressFromUTF16(v.slice(LZ.length))}catch(e){}return typeof d==='string'&&d?d:null};
  if(ls&&window.LZString){
    P.__lzAlmacen=true;
    P.getItem=function(k){
      if(this!==ls)return get0.call(this,k);
      k=String(k);if(mem.has(k))return mem.get(k);
      const d=lzGet(k);if(d!==null&&d.length>=MIN)mem.set(k,d);return d;
    };
    P.setItem=function(k,v){
      if(this!==ls)return set0.call(this,k,v);
      k=String(k);v=String(v);
      if(PRUEBA&&v.length<MIN){mem.set(k,v);return}/* en la prueba no se toca el localStorage de verdad */
      if(v.length<MIN){mem.delete(k);if(enIDB.has(k)){enIDB.delete(k);del(k)}return set0.call(this,k,v)}
      if(mem.get(k)===v)return;
      if(db){mem.set(k,v);enIDB.add(k);put(k,v);if(!PRUEBA){try{set0.call(this,k,MARCA)}catch(e){}}return}
      const c=LZ+LZString.compressToUTF16(v);
      set0.call(this,k,c);/* si no hay lugar avisa igual que antes y queda el valor viejo */
      mem.set(k,v);
    };
    P.removeItem=function(k){if(this===ls){k=String(k);if(PRUEBA){mem.set(k,null);if(enIDB.has(k)){enIDB.delete(k);del(k)}return}mem.delete(k);if(enIDB.has(k)){enIDB.delete(k);del(k)}}return del0.call(this,k)};
    P.clear=function(){if(this===ls){mem.clear();enIDB.clear();if(PRUEBA)return;if(db){try{st('readwrite').clear()}catch(e){}}}return clr0.call(this)};
  }
  /* abre IndexedDB, trae todo a memoria y pasa ahí lo grande que todavía esté en localStorage */
  const abrir=()=>new Promise((ok,no)=>{if(!window.indexedDB||!ls||!window.LZString)return no();
    const r=indexedDB.open(PRUEBA?'caprichosa-prueba':'caprichosa-almacen',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no()});
  const traer=d=>new Promise((ok,no)=>{const s=d.transaction('kv','readonly').objectStore('kv'),K=s.getAllKeys(),V=s.getAll();
    V.onsuccess=()=>ok(K.result.map((k,i)=>[k,V.result[i]]));V.onerror=()=>no(V.error)});
  const cargar=async()=>{
    const d=await abrir(),L=await traer(d);if(tarde)return;db=d;
    L.forEach(([k,v])=>{if(typeof v==='string'){mem.set(k,v);enIDB.add(k)}});
    for(let i=0;i<ls.length;i++){const k=ls.key(i),raw=get0.call(ls,k)||'';
      if(enIDB.has(k)||!(raw.slice(0,LZ.length)===LZ||raw.length>=MIN))continue;
      const v=lzGet(k);if(v===null)continue;mem.set(k,v);enIDB.add(k);put(k,v);if(!PRUEBA){try{set0.call(ls,k,MARCA)}catch(e){}}}
  };
  /* corre los scripts de la página en orden, una vez que los datos están en memoria */
  const correr=async()=>{
    const ya=document.readyState==='complete',aEL=window.addEventListener;
    if(ya)window.addEventListener=function(t,f,o){if((t==='load'||t==='DOMContentLoaded')&&typeof f==='function'){setTimeout(()=>f.call(window,new Event(t)),0);return}return aEL.call(this,t,f,o)};
    for(const s of [...document.querySelectorAll('script[type="text/x-almacen"]')]){
      const n=document.createElement('script');
      if(s.dataset.src){n.src=s.dataset.src;await new Promise(ok=>{n.onload=n.onerror=ok;s.replaceWith(n)})}
      else{n.textContent=s.textContent;s.replaceWith(n)}
    }
    if(ya)window.addEventListener=aEL;
  };
  const listoDOM=new Promise(ok=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',ok,{once:true}):ok());
  let tarde=false;
  const carga=Promise.race([cargar().catch(()=>{db=null}),new Promise(ok=>setTimeout(()=>{tarde=true;ok()},4000))]);
  Promise.all([listoDOM,carga]).then(correr);
})();
