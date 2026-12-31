/* Moteur pour tickets. Le même fichier fonctionne en tâche de fond ou sur le fil principal. */
(function(host){
'use strict';
const background=typeof document==='undefined';
const base=background?new URL('.',location.href):new URL('./',document.baseURI);
let engine=null, api=null, report=()=>{};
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
function processPixels(src,w,h,strong){
 // Moyennes locales sur des bandes pour corriger les ombres sans supprimer les fins caractères.
 const out=new Uint8Array(w*h),wide=new Uint16Array(w*h),radius=Math.max(11,Math.floor(w/44));
 for(let y=0;y<h;y++){
  let row=y*w,s=0;
  for(let x=0;x<radius;x++)s+=src[row+x];
  for(let x=0;x<w;x++){
   if(x+radius<w)s+=src[row+x+radius];
   if(x>radius)s-=src[row+x-radius-1];
   wide[row+x]=Math.round(s/(Math.min(w,x+radius+1)-Math.max(0,x-radius)))
  }
 }
 for(let x=0;x<w;x++){
  let s=0;for(let y=0;y<radius;y++)s+=wide[x+y*w];
  for(let y=0;y<h;y++){
   if(y+radius<h)s+=wide[x+(y+radius)*w];
   if(y>radius)s-=wide[x+(y-radius-1)*w];
   let p=y*w+x,bg=s/(Math.min(h,y+radius+1)-Math.max(0,y-radius)),d=bg-src[p];
   out[p]=strong?(d>Math.max(10,bg*.095)?0:255):Math.max(0,Math.min(255,244-2.1*d))
  }
 }
 return out
}
function tilt(g,w,h){
 const xs=[],ys=[],step=Math.max(2,Math.floor(Math.sqrt(w*h/210000)));
 for(let y=20;y<h-20;y+=step)for(let x=20;x<w-20;x+=step){
  let k=y*w+x;if(g[k]<145&&g[k-w*step]>185){xs.push(x-w/2);ys.push(y)}
 }
 if(xs.length<120)return 0;
 const bins=new Int32Array(h+w+4);
 function score(degrees){
  bins.fill(0);const t=Math.tan(degrees*Math.PI/180);let s=0;
  for(let j=0;j<xs.length;j++){let i=Math.floor((ys[j]-xs[j]*t+w*.5)/3);s+=bins[i]++}
  return s
 }
 let zero=score(0),best=zero,angle=0;
 for(let a=-9;a<=9;a+=.5){let v=score(a);if(v>best){best=v;angle=a}}
 for(let a=angle-.4,end=angle+.41;a<end;a+=.1){let v=score(a);if(v>best){best=v;angle=a}}
 return best>zero*1.065&&Math.abs(angle)>.2?angle:0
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
 report(strong?'Deuxième lecture avec contraste renforcé…':'Correction des ombres et de l’inclinaison…');
 const g=processPixels(pixels,width,height,strong),angle=tilt(g,width,height);
 const file=toPGM(g,width,height,angle);
 try{
  engine.FS.writeFile('/input',file);
  if(api.SetImageFile(1,0)===1)throw Error('Image non reconnue.');
  api.SetVariable('tessedit_pageseg_mode',strong?'4':'6');api.SetSourceResolution(300);
  if(api.Recognize(null)<0)throw Error('La lecture a été interrompue.');
  return {text:api.GetUTF8Text(),aligned:rows(api.GetTSVText(0)),confidence:api.MeanTextConf(),angle}
 }finally{api.Clear();try{engine.FS.unlink('/input')}catch{}}
}
if(background)host.onmessage=async({data})=>{
 try{const result=await read(data,status=>host.postMessage({status}));host.postMessage({result})}
 catch(e){host.postMessage({error:e.message||String(e)})}
};
else host.readTicketLocal=read
})(globalThis);

