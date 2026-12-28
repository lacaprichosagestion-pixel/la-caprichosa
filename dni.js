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
/* el lector propio del celular (Android/Chrome) es mucho más rápido en vivo; si no está, se usa zxing */
let nativo=null;
const lectorNativo=async()=>{
  if(nativo!==null)return nativo;nativo=false;
  try{if('BarcodeDetector' in window){const F=await BarcodeDetector.getSupportedFormats();const q=['pdf417','qr_code'].filter(x=>F.includes(x));if(q.length)nativo=new BarcodeDetector({formats:q})}}catch(e){}
  return nativo;
};
/* en vivo se lee la franja del medio, donde está el recuadro, a buena resolución */
async function leerCuadro(v){
  const w=v.videoWidth,h=v.videoHeight,cw=Math.round(w*.9),ch=Math.round(h*.6),k=Math.min(1,1600/cw);
  lienzo.width=Math.round(cw*k);lienzo.height=Math.round(ch*k);
  const x=lienzo.getContext('2d',{willReadFrequently:true});x.drawImage(v,(w-cw)/2,(h-ch)/2,cw,ch,0,0,lienzo.width,lienzo.height);
  const n=await lectorNativo();
  if(n){try{const R=(await n.detect(v)).map(r=>({text:r.rawValue}));if(R.length)return R}catch(e){}}
  return ZXingWASM.readBarcodes(x.getImageData(0,0,lienzo.width,lienzo.height),{formats:['PDF417','QRCode'],tryHarder:true,maxNumberOfSymbols:1});
}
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
    <div style="position:relative;width:100%"><video playsinline muted autoplay style="display:block;width:100%;max-height:55vh;object-fit:contain;background:#000;border-radius:12px"></video>
    <i aria-hidden="true" style="position:absolute;left:5%;right:5%;top:20%;bottom:20%;border:3px solid #E8500A;border-radius:10px;box-shadow:0 0 0 999px rgba(0,0,0,.28);pointer-events:none"></i></div>
    <p data-aviso style="margin:0;font-size:14px;color:#ffb27a" aria-live="polite">Abriendo la cámara…</p>
    <p style="margin:0;font-size:13px;opacity:.8">Poné el código dentro del recuadro. Se lee solo, no hace falta tocar nada.</p>
    <button type="button" class="ing-b" data-cerrar>Cancelar</button>
    <label style="display:block;cursor:pointer;margin:0;font-size:13px;text-decoration:underline;opacity:.85">¿No lo lee? Probá con una foto<input type="file" accept="image/*" capture="environment" hidden></label>`;
  document.body.append(d);
  const v=d.querySelector('video'),aviso=t=>d.querySelector('[data-aviso]').textContent=t;
  let flujo=null,fin=false;
  const cerrar=()=>{fin=true;flujo?.getTracks().forEach(t=>t.stop());d.remove()};
  const probar=R=>{
    if(fin)return true;
    for(const r of R){const p=datos(r.text);if(p){cerrar();listo(p);return true}}
    if(R.length)aviso('Leí un código pero no es el formato que conozco. Probá con el otro lado del DNI.');
    return false;
  };
  d.querySelector('[data-cerrar]').onclick=cerrar;
  d.querySelector('input').onchange=async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    aviso('Leyendo la foto…');
    try{await cargar();const img=await createImageBitmap(f);const R=await leer(img,img.width,img.height);
      if(!probar(R)&&!R.length)aviso('No pude leer esa foto. Que el código se vea entero, con luz y sin reflejos.')}
    catch(x){aviso('No se pudo leer. Probá de nuevo.')}
  };
  (async()=>{
    try{await cargar()}catch(e){return aviso('No se pudo cargar el lector. Revisá la conexión y probá de nuevo.')}
    try{flujo=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1920},height:{ideal:1080}},audio:false})}
    catch(e){return aviso('No se pudo abrir la cámara. Dale permiso o sacá una foto del código.')}
    if(fin)return flujo.getTracks().forEach(t=>t.stop());
    v.srcObject=flujo;v.play().catch(()=>{});aviso('Buscando el código…');
    /* enfoque automático continuo donde el celular lo permite: el código de barras chico necesita foco */
    try{const t=flujo.getVideoTracks()[0],c=t.getCapabilities?.()||{};if((c.focusMode||[]).includes('continuous'))await t.applyConstraints({advanced:[{focusMode:'continuous'}]})}catch(e){}
    let vueltas=0;
    const vuelta=async()=>{
      if(fin)return;
      if(!d.isConnected)return cerrar();
      if(v.readyState>=2&&v.videoWidth)try{
        vueltas++;
        /* casi siempre se lee el recuadro; de vez en cuando, la imagen entera por si el código quedó afuera */
        if(probar(vueltas%5?await leerCuadro(v):await leer(v,v.videoWidth,v.videoHeight)))return;
        if(vueltas===40)aviso('Todavía no lo leo. Acercá o alejá un poco el DNI, con buena luz y sin reflejos.');
      }catch(e){}
      setTimeout(vuelta,120);
    };
    vuelta();
  })();
};
})();
