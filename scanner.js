'use strict';
let photo=null, metaScan='',lastFiles=[],cameraStream=null,stopRequest=null,osc=0;
const lookPanel=()=>document.getElementById('scanner');
function scan(){
 if(modal.open)modal.close();
 if(location.hash!=='#scanner')location.hash='scanner';
 lookPanel().scrollTop=0;updateHash()
}
function endScan(){
 if(location.hash==='#scanner')history.replaceState(null,'',location.pathname+location.search);
 stopLive();updateHash()
}
function updateHash(){
 document.body.classList.add("scannerReady");
 const active=location.hash==='#scanner';document.body.classList.toggle('scanning',active);
 for(const e of document.querySelectorAll('body > header,body > main,body > #status'))e.inert=active;
 if(!active)stopLive();else {$('#nativeHint').textContent=demo?'Exemple en cours. Les ajouts resteront temporaires.':'Photo et analyse sur cet appareil.';lookPanel().scrollTop=0}
}
window.addEventListener('hashchange',updateHash);
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&location.hash==='#scanner')endScan()});
function stopLive(){osc++;cameraStream?.getTracks().forEach(t=>t.stop());cameraStream=null;$('#lens').srcObject=null;$('#livebox').hidden=true;$('#camIssue').textContent=''}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cameraStream)stopLive()});
async function openCamera(){
 stopLive();const n=osc;$('#camIssue').textContent='Ouverture de l’appareil photo…';
 try{
 if(!navigator.mediaDevices?.getUserMedia)throw Error();
 const v=$('#lens'),s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:2560},height:{ideal:1920}},audio:false});
 if(n!==osc||location.hash!=='#scanner'){s.getTracks().forEach(t=>t.stop());return}
 cameraStream=s;v.srcObject=s;$('#livebox').hidden=false;await v.play();$('#camIssue').textContent='';$('#livebox').scrollIntoView({block:'nearest'})
 }catch(e){if(n!==osc)return;stopLive();$('#camIssue').textContent='Caméra directe indisponible. Autorise la caméra dans le navigateur ou utilise « Prendre une photo » ou « Galerie ». '}
}
function snapshot(){
 const v=$('#lens');if(!v.videoWidth)return;
 const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);endScan();photo=c;cropScreen()
}
function canvasOf(img,limit=2400){
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
 if(!w||!h)throw Error('Photo sans dimensions.');
 const scale=Math.min(1,limit/Math.min(w,h),4400/Math.max(w,h),Math.sqrt(7700000/(w*h)));
 const c=document.createElement('canvas');c.width=Math.round(w*scale);c.height=Math.round(h*scale);
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
 return c
}
async function loadPicture(f){
 if(f.size>28*1024*1024)throw Error('Photo de plus de 28 Mo. Choisis une image plus petite.');
 let b;
 try{b=await createImageBitmap(f);return canvasOf(b)}
 catch{
  const url=URL.createObjectURL(f);try{const img=new Image();img.src=url;await img.decode();return canvasOf(img)}
  catch{throw Error('Cette image est illisible. Choisis une photo JPEG, PNG ou une capture d’écran.')}finally{URL.revokeObjectURL(url)}
 }finally{b?.close()}
}
function cropScreen(){
 const dims=['Gauche','Droite','Haut','Bas'];
 show('Vérifier le cadrage',`<div class="stack"><div class="frame"><canvas id="visual"></canvas><div id="outline"></div></div>
 <div class="row"><small>Le ticket doit être droit et entier.</small>${btn('rotate','Pivoter','loop')}</div>
 <details><summary>Recadrer le ticket</summary>${dims.map((s,i)=>'<label>'+s+'<input id="edge'+i+'" type="range" min="0" max="46" value="0"></label>').join('')}</details>
 <div class="row wrap">${btn('scan','Reprendre la photo','camera')}${btn('new','Montant seul')}</div></div>`,btn('readPhoto','Lire le ticket','scan','btn full'));
 const c=$('#visual');c.width=photo.width;c.height=photo.height;c.getContext('2d').drawImage(photo,0,0);
 const box=$('#outline');function edge(){const [l,r,t,b]=edges();box.style.inset=t+'% '+r+'% '+b+'% '+l+'%'}
 for(let i=0;i<4;i++)$('#edge'+i).oninput=edge;edge()
}
const edges=()=>[0,1,2,3].map(i=>+$('#edge'+i).value);
function rotatePhoto(){
 const c=document.createElement('canvas');c.width=photo.height;c.height=photo.width;
 const ctx=c.getContext('2d');ctx.translate(c.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(photo,0,0);photo=c;cropScreen()
}
function cropPhoto(){
 const [l,r,t,b]=edges(),w=photo.width,h=photo.height,c=document.createElement('canvas');
 c.width=Math.round(w*(100-l-r)/100);c.height=Math.round(h*(100-t-b)/100);
 c.getContext('2d').drawImage(photo,w*l/100,h*t/100,c.width,c.height,0,0,c.width,c.height);
 photo=c;readAll([c])
}
function progress(s){if($('#progress'))$('#progress').textContent=s}
function stopEngine(){worker?.terminate();worker=null;stopRequest?.();stopRequest=null}
function runOCR(data,token){
 return new Promise((ok,no)=>{
  if(token!==run)return no(Error('Lecture annulée.'));
  if(!worker)worker=new Worker(new URL('lecteur.js',document.baseURI));
  const timer=setTimeout(()=>finish(null,Error('Temps de lecture dépassé. Découpe le ticket en photos plus courtes.')),65000);
  function finish(r,e){clearTimeout(timer);stopRequest=null;if(e)no(e);else ok(r)}
  stopRequest=()=>finish(null,Error('Lecture annulée.'));
  worker.onmessage=({data})=>{if(token!==run)return;if(data.status)progress(data.status);else finish(data.result,data.error?Error(data.error):null)};
  worker.onerror=e=>{e.preventDefault();finish(null,Error(e.message||'La tâche de lecture ne démarre pas.'))};
  worker.postMessage(data)
 })
}
function grey(c){
 const k=Math.min(2.4,1580/c.width,3950/c.height,Math.sqrt(4600000/(c.width*c.height)));
 const width=Math.round(c.width*k),height=Math.round(c.height*k);
 if(width<90||height<70)throw Error('Le cadrage est trop serré ou l’image trop petite.');
 const tmp=document.createElement('canvas');tmp.width=width;tmp.height=height;
 const g=tmp.getContext('2d',{willReadFrequently:true});g.fillStyle='white';g.fillRect(0,0,width,height);g.drawImage(c,0,0,width,height);
 const b=g.getImageData(0,0,width,height).data,pixels=new Uint8Array(width*height);
 let dark=0;
 for(let i=0,j=0;i<b.length;i+=4,j++){pixels[j]=(b[i]*77+b[i+1]*150+b[i+2]*29)>>8;if(pixels[j]<95)dark++}
 if(dark>pixels.length*.78)for(let k=0;k<pixels.length;k++)pixels[k]=255-pixels[k];
 tmp.width=1;return {pixels,width,height}
}
async function photoText(c,id){
 const data=grey(c);let winner='',best=-1000,conf=0,local=false;
 for(const strong of [false,true]){
  if(id!==run)throw Error('Lecture annulée.');
  const payload={...data,strong};let r;
  try{r=local?await readTicketLocal(payload,progress):await runOCR(payload,id)}
  catch(e){
   if(id!==run||/dépassé|incomplet|indisponible/.test(e.message))throw e;
   stopEngine();local=true;progress('Démarrage du lecteur de secours…');
   await new Promise(r=>setTimeout(r,25));r=await readTicketLocal(payload,progress)
  }
  for(const s of [r.text,r.aligned]){
   const score=receiptScore(s,db)+r.confidence/16;
   if(s.trim()&&score>best){best=score;winner=s;conf=r.confidence}
  }
  const p=parseTicket(winner,db);
  if(p.total&&sum(p.items)===p.total&&p.quality>1&&conf>=70)break
 }
 if(conf<70)metaScan+=' Lecture incertaine, vérifie chaque ligne.';
 return winner
}
function previewData(c){
 const small=document.createElement('canvas'),k=Math.min(1,1200/c.width,3000/c.height);small.width=Math.round(c.width*k);small.height=Math.round(c.height*k);
 small.getContext('2d').drawImage(c,0,0,small.width,small.height);return small.toDataURL('image/jpeg',.84)
}
async function pdfParts(file,id){
 if(file.size>28*1024*1024)throw Error('Le PDF dépasse 28 Mo.');
 const pdfjs=await import('./pdf.min.js');pdfjs.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.js',document.baseURI).href;
 const pdf=await pdfjs.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,useSystemFonts:true}).promise;
 const texts=[];
 try{
 if(pdf.numPages>5)throw Error('Sélectionne un PDF de cinq pages maximum.');
 for(let n=1;n<=pdf.numPages&&id===run;n++){
  progress('Document · page '+n+' sur '+pdf.numPages);
  const p=await pdf.getPage(n);let content=await p.getTextContent(),lines=[];
  for(const word of content.items.filter(i=>i.str?.trim())){
   const y=word.transform[5];let row=lines.find(r=>Math.abs(r.y-y)<2.5);
   if(!row){row={y,words:[]};lines.push(row)}row.words.push(word)
  }
  let txt=lines.sort((a,b)=>b.y-a.y).map(l=>l.words.sort((a,b)=>a.transform[4]-b.transform[4]).map(w=>w.str).join(' ')).join('\n');
  if(!/\d[.,]\d{2}/.test(txt)||!parseTicket(txt,db).items.length){
   const c=document.createElement('canvas'),v=p.getViewport({scale:1}),vp=p.getViewport({scale:Math.min(1700/v.width,3700/v.height,4)});c.width=vp.width;c.height=vp.height;await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
   const o=await photoText(c,id);if(receiptScore(o,db)>receiptScore(txt,db)||!txt.trim())txt=o
  }
  texts.push(txt);p.cleanup()
 }
 }finally{await pdf.destroy()}
 return texts
}
function scanError(e){
 show('Lecture à reprendre',`<div class="stack"><div class="note warn">${esc(e.message||String(e))}</div><small>Vérifie la netteté et l’éclairage. Si tu as déjà le texte du ticket, tu peux le coller directement.</small>${photo?btn('reframe','Revoir le cadrage','edit','btn'):''}${btn('scan','Autre photo ou texte','scan','btn soft')}${btn('new','Saisir le montant','plus','btn alt')}${btn('testocr','Tester le moteur de lecture')}</div>`)
}
function waiting(){
 show('Lecture sur cet appareil','<div class="empty"><div class="loader"></div><b id="progress" aria-live="polite">Préparation de l’image…</b><small id="pageN"></small><small>Aucune photo n’est envoyée.</small></div>',btn('cancel','Annuler','','btn soft full'))
}
async function readAll(parts,diagnostic=false){
 const id=++run;metaScan='';waiting();let src='',texts=[];
 try{
  for(const [i,p] of parts.entries()){
   if(id!==run)return;
   $('#pageN').textContent=parts.length>1?'Photo '+(i+1)+' sur '+parts.length:'';
   if(p.type==='application/pdf'||/\.pdf$/i.test(p.name||'')){texts.push(...await pdfParts(p,id));continue}
   const c=p instanceof HTMLCanvasElement?p:await loadPicture(p);
   if(!i)src=previewData(c);
   texts.push(await photoText(c,id))
  }
  if(id!==run)return;
  const {raw,trimmed}=combineParts(texts);if(trimmed)metaScan+=' '+trimmed+' lignes de chevauchement retirées.';
  if(texts.length>1)metaScan+=' Vérifie les raccords entre les pages.';
  const detail=parseTicket(raw,db);
  if(diagnostic){
   const success=detail.total===4980&&sum(detail.items)===4980&&detail.items.length===7;
   show('Test du scanner',`<div class="stack"><div class="note ${success?'good':'warn'}">${success?'Lecture réussie · 6 articles et 1 remise, soit 49,80 €.':'Vérification nécessaire. Le ticket témoin n’a pas été entièrement reconnu.'}</div><textarea readonly aria-label="Résultat du test">${esc(raw)}</textarea><small>Le test utilise une image générée sur cet appareil. Aucune opération n’est enregistrée.</small>${btn('scan','Scanner mon ticket','scan','btn')}</div>`);return
  }
  if(!raw.trim())throw Error('Aucun texte lisible sur la photo.');
  analyse(raw,src)
 }catch(e){if(id===run)scanError(e)}finally{if(run===id)stopEngine()}
}
async function selected(files){
 if(!files.length)return;
 endScan();photo=null;metaScan='';
 if(files.length>5)return scanError(Error('Sélectionne jusqu’à cinq photos du même ticket.'));
 if(files.length===1&&files[0].type!=='application/pdf'&&!/\.pdf$/i.test(files[0].name)){
  const id=++run;waiting();try{const pic=await loadPicture(files[0]);if(run===id){photo=pic;cropScreen()}}catch(e){if(id===run)scanError(e)}
 }else readAll(files)
}
function cancelRead(){run++;stopEngine();photo=null;imgSrc='';ocrText='';draft=null;metaScan='';lastFiles=[]}
for(const k of ['cameraInput','galleryInput','pdfInput']){
 const input=document.getElementById(k);
 input.onchange=e=>{let files=Array.from(e.target.files);e.target.value='';selected(files)}
}
document.getElementById('closeScanner').onclick=endScan;
document.getElementById('openLive').onclick=openCamera;
document.getElementById('snap').onclick=snapshot;
document.getElementById('stopLive').onclick=stopLive;
document.getElementById('ocrTextBtn').onclick=()=>{let s=$('#pasted').value.trim();if(s){endScan();$('#pasted').value='';metaScan='';analyse(s)}else $('#pasted').focus()};
document.getElementById('manualBtn').onclick=()=>{endScan();start()};
document.getElementById('diagBtn').onclick=()=>{endScan();readAll([sample()],true)};
document.getElementById('nativeHint').textContent='Photo et analyse sur cet appareil.';
updateHash()

