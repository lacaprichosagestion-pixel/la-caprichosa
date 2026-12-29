/* Resultados de cada partido (goles, tarjetas, firmas, en vivo y final).
   Van en la tabla 'resultados', una fila por partido, aparte de las fechas y los cruces.
   Así guardar un gol manda solo ese partido, y cada celular baja solo los partidos que cambiaron.
   Lo bajado se guarda en este navegador ('resNube'); una fila con r vacío es un resultado borrado. */
(()=>{
  if(window.RES)return;
  const URL_BASE='https://xkgcvuidcfdhopidakdz.supabase.co',CLAVE='sb_publishable_ANNIUj_USk3HEEzUBUhnXA_Rh6l-IxL';
  const K='resNube',MARGEN=15000,TANDA=1000;
  const canon=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(q=>[q,x[q]])):x);
  /* se lee recién al usarlo: la app de jugadores cambia antes dónde guarda (claves 'pub_') */
  let st0=null;
  const S=()=>{if(st0)return st0;let x=null;try{x=JSON.parse(localStorage.getItem(K))}catch(e){}
    return st0=x&&typeof x==='object'&&x.r&&typeof x.h==='number'?x:{h:0,r:{}}};
  const guardar=()=>{try{localStorage.setItem(K,JSON.stringify(S()))}catch(e){}};
  /* junta filas que vinieron de la base; devuelve los ids que cambiaron */
  const aplicar=L=>{const cam=[];
    (L||[]).forEach(x=>{if(!x||x.id==null)return;const t=Date.parse(x.actualizado);if(t>S().h)S().h=t;
      const v=x.r==null?null:x.r;if(canon(S().r[x.id]??null)!==canon(v)){S().r[x.id]=v;cam.push(x.id)}});
    if((L||[]).length)guardar();return cam};
  /* desde cuándo pedir: con margen, por si una carga terminó de guardarse un poco después */
  const desde=()=>S().h?new Date(S().h-MARGEN).toISOString():null;
  let enCurso=null;
  /* baja solo las filas que cambiaron desde la última vez (la primera vez, todas) */
  const bajar=()=>enCurso||(enCurso=(async()=>{
    const d=desde(),L=[];
    for(let off=0;;off+=TANDA){
      /* la primera vez, en tandas ordenadas por partido (no se corren si alguien guarda mientras tanto) */
      const q='resultados?select=id,r,actualizado&limit='+TANDA+'&offset='+off+(d?'&order=actualizado,id&actualizado=gt.'+encodeURIComponent(d):'&order=id&r=not.is.null');
      const x=await fetch(URL_BASE+'/rest/v1/'+q,{headers:{apikey:CLAVE}});if(!x.ok)throw 0;
      const p=await x.json();if(!Array.isArray(p))throw 0;L.push(...p);if(p.length<TANDA)break;
    }
    if(!d&&!L.length&&!S().h){S().h=1;guardar()}/* tabla vacía: la próxima vez pide desde el principio igual, pero no hace falta repetir */
    return aplicar(L);
  })().finally(()=>{enCurso=null}));
  /* sube los partidos que cambiaron en este celular: [{id, r}] (r null = borrar) */
  const subir=async(filas,token)=>{
    if(!filas.length)return[];
    const x=await fetch(URL_BASE+'/rest/v1/resultados?on_conflict=id&select=id,r',{method:'POST',
      headers:{apikey:CLAVE,Authorization:'Bearer '+await token(),'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=representation'},
      body:JSON.stringify(filas.map(f=>({id:String(f.id),r:f.r==null?null:f.r})))});
    if(!x.ok)throw 0;const L=await x.json();if(!Array.isArray(L))throw 0;
    /* la hora no avanza con lo propio: así no se saltea lo que otro guardó al mismo tiempo */
    L.forEach(y=>{S().r[y.id]=y.r==null?null:y.r});guardar();return L;
  };
  /* resultados que hay (sin los borrados) */
  const vista=()=>{const o={};for(const k in S().r)if(S().r[k]!=null)o[k]=S().r[k];return o};
  /* fixture de la base (fechas y cruces) + resultados */
  const unir=F=>F?{...F,r:vista()}:F;
  window.RES={bajar,subir,aplicar,desde,vista,unir,canon};
})();
