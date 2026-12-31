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
 const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);endScan();currentCapture=null;photo=c;cropScreen()
}
function canvasOf(img,limit=2400){
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
 if(!w||!h)throw Error('Photo sans dimensions.');
 const scale=Math.min(1,limit/Math.min(w,h),7500/Math.max(w,h),Math.sqrt(8800000/(w*h)));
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
let cropPoints=null,cropSuggested=null,currentCapture=null;
function cropScreen(keep=false){
 if(!photo)return;
 if(!keep||!cropPoints){
  cropSuggested=findPaper(photo);
  cropPoints=cropSuggested?structuredClone(cropSuggested):wholePaper()
 }
 show('Vérifier le cadrage','<div class="stack"><div id="cropInfo" class="small"></div>'+
 '<div class="paperBox"><div class="paperStage"><canvas id="visual"></canvas><svg id="quad" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill-rule="evenodd"></path><polygon vector-effect="non-scaling-stroke"></polygon></svg>'+
 ['haut gauche','haut droit','bas droit','bas gauche'].map((s,i)=>'<button type="button" class="handle" aria-label="Coin '+s+'" data-id="'+i+'"></button>').join('')+
 '</div></div><div class="row wrap"><button type="button" id="autoFrame" class="text">Recadrage auto</button><button type="button" class="text" id="allFrame">Photo entière</button>'+btn('rotate','Pivoter','loop')+'</div>'+
 '<small>Déplace les quatre points autour du papier. Garde le magasin, tous les articles et le montant payé dans le cadre.</small>'+
 '<div class="row wrap">'+btn('scan','Reprendre la photo','camera')+btn('new','Montant seul')+'</div></div>',btn('readPhoto','Lire le ticket','scan','btn full'));
 const c=$('#visual'),g=c.getContext('2d'),scale=Math.min(1,1240/Math.max(photo.width,photo.height));
 c.width=Math.round(photo.width*scale);c.height=Math.round(photo.height*scale);g.drawImage(photo,0,0,c.width,c.height);
 const stage=$('.paperStage'),handles=Array.from(stage.querySelectorAll('.handle'));
 function draw(){
  const coords=cropPoints.map(([x,y])=>100*x+','+100*y);
  $('#quad polygon').setAttribute('points',coords.join(' '));
  $('#quad path').setAttribute('d','M0,0H100V100H0Z M'+coords.join(' L')+'Z');
  handles.forEach((b,i)=>{b.style.left=(100*cropPoints[i][0])+'%';b.style.top=(100*cropPoints[i][1])+'%'})
 }
 function reset(auto){
  cropPoints=auto&&cropSuggested?structuredClone(cropSuggested):wholePaper();
  $('#cropInfo').textContent=auto&&cropSuggested?'Bords détectés. La perspective sera redressée.':auto?'Bords peu visibles. Ajuste le cadre si nécessaire.':'La photo entière sera analysée.';
  draw()
 }
 $('#autoFrame').onclick=()=>reset(true);$('#allFrame').onclick=()=>reset(false);
 const move=(i,x,y)=>{
  const updated=cropPoints.slice();updated[i]=[x,y].map(a=>Math.max(0,Math.min(1,a)));
  if(validPaper(updated)){cropPoints=updated;$('#cropInfo').textContent='Cadrage ajusté. La photo d’origine reste disponible.';draw()}
 };
 handles.forEach((button,i)=>{
  button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId)};
  button.onpointermove=e=>{if(!button.hasPointerCapture(e.pointerId))return;const r=c.getBoundingClientRect();move(i,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)};
  button.onkeydown=e=>{
   const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;e.preventDefault();
   move(i,cropPoints[i][0]+d[0]*.01,cropPoints[i][1]+d[1]*.01)
  }
 });
 if(!keep)reset(true);else{$('#cropInfo').textContent='Ajuste les coins puis relance la lecture.';draw()}
}
function rotatePhoto(){
 const c=document.createElement('canvas');c.width=photo.height;c.height=photo.width;
 const ctx=c.getContext('2d');ctx.translate(c.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(photo,0,0);photo=c;cropScreen()
}
function cropPhoto(){
 try{currentCapture=flattenPaper(photo,cropPoints);readAll([currentCapture])}
 catch(e){scanError(e)}
}
function progress(s){if($('#progress'))$('#progress').textContent=s}
function stopEngine(){worker?.terminate();worker=null;stopRequest?.();stopRequest=null}
function runOCR(data,token,report=progress){
 return new Promise((ok,no)=>{
  if(token!==run)return no(Error('Lecture annulée.'));
  if(!worker)worker=new Worker(new URL('lecteur.js',document.baseURI));
  const timer=setTimeout(()=>finish(null,Error('Temps de lecture dépassé. Découpe le ticket en photos plus courtes.')),65000);
  function finish(r,e){clearTimeout(timer);stopRequest=null;if(e)no(e);else ok(r)}
  stopRequest=()=>finish(null,Error('Lecture annulée.'));
  worker.onmessage=({data})=>{if(token!==run)return;if(data.status)report(data.status);else finish(data.result,data.error?Error(data.error):null)};
  worker.onerror=e=>{e.preventDefault();finish(null,Error(e.message||'La tâche de lecture ne démarre pas.'))};
  worker.postMessage(data)
 })
}
function grey(c,limit=1240){
 const k=Math.min(2.4,limit/c.width,7350/c.height,Math.sqrt(6100000/(c.width*c.height)));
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
// Confronter les lectures sans fabriquer de montant. Une seconde passe peut
// retrouver le montant payé sur une autre ligne que celle de la première.
function chooseReading(attempts,db){
 const options=attempts.map(v=>({...v,p:parseTicket(v.raw,db)}));
 let picked=null;
 for(const v of options){
  const p=v.p,count=p.items.filter(i=>i.amount>0).length;
  let score=receiptScore(v.raw,db)+v.conf/9,raw=v.raw,joined=false;
  if(!p.total&&p.items.length&&sum(p.items)>0){
   const evidence=options.filter(w=>w.pass!==v.pass&&w.p.total===sum(p.items)&&w.p.quality>=1).sort((a,b)=>b.p.quality-a.p.quality)[0];
   if(evidence){
    // Reprendre uniquement une ligne effectivement reconnue sur la même photo.
    const extra=evidence.raw.split('\n').find(l=>{
      const got=endingPrice(l.trim());return got&&Math.abs(got.value)===evidence.p.total&&priceRank(norm(got.label))>0
    });
    if(extra){raw+='\n'+extra;joined=true;score=receiptScore(raw,db)+v.conf/9-6}
   }
  }
  if(p.stated&&count!==p.stated)score-=12;
  if(!picked||score>picked.score)picked={...v,raw,score,joined}
 }
 return picked
}
async function photoText(c,id,deep=false){
 let winner=null,local=false,attempts=[];
 const passes=[{mode:0,width:1240},{mode:4,width:1240,strips:true},{mode:4,width:965,strips:true,fine:true}];
 if(deep)passes.push({mode:3,width:1520,strips:true,fine:true},{mode:0,width:975,fine:true,psm:4});
 for(const [pass,config] of passes.entries()){
  if(id!==run)throw Error('Lecture annulée.');
  const payload={...config,...grey(c,config.width),pass};let r;
  const report=m=>progress('Passage '+(pass+1)+' sur '+passes.length+' · '+m);
  try{
   try{r=local?await readTicketLocal(payload,report):await runOCR(payload,id,report)}
   catch(e){
    if(id!==run||/dépassé|incomplet|indisponible/.test(e.message))throw e;
    stopEngine();local=true;report('Démarrage du lecteur de secours…');
    await new Promise(r=>setTimeout(r,25));r=await readTicketLocal(payload,report)
   }
  }catch(e){
   if(id!==run||!winner)throw e;
   metaScan+=' Un passage a été interrompu. Contrôle le résultat.';break
  }
  if(id!==run)throw Error('Lecture annulée.');
  for(const raw of new Set([r.text,r.aligned]))if(raw.trim())attempts.push({raw,conf:r.confidence,pass});
  winner=chooseReading(attempts,db);
  if(!winner)continue;
  const p=parseTicket(winner.raw,db),found=p.items.filter(i=>i.amount>0).length;
  if(!deep&&p.total>0&&found&&sum(p.items)===p.total&&(!p.stated||found===p.stated)&&(pass>0||(p.quality>1&&winner.conf>=73)))break
 }
 if(!winner)return '';
 if(winner.joined)metaScan+=' Montant vérifié par une autre lecture de cette photo.';
 if(winner.conf<72)metaScan+=' Certains caractères sont peu lisibles. Vérifie les libellés.';
 return winner.raw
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
async function readAll(parts,diagnostic=false,deep=false){
 const id=++run;metaScan='';waiting();let src='',texts=[];
 try{
  for(const [i,p] of parts.entries()){
   if(id!==run)return;
   $('#pageN').textContent=parts.length>1?'Photo '+(i+1)+' sur '+parts.length:'';
   if(p.type==='application/pdf'||/\.pdf$/i.test(p.name||'')){texts.push(...await pdfParts(p,id));continue}
   let c=p instanceof HTMLCanvasElement?p:await loadPicture(p);
   if(!(p instanceof HTMLCanvasElement))c=flattenPaper(c,findPaper(c));
   if(!i)src=previewData(c);
   texts.push(await photoText(c,id,deep))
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
 endScan();photo=null;currentCapture=null;metaScan='';
 if(files.length>5)return scanError(Error('Sélectionne jusqu’à cinq photos du même ticket.'));
 if(files.length===1&&files[0].type!=='application/pdf'&&!/\.pdf$/i.test(files[0].name)){
  const id=++run;waiting();try{const pic=await loadPicture(files[0]);if(run===id){photo=pic;cropScreen()}}catch(e){if(id===run)scanError(e)}
 }else readAll(files)
}
function cancelRead(){currentCapture=cropPoints=cropSuggested=null;run++;stopEngine();photo=null;imgSrc='';ocrText='';draft=null;metaScan='';lastFiles=[]}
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

