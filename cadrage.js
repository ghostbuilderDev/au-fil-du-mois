'use strict';
// Quatre points normalisés dans le sens horaire. L'original reste intact pour pouvoir recadrer.
function wholePaper(){return [[0,0],[1,0],[1,1],[0,1]]}
function paperCross(a,b,c){return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])}
function paperArea(p){return (paperCross(p[0],p[1],p[2])+paperCross(p[0],p[2],p[3]))/2}
function validPaper(p){
 return p.every((a,i)=>paperCross(a,p[(i+1)%4],p[(i+2)%4])>.007&&Math.hypot(a[0]-p[(i+1)%4][0],a[1]-p[(i+1)%4][1])>.042)&&paperArea(p)>.024
}
function paperHull(points){
 points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const a=[],b=[];
 function add(path,p){
  while(path.length>1&&paperCross(path.at(-2),path.at(-1),p)<=0)path.pop();
  path.push(p)
 }
 for(let i=0;i<points.length;i++){add(a,points[i]);add(b,points[points.length-1-i])}
 a.pop();b.pop();const h=a.concat(b);
 // Conserver les angles qui contribuent le plus à la surface du document.
 while(h.length>4){
  let smallest=Infinity,k=0;
  for(let i=0;i<h.length;i++){
   const ar=Math.abs(paperCross(h[(i+h.length-1)%h.length],h[i],h[(i+1)%h.length]));
   if(ar<smallest){smallest=ar;k=i}
  }
  h.splice(k,1)
 }
 if(h.length!==4)return null;
 let start=0;
 for(let i=1;i<4;i++)if(h[i][0]+h[i][1]<h[start][0]+h[start][1])start=i;
 return h.slice(start).concat(h.slice(0,start))
}
function findPaper(canvas){
 const scale=Math.min(1,430/Math.max(canvas.width,canvas.height)),w=Math.round(canvas.width*scale),h=Math.round(canvas.height*scale);
 if(Math.min(w,h)<50)return null;
 const sm=document.createElement('canvas');sm.width=w;sm.height=h;
 const ctx=sm.getContext('2d',{willReadFrequently:true});ctx.drawImage(canvas,0,0,w,h);
 const rgb=ctx.getImageData(0,0,w,h).data,n=w*h,g=new Uint8Array(n),hist=new Int32Array(256);
 for(let i=0;i<n;i++){g[i]=(rgb[4*i]*77+rgb[4*i+1]*150+rgb[4*i+2]*29)>>8;hist[g[i]]++}
 function percentile(f){let s=0;for(let i=0;i<256;i++)if((s+=hist[i])>=f*n)return i;return 255}
 const light=percentile(.93),dark=percentile(.07),span=light-dark;
 if(span<28)return null;
 const q=new Int32Array(n),seen=new Uint8Array(n),lo=new Int32Array(h),hi=new Int32Array(h);
 let best=0,result=null;
 for(const f of [.21,.4,.6,.77,.13]){
  const threshold=dark+f*span;
  seen.fill(0);
  for(let j=0;j<n;j++){
   if(seen[j]||g[j]<threshold)continue;
   seen[j]=1;q[0]=j;let count=1;
   function add(i){if(!seen[i]&&g[i]>=threshold){seen[i]=1;q[count++]=i}}
   for(let k=0;k<count;k++){
    const i=q[k],x=i%w;
    if(x)add(i-1);if(x<w-1)add(i+1);if(i>=w)add(i-w);if(i<n-w)add(i+w)
   }
   if(count<n*.105||count>n*.93)continue;
   lo.fill(w);hi.fill(-1);
   for(let k=0;k<count;k++){const i=q[k],y=Math.floor(i/w),x=i-y*w;if(x<lo[y])lo[y]=x;if(x>hi[y])hi[y]=x}
   const edges=[];
   for(let y=0;y<h;y++)if(hi[y]-lo[y]>3){edges.push([lo[y],y],[hi[y],y])}
   const p=paperHull(edges);if(!p)continue;
   const area=paperArea(p),fill=count/area;
   if(area<.14*n||area>.967*n||fill<.58||fill>1.085)continue;
   let sides=0,supported=0,score=0,ok=true;
   const sample=(x,y)=>g[Math.round(x)+Math.round(y)*w];
   for(let i=0;i<4;i++){
    const [x,y]=p[i],[X,Y]=p[(i+1)%4],dx=X-x,dy=Y-y,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
    if(L<Math.min(w,h)*.15){ok=false;break}
    let hit=0,vis=0;
    for(let k=1;k<=25;k++){
     const a=x+dx*k/26,b=y+dy*k/26;
     if(a<4||b<4||a>=w-4||b>=h-4)continue;
     vis++;const diff=Math.max(sample(a+2*nx,b+2*ny),sample(a+4*nx,b+4*ny))-sample(a-3*nx,b-3*ny);
     if(diff>18){hit++;score+=Math.min(1,diff/90)}
    }
    if(vis>=9){sides++;if(hit/vis>.58)supported++}
   }
   if(!ok||supported<3||supported<sides)continue;
   const pts=p.map(([x,y])=>[(x+.5)/w,(y+.5)/h]);
   if(!validPaper(pts))continue;
   const rank=area/n*(.6+score/100)*Math.min(fill,1);
   if(rank>best){best=rank;result=pts}
  }
 }
 return result||paperStrip(g,w,h)
}
function flattenPaper(photo,points){
 if(!points||points.every((p,i)=>p.every((v,j)=>v===wholePaper()[i][j])))return photo;
 if(!validPaper(points))throw Error('Écarte les quatre coins du cadre.');
 const W=photo.width,H=photo.height,p=points.map(([x,y])=>[x*(W-1),y*(H-1)]);
 const length=(a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]);
 let width=(length(0,1)+length(2,3))/2,height=(length(1,2)+length(3,0))/2;
 const factor=Math.min(1.35,Math.max(1,1280/width),Math.sqrt(7600000/(width*height)),6800/height);
 const w=Math.round(width*factor),h=Math.round(height*factor);
 if(w<80||h<80)throw Error('Cadre trop petit. Rapproche le téléphone.');
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=p;
 const a=x1-x2,b=x3-x2,d=y1-y2,e=y3-y2,u=x0-x1+x2-x3,v=y0-y1+y2-y3;
 const G=(u*e-v*b)/(a*e-d*b),T=(a*v-d*u)/(a*e-d*b);
 const xx=x1-x0+G*x1,xy=x3-x0+T*x3,yx=y1-y0+G*y1,yy=y3-y0+T*y3;
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d'),out=ctx.createImageData(w,h),dst=out.data;
 const src=photo.getContext('2d').getImageData(0,0,W,H).data;
 for(let j=0,k=0;j<h;j++){
  const r=j/(h-1),A=xy*r+x0,B=yy*r+y0,C=1+T*r;
  for(let i=0;i<w;i++,k+=4){
   const t=i/(w-1),m=1/(C+G*t),x=Math.max(0,Math.min(W-1.001,(A+xx*t)*m)),y=Math.max(0,Math.min(H-1.001,(B+yx*t)*m));
   const X=x|0,Y=y|0,f=x-X,s=y-Y,l=(Y*W+X)*4,o=l+W*4;
   for(let z=0;z<3;z++)dst[k+z]=((1-f)*src[l+z]+f*src[l+4+z])*(1-s)+((1-f)*src[o+z]+f*src[o+4+z])*s;
   dst[k+3]=255
  }
 }
 ctx.putImageData(out,0,0);return c
}

// Ticket qui sort de la photo en haut ou en bas. Rechercher deux bords longs
// de polarités opposées et tolérer les plis, les reflets et les déchirures.
function paperStrip(g,w,h){
 function side(sign){
  const right=sign<0;
  let best=0,edge;
  const start=Math.round(w*(right?.55:.01)),end=Math.round(w*(right?.99:.45)),pad=Math.max(2,Math.round(w*.014));
  for(let d=-.28;d<=.28;d+=.01){
   for(let x=start;x<end;x++){
    let count=0,total=0,trials=0;
    for(let y=5;y<h-5;y+=3){
     const u=Math.round(x+(y-h*.5)*d);trials++;if(u<pad+1||u>=w-pad-1)continue;
     const center=y*w+u,l=center-sign*pad,r=center+sign*pad;
     const diff=(g[r]+g[r+1]+g[r-1]-g[l]-g[l+1]-g[l-1])/3;
     if(diff>21){count++;total+=Math.min(88,diff)}
    }
    const score=(total/trials+count/trials*42);
    if(score>best&&count>trials*.49){best=score;edge={x,d}}
   }
  }
  return edge
 }
 const a=side(1),b=side(-1);if(!a||!b||Math.abs(a.d-b.d)>.19)return null;
 const at=(e,y)=>Math.min(1,Math.max(0,(e.x+.5+e.d*(y-.5)*h)/w));
 const p=[[at(a,0),0],[at(b,0),0],[at(b,1),1],[at(a,1),1]];
 return validPaper(p)&&paperArea(p)>.23&&paperArea(p)<.98?p:null
}
