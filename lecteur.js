/* Moteur pour tickets. Le même fichier fonctionne en tâche de fond ou sur le fil principal. */
(function(host){
'use strict';
const background=typeof document==='undefined';
const base=background?new URL('.',location.href):new URL('./',document.baseURI);
let engine=null, api=null, precise=null, report=()=>{};
// Modèles français tessdata_fast et tessdata_best de Tesseract, licence Apache 2.0.
async function binary(name,size){
 const res=await fetch(new URL(name,base));
 if(!res.ok)throw Error('Fichier OCR indisponible ('+res.status+') · '+name);
 const v=new Uint8Array(await res.arrayBuffer());
 if(v.byteLength!==size)throw Error('Fichier OCR incomplet · '+name);
 return v
}
async function initialize(){
 if(engine&&api)return;
 report('Ouverture du moteur français…');
 if(!host.TesseractCore){
  if(background)importScripts(new URL('tesseract-core-lstm.js',base).href);
  else await new Promise((ok,no)=>{const s=document.createElement('script');s.src=new URL('tesseract-core-lstm.js',base);s.onload=ok;s.onerror=()=>no(Error('Chargement du moteur impossible.'));document.head.append(s)})
 }
 const [wasmBinary,fr]=await Promise.all([binary('tesseract-core-lstm.wasm',2855361),binary('francais.bin',1248107)]);
 const lib=await host.TesseractCore({wasmBinary,TesseractProgress:n=>{if(n>30)report('Lecture des lignes · '+Math.min(99,Math.round((n-30)*100/70))+' %')}});
 lib.FS.writeFile('fra.traineddata',fr);
 const instance=new lib.TessBaseAPI();
 if(instance.Init(null,'fra',1)!==0)throw Error('Impossible d’initialiser le français.');
 instance.SetVariable('preserve_interword_spaces','1');
 instance.SetVariable('user_defined_dpi','300');
 engine=lib;api=instance
}
// Moyenne et variance glissantes. Les colonnes cumulées limitent la mémoire sur Android.
function stripImage(file,size,chars,angle,w,h){
 if(!chars||size<8||chars.length<25)return file;
 const rad=angle*Math.PI/180,A=Math.cos(rad),B=Math.sin(rad);
 const ww=Math.ceil(w*Math.abs(A)+h*Math.abs(B))+30,hh=Math.ceil(h*Math.abs(A)+w*Math.abs(B))+30;
 const v=file.subarray(file.length-ww*hh);
 const points=chars.map(([x,y])=>[ww/2+A*(x-w/2)+B*(y-h/2),hh/2-B*(x-w/2)+A*(y-h/2)]).sort((a,b)=>a[1]-b[1]);
 const groups=[];
 for(const a of points){
  let r=groups.at(-1);
  if(!r||a[1]-r.y>.51*size)groups.push({y:a[1],xx:[a[0]]});
  else {r.y+=(a[1]-r.y)/(r.xx.length+1);r.xx.push(a[0])}
 }
 const good=groups.filter(r=>r.xx.length>=3);
 if(good.length<5||good.length>220)return file;
 const space=Math.ceil(size*.85),rows=[];
 for(let i=0;i<good.length;i++){
  const r=good[i],y0=Math.max(0,Math.round(Math.max(r.y-size*.94,i?(good[i-1].y+r.y)/2:0))),y1=Math.min(hh,Math.round(Math.min(r.y+size*.94,i+1<good.length?(good[i+1].y+r.y)/2:hh)));
  const x0=Math.max(0,Math.floor(Math.min(...r.xx)-2.4*size)),x1=Math.min(ww,Math.ceil(Math.max(...r.xx)+2.4*size));
  rows.push({y0,y1,x0,x1})
 }
 const height=rows.reduce((s,r)=>s+r.y1-r.y0+space,space);
 if(height*ww>12500000)return file;
 const head=new TextEncoder().encode('P5\n'+ww+' '+height+'\n255\n'),buf=new Uint8Array(ww*height+head.length);
 buf.fill(255);buf.set(head);
 let pos=space;
 for(const {y0,y1,x0,x1} of rows){
  for(let y=y0;y<y1;y++)buf.set(v.subarray(y*ww+x0,y*ww+x1),head.length+(pos++)*ww+x0);
  pos+=space
 }
 return buf
}
// Conserver la ponctuation. Mesurer l'alignement à partir des caractères
// de taille comparable plutôt que des bords du papier, des plis et des logos.
function printGeometry(g,w,h,clean){
 const visited=new Uint8Array(g.length),queue=new Int32Array(Math.min(g.length,200000)),blobs=[],heights=new Int32Array(150);
 const maxHeight=Math.max(36,Math.min(140,w/9));
 for(let k=w;k<g.length-w;k++){
  if(visited[k]||g[k]>147)continue;
  const x=k%w,y=Math.floor(k/w);
  let minx=x,maxx=x,miny=y,maxy=y,n=1;
  queue[0]=k;visited[k]=1;
  for(let j=0;j<n;j++){
   const p=queue[j],px=p%w,py=Math.floor(p/w);
   minx=Math.min(minx,px);maxx=Math.max(maxx,px);miny=Math.min(miny,py);maxy=Math.max(maxy,py);
   if(px<1||px>=w-1||py<1||py>=h-1||n>=queue.length-9)continue;
   for(let r=p-w;r<=p+w;r+=w)for(let t=r-1;t<=r+1;t++)if(!visited[t]&&g[t]<=147){visited[t]=1;queue[n++]=t}
  }
  const dx=maxx-minx+1,dy=maxy-miny+1;
  if(clean&&(n<=3||dy>2.2*maxHeight||dx>w*.45&&dy<=maxHeight*.16)){
   for(let j=0;j<n;j++)g[queue[j]]=255
  }
  if(dy>=8&&dy<=maxHeight&&dx>1&&dx<=2.4*dy&&n>.08*dx*dy&&n<.92*dx*dy&&x>w*.03&&x<w*.97){
   heights[dy]++;blobs.push([(minx+maxx)/2,(miny+maxy)/2,dy])
  }
 }
 let peak=0,size=0;
 for(let j=8;j<heights.length-2;j++){
  const count=heights[j-1]+1.5*heights[j]+heights[j+1];
  if(count*Math.sqrt(j)>peak){peak=count*Math.sqrt(j);size=j}
 }
 const chars=blobs.filter(b=>b[2]>.77*size&&b[2]<1.29*size);
 if(chars.length<36||chars.length>7000)return {size};
 const bins=new Int32Array(h+w+4),step=Math.max(3,Math.round(size*.19));
 function score(a){
  const slope=Math.tan(a*Math.PI/180);let best=0;
  for(let shift=0;shift<step;shift+=step/3){
   bins.fill(0);let s=0;
   for(let j=0;j<chars.length;j++){
    const c=chars[j],k=Math.floor((shift+c[1]-(c[0]-w/2)*slope+w*.5)/step);
    s+=bins[k]++
   }
   best+=s
  }
  return best
 }
 let angle=0,base=score(0),best=base;
 for(let a=-24;a<=24;a+=.4){let v=score(a);if(v>best){best=v;angle=a}}
 for(let a=angle-.38,last=angle+.38;a<last;a+=.04){let v=score(a);if(v>best){best=v;angle=a}}
 return {size,chars,angle:best>base*1.04&&Math.abs(angle)>.14?angle:0}
}
// Fermeture morphologique à l'échelle de l'impression thermique.
// Elle estime la couleur du papier de chaque côté d'un trait fin.
function thermal(p,w,h,mode){
 const r=Math.max(2,Math.min(10,Math.round(w/(mode===4?225:149)))),a=new Uint8Array(p.length),b=new Uint8Array(p.length),q=new Int32Array(Math.max(w,h));
 function pass(src,dst,len,n,step,jump,sign){
  for(let i=0,base=0;i<n;i++,base+=jump){
   let start=0,end=0;
   for(let x=-r;x<len;x++){
    let j=x+r;
    if(j<len){
     const y=src[base+j*step]*sign;
     while(end>start&&src[base+q[end-1]*step]*sign<=y)end--;
     q[end++]=j
    }
    if(x<0)continue;
    if(q[start]<x-r)start++;
    dst[base+x*step]=src[base+q[start]*step]
   }
  }
 }
 pass(p,a,w,h,1,w,1);pass(a,b,h,w,w,1,1);
 pass(b,a,w,h,1,w,-1);pass(a,b,h,w,w,1,-1);
 const hist=new Int32Array(256);
 for(let i=0;i<p.length;i++){
  const gap=Math.min(255,Math.round((b[i]-p[i])*290/(b[i]+80)));
  a[i]=Math.max(0,gap);hist[a[i]]++
 }
 let ceil=0,sum=0;
 for(let i=255;i>0;i--)if((sum+=hist[i])>p.length*.022){ceil=i;break}
 const cutoff=Math.max(12,Math.min(mode===4?53:42,ceil*(mode===4?.42:.32)));
 for(let i=0;i<a.length;i++)a[i]=Math.max(0,Math.min(255,128+(cutoff-a[i])*235/(cutoff*1.35)));
 return a
}
function processPixels(src,w,h,strong,mode=0){
 if(mode>=3)return thermal(src,w,h,mode)
 const out=new Uint8Array(w*h),S=new Float64Array(w),Q=new Float64Array(w);
 const R=Math.max(6,Math.min(38,Math.round(w/(mode===2?79:49))));
 const floor=mode===2?17:mode===1?10:12;
 function update(y,sign){for(let i=0,k=y*w;i<w;i++,k++){let a=src[k];S[i]+=a*sign;Q[i]+=a*a*sign}}
 for(let j=0;j<R;j++)update(j,1);
 for(let y=0;y<h;y++){
  if(y+R<h)update(y+R,1);if(y>R)update(y-R-1,-1);
  const height=Math.min(h,y+R+1)-Math.max(0,y-R);
  let s=0,q=0;
  for(let i=0;i<R;i++){s+=S[i];q+=Q[i]}
  for(let x=0,k=y*w;x<w;x++,k++){
   if(x+R<w){s+=S[x+R];q+=Q[x+R]}
   if(x>R){s-=S[x-R-1];q-=Q[x-R-1]}
   const count=height*(Math.min(w,x+R+1)-Math.max(0,x-R));
   const mean=s/count,dev=Math.sqrt(Math.max(0,q/count-mean*mean));
   const z=src[k],e=mean-z;
   const near=x>1&&y>1&&x<w-2&&y<h-2?(src[k-2]+src[k+2]+src[k-2*w]+src[k+2*w])*.25-z:0;
   const delta=e+(mode===2?1.15:mode===1?.12:.35)*near;
   const sig=Math.max(floor*(.52+mean/425),dev);
   const v=mode===1?(delta>.67*sig+1?0:255):Math.min(255,Math.max(0,279-(mode===2?186:162)*(delta-1)/sig));
   out[k]=v
  }
 }
 return out
}
function tilt(g,w,h){
 const xs=[],ys=[],step=Math.max(1,Math.floor(Math.sqrt(w*h/370000)));
 const x0=Math.floor(w*.05),y0=Math.floor(h*.09);
 for(let y=Math.max(step,y0);y<h-y0;y+=step)for(let x=x0;x<w-x0;x+=step){
  let k=y*w+x;if(g[k]<110){xs.push(x-w/2);ys.push(y)}
 }
 if(xs.length<100)return 0;
 const bins=new Int32Array(h+w+4);
 function score(degrees){
  bins.fill(0);const t=Math.tan(degrees*Math.PI/180);let s=0;
  for(let j=0;j<xs.length;j++){let i=Math.floor((ys[j]-xs[j]*t+w*.5)/3);s+=Math.min(600,bins[i]++)}
  return s
 }
 let zero=score(0),best=zero,angle=0;
 for(let a=-23;a<=23;a+=.5){let v=score(a);if(v>best){best=v;angle=a}}
 for(let a=angle-.46,end=angle+.47;a<end;a+=.08){let v=score(a);if(v>best){best=v;angle=a}}
 return best>zero*1.005&&Math.abs(angle)>.21?angle:0
}
function toPGM(g,w,h,ang){
 const rad=ang*Math.PI/180,A=Math.cos(rad),B=Math.sin(rad);
 const ww=Math.ceil(w*Math.abs(A)+h*Math.abs(B))+30,hh=Math.ceil(h*Math.abs(A)+w*Math.abs(B))+30;
 const head=new TextEncoder().encode('P5\n'+ww+' '+hh+'\n255\n'),buf=new Uint8Array(ww*hh+head.length);
 buf.fill(255);buf.set(head);
 for(let y=0;y<hh;y++){
  let a=-A*ww/2-B*(y-hh/2)+w/2,b=-B*ww/2+A*(y-hh/2)+h/2,p=y*ww+head.length;
  for(let x=0;x<ww;x++,a+=A,b+=B){
   const X=Math.round(a),Y=Math.round(b);if(X>=0&&X<w&&Y>=0&&Y<h)buf[p+x]=g[Y*w+X]
  }
 }
 return buf
}
function rows(tsv){
 const words=tsv.split('\n').map(s=>s.split('\t')).filter(a=>a[0]==='5'&&a[11]?.trim()).map(a=>({x:+a[6],y:+a[7]+(+a[9])/2,h:+a[9],text:a[11].trim()})).sort((a,b)=>a.y-b.y);
 const list=[];
 for(let word of words){
  let r=list.at(-1);
  if(!r||Math.abs(word.y-r.y)>.58*Math.max(10,Math.min(word.h,r.h))){list.push({y:word.y,h:word.h,items:[word]});continue}
  r.y=(r.y*r.items.length+word.y)/(r.items.length+1);r.items.push(word)
 }
 return list.map(r=>r.items.sort((a,b)=>a.x-b.x).map(i=>i.text).join(' ')).join('\n')
}
async function read(data,callback){
 report=callback;await initialize();
 let {pixels,width,height,strong}=data;
 report(data.mode===4?'Isolation des lignes et des prix…':strong?'Deuxième lecture avec contraste renforcé…':'Correction des ombres et de l’inclinaison…');
 const mode=data.mode??(strong?1:0);
 if(data.fine&&!precise){
  report('Chargement du modèle de précision…');
  const bytes=await binary('francais-fin.bin',3972885);
  engine.FS.writeFile('fraf.traineddata',bytes);
  const second=new engine.TessBaseAPI();
  if(second.Init(null,'fraf',1)!==0)throw Error('Modèle de précision indisponible.');
  second.SetVariable('preserve_interword_spaces','1');
  second.SetVariable('user_defined_dpi','300');
  precise=second
 }
 const reader=data.fine?precise:api;
 const g=processPixels(pixels,width,height,strong,mode),geom=printGeometry(g,width,height,true),angle=geom.angle??tilt(g,width,height);
 const original=toPGM(g,width,height,angle);const file=data.strips||(data.strips==null&&mode>=3)?stripImage(original,geom.size,geom.chars,angle,width,height):original;
 try{
  engine.FS.writeFile('/input',file);
  if(reader.SetImageFile(1,0)===1)throw Error('Image non reconnue.');
  reader.SetVariable('tessedit_pageseg_mode',String(data.psm||(strong?4:6)));reader.SetSourceResolution(300);
  if(reader.Recognize(null)<0)throw Error('La lecture a été interrompue.');
  return {text:reader.GetUTF8Text(),aligned:rows(reader.GetTSVText(0)),confidence:reader.MeanTextConf(),angle,size:geom.size}
 }finally{reader.Clear();try{engine.FS.unlink('/input')}catch{}}
}
if(background)host.onmessage=async({data})=>{
 try{const result=await read(data,status=>host.postMessage({status}));host.postMessage({result})}
 catch(e){host.postMessage({error:e.message||String(e)})}
};
else host.readTicketLocal=read
})(globalThis);

