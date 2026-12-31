/* En iPhone y Mac los emojis ya son los de Apple. En el resto se cambian por dibujos 3D (Fluent Emoji de Microsoft, licencia MIT). */
(()=>{
if(/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent))return;
const HAY=new Set('1f31f 1f321-fe0f 1f327-fe0f 1f32d 1f354 1f37a 1f37b 1f381 1f389 1f38a 1f3a5 1f3ac 1f3af 1f3c1 1f3c3 1f3c6 1f3df-fe0f 1f440 1f441-fe0f 1f447 1f449 1f44a 1f44f 1f451 1f455 1f45f 1f464 1f465 1f499 1f49a 1f49b 1f49c 1f4a5 1f4aa 1f4b0 1f4b2 1f4b5 1f4b8 1f4c4 1f4c5 1f4c6 1f4ca 1f4cb 1f4cc 1f4cd 1f4d2 1f4d6 1f4dd 1f4e2 1f4e3 1f4e8 1f4f1 1f4f2 1f4f5 1f4f7 1f4f8 1f501 1f50e 1f512 1f513 1f514 1f51c 1f525 1f534 1f535 1f552 1f5a4 1f5bc-fe0f 1f5d1-fe0f 1f5d3-fe0f 1f602 1f60d 1f60e 1f648 1f64c 1f680 1f6a8 1f6ab 1f6e1-fe0f 1f7e0 1f7e1 1f7e2 1f7e3 1f7e5 1f7e8 1f90d 1f91d 1f929 1f945 1f947 1f948 1f949 1f969 1f973 1f9e1 1f9e4 1f9fe 1fa84 1fa93 23f0 23f1-fe0f 23f3 2600-fe0f 2611-fe0f 261d-fe0f 2696-fe0f 26a0-fe0f 26aa 26ab 26bd 26c8-fe0f 26d4 2705 270a 270f-fe0f 2744-fe0f 274c 2757 2764-fe0f 2795 2796 27a1-fe0f 2b07-fe0f 2b50'.split(' '));
const RX=/(?:[\u{1F1E6}-\u{1F1FF}]{2}|[\u2300-\u23FF\u2600-\u27BF\u2B00-\u2BFF\u{1F300}-\u{1FAFF}]\uFE0F?[\u{1F3FB}-\u{1F3FF}]?(?:\u200D[\u2600-\u27BF\u{1F300}-\u{1FAFF}]\uFE0F?)*)/gu;
const archivo=e=>{const c=[...e].map(x=>x.codePointAt(0).toString(16).padStart(4,'0'));
  return[c.join('-'),c.filter(x=>x!=='fe0f').join('-'),c.concat('fe0f').join('-')].find(n=>HAY.has(n))};
const NO='SCRIPT,STYLE,TEXTAREA,OPTION,SELECT,TITLE,svg,[contenteditable]';
function cambiar(t){
  const p=t.parentElement;if(!p||p.closest(NO))return;
  const s=t.nodeValue;RX.lastIndex=0;if(!RX.test(s))return;RX.lastIndex=0;
  const F=document.createDocumentFragment();let desde=0,m,hubo=false;
  while((m=RX.exec(s))){const n=archivo(m[0]);if(!n)continue;
    const i=new Image();i.src='emoji/'+n+'.webp';i.alt=m[0];i.draggable=false;i.className='emo';i.onerror=()=>i.replaceWith(i.alt);
    F.append(s.slice(desde,m.index),i);desde=m.index+m[0].length;hubo=true}
  if(!hubo)return;F.append(s.slice(desde));t.replaceWith(F);
}
function recorrer(n){
  if(n.nodeType===3)return cambiar(n);if(n.nodeType!==1)return;
  const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())L.push(w.currentNode);L.forEach(cambiar);
}
const st=document.createElement('style');st.textContent='img.emo{display:inline-block!important;width:1.2em!important;height:1.2em!important;margin:0 .05em;vertical-align:-.22em;border:0;border-radius:0;box-shadow:none;background:none}';document.head.append(st);
const arrancar=()=>{recorrer(document.body);new MutationObserver(L=>L.forEach(r=>r.type==='characterData'?cambiar(r.target):r.addedNodes.forEach(recorrer))).observe(document.body,{childList:true,subtree:true,characterData:true})};
document.body?arrancar():addEventListener('DOMContentLoaded',arrancar);
})();
