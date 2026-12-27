/* Lee el código del DNI argentino (PDF417 en la tarjeta, QR en el electrónico).
   Todo se procesa en el celular: no se sube ninguna foto y solo se usan nombre y documento. */
(()=>{
const limpio=t=>t.trim().toLowerCase().replace(/(^|[\s'-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase());
function datos(texto){
  const c=String(texto).split('@').map(x=>x.trim());
  let ape,nom,doc;
  if(c.length>=8&&/^[MFX]$/i.test(c[3])){ape=c[1];nom=c[2];doc=c[4]}           /* tarjeta desde 2012 */
  else if(c.length>=9&&c[0]===''){doc=c[1];ape=c[4];nom=c[5]}                   /* tarjeta anterior */
  else return null;
  doc=(doc||'').replace(/\D/g,'');
  if(!/^\d{7,9}$/.test(doc)||!ape||!nom)return null;
  return{dni:doc,nombre:limpio(nom+' '+ape)};
}
let libreria=null;
const cargar=()=>libreria||(libreria=new Promise((ok,mal)=>{
  const s=document.createElement('script');s.src='zxing.js';
  s.onload=()=>{ZXingWASM.prepareZXingModule({overrides:{locateFile:(p,pre)=>p.endsWith('.wasm')?'zxing_reader.wasm':pre+p}});ok()};
  s.onerror=()=>{libreria=null;s.remove();mal()};document.head.append(s)}));
const lienzo=document.createElement('canvas');
async function leer(fuente,w,h){
  const k=Math.min(1,1920/Math.max(w,h));lienzo.width=Math.round(w*k);lienzo.height=Math.round(h*k);
  const x=lienzo.getContext('2d',{willReadFrequently:true});x.drawImage(fuente,0,0,lienzo.width,lienzo.height);
  return ZXingWASM.readBarcodes(x.getImageData(0,0,lienzo.width,lienzo.height),{formats:['PDF417','QRCode'],tryHarder:true,maxNumberOfSymbols:3});
}
window.LEER_DNI=listo=>{
  if(document.getElementById('dnicam'))return;
  const d=document.createElement('div');d.id='dnicam';
  d.style.cssText='position:fixed;inset:0;z-index:9999;background:#0e1014;color:#fff;display:flex;flex-direction:column;gap:12px;padding:16px;text-align:center;overflow:auto';
  d.innerHTML=`<strong style="font-size:18px">Escaneá tu DNI</strong><p style="margin:0;font-size:14px">Acercá el código: en la tarjeta está en el frente (las barras); en el DNI nuevo es el QR del dorso.</p>
    <video playsinline muted style="width:100%;max-height:55vh;object-fit:contain;background:#000;border-radius:12px"></video>
    <p data-aviso style="margin:0;font-size:14px;color:#ffb27a" aria-live="polite">Abriendo la cámara…</p>
    <label class="ing-b" style="display:flex;align-items:center;justify-content:center;cursor:pointer;margin:0">Sacar una foto del código<input type="file" accept="image/*" capture="environment" hidden></label>
    <button type="button" class="ing-b" data-cerrar>Completar a mano</button>`;
  document.body.append(d);
  const v=d.querySelector('video'),aviso=t=>d.querySelector('[data-aviso]').textContent=t;
  let flujo=null,fin=false;
  const cerrar=()=>{fin=true;flujo?.getTracks().forEach(t=>t.stop());d.remove()};
  const probar=R=>{
    if(fin)return true;
    for(const r of R){const p=datos(r.text);if(p){cerrar();listo(p);return true}}
    if(R.length)aviso('Leí un código pero no es el formato que conozco. Probá con el otro lado o completá a mano.');
    return false;
  };
  d.querySelector('[data-cerrar]').onclick=cerrar;
  d.querySelector('input').onchange=async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    aviso('Leyendo la foto…');
    try{await cargar();const img=await createImageBitmap(f);const R=await leer(img,img.width,img.height);
      if(!probar(R)&&!R.length)aviso('No pude leer esa foto. Que el código se vea entero, con luz y sin reflejos.')}
    catch(x){aviso('No se pudo leer. Completá tus datos a mano.')}
  };
  (async()=>{
    try{await cargar()}catch(e){return aviso('No se pudo cargar el lector. Completá a mano.')}
    try{flujo=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1920},height:{ideal:1080}},audio:false})}
    catch(e){return aviso('No se pudo abrir la cámara. Sacá una foto o completá a mano.')}
    if(fin)return flujo.getTracks().forEach(t=>t.stop());
    v.srcObject=flujo;v.play().catch(()=>{});aviso('Buscando el código…');
    const vuelta=async()=>{
      if(fin)return;
      if(!d.isConnected)return cerrar();
      if(v.readyState>=2&&v.videoWidth)try{if(probar(await leer(v,v.videoWidth,v.videoHeight)))return}catch(e){}
      setTimeout(vuelta,250);
    };
    vuelta();
  })();
};
})();
