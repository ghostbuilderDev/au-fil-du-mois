'use strict';
const Courses=(()=>{
// Les identifiants 0 à 4 restent réservés aux anciens relevés par enseigne.
const groups=['Carrefour','E.Leclerc','Lidl','Aldi','Intermarché'];
const palette=['#1b59bb','#1e77a9','#2245a3','#226581','#bc332e'];
const branches={
 5:{chain:0,name:'Carrefour Villiers-en-Bière',short:'Carrefour · Villiers',town:'Villiers-en-Bière',zip:'77190',address:'Route nationale 7',format:'hyper',url:'https://www.carrefour.fr/magasin/villiers-en-biere/drive',qc:1146,basket:36863},
 6:{chain:0,name:'Carrefour Market Melun',short:'Market · Melun',town:'Melun',zip:'77000',address:'2 allée du Marché, ZAC du Gaillardon',format:'market',url:'https://www.carrefour.fr/magasin/market-melun',qc:9702,basket:37957},
 7:{chain:4,name:'Intermarché Super Vaux-le-Pénil',short:'Intermarché · Vaux',town:'Vaux-le-Pénil',zip:'77000',address:'27 route de Montereau',url:'https://www.intermarche.com/magasins/06432/vaux-le-penil-77000/infos-pratiques',qc:3270,basket:36750},
 8:{chain:1,name:'E.Leclerc Dammarie-lès-Lys',short:'E.Leclerc · Dammarie',town:'Dammarie-lès-Lys',zip:'77190',address:'Avenue André Ampère',url:'https://www.e.leclerc/mag/e-leclerc-dammarie-les-lys',qc:1452,basket:34712},
 9:{chain:3,name:'ALDI Vert-Saint-Denis',short:'ALDI · Vert-St-Denis',town:'Vert-Saint-Denis',zip:'77240',address:'49 route départementale 306',url:'https://www.aldi.fr/magasins-et-horaires-d-ouverture/vert-saint-denis/49-route-departementale-306/3435798.html'},
 10:{chain:2,name:'Lidl Vert-Saint-Denis',short:'Lidl · Vert-St-Denis',town:'Vert-Saint-Denis',zip:'77240',address:'80 route nationale 6',url:'https://www.lidl.fr/s/fr-FR/supermarches/vert-saint-denis/route-nationale-6-80/'},
 11:{chain:0,name:'Carrefour City Melun',short:'City · Melun',town:'Melun',zip:'77000',address:'Rue Claudie Haigneré',format:'city',url:'https://www.carrefour.fr/magasin/city-melun-claudie-haignere'}
};
const localIds=Object.keys(branches).map(Number),starter=localIds.slice(0,6);
const stores=[...groups,...Object.values(branches).map(p=>p.name)];
const chainOf=s=>branches[s]?.chain??s;
const melun=b=>b.shops.some(s=>!!branches[s]);
const townKey=s=>norm(s).replace(/\bsaint\b/g,'st').replace(/\s/g,'');
const formatOf=(s,name)=>s!==0?'':/\bmarket\b/.test(norm(name))?'market':/\bcity\b/.test(norm(name))?'city':/\b(contact|express|proxi|montagne|bio|bon app|flash)\b/.test(norm(name))?'proximite':'hyper';
function belongs(id,r){
 const p=branches[id];
 if(!p||p.chain!==r.s||r.zip!==p.zip||p.format&&p.format!==r.format)return false;
 return townKey(r.town)===townKey(p.town)
}
function scoped(b,s,t){
 if(!melun(b))return s;
 const key=townKey(t),format=formatOf(s,t);
 if(!key)return -1;
 return b.shops.find(i=>{
  const p=branches[i];
  return p?.chain===s&&(!p.format||p.format===format)&&
   (key.endsWith(townKey(p.town))||key.includes(townKey(p.town)+p.zip)||key.includes(p.zip+townKey(p.town)))
 })??-1
}


const sections=[
 ['Fruits et légumes','Bananes:1kg|Pommes:1kg|Poires:1kg|Oranges:1kg|Citrons:500g|Clémentines:1kg|Fraises:250g|Kiwis|Raisins:500g|Ananas|Melon|Pêches:1kg|Abricots:500g|Mandarines:1kg|Mangues|Pomelos|Kakis|Litchis:500g|Citrons verts|Pastèque:1kg|Nectarines:1kg|Prunes:500g|Cerises:500g|Framboises:125g|Myrtilles:125g|Avocats|Salade|Tomates:1kg|Tomates cerises:250g|Carottes:1kg|Pommes de terre:2kg|Courgettes:1kg|Concombre|Oignons:1kg|Ail|Échalotes:250g|Poivrons:500g|Poireaux:1kg|Champignons:250g|Brocolis:500g|Aubergines:500g|Radis|Épinards:500g|Patates douces:1kg|Endives:1kg|Chou-fleur'],
 ['Boulangerie','Pain:400g|Baguette:250g|Pain de mie:500g|Pain complet:500g|Brioche:500g|Croissants:4p|Pains au chocolat:4p|Pain burger:4p|Tortillas:6p'],
 ['Épicerie salée','Pâtes:500g|Riz:1kg|Spaghetti:500g|Coquillettes:500g|Penne:500g|Riz basmati:1kg|Lentilles:500g|Semoule:500g|Quinoa:500g|Purée:500g|Soupe:1l|Croûtons:100g|Chapelure:250g|Bouillon cube:120g|Épices:40g|Sel:1kg|Poivre:50g|Moutarde:350g|Mayonnaise:250g|Ketchup:500g|Sauce soja:150ml|Huile:1l|Huile d’olive:1l|Huile de tournesol:1l|Vinaigre:1l|Chips:150g|Gâteaux apéro:100g|Cacahuètes:250g|Pesto:190g'],
 ['Conserves','Maïs:300g|Petits pois:400g|Haricots verts:400g|Sauce tomate:400g|Tomates pelées:400g|Thon:140g|Sardines:100g|Terrines:180g|Olives:200g|Cornichons:350g|Plats cuisinés:300g|Fruits au sirop:400g|Pois chiches:400g|Haricots rouges:400g|Lait de coco:400ml'],
 ['Petit-déj’ et goûter','Café:250g|Café moulu:250g|Dosettes café:16p|Filtres à café:100p|Cacao:250g|Thé:20p|Tisanes:20p|Céréales:500g|Flocons d’avoine:500g|Confiture:350g|Miel:500g|Pâte à tartiner:400g|Biscottes:300g|Gâteaux:200g|Biscuits:200g|Chocolat:100g|Chocolat noir:100g|Chewing-gums:30g|Compote:400g|Farine:1kg|Sucre:1kg|Sucre vanillé:75g|Levure:50g|Amandes:200g|Bonbons:200g'],
 ['Boissons','Eau:9l|Eau gazeuse:1l|Jus de fruits:1l|Jus d’orange:1l|Jus de pomme:1l|Sodas:1.5l|Coca-Cola:1.5l|Coca-Cola zéro:1.5l|Sirop:75cl|Bières:1.5l|Vin:75cl|Apéritifs:70cl|Boisson soja:1l'],
 ['Bébé','Lait bébé:800g|Biscuits bébé:150g|Petits pots:200g|Compotes bébé:400g|Couches:30p|Lingettes bébé:60p|Liniment:500ml'],
 ['Hygiène','Savon:100g|Brosse à dents|Dentifrice:75ml|Coton:100g|Cotons-tiges:100p|Gel douche:250ml|Déodorant:150ml|Shampoing:250ml|Démêlant:200ml|Gel coiffant:150ml|Rasoirs:4p|Lames de rasoir:4p|Mousse à raser:200ml|Après-rasage:100ml|Crème hydratante:100ml|Démaquillant:250ml|Dissolvant:100ml|Tampons:16p|Serviettes hygiéniques:14p|Cire dépilatoire|Mouchoirs:100p|Papier toilette:6p'],
 ['Parapharmacie','Alcool à 90°:100ml|Pansements:20p|Produit lentilles:300ml|Désinfectant:100ml|Sérum physiologique:100ml'],
 ['Entretien','Éponges:3p|Sacs poubelle:20p|Film étirable|Papier aluminium|Papier cuisson|Essuie-tout:2p|Eau de Javel:1l|Lingettes:60p|Anticalcaire:750ml|Gel WC:750ml|Produit sol:1l|Spray vitres:750ml|Liquide vaisselle:500ml|Tablettes lave-vaisselle:30p|Sel lave-vaisselle:1kg|Lessive:1.5l|Adoucissant:1l|Cirage|Engrais:1kg|Insecticide:400ml|Vinaigre blanc:1l|Bicarbonate de soude:500g'],
 ['Animaux','Croquettes chat:2kg|Croquettes chien:3kg|Pâtée chat:400g|Pâtée chien:400g|Litière:5l|Jouet animal|Friandises animal:100g'],
 ['Maison','Serviettes:50p|Piles:4p|Ampoules|Bougies|Stylo|Crayon|Colle|Ruban adhésif|Enveloppes:50p|Timbres:12p|Papier imprimante:500p'],
 ['Crèmerie et œufs','Lait:1l|Lait demi-écrémé:1l|Lait entier:1l|Œufs:6p|Beurre:250g|Beurre doux:250g|Beurre demi-sel:250g|Crème fraîche:200g|Crème liquide:20cl|Fromage:250g|Gruyère râpé:200g|Emmental râpé:200g|Camembert:250g|Mozzarella:125g|Parmesan:100g|Yaourts:500g|Yaourts nature:500g|Fromage blanc:1kg|Pâte à tarte:230g|Pâte feuilletée:230g|Pâte brisée:230g|Margarine:250g|Desserts lactés:500g'],
 ['Viande et charcuterie','Bœuf:500g|Steaks hachés:250g|Veau:500g|Porc:500g|Poulet:1kg|Filets de poulet:500g|Dinde:500g|Lardons:200g|Jambon:160g|Charcuterie:200g|Saucisses:400g|Saucisson:250g|Bacon:150g'],
 ['Poisson','Saumon fumé:120g|Saumon:250g|Bâtons de crabe:200g|Crevettes:200g|Cabillaud:250g|Surimi:200g'],
 ['Surgelés','Glaces:500ml|Légumes surgelés:1kg|Frites:1kg|Pizzas:400g|Poissons panés:400g|Steaks hachés surgelés:1kg|Petits pois surgelés:1kg|Fruits rouges surgelés:500g'],
 ['Autre','']
];
const txt=v=>String(v||'').replace(/œ/gi,'oe').replace(/æ/gi,'ae');
const simple=s=>norm(txt(s)).replace(/\b([a-z]{3,})s\b/g,'$1').replace(/\b(de|d|l|le|la|les|des|du|un|une)\b/g,' ').replace(/\s+/g,' ').trim();
const factor={g:1,kg:1000,ml:1,cl:10,l:1000,p:1};
const baseUnit=u=>({kg:'g',cl:'ml',l:'ml'})[u]||u;
const display=(q,u)=>u==='p'?q+' pièce'+(q>1?'s':''):(q>=1000?String(q/1000).replace('.',',')+' '+(u==='ml'?'L':'kg'):q+' '+u);
function amount(v,u){return {q:Math.max(1,Math.round(Number(String(v).replace(',','.'))*factor[u])),u:baseUnit(u)}}
const catalog=sections.flatMap(([label,rows],r)=>rows?rows.split('|').map(v=>{
 const [name,t='1p']=v.split(':'),m=t.match(/([\d.]+)([a-z]+)/);
 return {r,name,...amount(m[1],m[2])}
}):[]);
const known=new Map(catalog.map(x=>[simple(x.name),x]));
const aliases={'poireau':'Poireaux','choux fleur':'Chou-fleur','patate':'Pommes de terre','pomme terres':'Pommes de terre','laitue':'Salade','tomate cocktail':'Tomates cerises','mache salade':'Salade','bananne':'Bananes','tomate grappe':'Tomates','kiwi vert':'Kiwis','banane vrac':'Bananes','pomme vrac':'Pommes','courgette vrac':'Courgettes','volaille':'Poulet','poulet entier':'Poulet','pomme t':'Pommes de terre','pdt':'Pommes de terre','javel':'Eau de Javel','papier alu':'Papier aluminium','coton tige':'Cotons-tiges','pq':'Papier toilette','sopalin':'Essuie-tout','shampooing':'Shampoing','yaourt nature':'Yaourts nature','yahourt':'Yaourts','lait uht':'Lait','pate alimentaire':'Pâtes','eau plate':'Eau','croquette':'Croquettes chat','viande hachee':'Steaks hachés','choco':'Chocolat','lait demi ecreme uht':'Lait demi-écrémé'};
const findProduct=n=>known.get(simple(n))||(Object.hasOwn(aliases,simple(n))?known.get(simple(aliases[simple(n)])):undefined);
function suggest(name){
 const found=findProduct(name);if(found)return found;
 const s=' '+simple(name)+' ';
 const best=catalog.filter(t=>s.includes(' '+simple(t.name)+' ')).sort((a,b)=>b.name.length-a.name.length)[0];
 return best?{...best,name}:{name,q:1,u:'p',r:sections.length-1}
}
const qtyText=x=>(x.n>1?x.n+' × ':'')+display(x.q,x.u);
const productKey=x=>[simple(x.name),x.q,x.u].join('|');
function parseLine(text){
 let s=text.trim().replace(/^[-•☐✓]+\s*/,'').replace(/×/g,'x').replace(/\s+/g,' '),n=1,measure;
 if(!s)return null;
 s=s.replace(/\b(kilos?|kilogrammes?)\b/gi,'kg').replace(/\bgrammes?\b/gi,'g').replace(/\b(litres?)\b/gi,'l').replace(/\b(\d+)\s*(kgs?|g)\s*d[e’']\s*/gi,'$1 $2 ').replace(/^(?:un |une )?(?:filet|barquette|sachet|botte) (?:de |d[’'])/i,'');
 const multi=s.match(/^(\d{1,2})\s*x\s*(?=[a-zÀ-û0-9])/i)||s.match(/\s+x\s*(\d{1,2})$/i);
 if(multi){n=+multi[1];s=s.replace(multi[0],'').trim()}
 const m=s.match(/\b(\d+(?:[.,]\d+)?)\s*(kg|g|ml|cl|l|pièces?|pcs?)\b/i);
 if(m){measure=amount(m[1],m[2][0].toLowerCase()==='p'?'p':m[2].toLowerCase());s=s.replace(m[0],' ').replace(/^\s*(?:de |d['’])/i,'').trim()}
 const count=s.match(/^(\d{1,2})\s+(?:de\s+)?(?=\D)/);
 if(count){n=+count[1];s=s.slice(count[0].length)}
 s=s.replace(/\s+/g,' ').trim().slice(0,100);if(!s||!n||!simple(s))return null;
 const x=suggest(s);if(count&&!measure&&(x.u==='p'||x.r===0)){measure={q:n,u:'p'};n=1}
 return {name:x.name,r:x.r,n,...(measure||{q:x.q,u:x.u})}
}
let initialZip='';
const defaults=()=>({list:[],saved:[],favorites:[],prices:[],shops:[0,1,2,3,4],zip:initialZip,local:false,days:180,cost:0,min:200,trip:null,selected:{}});
function get(){
 const b={...defaults(),...db.shopping};
 if(!b.area&&(b.zip==='77000'||!b.zip&&!Object.keys(b.selected).length)&&!melun(b)){
  b.area='melun';b.zip='77000';b.shops=starter.slice();b.trip=null
 }
 return b
}
const int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max;
const isStore=i=>int(i,stores.length-1);
const isText=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
function valid(b){
 if(b===undefined)return true;
 const check=x=>x&&isText(x.id,60)&&/^[A-Za-z0-9-]+$/.test(x.id)&&isText(x.name,100)&&int(x.q,100000,1)&&['p','g','ml'].includes(x.u)&&int(x.n,99,1)&&int(x.r,sections.length-1)&&typeof x.done==='boolean';
 const items=a=>Array.isArray(a)&&a.length<=350&&a.every(check)&&new Set(a.map(x=>x.id)).size===a.length;
 const favorites=b?.favorites;
 if(favorites!==undefined&&(!Array.isArray(favorites)||favorites.length>350||!favorites.every(x=>x&&isText(x.name,100)&&int(x.q,100000,1)&&['p','g','ml'].includes(x.u)&&int(x.r,sections.length-1))||new Set(favorites.map(productKey)).size!==favorites.length))return false;
 return !!b&&(b.area===undefined||['melun','other'].includes(b.area))&&items(b.list)&&items(b.saved)&&Array.isArray(b.prices)&&b.prices.length<=5000&&b.prices.every(p=>p&&isText(p.key,130)&&isStore(p.s)&&validDay(p.date)&&int(p.c,999999,1))&&Array.isArray(b.shops)&&b.shops.length>0&&b.shops.every(isStore)&&new Set(b.shops).size===b.shops.length&&typeof b.zip==='string'&&/^(\d{5})?$/.test(b.zip)&&typeof b.local==='boolean'&&[30,90,180,365].includes(b.days)&&int(b.cost,99999)&&int(b.min,99999)&&b.selected&&typeof b.selected==='object'&&!Array.isArray(b.selected)&&Object.entries(b.selected).every(([i,v])=>isStore(+i)&&int(v,99999999,1))&&(!b.trip||Array.isArray(b.trip)&&b.trip.length===b.list.length&&b.trip.every(i=>i===-1||isStore(i)))
}


let feed=null,loading=null,records=[],stamp='',message='',busy=false,activeWorker=null,revision=0;
let page=0,aisle=-1,filterStore=-2,focusAisle=-1,showDone=true,cache=null;
const publicCache='afdm-prices-fr-2-'+new URL('.',document.baseURI).pathname;
const cacheURL=new URL('prix-fr.json',document.baseURI).href;
function formatIn(str){
 const v=String(str||'').replace(/,/g,'.').toLowerCase();
 const m=v.match(/(?:^|[^a-z0-9])(?:(\d{1,2})\s*[x×]\s*)?(\d+(?:\.\d+)?)\s*(kg|g|ml|cl|l|pcs?|pièces?|unités?|rouleaux?|sachets?|capsules?)\b/i);
 if(m)return amount(+m[2]*+(m[1]||1),Object.hasOwn(factor,m[3])?m[3]:'p');
 return null
}
function rec(row,places){
 const [id,name,brand,pack,amount,unit,code,date,price,ref,bulk,flags]=row,l=places[id];if(!l||!int(l[0],4,-1)||!isText(name,110)||!int(price,50000,5)||!validDay(date)||!Number.isInteger(ref))return;
 let q=amount,u=unit;const alt=formatIn(pack)||formatIn(name);
 if(alt&&(!u||alt.u===u&&alt.q>q&&/[x×]/i.test(pack))){q=alt.q;u=alt.u}
 const n=simple(name),e=n.match(/^(?:(\d{1,2}) )?oeuf\b/);
 if(e&&bulk)return;
 if(e&&e[0]){
  const units=+(e[1]||n.match(/\bx\s?(\d{1,2})\b/)?.[1]||pack?.match(/^(\d{1,2})\s*(?:pcs?|oeufs?|œufs?|unités?)?$/i)?.[1]);
  if(units){u='p';q=units}
 }
 if(!q||!u||!int(q,100000,1)||!['ml','p','g'].includes(u))return;
 return {s:l[0],storeId:id,format:formatOf(l[0],l[1]),town:l[3],zip:l[2],place:[l[1],l[3],l[2]].filter(Boolean).join(' · '),name,brand,q,u,code,date,price,ref,flags,bulk:!!bulk,n,words:simple(name+' '+brand)}
}
function useData(data){
 if(!data||!Array.isArray(data.rows)||!data.locations||!validDay(data.date)||data.rows.length<500)throw Error('Catalogue invalide');
 const index=data.rows.map(r=>rec(r,data.locations)).filter(Boolean);
 if(!index.length)throw Error('Aucun format lisible');
 feed=data;records=index;revision++;cache=null
}
const updateUI=()=>{
 if(current!=='courses'||locked||modal.open||page===0)return;
 const opened=$('.shopAbout')?.open;
 render();if(opened&&$('.shopAbout'))$('.shopAbout').open=true
};
async function persistPublic(){
 try{const c=await caches.open(publicCache);await c.put(cacheURL,new Response(JSON.stringify(feed),{headers:{'Content-Type':'application/json'}}))}catch{}
}
async function loadData(){
 if(feed)return;
 if(loading)return loading;
 loading=(async()=>{
  let cached,base;
  try{const c=await caches.open(publicCache);cached=await (await c.match(cacheURL))?.json()}catch{}
  try{const r=await fetch('./prix-fr.json');if(r.ok)base=await r.json()}catch{}
  const best=cached&&(!base||cached.date>=base.date)?cached:base;
  if(best){try{useData(best);stamp=feed.checked||''}catch{if(base&&base!==best)useData(base)}}
  if(!feed)message='Catalogue public indisponible. Tes relevés restent utilisables.';
 })().catch(()=>{message='Lecture du catalogue impossible.'}).finally(()=>{loading=null;updateUI()});
 return loading
}
async function recent(force=false){
 await loadData();if(!feed||busy||(!force&&stamp===today()))return;
 if(navigator.onLine===false){message='Hors ligne · derniers relevés disponibles';updateUI();return}
 busy=true;message='Vérification des nouveaux relevés…';updateUI();
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),30000);
 try{
  // Lecture commune à tous les carnets. Aucun terme recherché ou code postal n’est envoyé.
  const qs=new URLSearchParams({location__osm_address_country_code:'FR',currency:'EUR',order_by:'-id',date__gte:shift(today(),-31),date__lte:today(),price_is_discounted:'false',duplicate_of__isnull:'true',size:100});
  const items=[],ids=new Set(feed.rows.map(r=>r[9]));
  const last=feed.rows.reduce((max,r)=>Math.max(max,r[9]),0);
  for(let page=1;page<=3;page++){
   if(page>1){await new Promise(resolve=>setTimeout(resolve,750));qs.set('page',page)}
   const result=await fetch('https://prices.openfoodfacts.org/api/v1/prices?'+qs,{credentials:'omit',signal:ctl.signal,referrerPolicy:'no-referrer'});
   if(!result.ok)throw Error();
   const batch=await result.json();
   items.push(...batch.items);
   if(batch.items.some(p=>p.id<=last)||page>=batch.pages||batch.items.length<100)break
  }
  let add=0;
  for(const p of items){
   if(ids.has(p.id)||!PublicPrices.good(p,shift(today(),-31),today()))continue;
   const location=PublicPrices.store(p.location),row=PublicPrices.convert(p,p.product);
   if(!location||!row)continue;
   feed.locations[p.location_id]=location;feed.rows.push(row);ids.add(p.id);add++
  }
  stamp=feed.checked=today();if(add)useData(feed);
  message=add?countLabel(add,'nouveau relevé','nouveaux relevés')+' en France.':'Aucun nouveau prix dans les derniers relevés.';
  await persistPublic()
 }catch{message='Actualisation indisponible. Comparaison avec les relevés en mémoire.'}
 finally{clearTimeout(timer);busy=false;updateUI()}
}
function reloadAll(){
 if(busy||!feed)return;
 if(!window.DecompressionStream||!window.Worker)return alert('Ce navigateur ne permet pas l’import complet.');
 if(!confirm('Recharger les trois fichiers publics Open Prices pour mettre à jour le catalogue complet ? Environ 50 Mo à télécharger, de préférence en Wi-Fi.'))return;
 const w=new Worker('./releves.js');activeWorker=w;busy=true;message='Chargement des magasins…';updateUI();
 const stop=(text)=>{clearTimeout(timer);message=text;w.terminate();activeWorker=null;busy=false;updateUI()};
 const fail=()=>stop('Import interrompu. Les relevés précédents restent disponibles.');
 const timer=setTimeout(fail,180000);
 w.onerror=fail;
 w.onmessage=async({data})=>{
  if(data.step){message='Actualisation · '+data.step+'…';updateUI();return}
  if(!data.result)return fail();
  try{useData(data.result);stamp=feed.checked=today();await persistPublic();stop('Catalogue public actualisé.')}catch{fail()}
 };
 w.postMessage({to:today(),from:shift(today(),-365)})
}
const shopIndex=s=>{
 const t=simple(s).replace(/\s/g,'');
 return ['carrefour','leclerc','lidl','aldi','intermarche'].findIndex(k=>t.startsWith(k)||t.startsWith('e'+k)||k==='intermarche'&&t.startsWith('intermarch'))
};
function tickets(data,from,b){
 const out=[];
 for(const t of data.tx){
  if(t.kind!==0||t.date<from||t.date>today())continue;
  const s=scoped(b,shopIndex(t.name),t.name);if(s<0)continue;
  for(const item of t.items){
   if(item.amount<=0)continue;
   const size=formatIn(item.name);
   if(!size||/\b(?:lot|total|remise|promo)\b/i.test(item.name))continue;
   const n=simple(item.name.replace(/\b(?:\d+\s*[x×]\s*)?\d+(?:[.,]\d+)?\s*(kg|g|ml|cl|l|pièces?|pcs?)\b/ig,''));
   out.push({s,name:item.name,n,words:n,...size,place:t.name,price:item.amount,date:t.date,source:'Ticket',time:t.time})
  }
 }
 return out
}
const tests={
 lait:/^lait\b(?!.*\b(coco|chevre|brebi|amande|soja|riz|avoine|bio vegetal|chocolat|fraise|infantile|suite|croissance|aromatise|concentre|fermente|bebe|poudre|vanille|corps|demaquillant|beaute|solaire|noisette|caille|ribot|cheveux|douche)\b)/,
 pate:/^(?:pate (?:aux oeuf|alimentaire|coquillette|papillon|torsade|farfalle|spaghetti|penne|macaroni|bl[e]|fusilli|complete|courte|seche|bio)|pate$|penne|spaghetti|coquillette|fusilli|farfalle|macaroni|torsade|tagliatelle)\b(?!.*\b(sauce|farci|bolognaise|carbonara|salade|tomate|poulet|saumon|tartiner|cuit|noisette|pizza)\b)/,
 riz:/^riz\b(?!.*\b(lait|cuit|cuisine|poele|cantonai|souffle|poulet|th[o]n|sauce|legume|precu[i]t|chocolat)\b)/,
 beurre:/^beurre\b(?!.*(allege|reduite|tendre leger|cacah|arachide|peanut|amande|cacao|karite|vegetal|tartiner|chocolat|margarine|escargot|ail|noix|r[oô]ti))/,
 oeuf:/^(?:\d{1,2} )?oeuf\b(?!.*(chocolat|saumon|lump|caille|lait|neige|dur |p[o]che|mulet|cabillaud))/,
 eau:/^eau\b(?!.*(vie|gaz|petill|carbone|arome|aromat|saveur|citron|coco|fruit|fraise|sirop|micellaire|rose|fleur|parfum|javel|toilette|demineralisee|source gaz|menthe))/,
 'eau gazeuse':/^eau\b.*(gaz|petill|bull|fine bulle)/,
 yaourt:/^yaourt\b(?!.*(boire|bebe|infantile|poudre))/,
 banane:/^banane(?:$| (bio|cavendish|antille|equitable|martinique|vrac|origine|guadeloupe|jaune|ec[uq]ateur|republique|colombie|france|domini|douce|dessert|perou|fairtrade|ghana|extra|\d+)\b)/,
 pomme:/^pomme\b(?!.*(terre|poire|jus|compote|banane|mangue|fraise|abricot|cannelle|puree|peche|vanille|sechee|tarte|au four|fruit|raisin|framboise|cassis|gourde|chips))/,
 tomate:/^tomate\b(?!.*(sechee|pele|concasse|concentre|sauce|jus|farcie|cuisine|pulpe|cube|entiere|passee|basilic|chair|puree|morceau|confit|grille))/,
 chocolat:/^chocolat\b(?!.*(poudre|chaud|boisson|creme|tartiner|gateau|biscuit|glace))/,
 cafe:/^cafe\b(?!.*(capsule|dosette|lait|soluble|glace|boisson))/,
 huile:/^huile\b.*(olive|tournesol|colza|arachide|friture|vegetale|graine|raisin|melange)/,
 farine:/^farine\b(?!.*(riz|seigle|mai[s]? |pois|chataigne|amande|sarrasin|coco|lentille))/,
 'coca cola':/^coca cola\b(?!.*(zero|sans sucre|light|cherry|cerise|vanille))/,
 'coca cola zero':/^coca cola\b.*(?:zero|sans sucre)/,
 'jus fruit':/^(?:pur )?jus\b(?!.*tomate)/,
 croissant:/^croissant\b(?!.*jambon)/,
 sucre:/^sucre\b(?!.*(vanill|glace|coco|gelifiant|confiture|bonbon|parfum|reglisse))/,
 pain:/^pain\b(?!.*(mie|chocolat|epice|burger|hot dog|grille|raisin|hamburger|lait|sucre|viennoi|kebab))/,
 poulet:/^poulet\b(?!.*(jambon|nugget|sauce|curry|pane|filet|tranche|emince|riz|charcuterie|saucisse|tandoori))/,
 jambon:/^jambon\b(?!.*(vegetal|fromage|emmental|cheddar|gruyere|pizza|poulet|dinde|cru|sec|fum[e]|serrano))/,
 saumon:/^(?:pave |filet |dos )?saumon\b(?!.*(fume|aneth|sauce|tartare|rillette))/
};
function matcher(x){
 const key=simple(x.name),test=Object.hasOwn(tests,key)&&tests[key],tokens=key.split(' ');
 const reg=Object.hasOwn(tests,tokens[0])?tests[tokens[0]]:null,custom=!findProduct(x.name);
 if(/^\d{8,14}$/.test(key))return r=>r.code===key;
 return r=>{
  const n=r.n;if(!n)return false;
  if(key==='lait'&&(/\b(cica|reparation|solaire|main|visage|nettoyant|creme|hydratant|huile|bebe|maternel|toilette|peau|karite|tonique|epilation|doux|corps|apre|eclaircissant)\b/.test(n)||r.u==='ml'&&r.price*1000/r.q>550))return false;
  if(x.r===6&&!(r.flags&8)&&!/\b(bebe|moi|infantile|age|nourrisson)\b/.test(n))return false;
  if(x.r===8&&/\b(nettoyant|sol|menager|surface|textile)\b/.test(n))return false;
  if(x.r===15&&!(r.flags&4)&&!/\b(surgele|glace|glacee)\b/.test(n))return false;
  if(key==='coca cola'&&/\b(zero|san sucre|sugar free|light)\b/.test(n))return false;
  if(key==='cereale'&&/\b(mediterraneenne|cuisine|graine|quinoa|sarrasin|couscou|epice|legume)\b/.test(n))return false;
  if(key==='jambon'&&/\b(auvergne|bayonne|parme|serrano|sec|foret noire|iberique|aoste)\b/.test(n))return false;
  if(key==='saumon'&&/\b(naturel|boite|citron|cuit|conserve|olive)\b/.test(n))return false;
  if((x.r===13||x.r===14)&&/\b(veggie|vegan|vegetal|vegetarien)\b/.test(n))return false;
  if(x.r===0){
   if(!r.bulk&&/\b(sojasun|bonne maman|georgelin|lindt|andros|naturgie|vache|aquibio|tante lea)\b/.test(r.words)||r.u==='ml'||/\b(mirabelle|ssa|noisette|morceau|morceaux|passion|delicate|intense|vanille|blond|cereale|rapee|rape|rapees|rapes|saladee|provencale|fine herbe|herbe|rondelle|parmigiana|bolognaise|bouchee|paysan|parfume|deshydrate|guacamole|poche|ecrase|bocal|barbecue|rotie|filet sauce|bruschetta|tartinade|yaourt|puree|mousse|compote|confiture|poudre|soupe|seche|sechee|sec|jus|nectar|sirop|boisson|bonbon|sorbet|conserve|confit|grille|marinade|marine|huile|frit|frite|cuit|cuite|vapeur|sucre|chips|gout|saveur|arome|concentre|sauce|gratin|poelee|farci|farcie|surgele|surgel[e]e|tarte|pate|smoothie|coulis|semoule|gateau|roti|vinaigre|bocal|saumure|tortilla|veloute|pizza|salade composee|sandwich|sandwiche|quiche|boite|dessert lacte|chocolat|sandwich|croquant|pesto|candy|chutney|gomme|lyophilise|epice|confiserie|gele[e]|biscuit|croquette|poulet|chevre|canard|basilic|mozzarella|jambon|lardon|surimi|salade cesar|salade fruit|salade riz|salade pate|salade thon|salade pomme|prepare|melange|rillette|chutney|charcuterie|sardine|sachet infusion|the|infusion)\b/.test(n))return false;
   if(key==='raisin'&&/golden|blond|corinthe|sultanine|sultana/.test(n))return false;
   if(key==='pomme'&&/\bterre\b/.test(n)||key==='tomate'&&/\b(cerise|cocktail)\b/.test(n)||key==='citron'&&/\bvert\b/.test(n)||key==='raisin'&&/\b(sec|sultanine|moelleux)\b/.test(n))return false;
   if(key==='salade'&&!/^(salade( verte| iceberg| batavia| laitue| feuille chene| romaine|$)|laitue|batavia|feuille chene)( |$)/.test(n))return false;
   if(key==='salade'&&!r.bulk&&r.u==='g')return false;
   if(key==='ail'&&/noir|epluche|semoule|sauce|persil|gousse/.test(n))return false;
   if(key==='tomate cerise'&&/^tomate .*cerise\b/.test(n))return true;
   if(key==='poireaux'&&/^poireau\b/.test(n))return true;
   if(key==='chou fleur'&&/^choux fleur\b/.test(n))return true;
  }
  if((x.r===13||x.r===14||x.r===0)&&(r.flags&1)||x.r===0&&(r.flags&4)||x.r!==6&&(r.flags&8)||x.r!==10&&(r.flags&2))return false;
  if((x.r===13||x.r===14)&&/^(boeuf|veau|porc|dinde|poulet)$/.test(key)&&!/^(boeuf|veau|porc|dinde|poulet)( |$)(fermier|blanc fermier|entier|pret a cuire|jaune fermier|deco[u]pe|a griller|sous vide|plein air|label rouge|origine|bio|filet|francai|eleve|categorie|roti entier|p[a]c|hach[e]|[0-9]|$)/.test(n))return false;
  if(x.r!==10&&/\b(chat|chaton|chien|chiot|feline|canin|felin|animaux)\b/.test(n))return false;
  if((x.r===13||x.r===14||key==='steak hache surgele')&&/\b(vegetal|vegetale|vegan|soja|sans viande|basquaise|yakitori|frit[e]|torsade|bourguignon|caramel|legume|pur[e]+|pomme|terre|carotte|lentille|sauce|basmati|haricot|riz|pate|semoule|soupe|couscou|gratin|parmentier|nouille|creme|curry|salade|confit|sushi|lasagne|bourguignon et|dijonnaise|ravio[li]+|poelee|blanquette|gnocchi|oseille|herbe et|mayonnaise|tagliatelle|brocoli|sandwich|quiche|risotto|tomate|provencale|rot[i] et|ratatouille|olive|puree|penne|choucroute|champignon|jardiniere|ragout|ble|farci|emmental)\b/.test(n))return false;
  if(key==='puree'&&!/^puree($| (mousline|pomme terre|nature|flocon|instantanee|tradition|classique))/.test(n))return false;
  if(key==='fromage'&&/\b(blanc|frais|fouette|tartiner|brebi|dessert|lisser|battu|fruit|vanille)\b/.test(n))return false;
  if(key==='amande'&&/\b(poudre|effilee|chocolat|cuisine|pate)\b/.test(n))return false;
  if((key==='beurre doux'||key==='beurre demi sel')&&!tests.beurre.test(n))return false;
  if(key==='pain complet'&&/mie|grille|burger|hot dog/.test(n))return false;
  if(key==='huile'&&/\b(olive|noix|sesame|truffe|avocat|noisette)\b/.test(n))return false;
  if(x.r===0&&!r.bulk&&/\b(rondelle|emince|hache|morceau|tranche|coupe|fleurette|marine|grille|huile|tartiner|poudre|confit|sec|sechee|surgel[e]|sirop|coulis|fondu|rissole|de[s]|concentre|moule|compote|confiture)\b/.test(n))return false;
  if(key==='jambon'&&/^(des|allumettes|chiffonnade|mousse|terrine|rillettes|brisures|talon|lamelles) |emmental|croque/.test(norm(r.name)))return false;
  if(key==='eau'&&/\b(quezac|salvetat|perrier|badoit|s pellegrino|san pellegrino|rozana|vichy|st yorre|bulle|gazeuse|petillante|sparkling)\b/.test(r.words))return false;
  if(n===key)return true;
  if(x.r===0&&key==='salade'&&/^(laitue|batavia|feuille chene)/.test(n))return true;
  if(x.r===0&&key==='citron vert'&&/^lime\b/.test(n))return true;
  if(custom&&x.r===0&&tokens.length>1&&tokens.every(t=>r.words.split(' ').includes(t)))return true;
  if(test)return test.test(n);
  if(custom)return tokens.every(t=>(' '+r.words+' ').includes(' '+t+' '))&&(reg?reg.test(n):n.startsWith(tokens[0]+' ')||tokens[0]===n||simple(r.brand).split(' ').includes(tokens[0]));
  if(!n.startsWith(key+' ')&&!((reg||key==='yaourt nature')&&tokens.length>1&&n.startsWith(tokens[0]+' ')&&tokens.every(t=>n.split(' ').includes(t))))return false;
  if(x.r===0&&/\b(jus|puree|cuit|boite|sauce|soupe|conserve|grille|confiture|poudre|compote|sirop|seche|surgele|frite|vinaigre|bocal|huile|farc[i]|framboise|fraise|banane|pomme|poire)\b/.test(n.slice(key.length+1)))return false;
  if(key==='thon'&&/salade|tomate|huile|tartiner|rillette|mayonnaise/.test(n))return false;
  return true
 }
}
const carrefourWeb=[["Bananes Cavendish",179,"g*","https://www.carrefour.fr/p/bananes-cavendish-vrac-3276552310479"],["Pommes Golden",269,"g*","https://www.carrefour.fr/p/pommes-golden-delicious-vrac-3000000091326"],["Poires Conférence",369,"g*","https://www.carrefour.fr/p/poire-conference-filiere-qualite-carrefour-3276552250683"],["Oranges à dessert",229,"g*","https://www.carrefour.fr/p/orange-a-dessert-vrac-3000000034071"],["Oranges à dessert",350,"2000","https://www.carrefour.fr/p/oranges-a-dessert-3276555395329"],["Citrons jaunes",59,"p","https://www.carrefour.fr/p/citron-jaune-3000001032670"],["Citrons bio",229,"500","https://www.carrefour.fr/p/citrons-bio-3270190010272"],["Clémentines",299,"g*","https://www.carrefour.fr/p/clementines-vrac-3000000032862"],["Kiwis Hayward",59,"p","https://www.carrefour.fr/p/kiwi-hayward-3276552308414"],["Kiwis jaunes",99,"p","https://www.carrefour.fr/p/kiwi-jaune-3276552308865"],["Raisins Aledo",449,"g*","https://www.carrefour.fr/p/raisin-aledo-vrac-3276558517971"],["Ananas Extra Sweet",199,"p","https://www.carrefour.fr/p/ananas-extra-sweet-3000001033257"],["Melon vert",359,"p","https://www.carrefour.fr/p/melon-vert-3000001033790"],["Pêches plates bio",449,"g*","https://www.carrefour.fr/p/peche-plate-vrac-bio-3276552357023"],["Abricots",305,"1000","https://www.carrefour.fr/p/abricots-petit-prix-3276550258308"],["Avocat",129,"p","https://www.carrefour.fr/p/avocat-3000001037576"],["Tomates grappes",469,"g*","https://www.carrefour.fr/p/tomates-rondes-en-grappe-vrac-3276552413026"],["Tomates cerises",99,"250","https://www.carrefour.fr/p/tomates-cerises-allongees-simpl-3276558775128"],["Carottes",139,"g*","https://www.carrefour.fr/p/carottes-vrac-filiere-qualite-carrefour-3276558384832"],["Pommes de terre",249,"2000","https://www.carrefour.fr/p/pommes-de-terre-four-puree-potage-agroecologie-filiere-qualite-carrefour-3523680445628"],["Courgettes",269,"g*","https://www.carrefour.fr/p/courgette-vrac-3000000038857"],["Concombre",129,"p","https://www.carrefour.fr/p/concombre-3000001038733"],["Oignons jaunes bio",299,"1000","https://www.carrefour.fr/p/oignons-jaunes-bio-3270190214946"],["Poivrons rouges",329,"500","https://www.carrefour.fr/p/poivrons-rouges-vrac-3000000039281"],["Poireaux",289,"g*","https://www.carrefour.fr/p/poireaux-vrac-3000000026649"],["Champignons blancs",99,"200","https://www.carrefour.fr/p/champignons-blancs-3523680457805"],["Brocoli",119,"p","https://www.carrefour.fr/p/brocoli-3523680490222"],["Aubergines",139,"500","https://www.carrefour.fr/p/aubergines-simpl-3523680490574"],["Radis rouges en botte",116,"p","https://www.carrefour.fr/p/radis-rouges-3000001040125"],["Patates douces",229,"g*","https://www.carrefour.fr/p/patates-douces-vrac-3000000041376"],["Endives",249,"1000","https://www.carrefour.fr/p/endives-3276556234245"],["Chou-fleur",269,"p","https://www.carrefour.fr/p/chou-fleur-3000001038436"],["Mangue",179,"p","https://www.carrefour.fr/p/mangue-3000001036159"],["Pomelo rouge",89,"p","https://www.carrefour.fr/p/pomelo-rouge-3000001035008"],["Kaki",89,"p","https://www.carrefour.fr/p/kaki-3000001023197"],["Litchis",249,"500","https://www.carrefour.fr/p/litchis-vrac-3276554645425"],["Citrons verts",79,"p","https://www.carrefour.fr/p/lime-3276552310721"],["Fraises rondes",250,"250","https://www.carrefour.fr/p/fraises-rondes-3276554567949?t=1882"],["Épinards",279,"400","https://www.carrefour.fr/p/epinards-3276558399973"]];
const aldiWeb=[["Bananes bio",149,"g*","https://www.aldi.fr/fiches-produits/banane-bio-certifiee-fairtrade-8443.html"],["Endives jeunes pousses",199,"6p","https://www.aldi.fr/fiches-produits/jeunes-pousses-dendives-5169.html"],["Mandarines",399,"2300","https://www.aldi.fr/fiches-produits/mandarines-5024281.html"],["Oranges",229,"2000","https://www.aldi.fr/fiches-produits/oranges-6109.html"],["Pommes de terre",249,"2500","https://www.aldi.fr/fiches-produits/pommes-de-terre-de-consommation-a-chair-ferme-1304.html"],["Poireaux",189,"1000","https://www.aldi.fr/fiches-produits/poireaux-6126.html"],["Pomelo",59,"p","https://www.aldi.fr/fiches-produits/pomelo-6140.html"],["Tomates cerises",179,"500","https://www.aldi.fr/fiches-produits/tomates-cerises-9826.html"],["Oignons rosés",149,"1000","https://www.aldi.fr/fiches-produits/oignon-rose-9746.html"],["Pommes",179,"1000","https://www.aldi.fr/fiches-produits/pommes-6103.html"]];
const national={"3760341070465":["Riz basmati Taureau Ailé","500",{"8":211,"5":232,"6":234,"7":216,"9":214}],"5410673008053":["Riz long Ben’s Original","1000",{"8":280,"5":295,"6":297,"7":278,"10":287}],"3228021170039":["Camembert Président","250",{"8":175,"5":191,"6":195,"7":185,"9":180}],"3228023230090":["Comté Président","200",{"8":354,"5":370,"6":371,"7":360,"10":353,"9":354}],"3228023170068":["Coulommiers Président","350",{"8":271,"5":285,"6":287,"7":275,"9":272}],"3168930167983":["Chips Lay’s","155",{"8":121,"5":138,"6":136,"7":122,"9":123}],"3168930171683":["Chips Lay’s","250",{"8":188,"5":213,"6":226,"7":214,"10":191}],"3168930168041":["Chips Lay’s","295",{"8":209,"7":219,"10":208}],"3274080005003":["Eau de source Cristaline","1500ml",{"8":19,"7":19,"10":20}],"3057640257773":["Eau minérale Volvic","1500ml",{"8":51,"7":53,"10":53,"9":53}],"3057640257858":["Eau minérale Volvic","9000ml",{"8":313,"5":328,"6":330,"7":322,"9":318}],"7613036249928":["Eau minérale Vittel","1500ml",{"8":46,"7":49,"10":48}],"3252210490110":["Lait demi-écrémé Lactel","6000ml",{"8":770,"5":770,"6":759,"7":762}],"5449000131836":["Coca-Cola zéro","500ml",{"8":100,"5":123,"6":130,"7":103,"10":125,"9":127}],"7613032779566":["Céréales Chocapic Nestlé","1000",{"8":552,"5":592,"6":600,"10":569,"9":593}],"8000300312102":["Chocolat au lait Crunch","200",{"8":255,"5":299,"6":299,"7":270,"10":249}],"8711000892114":["Café moulu Grand’Mère","1000",{"8":1190,"7":1257,"10":1185}],"8000070000698":["Café moulu Carte Noire","250",{"8":940,"5":989,"6":983,"7":959}],"3038359913266":["Coquillettes Panzani","500",{"8":138,"5":136,"6":159,"7":153}],"8076800195057":["Spaghetti Barilla","500",{"8":92,"5":98,"6":101,"7":93}],"3174660000896":["Sucre en poudre Béghin Say","1000",{"8":177,"5":174,"6":184,"7":181}],"3178050000749":["Huile d’olive Puget","1000ml",{"8":1122,"5":1160,"6":1168,"7":1145}],"3155250367049":["Beurre demi-sel Président","250",{"8":279,"5":286,"6":281,"7":282}],"3155250367063":["Beurre doux Président","250",{"8":345,"5":360,"6":359,"7":361}],"3068110703232":["Farine de blé Francine","1000",{"8":166,"5":174,"6":175,"7":169}],"3017620425035":["Pâte à tartiner Nutella","1000",{"8":744,"5":742,"6":749,"7":738}],"8000500310427":["Biscuits Nutella","304",{"8":314,"5":328,"6":336,"7":298,"10":299,"9":318}],"7622210601988":["Biscuits Granola","200",{"8":142,"5":155,"6":155,"7":143,"9":144}],"7622210602015":["Biscuits Granola","400",{"8":269,"5":300,"6":305,"7":279,"10":271}],"3256549999405":["Briochettes Pitch","300",{"8":175,"5":192,"6":198,"7":175,"9":179}],"3073781192339":["Fromage La Vache qui rit","384",{"8":376,"5":389,"6":393,"7":379,"9":373}],"3329770077003":["Skyr nature Yoplait","850",{"8":301,"5":312,"6":323,"7":310,"9":303}]};
carrefourWeb.push(...[["Myrtilles",299,"125","https://www.carrefour.fr/p/myrtilles-3276558754888"],["Framboises",299,"125","https://www.carrefour.fr/p/framboises-3276550243953"],["Prunes rouges",209,"500","https://www.carrefour.fr/p/prunes-rouges-vrac-3000000035672"],["Épinards vrac",499,"g*","https://www.carrefour.fr/p/epinard-vrac-3000000030769"],["Ail blanc",369,"3p","https://www.carrefour.fr/p/ail-blanc-ferme-des-arches-3276554577290"],["Échalotes",99,"250","https://www.carrefour.fr/p/echalote-simpl-3523680521803"],["Nectarines jaunes",399,"g*","https://www.carrefour.fr/p/nectarines-chair-jaune-vrac-3000000033975"],["Pastèque",299,"1000","https://www.carrefour.fr/p/pasteque-en-tranche-3455170524493"],["Cerises",499,"500","https://www.carrefour.fr/p/cerises-3276550270379"]]);
carrefourWeb.push(['Brocoli vrac',329,'g*','https://www.carrefour.fr/p/brocoli-vrac-3276555766921'],['Abricots moyens',599,'g*','https://www.carrefour.fr/p/abricots-moyens-vrac-3276552267216?t=28465']);
const privateLabel=[["Spaghetti","500",8,"3564700009796",69],["Spaghetti","500",5,"3560070328970",70],["Spaghetti","500",6,"3560070328970",74],["Spaghetti","500",7,"3250390000372",69],["Coquillettes","500",8,"3564700009802",75],["Coquillettes","500",5,"3560070328857",75],["Coquillettes","500",6,"3560070328857",78],["Coquillettes","500",7,"3250390000327",75],["Riz long étuvé","1000",8,"3564700010167",185],["Riz long étuvé","1000",5,"3560070316335",193],["Riz long étuvé","1000",6,"3560070316335",190],["Riz long étuvé","1000",7,"3250390109204",185],["Riz basmati","500",8,"3564700010204",135],["Riz basmati","500",5,"3560070837052",141],["Riz basmati","500",6,"3560070837052",139],["Riz basmati","500",7,"3250390257219",135],["Pains au chocolat","8p",8,"3564700019276",189],["Pains au chocolat","8p",5,"3560070711994",188],["Pains au chocolat","8p",6,"3560070711994",189],["Pains au chocolat","8p",7,"3250393455001",191],["Pâte à tartiner","400",8,"3564700022160",183],["Pâte à tartiner","400",5,"3560071483234",204],["Pâte à tartiner","400",6,"3560071483234",213],["Pâte à tartiner","400",7,"3250390114161",211],["Pain burger","4p",8,"3564700637647",86],["Pain burger","4p",5,"3560071269661",97],["Pain burger","4p",6,"3560071269661",97],["Pain burger","4p",7,"3250391948918",87],["Croquettes chat stérilisé","2000",8,"3564700695692",329],["Croquettes chat stérilisé","2000",5,"3560071001520",345],["Croquettes chat stérilisé","2000",5,"3560071567545",329],["Croquettes chat stérilisé","2000",6,"3560071001520",344],["Dosettes café souples","36p",8,"3564700702093",377],["Dosettes café souples","36p",5,"3245414249950",380],["Dosettes café souples","36p",6,"3245414249950",383],["Dosettes café souples","36p",7,"3250391122486",378],["Croissants","8p",8,"3564700849156",160],["Croissants","8p",5,"3560071261726",174],["Croissants","8p",6,"3560071261726",177],["Croissants","8p",7,"3250392437473",174],["Film étirable 30 m","p",8,"3564700001776",120],["Film étirable 30 m","p",5,"3616474341838",139],["Film étirable 30 m","p",6,"3616474341838",139],["Film étirable 30 m","p",7,"3250390008460",120],["Sacs poubelle 30 L","20p",8,"3564700001899",265],["Sacs poubelle 30 L","20p",5,"3616479277651",274],["Sacs poubelle 30 L","20p",6,"3616479277651",270],["Sacs poubelle 30 L","20p",7,"3250393459849",265],["Éponges grattantes","3p",8,"3564700014974",89],["Éponges grattantes","3p",5,"3270190118817",99],["Éponges grattantes","3p",6,"3270190118817",99],["Éponges grattantes","3p",7,"3250390649793",89],["Lingettes multi-surfaces","50p",8,"3564700125694",124],["Gel WC","750ml",8,"3564700127278",68],["Gel WC","750ml",7,"3250390544555",70],["Mouchoirs","110p",8,"3564700339398",133],["Mouchoirs","110p",7,"3250391675517",132],["Papier toilette 2 plis","6p",8,"3564700346099",249],["Spray vitres","750ml",8,"3564700422892",132],["Spray vitres","750ml",5,"3560070241293",137],["Spray vitres","750ml",6,"3560070241293",128],["Spray vitres","750ml",7,"3250391220571",130],["Anticalcaire spray","750ml",8,"3564700501108",89],["Anticalcaire spray","750ml",7,"3250391671885",96],["Papier aluminium 30 m","p",8,"3564700534557",285],["Papier aluminium 30 m","p",5,"3616473966780",334],["Papier aluminium 30 m","p",6,"3616473966780",325],["Papier aluminium 30 m","p",7,"3250390232162",284],["Coton ovale","70p",8,"3564700632567",153],["Papier cuisson 15 m","p",8,"3564700732533",179],["Papier cuisson 15 m","p",5,"3616474703582",179],["Papier cuisson 15 m","p",6,"3616474703582",183],["Cotons-tiges","200p",8,"3564700855669",86],["Cotons-tiges","200p",5,"3560070656592",112],["Cotons-tiges","200p",6,"3560070656592",112],["Cotons-tiges","200p",7,"3250391812738",89],["Filtres à café n° 4","80p",8,"3564706580336",135],["Filtres à café n° 4","80p",5,"3390509964864",150],["Filtres à café n° 4","80p",6,"3390509964864",147],["Filtres à café n° 4","80p",7,"3250399883174",135],["Lingettes bébé","60p",8,"3564706593299",138],["Lait demi-écrémé","6000ml",8,"3564700005644",631],["Lait demi-écrémé","6000ml",5,"3560071080914",643],["Lait demi-écrémé","6000ml",5,"3560071013264",637],["Lait demi-écrémé","6000ml",5,"3560071013301",635],["Lait demi-écrémé","6000ml",5,"3560071013479",635],["Lait demi-écrémé","6000ml",6,"3560071013479",639],["Lait demi-écrémé","6000ml",6,"3560071080914",639],["Lait demi-écrémé","6000ml",6,"3560071013301",638],["Lait demi-écrémé","6000ml",6,"3560071013264",637],["Lait demi-écrémé","6000ml",6,"3560071013349",637],["Lait demi-écrémé","6000ml",7,"3250390012054",635],["Surimi","200",8,"3564700012321",138],["Surimi","200",5,"3245412520549",148],["Surimi","200",6,"3245412520549",144],["Surimi","200",7,"3250390949329",138],["Beurre doux","250",8,"3564700014493",235],["Beurre doux","250",5,"3560071417963",239],["Yaourt nature","500",8,"3564700047453",65],["Yaourt nature","500",5,"3560071016944",65],["Yaourt nature","500",6,"3560071016944",65],["Yaourt nature","500",7,"3250390012429",65],["Œufs plein air","6p",8,"3564700814581",152],["Œufs plein air","6p",5,"3270190205678",169],["Œufs plein air","6p",6,"3270190205678",168],["Œufs plein air","6p",7,"3250390168218",161],["Lardons nature","200",8,"3661112056124",169],["Lardons nature","200",5,"3560071094973",172],["Lardons nature","200",6,"3560071094973",174],["Lardons nature","200",7,"3250390171935",173],["Steaks hachés 15 %","250",8,"3661112092061",421],["Steaks hachés 15 %","250",5,"3245416101263",476],["Steaks hachés 15 %","250",5,"3245415074025",404],["Steaks hachés 15 %","250",6,"3245416101263",481],["Bœuf haché","500",8,"3661112092122",734]];
const webGuides=new Map([["Tortillas",["Wraps de blé",195,"6p","https://www.carrefour.fr/p/wraps-de-ble-carrefour-sensation-3560070386352"]],["Gâteaux apéro",["Biscuits apéritifs salés",79,"75","https://www.carrefour.fr/p/biscuits-aperitifs-souffle-sale-carrefour-classic-3245411167394"]],["Fruits au sirop",["Cocktail exotique au sirop",219,"340","https://www.carrefour.fr/p/fruits-au-sirop-cocktail-exotique-carrefour-classic-3560070830961"]],["Lait bébé",["Lait de croissance bio 3ᵉ âge",1099,"800","https://www.carrefour.fr/p/lait-bebe-en-poudre-croissance-3eme-age-de-10-mois-a-3-ans-carrefour-baby-bio-3560071550318"]],["Biscuits bébé",["Boudoirs bébé Blédina",189,"120","https://www.carrefour.fr/p/biscuits-bebe-des-10-mois-saveur-boudoir-bledina-3041090010866"]],["Petits pots",["Jardinière et bœuf, deux petits pots",191,"400","https://www.carrefour.fr/p/plat-bebe-des-6-mois-jardiniere-de-legumes-boeuf-bledina-3041091678270"]],["Compotes bébé",["Compote bébé pomme et banane",152,"400","https://www.carrefour.fr/p/compote-bebe-pommes-bananes-sans-sucres-ajoutes-naturnes-3701669200608"]],["Couches",["Couches taille 4",845,"28p","https://www.carrefour.fr/p/couches-bebe-taille-4-7-18kg-pure-carrefour-baby-3560071173371"]],["Liniment",["Liniment oléo-calcaire",449,"500ml","https://www.carrefour.fr/p/liniment-oleo-calcaire-et-sans-parfum-ajoute-carrefour-3560071348120"]],["Brosse à dents",["Brosse souple",179,"p","https://www.carrefour.fr/p/brosse-a-dents-souple-white-expert-carrefour-soft-3560071554729"]],["Coton",["Coton hydrophile",255,"200","https://www.carrefour.fr/p/cotons-hydrophiles-carrefour-soft-3560070138296"]],["Démêlant",["Démêlant en spray",285,"200ml","https://www.carrefour.fr/p/spray-demelant-aux-extraits-d-orange-et-feuilles-de-romarin-purifiant-et-sans-rincage-carrefour-soft-3560070928132"]],["Gel coiffant",["Gel coiffant",109,"150ml","https://www.carrefour.fr/p/gel-coiffant-effet-mouille-carrefour-soft-3560070885435"]],["Rasoirs",["Rasoirs jetables",459,"8p","https://www.carrefour.fr/p/rasoirs-jetables-3-lames-carrefour-men-3560071227210"]],["Lames de rasoir",["Lames Perfect 5",595,"4p","https://www.carrefour.fr/p/lames-de-rasoir-pour-homme-perfect-5-peau-sensible-carrefour-men-3560071169794"]],["Mousse à raser",["Mousse à raser Nivea",305,"200ml","https://www.carrefour.fr/p/mousse-a-raser-sensitive-peaux-sensibles-nivea-men-4005808222704"]],["Crème hydratante",["Crème hydratante Nivea",205,"100ml","https://www.carrefour.fr/p/creme-hydratante-multi-usage-peaux-seches-nivea-0000040063690"]],["Démaquillant",["Lait démaquillant Nivea",429,"200ml","https://www.carrefour.fr/p/lait-demaquillant-peaux-seches-et-sensibles-nivea-4005900572912"]],["Dissolvant",["Dissolvant sans acétone",239,"125ml","https://www.carrefour.fr/p/dissolvant-douceur-sans-acetone-diadermine-3178041321792"]],["Tampons",["Tampons bio avec applicateur",439,"16p","https://www.carrefour.fr/p/tampons-avec-applicateur-100-coton-biologique-sans-blanchiment-au-chlore-et-teste-gynecologiquement--3560071402853"]],["Serviettes hygiéniques",["Serviettes hygiéniques",149,"14p","https://www.carrefour.fr/p/serviettes-hygieniques-ultra-minces-et-avec-ailettes-carrefour-soft-3270190191070"]],["Cire dépilatoire",["Pot de cire et bandes",429,"p","https://www.carrefour.fr/p/cire-depilatoire-orientale-corps-tous-types-de-peaux-carrefour-soft-3560071403270"]],["Alcool à 90°",["Alcool modifié",195,"100ml","https://www.carrefour.fr/p/alcool-modifie-90-vol-carrefour-soft-3560071589356"]],["Produit lentilles",["Solution pour lentilles souples",669,"360ml","https://www.carrefour.fr/p/solution-nettoyante-lentilles-souples-carrefour-soft-3560071526283"]],["Sérum physiologique",["Sérum physiologique, 40 unidoses",290,"200ml","https://www.carrefour.fr/p/serum-physiologique-sterile-physiodose-3518646266638"]],["Produit sol",["Nettoyant sol Mr Propre",310,"1000ml","https://www.carrefour.fr/p/nettoyant-menager-sol-multi-usage-fleurs-de-pommier-mr-propre-8700216624787"]],["Tablettes lave-vaisselle",["Tablettes lave-vaisselle",375,"30p","https://www.carrefour.fr/p/tablettes-lave-vaisselle-carrefour-3560071568818"]],["Sel lave-vaisselle",["Sel régénérant Sun",109,"1000","https://www.carrefour.fr/p/sel-regenerant-standard-sun-3011610056377"]],["Cirage",["Cirage éponge noir",295,"p","https://www.carrefour.fr/p/cirage-eponge-noir-express-baranne-3760360761979"]],["Engrais",["Engrais en granulés, tarif hors remise",2419,"1000","https://www.carrefour.fr/p/engrais-bio-organomineral-star-jardin-mini-granules-1-kg-npk-7-7-7-3760059703242"]],["Insecticide",["Aérosol insecticide",229,"400ml","https://www.carrefour.fr/p/insecticide-spray-anti-volants-expert-carrefour-expert-3560070498437"]],["Croquettes chien",["Croquettes pour chien Fido",659,"3000","https://www.carrefour.fr/p/croquettes-pour-chien-adulte-grand-boeuf-legumes-fido-7613287012340"]],["Pâtée chat",["Terrine pour chat",99,"400","https://www.carrefour.fr/p/patee-pour-chat-adulte-en-terrine-poulet-vitalive-carrefour-companino-3560070015764"]],["Pâtée chien",["Pâtée pour chien, 4 boîtes",345,"1600","https://www.carrefour.fr/p/patee-pour-chien-adulte-boeuf-poulet-legumes-carrefour-companino-3270190189985"]],["Litière",["Litière minérale",319,"6600ml","https://www.carrefour.fr/p/litiere-minerale-pour-chat-carrefour-companino-3270190696674"]],["Jouet animal",["Balle pour chien",799,"p","https://www.carrefour.fr/p/jouet-pour-chien-balle-ajouree-aime-3281019017358"]],["Friandises animal",["Friandises pour chien",125,"100","https://www.carrefour.fr/p/friandises-pour-chien-adulte-poulet-carrefour-companino-3560070813827"]],["Serviettes",["Serviettes en papier",149,"50p","https://www.carrefour.fr/p/serviettes-en-papier-24x24cm-blanc-x50-carrefour-home-3614611119395"]],["Piles",["Piles AA",169,"4p","https://www.carrefour.fr/p/piles-alcaline-lr6-aa-1-5v-classique-carrefour-3616957750485"]],["Ampoules",["Ampoule LED E27",890,"p","https://www.carrefour.fr/p/ampoule-led-100w-e27-classe-a-carrefour-3617702185583"]],["Bougies",["Bougies blanches",349,"6p","https://www.carrefour.fr/p/bougie-blanc-le-lot-de-6-carrefour-home-3616958716404"]],["Stylo",["Stylos bleus Bic",299,"10p","https://www.carrefour.fr/p/stylo-bille-cristal-original-1-0-mm-bleu-bic-3086123734746"]],["Crayon",["Crayons HB",199,"6p","https://www.carrefour.fr/p/crayons-a-papier-hb-evolution-original-avec-bout-gomme-bic-3086123717527"]],["Colle",["Colle en bâtons",99,"2p","https://www.carrefour.fr/p/batons-de-colle-10g-carrefour-3608141869158"]],["Ruban adhésif",["Ruban adhésif",169,"p","https://www.carrefour.fr/p/ruban-adhesif-19mm-x-25m-invisible-carrefour-3608143817119"]],["Enveloppes",["Enveloppes",225,"50p","https://www.carrefour.fr/p/enveloppe-recycle-x50-80g-m2-carrefour-3616479198130"]],["Timbres",["Lettre verte 20 g",167,"p","https://www.laposte.fr/tarif-lettre-verte"]],["Papier imprimante",["Papier A4, tarif hors remise",450,"500p","https://www.carrefour.fr/p/ramette-de-papier-a4-500-feuilles-80g-carrefour-3270192693787"]],["Crème liquide",["Crème légère, 3 briques",199,"600ml","https://www.carrefour.fr/p/creme-legere-fluide-12-mg-carrefour-classic-3560070613564"]],["Gruyère râpé",["Gruyère râpé Entremont",255,"150","https://www.carrefour.fr/p/fromage-gruyere-rape-igp-entremont-3123930770007"]],["Veau",["Escalopes de veau",1700,"700","https://www.carrefour.fr/p/escalopes-de-veau-escalope-filiere-qualite-carrefour-3276551268276"]],["Porc",["Côtes de porc échine",899,"1000","https://www.carrefour.fr/p/cotes-de-porc-echine-avec-os-filiere-qualite-carrefour-3245416059403"]],["Dinde",["Escalopes de dinde",349,"240","https://www.carrefour.fr/p/escalopes-de-dinde-3230890015977"]],["Charcuterie",["Assortiment de charcuterie",352,"200","https://www.carrefour.fr/p/assortiment-de-charcuterie-carrefour-3560070980116"]],["Bâtons de crabe",["Bâtonnets de surimi",145,"200","https://www.carrefour.fr/p/surimi-batonnets-carrefour-classic-3245412520549"]],["Cabillaud",["Filet de cabillaud",724,"250","https://www.carrefour.fr/p/filet-de-cabillaud-3523680364172"]],["Poissons panés",["Bâtonnets de colin panés",465,"448","https://www.carrefour.fr/p/batonnets-de-poissons-panes-colin-d-alaska-msc-findus-3599741003311"]],["Steaks hachés surgelés",["Steaks hachés Charal",1599,"1000","https://www.carrefour.fr/p/steak-hache-pur-boeuf-15-mg-charal-3227061000023"]],["Fruits rouges surgelés",["Mélange de fruits rouges",389,"500","https://www.carrefour.fr/p/fruits-rouges-carrefour-classic-3560071449018"]]].map(([n,row])=>[simple(n),row]));
// Coefficients en grammes par pièce, visibles quand ils sont utilisés.
// Repères Alim'Empreinte (Université Lyon 1). Le poids saisi en g ou kg est prioritaire.
const pieceMass={banane:150,pomme:150,poire:120,orange:200,citron:120,'citron vert':100,clementine:70,kiwi:100,ananas:1800,melon:800,peche:150,abricot:45,tomate:130,carotte:125,'pomme terre':160,courgette:200,concombre:200,oignon:100,ail:80,echalote:25,poivron:150,poireaux:150,aubergine:400,'chou fleur':1500,salade:300,mangue:400,figue:50};
const sourceStudy='https://www.quiestlemoinscher.leclerc/assets/public/campaigns/priceDetails/7ef795f7-af13-4d17-87a0-6abd3ba8e52c.pdf';
const uniqueStudy='https://www.quiestlemoinscher.leclerc/prix-unique-lidl-aldi';
function publicOffer([name,price,pack,url],s,date,source,place,extra={}){
 const u=pack.endsWith('p')?'p':pack.endsWith('ml')?'ml':'g',bulk=pack==='g*',q=bulk?1000:parseInt(pack)||1,n=simple(name);
 return {s,name,price,q,u,bulk,n,words:n,date,source,place,url,indicator:true,...extra}
}
const published=[
 ...privateLabel.map(([name,u,id,code,c])=>{
  const p=branches[id];
  return publicOffer([name,c,u,sourceStudy],p.chain,'2026-11-06','Moyenne France','Marque distributeur · étude E.Leclerc du 2 au 6 novembre 2026',{code,format:p.format})
 }),
 ...carrefourWeb.map(row=>publicOffer(row,0,'2027-01-01','Carrefour.fr','Sans magasin sélectionné',{format:'hyper',web:true})),
 ...aldiWeb.map(row=>publicOffer(row,3,'2026-12-29','Offre ALDI France','Selon stock et participation',{until:'2027-01-02'})),
 ...Object.entries(national).flatMap(([code,[name,u,values]])=>Object.entries(values).map(([id,c])=>{
  const p=branches[id],weekly=+id>8;
  return publicOffer([name,c,u,weekly?uniqueStudy:sourceStudy],p.chain,weekly?'2026-12-28':'2026-11-06',weekly?'Relevé France':'Moyenne France',weekly?'Étude E.Leclerc':'Étude E.Leclerc du 2 au 6 novembre 2026',{code,format:p.format})
 }))
];
function offer(x,r,forBudget=false){
 if(!r.q)return;
 const key=simple(x.name),fresh=x.r===0;
 let need=x.q*x.n,weight;
 if(x.u!==r.u){
  if(!fresh||!['g','p'].includes(r.u)||!['g','p'].includes(x.u))return;
  weight=pieceMass[key]||pieceMass[key.split(' ')[0]];
  if(!weight||typeof weight!=='number'||key==='tomate cerise')return;
  need=x.u==='p'?need*weight:Math.ceil(need/weight)
 }
 const loose=r.bulk&&r.u==='g',packs=loose?need/r.q:Math.ceil(need/r.q);
 if(!loose&&!forBudget&&(packs*r.q>need*1.5||packs>Math.max(r.u==='p'?24:r.u==='ml'?12:4,x.n)))return;
 if(forBudget&&packs>Math.max(30,x.n))return;
 const total=Math.round(r.price*packs);
 if(total<=0)return;
 if(fresh&&r.source!=='Ticket'&&r.source!=='Mon prix'){
  if(r.u==='g'){
   const per=r.price*1000/r.q;
   if(per<30||per>({citron:1000,orange:900,pomme:850,poire:900,tomate:1200,courgette:800,banane:700,oignon:850,carotte:800,'pomme terre':700,echalote:1800,ail:3000}[key]||2800))return
  }else if(r.u==='p'&&r.price/r.q>({ail:300,banane:150,kiwi:250,pomme:200,poire:200,citron:200,orange:250,tomate:180}[key]||700))return
 }
 return {...r,packs,total,loose,need,weight,extra:!loose&&packs*r.q>need*1.5}
}
const amountOrder=(a,b)=>a.total-b.total||b.date.localeCompare(a.date);
const byDate=(a,b)=>b.date.localeCompare(a.date)||(b.time||0)-(a.time||0);
function median(arr){
 const sorted=[...arr].sort(amountOrder),index=Math.floor(sorted.length/2);
 return sorted[index]
}
function typical(items,now){
 // Un seul prix par point de vente. Ne pas laisser un grand catalogue dominer la médiane.
 if(!items.length)return;
 let choices=items;
 for(const d of [35,90]){
  const latest=items.filter(o=>o.date>=shift(now,-d));
  if(latest.length){choices=latest;break}
 }
 const direct=choices.filter(o=>!o.weight);
 if(direct.length)choices=direct;
 const values=new Map();
 for(const o of choices.sort(byDate)){
  const id=o.storeId??[o.url,o.s,o.code].join('/');
  if(!values.has(id))values.set(id,o)
 }
 return {...median([...values.values()]),points:values.size}
}
const looseKey=x=>'kg@'+simple(x.name);
function canWeigh(x){
 return x.r===0&&(x.u==='g'||x.u==='p'&&Object.hasOwn(pieceMass,simple(x.name)))
}
function select(x,s,rows,b,from,now){
 const limit=x.r===0?shift(now,-45):from;
 const entered=b.prices.find(p=>p.s===s&&p.key===productKey(x)&&p.date>=from&&p.date<=now);
 const branch=branches[s],chain=chainOf(s),picked=b.selected[s];
 const personal=[],here=[],est=[];
 if(entered)personal.push({s,total:entered.c*x.n,price:entered.c,packs:x.n,name:x.name,q:x.q,u:x.u,date:entered.date,source:'Mon prix',place:stores[s],time:Infinity});
 if(canWeigh(x)){
  const kg=b.prices.find(p=>p.s===s&&p.key===looseKey(x)&&p.date>=from&&p.date<=now);
  if(kg){
   const o=offer(x,{s,name:x.name,q:1000,u:'g',price:kg.c,date:kg.date,bulk:true,source:'Mon prix',place:stores[s]});
   if(o)personal.push(o)
  }
 }
 for(const r of rows){
  if(!r||r.extra)continue;
  if(!r.loose&&r.packs>Math.max(r.u==='p'?24:r.u==='ml'?12:4,x.n))continue;
  if(r.source==='Ticket'){if(r.s===s)personal.push(r);continue}
  if(r.s!==chain||branch?.format&&branch.format!==r.format)continue;
  const atShop=branch?belongs(s,r):picked?r.storeId===picked:b.zip&&r.zip===b.zip;
  if(atShop)here.push(r);
  else if(!b.local&&r.date>=limit)est.push(r)
 }
 if(personal.length)return personal.sort(byDate)[0];
 if(here.length){
  const latest=new Map();
  for(const o of here.sort(byDate)){
   const id=[o.storeId,o.code||o.n,o.q,o.u].join('/');
   if(!latest.has(id))latest.set(id,o)
  }
  return {...[...latest.values()].sort(amountOrder)[0],s,source:branch?'Magasin':'Secteur'}
 }
 if(!est.length)return null;
 // Préférer les prix publiés récemment avec le bon format. Pas de report d’un hyper vers un Market ou un City.
 const fresh=est.filter(o=>o.date>=shift(now,-30));
 const candidates=fresh.length?fresh:est;
 const direct=candidates.filter(o=>!o.weight),usable=direct.length?direct:candidates;
 const nearby=branch?usable.filter(o=>o.zip&&o.zip.slice(0,2)==='77'):[];
 if(nearby.length)return {...typical(nearby,now),s,indicator:true,source:'Enseigne · 77'};
 const published=usable.filter(o=>o.indicator).sort(amountOrder);
 if(x.r===0&&!published.length){
  const loose=usable.filter(o=>o.bulk);
  if(loose.length){const m=typical(loose,now);return {...m,s,indicator:true,source:'Enseigne · France'}}
 }
 if(published.length)return {...published[0],s};
 const m=typical(usable,now);
 return {...m,s,indicator:true,source:'Enseigne · France'}
}
function calculate(b,data,pool,now=today()){
 const from=shift(now,-b.days),all=pool.concat(b.local?[]:published).filter(r=>r.date>=from&&r.date<=now&&(!r.until||r.until>=now)&&(!b.local||r.s>=0&&b.shops.some(s=>chainOf(s)===r.s))).concat(tickets(data,from,b));
 const lines=b.list.map(x=>{
  const ok=matcher(x),matched=[];
  for(const r of all){
   if(r.u!==x.u&&x.r!==0||!ok(r))continue;
   const o=offer(x,r,true);if(o)matched.push(o)
  }
  const prices=stores.map((_,s)=>b.shops.includes(s)?select(x,s,matched,b,from,now):null);
  const known=prices.filter(Boolean).sort(amountOrder);
  let reference;
  if(!b.local&&known.length<b.shops.length){
   // Repère partagé, jamais un tarif du magasin ni une entrée du classement.
   const publicRows=matched.filter(o=>!o.until&&o.source!=='Ticket');
   const fresh=x.r===0&&publicRows.some(o=>o.date>=shift(now,-35));
   if(fresh)for(let i=publicRows.length-1;i>=0;i--)if(publicRows[i].date<shift(now,-35))publicRows.splice(i,1);
   const close=publicRows.filter(o=>!o.extra);
   let item=typical(close.length?close:publicRows,now);
   const guide=webGuides.get(simple(x.name));
   if(!item&&guide&&from<='2027-01-01'&&now>='2027-01-01'){
    const source=guide[3].includes('laposte.fr')?'La Poste':'Carrefour.fr';
    item=offer(x,publicOffer(guide,-1,'2027-01-01',source,'Tarif publié hors magasin'),true)
   }
   if(item)reference={...item,indicator:true,source:'Repère commun',original:item.source||'Open Prices'}
  }
  return {x,prices,best:known[0],count:known.length,reference}
 });
 return optimise(b,lines)
}


function optimise(b,lines){
 const n=lines.length,plans=[];
 function plan(ids){
  const choices=lines.map(l=>ids.map(id=>l.prices[id]).filter(Boolean).sort((a,b)=>a.total-b.total)[0]);
  const have=choices.filter(Boolean),count=have.length,raw=sum(have,o=>o.total);
  if(ids.length===2&&new Set(have.map(o=>o.s)).size!==2)return;
  plans.push({ids,choices,raw,total:raw+(ids.length===2?b.cost:0),count,complete:count===n&&n>0,fr:have.filter(o=>o.indicator||o.weight).length})
 }
 for(const s of b.shops)plan([s]);
 for(const s of b.shops)for(const t of b.shops)if(t>s)plan([s,t]);
 const rank=(a,b)=>b.count-a.count||a.total-b.total||a.ids.length-b.ids.length;
 const single=plans.filter(p=>p.ids.length===1).sort(rank),pairs=plans.filter(p=>p.ids.length===2).sort(rank),first=single[0],pair=pairs[0];
 const full=single.filter(p=>p.complete);
 const saving=first?.complete&&pair?.complete?first.total-pair.total:null;
 const split=!!pair?.complete&&(!first?.complete||saving>0&&saving>=b.min);
 const chosen=split?pair:first?.complete?first:null;
 const common=lines.filter(l=>b.shops.every(s=>l.prices[s]));
 return {n,lines,plans,single,pairs,first,pair,saving,chosen,split,full,common,fromCount:lines.filter(l=>l.best).length}
}
function compare(){
 const b=get(),key=JSON.stringify([revision,today(),b.shops,b.zip,b.selected,b.local,b.days,b.cost,b.min,b.prices,b.list.map(x=>[x.name,x.n,x.u,x.q])]);
 if(cache?.data===db.tx&&cache.key===key)return cache.result;
 const result=calculate(b,db,records);cache={data:db.tx,key,result};return result
}


// UI
const count=n=>countLabel(n,'article');
const sectionName=r=>sections[r][0];
const shopName=s=>branches[s]?.short||stores[s]||'À répartir';
const badge=s=>`<span class="shopName"><i style="background:${palette[chainOf(s)]||'#7b7f96'}"></i>${shopName(s)}</span>`;
const dLabel=d=>fmt(d,{dateStyle:'short'});
const action=(k,label,ic='',style='text')=>btn('c-'+k,label,ic,style);
const mini=(k,label,ic)=>iconbtn('c-'+k,label,ic);
const mainButton=(k,l,ic='')=>action(k,l,ic,'btn full');
function banner(){
 const {list}=get(),left=list.filter(t=>!t.done).length;
 return `<button type="button" class="shopLaunch" data-go="courses"><span class="shopBag">${ico('cart')}</span><span>Mes courses<small>${list.length?count(left)+' à prendre sur '+list.length:'Préparer ma liste et comparer les prix'}</small></span>${ico('next')}</button>`
}
// Rayons de saisie. Les numéros restent ceux du carnet et de la checklist.
const departments=[-1,0,12,1,13,14,2,3,4,5,15,7,9,6,10,8,11,-2];
const tiles={
 '-1':['Favoris','#fff4d8','<path fill="#ffc34c" d="M22 4q2-4 4 0l5 11 12 2q4 1 1 4l-9 9 2 12q0 3-3 2L24 38l-11 6q-3 1-3-3l2-12-9-8q-2-3 2-4l12-2Z"/><path fill="#ec962c" d="m24 23 19-5-9 11 2 13-12-6-12 6z"/><path d="m11 21 9-2 4-9" fill="none" stroke="#fff1bc" stroke-width="3" stroke-linecap="round"/>'],
 '-2':['Mes achats','#eeedf9','<path fill="#7976ce" d="M9 5h30v39l-5-3-5 3-5-3-5 3-5-3-5 3z"/><path fill="#fff" d="M13 11h22v18H13z"/><path stroke="#7976ce" stroke-width="2.5" stroke-linecap="round" d="M17 16h10m-10 5h14m-14 4h6"/><circle fill="#11917a" cx="35" cy="33" r="11"/><path stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" d="m30 33 4 4 6-7"/>'],
 0:['Fruits et légumes','#e6f6eb','<path fill="#07875f" d="M23 15Q19 2 36 3q-1 13-13 12"/><path d="M24 18Q22 8 16 6" stroke="#79442d" stroke-width="3.3" stroke-linecap="round" fill="none"/><path fill="#ed5349" d="M24 15C11 9 3 19 7 31q5 16 17 11 12 5 17-11c4-12-4-22-17-16"/><path fill="#ca3641" d="M39 18c4 11-2 22-15 24 11 5 22-14 15-24"/><path stroke="#ffb5a2" d="M13 26q0-5 5-6" fill="none" stroke-width="3.4" stroke-linecap="round"/>'],
 1:['Boulangerie','#fff1d9','<g transform="rotate(42 24 24)"><rect x="14" y="0" width="21" height="48" rx="10" fill="#c47b2d"/><rect x="13" width="18" height="47" rx="9" fill="#efa745"/><path d="m16 11 12 5m-12 4 12 5m-12 4 12 5" stroke="#ffe0a2" stroke-width="4" stroke-linecap="round"/></g>'],
 2:['Épicerie salée','#fff0e4','<path fill="#da7a39" d="M9 4h30l-2 7 1 28 2 5H8l2-5 1-28Z"/><path fill="#ffcc5e" d="M11 11h26l1 28H10Z"/><path stroke="#fff4b7" stroke-width="2.4" d="m15 13-1 24m6-24-1 24m6-24v24m5-24 1 24m3-24 1 24"/><ellipse cx="24" cy="24" rx="12" ry="8" fill="#c94e32"/><path fill="#fff7d5" d="m16 20 8 3 8-3v8l-8-3-8 3Z"/>'],
 3:['Conserves','#ffe8e5','<path fill="#79919d" d="M9 9h30v29c0 8-30 8-30 0z"/><path fill="#f06446" d="M9 12h30v22c0 7-30 7-30 0Z"/><ellipse fill="#c1d0d5" cx="24" cy="10" rx="15" ry="6"/><ellipse fill="#758698" cx="25" cy="10" rx="7" ry="2.5"/><ellipse fill="#fff2cd" cx="24" cy="27" rx="10.5" ry="9"/><circle cx="24" cy="28" r="6" fill="#e9563d"/><path fill="#3c9657" d="m18 22 5 1 1-5 2 5 5-1-6 4Z"/>'],
 4:['Petit-déj’ et goûter','#faebf4','<path stroke="#aa563d" stroke-width="5" fill="none" d="M32 17q14-3 9 9-1 4-10 4"/><path fill="#e77e68" d="M5 14h30v10Q35 40 20 40 5 40 5 24z"/><ellipse cx="20" cy="14" rx="15" ry="5" fill="#ffe5ce"/><ellipse cx="20" cy="15" rx="12" ry="3.5" fill="#773d2b"/><circle cx="34" cy="34" r="11" fill="#eba651"/><path stroke="#824729" stroke-width="3.6" stroke-linecap="round" d="M31 29h.1m7 4h.1m-9 3h.1m6 3h.1"/>'],
 5:['Boissons','#e4f4ff','<path fill="#4480bc" d="M13 4h10v11l5 8v17q0 4-4 4H11q-4 0-4-4V23l6-8Z"/><rect fill="#27608d" x="12" y="3" rx="2" width="12" height="5"/><path fill="#97dbe4" d="M7 25h21v12H7z"/><path stroke="#fff" stroke-width="2" d="m12 22 4-7"/><path fill="#f29c35" d="M24 21h20l-3 23H27z"/><path d="M24 21h20l-1 5H25Z" fill="#ffc462"/><path stroke="#458991" stroke-width="3" fill="none" d="m34 24 3-14 7-2"/><circle fill="#ffda71" cx="34" cy="34" r="5"/>'],
 6:['Bébé','#fbe9ef','<g transform="rotate(25 24 24)"><rect x="12" y="14" width="24" height="31" rx="7" fill="#86c5d6"/><rect x="15" y="19" width="18" height="23" rx="4" fill="#fffbeb"/><path fill="#f0a275" d="M16 12q0-5 4-5V5c0-6 8-6 8 0v2q5 1 5 5z"/><rect x="11" y="11" width="26" height="7" rx="3" fill="#dc668b"/><path d="M16 24h7m-7 6h5m-5 6h7" stroke="#5795a9" stroke-width="2"/></g>'],
 7:['Hygiène','#e6f6f7','<path d="M20 14V5h13l6 3" fill="none" stroke="#3a7181" stroke-width="4" stroke-linecap="round"/><rect x="13" y="10" width="14" height="7" rx="2" fill="#497d89"/><rect x="7" y="15" width="26" height="29" rx="7" fill="#51b8b2"/><rect x="11" y="23" width="18" height="14" rx="4" fill="#ecffff"/><path d="M20 25q-8 9 0 10 8-1 0-10" fill="#45adac"/><circle cx="38" cy="17" r="4" fill="#a2d8ec"/><circle cx="42" cy="26" r="2.7" fill="#71c4e3"/>'],
 8:['Pharmacie','#fce9ee','<rect x="17" y="5" width="14" height="10" rx="3" fill="none" stroke="#ac3e63" stroke-width="4"/><rect x="3" y="12" width="42" height="30" rx="7" fill="#e25873"/><rect x="3" y="13" width="42" height="13" rx="6" fill="#f7788e"/><path d="M24 18v18m-9-9h18" stroke="#fff" stroke-width="6"/>'],
 9:['Entretien','#eaefff','<path fill="#4966ae" d="M10 5h22l6 4-6 5H18L10 9Z"/><path fill="#81b7ed" d="M18 13h13v6q0 5 5 8c5 4 4 11 3 16H11q-1-11 6-18 4-4 1-12"/><path fill="#4769bd" d="M12 32h27v9H11z"/><path d="m17 12-6 8" stroke="#495ea3" stroke-width="3"/><path stroke="#e9f9ff" stroke-width="3" stroke-linecap="round" d="m25 21-4 7"/><path fill="#f9ad33" d="m38 12 2 7 6 2-6 2-2 6-2-6-6-2 6-2Z"/>'],
 10:['Animaux','#fff0dc','<g fill="#a46240"><ellipse cx="8" cy="20" rx="5" ry="7" transform="rotate(-20 8 20)"/><ellipse cx="17" cy="11" rx="5.6" ry="7.5"/><ellipse cx="31" cy="11" rx="5.6" ry="7.5"/><ellipse cx="40" cy="20" rx="5" ry="7" transform="rotate(20 40 20)"/><path d="M12 29q12-19 24 0C48 44 31 44 24 40 17 44 0 44 12 29"/></g><path fill="#df9971" d="M19 30q-5-7 5-3 10-4 5 3l-5 5Z"/>'],
 11:['Maison','#e8f4ee','<path fill="#ffe1a0" d="m7 20 17-15 17 15v23H7Z"/><path stroke="#2b876d" stroke-width="6" d="M4 23 24 5l20 18" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path fill="#97715e" d="M13 43V26h10v17"/><path fill="#fffdf7" d="M27 24h10v10H27z"/><path d="M32 24v10m-5-5h10" stroke="#82bbb0" stroke-width="2"/>'],
 12:['Crèmerie et œufs','#e6effc','<path fill="#5197d7" d="M7 14 13 6h14l6 8v29H7Z"/><path fill="#fafdff" d="M7 14h17v29H7z"/><path fill="#c6def9" d="M7 14 13 6h14l-3 8Z"/><path fill="#3176ad" d="M12 4h16v4H12z"/><path fill="#599edb" d="M15 20q-11 13 0 14 11-1 0-14"/><path fill="#e29852" d="M43 35c0 13-20 13-20 0 0-6 5-15 10-15s10 9 10 15"/><path d="M28 34q0-4 3-7" stroke="#ffd19e" stroke-width="3" fill="none" stroke-linecap="round"/>'],
 13:['Viandes et charcuterie','#ffe9e8','<g transform="rotate(-24 24 24)"><path fill="#b23845" d="M3 21C9 5 29 8 41 21c7 9 5 22-11 20C12 39-2 40 3 21Z"/><path fill="#ffb09c" d="M4 17C12 2 29 7 41 18c7 9 4 21-11 19C13 34-3 34 4 17"/><path fill="#e85858" d="M7 18C14 6 29 10 38 20q11 17-10 13C14 31 1 30 7 18"/><ellipse cx="17" cy="20" rx="6" ry="5" fill="#ffe9d7"/><path d="M28 15q-3 8 5 14" stroke="#ffa59a" stroke-width="3" fill="none"/></g>'],
 14:['Poisson','#e3f4f9','<path fill="#2087a3" d="M32 24c-9-15-23-9-30 0 7 10 21 15 30 2l12 9-1-11 1-11Z"/><path fill="#56b5ce" d="M2 24c10-15 24-10 31 0Z"/><circle fill="#fff" cx="12" cy="22" r="3.2"/><circle fill="#17516a" cx="12" cy="22" r="1.7"/><path fill="#276887" d="m18 15 8-7 4 11ZM17 33l9 6 2-10Z"/><path stroke="#9cdef4" fill="none" stroke-width="2" d="M17 18q4 6 0 12m6-12q4 6 0 12"/>'],
 15:['Surgelés','#e8efff','<path stroke="#4589d4" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M24 3v42M6 14l36 20M6 34l36-20M17 7l7 6 7-6M17 41l7-6 7 6M6 22l9-3-2-9m22 28-2-9 9-3M13 38l2-9-9-3m36-4-9-3 2-9"/><circle fill="#7dc7eb" cx="24" cy="24" r="5"/>']
};
function artwork(r){return `<svg aria-hidden="true" class="aisleArt" viewBox="0 0 48 48">${tiles[r][2]}</svg>`}
const lens='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5" stroke-linecap="round"/></svg>';
const starIcon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 2 3.1 6.4 7 .9-5.1 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5.1-5 7-.9Z"/></svg>';
const staples=['Lait','Œufs','Beurre','Bananes','Pâtes','Riz','Tomates','Yaourts','Pommes','Jambon','Café','Pain'].map(findProduct);
const cuts={
 0:{Bananes:'Fruits',Avocats:'Légumes et salades'},
 1:{Pain:'Pains',Brioche:'Viennoiseries','Pain burger':'Pour les sandwichs'},
 2:{'Pâtes':'Pâtes, riz et féculents',Soupe:'Soupes et bouillons','Épices':'Assaisonnements et sauces',Huile:'Huiles et vinaigres',Chips:'Apéritif',Pesto:'Sauces pour pâtes'},
 3:{'Maïs':'Légumes et sauces',Thon:'Poissons et terrines',Olives:'Apéritif et autres conserves'},
 4:{'Café':'Boissons chaudes','Céréales':'Petit-déjeuner','Gâteaux':'Goûter',Farine:'Pâtisserie'},
 5:{Eau:'Eaux et jus',Sodas:'Sodas et sirops','Bières':'Bières, vins et apéritifs','Boisson soja':'Boissons végétales'},
 7:{Savon:'Toilette et soins',Shampoing:'Cheveux',Rasoirs:'Rasage et beauté',Tampons:'Hygiène et papier'},
 9:{'Éponges':'Cuisine et rangement','Eau de Javel':'Nettoyage','Liquide vaisselle':'Vaisselle',Lessive:'Linge et maison'},
 12:{Lait:'Lait et œufs',Beurre:'Beurres et crèmes',Fromage:'Fromages',Yaourts:'Yaourts et desserts','Pâte à tarte':'Pâtes et autres produits frais'},
 13:{'Bœuf':'Viandes et volailles',Lardons:'Charcuterie'}
};
const basic=({name,r,q,u})=>({name,r,q,u});
function unique(rows){
 const seen=new Set();
 return rows.filter(x=>{if(!x)return false;const k=productKey(x);if(seen.has(k))return false;seen.add(k);return true})
}
const purchases=()=>unique(purchaseList().map(parseLine)).map(basic);
const shelfTitle=r=>r<0?tiles[r][0]:sectionName(r);
const keyName=v=>norm(txt(v));
const itemKeys=new Set(catalog.map(productKey));
function rankResults(products,text){
 const query=keyName(text),tokens=query.split(' ').filter(Boolean);
 if(!tokens.length)return products;
 const ref=findProduct(text);
 return products.map(x=>{
  const label=keyName(x.name),line=label+' '+keyName(display(x.q,x.u));
  const score=ref&&productKey(ref)===productKey(x)||label===query?0:label.startsWith(query)?1:tokens.every(w=>line.includes(w))?2:3;
  return {x,score}
 }).filter(t=>t.score<3).sort((a,b)=>a.score-b.score).map(t=>t.x)
}
function sectionsGrid(b){
 const active=new Set(b.list.map(productKey));
 const selected=rows=>rows.filter(x=>active.has(productKey(x))).length;
 return `<div class="depGrid" aria-label="Choisir un rayon">${departments.map(r=>{
  const [name,color]=tiles[r],n=r===-1?selected(b.favorites):r===-2?selected(purchases()):b.list.filter(x=>x.r===r).length;
  return `<button type="button" class="depTile" data-go="c-dept:${r}" style="--wash:${color}" aria-label="${name}${n?', '+count(n)+' dans la liste':''}">
   ${artwork(r)}<span>${name}</span>${n?`<b aria-hidden="true">${n}</b>`:''}</button>`
 }).join('')}</div>`
}
const pools={main:[],shelf:[]};
function productRow(x,scope,b,withDept=false){
 const index=pools[scope].push(x)-1,k=productKey(x),found=b.list.find(y=>productKey(y)===k),favorite=b.favorites.some(y=>productKey(y)===k);
 const id=scope+':'+index,name=esc(x.name),amount=display(x.q,x.u),n=found?.n||0;
 const details=(withDept?sectionName(x.r)+' · ':'')+amount;
 const label='Ajouter '+name+' · '+amount;
 return `<div class="stockLine${n?' inList':''}">
 <button type="button" class="starToggle" aria-pressed="${favorite}" aria-label="${favorite?'Retirer '+name+' des favoris':'Mettre '+name+' en favori'}" data-go="c-star:${id}">${starIcon}</button>
 <button type="button" class="stockText" data-go="c-inc:${id}" aria-label="${label} à la liste"><b>${name}</b><small>${details}</small></button>
 <div class="stockQty">${n?`<button type="button" data-go="c-dec:${id}" aria-label="Retirer une unité de ${name}">−</button><b aria-label="Quantité ${n}">${n}</b>`:''}
 <button type="button" data-go="c-inc:${id}" aria-label="${label}" ${n>=99?'disabled':''}>${ico('plus')}</button></div>
 </div>`
}
function writeIn(text,r){
 const x=parseLine(text);if(!x)return;
 if(r>=0&&x.r===sections.length-1)x.r=r;
 return x
}
const lineGroup=(label,inside)=>inside?`<section class="prodBlock"><h3>${label}</h3>${inside}</section>`:'';
function matchesPanel(text,b,scope,r){
 const inShelf=scope==='shelf',byDept=inShelf&&r>=0;
 const extra=unique([...b.favorites,...b.list,...b.saved]).filter(x=>!itemKeys.has(productKey(x)));
 const source=byDept?[...extra,...catalog].filter(x=>x.r===r):unique([...b.favorites,...catalog,...extra,...purchases()]);
 const products=rankResults(source,text).slice(0,35),typed=writeIn(text,r);
 const exact=typed&&products.some(x=>productKey(x)===productKey(typed))&&typed.n===1;
 const free=typed&&!exact?`<button class="writeIn" type="button" data-go="c-${inShelf?'shelfAdd':'add'}">${ico('plus')}<span>Ajouter « ${esc(typed.name)} »<small>${sectionName(typed.r)} · ${qtyText(typed)}</small></span></button>`:'';
 const result=products.map(x=>productRow(x,scope,b,!byDept)).join('');
 const depts=!inShelf&&keyName(text).length>=2?departments.filter(i=>i>=0&&keyName(shelfTitle(i)).includes(keyName(text))).map(i=>action('dept:'+i,artwork(i)+'<span>'+shelfTitle(i)+'</span>'+ico('next'),'','depLink')).join(''):'';
 return depts+(result?lineGroup(byDept?'Dans ce rayon':'Produits',result):'')+free+(!result&&!free&&!depts?'<small>Écris le nom du produit à ajouter.</small>':'')
}
function suggestions(text){
 const b=get();pools.main=[];
 return text.trim()?matchesPanel(text.trim(),b,'main',-1):sectionsGrid(b)
}
function shelfRows(b,query){
 pools.shelf=[];
 if(query.trim())return matchesPanel(query.trim(),b,'shelf',aisle);
 const row=x=>productRow(x,'shelf',b,aisle<0);
 if(aisle===-1){
  const usual=staples.filter(x=>!b.favorites.some(t=>productKey(t)===productKey(x)));
  return (b.favorites.length?lineGroup('Mes favoris',b.favorites.map(row).join('')):'<small class="shelfHelp">Touche l’étoile d’un produit pour le retrouver ici.</small>')+lineGroup('Les essentiels',usual.map(row).join(''))
 }
 if(aisle===-2){
  const history=purchases();
  return (b.saved.length?lineGroup('Dernière liste',b.saved.map(row).join('')):'')+
   (history.length?lineGroup('Sur mes tickets',history.map(row).join('')):'<small class="shelfHelp">Les produits de tes prochains tickets apparaîtront ici. Tu peux déjà choisir parmi les essentiels.</small>')+
   (!history.length?lineGroup('Les essentiels',staples.map(row).join('')):'')
 }
 const own=unique([...b.list,...b.favorites,...b.saved]).filter(x=>x.r===aisle&&!itemKeys.has(productKey(x)));
 let html=lineGroup('Mes produits',own.map(row).join('')),group='',inside='';
 for(const x of catalog.filter(t=>t.r===aisle)){
  const heading=cuts[aisle]?.[x.name];
  if(heading){html+=lineGroup(group,inside);inside='';group=heading}
  inside+=row(x)
 }
 return html+(group?lineGroup(group,inside):inside)
}
const findBar=(id,value,placeholder)=>`<div class="findBar">${lens}<input type="search" enterkeyhint="done" id="${id}" placeholder="${placeholder}" value="${esc(value)}" aria-label="${placeholder}" autocomplete="off" maxlength="115"><button type="button" data-go="c-clearQuery:${id}" aria-label="Effacer la recherche" ${value?'':'hidden'}>${ico('x')}</button></div>`;
function updateShelf(){
 const area=$('#shelfRows');if(!modal.open||!area)return;
 const b=get(),scroll=area.scrollTop;
 area.innerHTML=shelfRows(b,$('#shelfInput').value);
 area.scrollTop=scroll;
 $('#shelfCount').textContent=String(b.list.length);
 const n=b.list.filter(x=>x.r===aisle).length;
 $('#shelfTally').textContent=aisle>=0?(n?count(n)+' dans ce rayon':'Touche un produit pour l’ajouter'):aisle===-1?countLabel(b.favorites.length,'favori'):'Choisis les produits à reprendre'
}
function browse(r){
 if(!departments.includes(r))return;
 if(term){term='';render()}
 aisle=r;
 const pos=departments.indexOf(r),next=departments[(pos+1)%departments.length];
 show(shelfTitle(r),`<div class="shelfTools">
 ${findBar('shelfInput','',r>=0?'Chercher ou ajouter ici':'Chercher un produit')}
 <small id="shelfTally" aria-live="polite"></small></div>
 <div id="shelfRows"></div>`,
  action('dismiss','Rayons','prev','text shelfBack')+
  action('toList','Ma liste <b id="shelfCount"></b>','cart','btn shelfList')+
  `<button type="button" class="text shelfNext" data-go="c-dept:${next}" aria-label="Rayon suivant · ${shelfTitle(next)}">Suivant ${ico('next')}</button>`);
 $('#titre').innerHTML=artwork(r)+'<span>'+esc(shelfTitle(r))+'</span>';
 const field=$('#shelfInput');
 field.oninput=()=>{field.nextElementSibling.hidden=!field.value;$('#shelfRows').scrollTop=0;updateShelf()};
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();handle('shelfAdd')}};
 updateShelf()
}
function jumpTo(id){
 if(modal.open)modal.close();
 const target=$(id);if(!target)return;
 target.scrollIntoView?.({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 target.focus({preventScroll:true})
}
async function adjustProduct(k,x,scope){
 if(!x||current!=='courses'||page!==0)return;
 const b=get(),key=productKey(x),pos=b.list.findIndex(t=>productKey(t)===key);
 if(k==='star'){
  const had=b.favorites.some(t=>productKey(t)===key);
  if(!had&&b.favorites.length>=350)return alert('Tu peux garder jusqu’à 350 produits favoris.');
  b.favorites=had?b.favorites.filter(t=>productKey(t)!==key):[...b.favorites,basic(x)]
 }else{
  const list=b.list.slice(),n=(list[pos]?.n||0)+(k==='dec'?-1:(k==='typed'?x.n||1:1));
  if(n<0)return;
  if(n>99)return alert('La quantité maximale est de 99 exemplaires par ligne.');
  if(pos===-1)list.push({...basic(x),id:uid(),n,done:false});
  else if(!n)list.splice(pos,1);
  else list[pos]={...list[pos],n,done:k==='dec'?list[pos].done:false};
  b.list=list;b.trip=null
 }
 if(!await store(b)||current!=='courses'||page!==0)return;
 const field=$('#shelfInput');
 if(k==='typed'&&field&&modal.open){field.value='';field.nextElementSibling.hidden=true}
 if(scope==='main'&&k==='inc')term='';
 const scroll=window.scrollY,focus=document.activeElement?.dataset?.go;
 render();
 if(modal.open){updateShelf();if(scroll)window.scrollTo(0,scroll)}
 if(focus&&/^c-(inc|dec|star):(?:main|shelf):\d+$/.test(focus)){
  const btn0=$(`[data-go="${focus}"]`);if(btn0)btn0.focus({preventScroll:true})
 }
}
let rowChanges=Promise.resolve();
function changeRow(k,x,scope){
 rowChanges=rowChanges.then(()=>adjustProduct(k,x,scope)).catch(()=>alert('Vérifie le produit puis réessaie.'));
 return rowChanges
}

function grouped(rows,draw){
 return sections.map(([title],r)=>{
  const part=rows.filter(t=>t.x.r===r);if(!part.length)return '';
  return `<section class="shopGroup"><h3><span>${title}</span> <small>${part.length}</small></h3>${part.map(draw).join('')}</section>`
 }).join('')
}
let term='';
const searchHtml=()=>findBar('shopInput',term,'Chercher ou écrire un produit');
function listPanel(b){
 const rows=b.list.map((x,i)=>({x,i}));
 const noted=rows.map(({x})=>b.prices.some(p=>p.key===productKey(x))).filter(Boolean).length;
 return `<div class="grid shopGrid addGrid"><section id="chooseProducts" tabindex="-1" class="card stack builder">
 <div class="row"><h2>Ajouter par rayon</h2>${action('paste','Coller une liste','journal','text pasteBtn')}</div>
 ${searchHtml()}
 ${b.saved.length?action('reuse','Reprendre ma dernière liste · '+b.saved.length,'loop','text reuseBtn'):''}
 <div id="shopHints">${suggestions(term)}</div>
 ${rows.length?`<div class="mobileListBar">${action('toList','Ma liste <b>'+rows.length+'</b>','cart','btn soft')+action('tab:1','Comparer','bilan','btn')}</div>`:''}
 ${b.zip?'<small class="builderZone">Secteur · '+(melun(b)?'Melun '+b.zip+' · '+countLabel(b.shops.length,'magasin'):b.zip)+' · modifiable dans Mes magasins</small>':''}
 </section>
 <section class="card stack shoppingRows" id="myShopping" tabindex="-1"><div class="row"><h2>Ma liste <span class="shopNum" aria-live="polite">${rows.length}</span></h2>${rows.length?action('more','Gérer','prefs'):''}</div>
 ${rows.length?action('toGrid','Ajouter des produits','plus','btn soft smallAdd'):''}
 ${!rows.length?`<div class="empty">${ico('cart')}<strong>Que te manque-t-il ?</strong><small>Choisis un rayon ou écris un produit. Touche l’étoile pour le garder dans tes favoris.</small></div>`:`
 <div class="shopCompareRow">${mainButton('tab:1','Comparer les prix','bilan')}${action('tab:2','En magasin','cart','btn soft')}</div>
 <small>Touche un article pour changer son format ou son rayon. Les boutons − et + ajustent la quantité.</small>
 <div>${grouped(rows,({x,i})=>`<div class="itemRow"><button class="itemText" data-go="c-edit:${i}"><strong>${esc(x.name)}</strong><small>${qtyText(x)}</small></button>
 <div class="stepper"><button aria-label="Retirer une quantité de ${esc(x.name)}" data-go="c-minus:${i}">${x.n===1?ico('trash'):'−'}</button><b>${x.n}</b><button aria-label="Ajouter une quantité de ${esc(x.name)}" data-go="c-plus:${i}">+</button></div>${mini('prices:'+i,'Prix de '+x.name,'cash')}</div>`)}</div>
 ${rows.length>4?action('toGrid','Ajouter des produits','plus','btn soft full'):''}
 ${noted?'<small>'+count(noted)+' avec tes propres prix.</small>':''}
 ${rows.length>4?mainButton('tab:1','Comparer les prix','bilan'):''}`}
 </section></div>`
}

function editItem(i){
 const t=get().list[i];if(!t)return;
 const u=['p','g','kg','ml','cl','l'];let unit=t.u,q=t.q;
 if(q>=1000&&unit!=='p'){unit=unit==='ml'?'l':'kg';q/=1000}
 show('Mon article',`<div class="stack">
 ${input('shopName','Nom du produit',t.name,'maxlength="100"')}
 ${sel('shopSection','Rayon',sections.map(s=>s[0]),t.r)}
 <div class="pair">${input('shopQty','Quantité souhaitée',String(q).replace('.',','),'inputmode="decimal"')}${sel('shopUnit','Unité',['Pièce(s)','Grammes','Kilogrammes','Millilitres','Centilitres','Litres'],u.indexOf(unit))}</div>
 ${input('shopTimes','Nombre de fois',t.n,'inputmode="numeric"')}
 <div class="note" id="shopSummary"></div>
 <small>Pour une marque précise, écris son nom avec le produit. Une modification de format ou de nom ne réutilise pas les prix saisis pour un autre produit.</small>
 ${action('remove:'+i,'Retirer de la liste','trash','text negative')}</div>`,action('prices:'+i,'Voir les prix','cash')+action('save:'+i,'Enregistrer','tick','btn'));
 const preview=()=>{const v=readEdit(t);$('#shopSummary').textContent=v?'Total souhaité · '+display(v.n*v.q,v.u):'Vérifie les quantités.'};
 for(const k of ['shopQty','shopUnit','shopTimes','shopName'])$('#'+k).oninput=preview;
 preview()
}
function readEdit(t){
 const name=$('#shopName').value.trim(),r=+$('#shopSection').value,n=Number($('#shopTimes').value),v=+$('#shopQty').value.replace(',','.'),u=['p','g','kg','ml','cl','l'][+$('#shopUnit').value];
 if(!simple(name)||!int(n,99,1)||!(v>0)||v*factor[u]>100000||v*factor[u]<1||u==='p'&&!Number.isInteger(v))return;
 return {...t,name,r,n,...amount(v,u)}
}
function paste(){
 show('Ajouter plusieurs articles',`<div class="stack"><small>Un produit par ligne, ou plusieurs séparés par des virgules. Les rayons et les formats restent modifiables.</small>
 <textarea id="shopPaste" aria-label="Ma liste de courses" maxlength="8000" rows="8" placeholder="2 x lait 1 L&#10;Pâtes 500 g&#10;6 œufs&#10;1,5 kg de pommes"></textarea><div id="shopPreview" aria-live="polite"></div></div>`,mainButton('import','Ajouter à ma liste','plus'));
 $('#shopPaste').oninput=e=>{$('#shopPreview').innerHTML=readPaste().map(x=>'<small>'+esc(x.name)+' · '+qtyText(x)+'</small>').join('')};
 $('#shopPaste').focus()
}
const readPaste=()=>$('#shopPaste').value.split(/[\n;]+|,(?!\d)/).map(parseLine).filter(Boolean);
function purchaseList(){
 const m=new Map();
 for(const t of [...db.tx].sort(sortDate)){
  if(t.kind)continue;
  for(const item of t.items)if(item.amount>0&&!m.has(simple(item.name))&&!/^reste du ticket/i.test(item.name))m.set(simple(item.name),item.name)
 }
 return [...m.values()].slice(0,100)
}

const where=b=>melun(b)?'Melun · '+countLabel(b.shops.length,'magasin'):b.local?(b.zip?'Secteur '+b.zip:'Mes magasins'):(b.zip?b.zip+' et France':'France');
const outLink=(url,name)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`;
const shopAddress=i=>branches[i]?`<small class="shopAddress">${branches[i].address} · ${branches[i].zip} ${branches[i].town}<br>${outLink(branches[i].url,'Voir le magasin')}</small>`:'';
function settings(){
 const b=get(),area=melun(b);
 show('Mes magasins',`<div class="stack">
 ${sel('shopArea','Zone de courses',['Melun et alentours','Autre secteur en France'],area?0:1)}
 <div id="nearRows">
 <small>Coche les magasins à comparer. Chaque point de vente a son propre historique de prix.</small>
 ${localIds.map(i=>`<div class="nearShop">${tickBox('chain'+i,stores[i],(area?b.shops:starter).includes(i))}${shopAddress(i)}</div>`).join('')}
 </div><div id="otherRows" class="stack">
 ${input('shopZip','Code postal (facultatif)',b.zip,'inputmode="numeric" maxlength="5" autocomplete="postal-code" placeholder="5 chiffres"')}
 <small>Priorité au code postal indiqué ou au magasin choisi pour chaque enseigne.</small>
 <div id="chainRows">${groups.map((name,i)=>`<div class="chainSetting">${tickBox('chain'+i,badge(i),area||b.shops.includes(i))}<select aria-label="Magasin ${name}" id="branch${i}"></select></div>`).join('')}</div>
 </div>
 ${tickBox('localOnly','Prix locaux uniquement',b.local)}
 <small>Active cette option pour masquer tous les prix indicatifs et les repères France.</small>
 <div class="pair">${input('shopCost','Coût du détour (€)',val(b.cost),'inputmode="decimal"')}${input('shopMin','Gain net minimum (€)',val(b.min),'inputmode="decimal"')}</div>
 <small>Le coût du trajet supplémentaire est déduit une seule fois du gain prévu entre deux magasins.</small>
 ${sel('shopAge','Ancienneté maximale des prix',['30 jours','90 jours','180 jours','365 jours'],[30,90,180,365].indexOf(b.days))}
 </div>`,mainButton('settingsSave','Enregistrer','tick'));
 function choices(){
  const local=+$('#shopArea').value===0;
  $('#nearRows').hidden=!local;$('#otherRows').hidden=local;
  if(local)return;
  const postal=$('#shopZip').value.trim(),available=new Set(records.map(r=>r.storeId));
  for(let i=0;i<groups.length;i++){
   const sel=$('#branch'+i),old=sel.children.length?sel.value:b.selected[i]||'';
   const list=Object.entries(feed?.locations||{}).filter(([id,l])=>l[0]===i&&(available.has(+id)||id===String(old))).sort((a,b)=>Number(b[1][2]===postal)-Number(a[1][2]===postal)||String(a[1][2]).localeCompare(b[1][2]));
   sel.innerHTML='<option value="">'+(list.some(([id,l])=>l[2]===postal&&postal)?'Priorité au '+postal:postal?'Aucun relevé au '+postal:'Tous les points disponibles')+'</option>'+list.map(([id,l])=>`<option value="${+id}" ${String(old)===id?'selected':''}>${esc([l[2],l[3],l[1]].filter(Boolean).join(' · '))} · n°${+id}</option>`).join('');
  }
 }
 choices();$('#shopArea').onchange=choices;$('#shopZip').onchange=choices;if(!feed)loadData().then(()=>{if($('#branch0')&&modal.open)choices()})
}
async function saveSettings(){
 const b=get(),near=+$('#shopArea').value===0,shops=[],selected={},zip=near?'77000':$('#shopZip').value.trim();
 for(const i of near?localIds:groups.map((_,i)=>i))if($('#chain'+i).checked){shops.push(i);if(!near&&+$('#branch'+i).value)selected[i]=+$('#branch'+i).value}
 const cost=cents($('#shopCost').value||'0'),min=cents($('#shopMin').value||'0'),local=$('#localOnly').checked;
 if(!shops.length)return alert('Sélectionne au moins un magasin.');
 if(!/^(\d{5})?$/.test(zip)||!int(cost,99999)||!int(min,99999))return alert('Vérifie le code postal, le coût et le gain souhaité.');
 if(local&&!zip&&!Object.keys(selected).length&&!confirm('Sans code postal ni magasin précis, seuls tes prix personnels et tes tickets seront comparés. Continuer ?'))return;
 const days=[30,90,180,365][+$('#shopAge').value];
 if(await store({...b,shops,selected,area:near?'melun':'other',zip,local,cost,min,days,trip:null})){resetFocus();closeRender()}
}
function localStudy(b){
 const ids=b.shops.filter(s=>branches[s]?.qc).sort((a,b)=>branches[a].basket-branches[b].basket);
 if(!ids.length||today()>'2027-03-31'||today()<'2027-01-01'||b.local)return '';
 return `<details class="card shopAbout"><summary>Panier témoin près de Melun</summary>
 <div class="stack"><small>Prix des 103 produits du panier type de Que Choisir, consultés le 1ᵉʳ janvier 2027. Ce panier indépendant ne sert jamais à calculer le prix de ta liste.</small>
 ${ids.map(i=>`<div class="row"><span>${outLink('https://www.quechoisir.org/carte-interactive-drives-n21243/drive-magasin-dm'+branches[i].qc+'/',shopName(i))}</span><b>${money(branches[i].basket)}</b></div>`).join('')}
 <small>Leclerc correspond au drive. L’hypermarché Carrefour de la RN7 est référencé à Dammarie-les-Lys par Que Choisir. Seuls les points avec une fiche correspondante sont présentés.</small></div></details>`
}
const shown=o=>(o.indicator||o.weight?'≈ ':'')+money(o.total);
function estimate(a){
 const parts=a.lines.map(l=>l.best||l.reference).filter(Boolean);
 if(!parts.length||a.chosen||!a.lines.some(l=>l.reference))return '';
 return `<div class="guidePrice"><div class="row"><span>Budget indicatif</span><strong>≈ ${money(sum(parts,o=>o.total))}</strong></div><small>${parts.length}/${a.n} articles · repères communs et prix disponibles. Ce montant ne correspond à aucun panier en magasin.</small></div>`
}
function asGuide(l){
 return l.reference?`<small class="guideTag">≈ ${money(l.reference.total)} · repère commun</small>`:''
}
function guideDetail(l){
 if(!l.reference)return '';
 const o=l.reference;
 return `<details class="guidePrice"><summary>Repère commun · ≈ ${money(o.total)}</summary><small>Budget de secours quand un prix manque, exclu du classement. ${o.extra?'Format de vente plus grand que la quantité demandée. ':''}${esc(o.original)}.</small>${offerDetail(o)}</details>`
}

function publicInfo(b){
 return `<details class="card shopAbout"><summary>Sources et actualisation des prix</summary>
 <div class="stack">
 <small>Catalogue public ${feed?'du '+dLabel(feed.date)+' · '+records.length.toLocaleString('fr-FR')+' relevés avec format':'indisponible'}${stamp?' · Dernière vérification des nouveautés le '+dLabel(stamp):''}.</small>
 <small>Les prix enregistrés pour ce magasin et les tickets datés avec un format reconnu passent en premier. À Melun, un ticket sans commune reste à confirmer. Les anciens prix sans adresse restent dans « Autre secteur en France ».</small>
 <small>≈ indique une estimation. Hors mode local, on complète avec les offres nationales valables, les prix publiés sur le web et les observations de la même enseigne en Seine-et-Marne ou en France. Le Market et le City sont séparés de l’hypermarché. Les marques peuvent varier. Disponibilité et prix en rayon à vérifier.</small>
 <small>Un repère commun reprend un prix médian observé, tous magasins confondus, pour prévoir ton budget. Un seul relevé peut suffire. Les plus récents et les formats directs sont privilégiés. Ces repères sont exclus du classement. Les paquets sont comptés en entier, le vrac au poids.</small>
 <small>Compléments datés · ${outLink('https://www.carrefour.fr/r/fruits-et-legumes','Carrefour.fr')} hors magasin, ${outLink('https://www.aldi.fr/offres-et-bons-plans.html','ALDI France')}, ${outLink('https://www.quiestlemoinscher.leclerc/','études E.Leclerc')} et ${outLink('https://alimempreinte.univ-lyon1.fr/img/Tableau%20du%20poids%20moyen%20de%20Fruits%20et%20L%C3%A9gumes%20PDF.pdf','poids moyens par pièce')}. Les actualisations automatiques concernent Open Prices. Sur les fruits et légumes, les estimations d’enseigne de plus de 45 jours sortent du classement et ne servent que de repère de budget. Les offres expirées disparaissent.</small>
 <small>Le bouton Comparer consulte les derniers relevés publics en France et le catalogue enregistré. La liste et le code postal restent sur l’appareil. Le rechargement complet renouvelle les données Open Prices.</small>
 ${busy?'<small>'+esc(message)+'</small>':action('fresh','Vérifier les derniers prix','loop','btn soft slim')+(feed?action('full','Recharger le catalogue complet · ≈ 50 Mo','save','text'):'')}
 <small>Données <a href="https://prices.openfoodfacts.org/" target="_blank" rel="noopener noreferrer">Open Prices · Open Food Facts</a> et © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">contributeurs OpenStreetMap</a> sous <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">ODbL 1.0</a>. <a href="./prix-fr.json" download>Extrait public fourni</a> · ${action('publicData','Exporter les relevés publics actifs')}</small>
 </div></details>`
}
const sourceLabel=o=>o.source+(o.points>1?' · médiane de '+o.points+' relevés':'');
function offerDetail(o){
 const detail=o.loose?display(Math.round(o.packs*o.q),'g')+' en vrac':(o.packs>1?o.packs+' × ':'')+display(o.q,o.u);
 return `<div class="offerDetails"><b>${esc(o.name)}${o.brand?' · '+esc(o.brand):''}</b>
 <small>${detail} · ${money(o.price)}${o.loose?'/kg':' par lot'}${o.u!=='p'&&!o.loose?' · '+money(Math.round(1000*o.price/o.q))+'/'+(o.u==='ml'?'L':'kg'):''}</small>
 <small>${esc(sourceLabel(o))} · ${esc(o.place)} · ${dLabel(o.date)}${o.date<shift(today(),-45)?' · ancien':''}</small>
 ${o.weight?`<small>Poids estimé · ${o.weight} g par pièce. Modifie la quantité en grammes pour préciser.</small>`:''}
 ${o.url?`<small>${outLink(o.url,o.url===sourceStudy?'Étude de prix · PDF 104 Mo':'Voir la source')}${o.until?' · offre jusqu’au '+dLabel(o.until):''}</small>`:''}
 ${o.ref?`<a href="https://prices.openfoodfacts.org/prices/${+o.ref}" target="_blank" rel="noopener noreferrer" class="small">Voir le relevé${o.code?' · '+esc(o.code):''}</a>`:''}</div>`
}
function priceEditor(i){
 const b=get(),line=compare().lines[i];if(!line)return;
 const x=b.list[i],key=productKey(x);
 const matches=[];
 for(const t of db.tx){
  const group=shopIndex(t.name),s=scoped(b,group,t.name);
  if(t.kind||group<0||t.date>today()||t.date<shift(today(),-b.days))continue;
  const ambiguous=s<0&&[norm(groups[group]),'leclerc','carrefour market','carrefour city','intermarche super'].includes(norm(t.name));
  if(!b.shops.includes(s)&&!ambiguous)continue;
  const word=simple(x.name).split(' ')[0];
  for(const item of t.items)if(item.amount>0&&word.length>=3&&simple(item.name).split(' ').some(k=>k===word||k.startsWith(word.slice(0,5))))matches.push({s,group,format:formatOf(group,t.name),name:item.name,date:t.date,c:item.amount})
 }
 show(x.name,`<div class="stack">
 <div class="panel"><div class="row"><b>${qtyText(x)}</b>${action('edit:'+i,'Modifier','edit')}</div>
 <small>Totaux comparés pour cette quantité. Pour remplacer un prix, saisis ce que coûte ${display(x.q,x.u)} à l’unité ou au format indiqué. ${canWeigh(x)?'Pour le vrac, utilise le champ €/kg. Il servira aussi pour les autres quantités de ce produit.':''}</small></div>
 ${guideDetail(line)}
 ${b.shops.map(s=>{
  const own=b.prices.find(p=>p.s===s&&p.key===key),kg=b.prices.find(p=>p.s===s&&p.key===looseKey(x)),o=line.prices[s];
  return `<div class="offerCell"><div class="row">${badge(s)}<b class="${o&&o.total===line.best?.total?'positive':''}">${o?shown(o):asGuide(line)||'À relever'}</b></div>
  ${o?offerDetail(o):'<small>Aucun prix propre à ce magasin</small>'}
  ${own?'<small>Prix saisi le '+dLabel(own.date)+(own.date<shift(today(),-b.days)?' · trop ancien':'')+'</small>':''}
  <label class="priceSet"><span>${esc(stores[s])} · ${display(x.q,x.u)} (€)</span><input id="own${s}" inputmode="decimal" placeholder="Mon prix" value="${own?val(own.c):''}"></label>
  ${canWeigh(x)?`<label class="priceSet"><span>Ou en vrac, prix au kilo (€)${kg?' · '+dLabel(kg.date):''}</span><input id="kg${s}" inputmode="decimal" placeholder="€/kg" value="${kg?val(kg.c):''}"></label>`:''}
  ${matches.filter(m=>m.s===s||m.s<0&&m.group===chainOf(s)&&(!branches[s]?.format||m.format===branches[s].format||m.format==='hyper')).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2).map(m=>action('quote:'+s+':'+m.c+'_'+m.date,(m.s<0?'Confirmer le magasin · ':'Reprendre ')+money(m.c)+' · '+esc(m.name)+' · '+dLabel(m.date),'journal','text receiptLink')).join('')}</div>`
 }).join('')}
 <small>L’application retient le relevé personnel le plus récent. À date égale, le prix du format exact est prioritaire. Efface le champ pour reprendre les relevés disponibles. Vérifie le conditionnement avant de reprendre une ligne de ticket.</small>
 </div>`,action('cancelPrice','Annuler')+action('priceSave:'+i,'Enregistrer','tick','btn'))
}
async function priceSave(i){
 const b=get(),x=b.list[i],key=productKey(x);let prices=b.prices.slice();
 for(const s of b.shops){
  const str=$('#own'+s).value.trim(),c=cents(str),old=prices.find(p=>p.s===s&&p.key===key);
  if(str&&!int(c,999999,1))return alert('Vérifie le prix chez '+stores[s]+'.');
  const ticketDate=$('#own'+s).dataset.ticket;
  if(canWeigh(x)){
   const raw=$('#kg'+s).value.trim(),rate=cents(raw),k=looseKey(x),before=prices.find(p=>p.s===s&&p.key===k);
   if(raw&&!int(rate,999999,1))return alert('Vérifie le prix au kilo chez '+stores[s]+'.');
   if(!raw||rate!==before?.c){
    prices=prices.filter(p=>p!==before);
    if(raw)prices.push({key:k,s,c:rate,date:today()})
   }
  }
  if(str&&old?.c===c&&!ticketDate)continue;
  prices=prices.filter(p=>p!==old);
  if(str)prices.push({key,s,c,date:validDay(ticketDate)?ticketDate:today()})
 }
 if(prices.length>5000)return alert('Trop de prix personnels enregistrés.');
 if(await store({...b,prices,trip:null})){resetFocus();closeRender();notice('Prix mis à jour')}
}
const planTitle=p=>p.ids.map(shopName).join(' + ');
function ranking(b,a){
 const {first,pair,saving,chosen,full,n}=a;
 let html;
 if(chosen){
  const isPair=chosen===pair;
  const winner=isPair?first.complete?'Deux arrêts avantageux':'Deux magasins couvrent la liste':full.length>1&&full[1].total===first.total?'Meilleur total à égalité':full.length>1?'Meilleur panier complet':'Seul panier complet estimé';
  html=`<div class="shopResult"><small>${chosen.fr?'Estimation · ':''}${winner}</small><h2>${planTitle(chosen)}</h2><strong class="shopTotal">${chosen.fr?'≈ ':''}${money(chosen.total)}</strong>
  ${isPair?`<small>${money(chosen.raw)} en courses + ${money(b.cost)} de détour</small>`:''}
  ${isPair&&saving!==null?`<div class="profit">${money(saving)} de gain estimé par rapport à ${planTitle(first)}, détour déduit</div>`:!isPair&&full.length>1&&full[1].total>first.total?`<div class="profit">${money(full[1].total-first.total)} de moins que chez ${planTitle(full[1])}</div>`:''}
  <small>${n} sur ${n} avec un prix${chosen.fr?' · '+chosen.fr+' indicatif(s)':''}</small>
  ${mainButton('route:'+chosen.ids.join('-'),'Utiliser cette répartition','cart')}</div>`
 }else{
  const subset=optimise(b,a.lines.filter(l=>l.best)),p=subset.chosen;
  html=`<div class="unknownResult stack"><h2>${a.fromCount?'Comparaison partielle':'Pas encore de prix comparables'}</h2><small>${a.fromCount} sur ${n} avec un prix. Aucun panier complet chez une ou deux enseignes. Les prix inconnus ne valent jamais zéro.</small>
  ${p?`<div class="panel stack"><div><small>Sur les ${count(a.fromCount)} avec prix uniquement</small>
   <b>${planTitle(p)} · ${money(p.total)}</b>
   <small>${p.ids.length===2?'Détour inclus. ':''}${p.fr?p.fr+' indicatif(s). ':''}Reste à chiffrer · ${a.lines.filter(l=>!l.best).map(l=>esc(l.x.name)).join(' · ')}</small></div>
   ${action('partial:'+p.ids.join('-'),'Répartir ces articles','cart','btn soft full')}</div>`:''}
  ${a.common.length?'<div class="panel"><b>Comparables partout · '+count(a.common.length)+'</b>'+b.shops.map(s=>'<div class="row">'+badge(s)+'<b>'+money(sum(a.common,l=>l.prices[s].total))+'</b></div>').join('')+'</div>':''}
  ${action('tab:2','Utiliser ma liste par rayon','cart','btn soft')}
  ${b.local?action('settings','Élargir la recherche','prefs'):''}</div>`
 }
 return html
}
function splitDetails(b,a){
 const {pair,first,saving,chosen}=a;
 if(b.shops.length<2)return '';
 if(!pair?.complete)return `<section class="card stack"><h2>Deux magasins ?</h2><small>${first.complete?'Aucune répartition plus économique trouvée.':'Pas assez de relevés pour chiffrer deux arrêts sur toute la liste.'}</small>${action('settings','Régler le coût du détour','prefs')}</section>`;
 return `<section class="card stack"><h2>${planTitle(pair)}</h2>
 ${pair.ids.map(s=>{const part=a.lines.filter((l,i)=>pair.choices[i].s===s);return `<div><div class="row">${badge(s)}<strong>${money(sum(part,l=>l.prices[s].total))}</strong></div><small>${part.map(l=>esc(l.x.name)).join(' · ')}</small></div>`}).join('')}
 <div class="panel stack"><div class="row"><span>Détour</span><b>+ ${money(b.cost)}</b></div>
 <div class="row"><b>Total estimé</b><strong>${money(pair.total)}</strong></div>
 <small>${saving===null?'Aucun panier complet dans une seule enseigne pour mesurer le gain.':saving>0?'Gain net de '+money(saving)+(chosen===pair?'':' sous le seuil de '+money(b.min))+'.':'Le détour ne fait rien économiser.'}</small></div>
 ${action('settings','Ajuster le détour et le seuil','prefs')}
 ${chosen!==pair?action('route:'+pair.ids.join('-'),'Choisir ces deux magasins','cart','btn soft full'):''}</section>`
}
function comparePanel(b){
 if(!b.list.length)return `<section class="card stack">${empty('Ta liste est vide','Ajoute tes produits pour comparer les enseignes.',action('tab:0','Faire ma liste','plus','btn'))}</section>`;
 const a=compare();
 const isLocal=a.lines.some(l=>l.prices.some(o=>o&&!o.indicator));
 const scope=b.zip&&!isLocal&&feed?'Aucun prix public local correspondant à cette liste. ':'';
 return `<div class="stack"><div class="shopInfo"><div><b>${where(b)} · ${b.days} jours max.</b><small>${scope}${b.local?'Prix locaux et relevés personnels uniquement.':'≈ prix indicatif, hors magasin ou poids estimé. Les repères communs sont exclus du classement.'} Marques et conditionnements à vérifier.</small>
 <small aria-live="polite">${esc(message||(loading?'Chargement des prix…':stamp?'Nouveautés vérifiées le '+dLabel(stamp):''))}</small></div>${mini('settings','Réglages de comparaison','prefs')}</div>
 <div class="grid shopGrid resultsGrid"><div class="stack">
 <section class="card stack">${estimate(a)}${ranking(b,a)}
 <div class="row"><h3>Par magasin</h3><small>Articles chiffrés</small></div>
 <div>${a.single.map(p=>`<button data-go="c-chain:${p.ids[0]}" class="chainLine">${badge(p.ids[0])}<small>${p.count}/${a.n}</small><b>${p.count?(p.fr?'≈ ':'')+money(p.total):a.lines.every(l=>l.reference)?'≈ '+money(sum(a.lines,l=>l.reference.total))+'<small>repère</small>':'À relever'}${p.count&&!p.complete?'<small>partiel</small>':''}</b>${ico('next')}</button>`).join('')}</div>
 <small>Seuls les paniers complets sont classés par prix. Les autres indiquent le sous-total connu. Touche un magasin pour voir les prix et les articles manquants.</small>
 </section>${splitDetails(b,a)}</div>
 <section class="card stack"><div class="row"><h2>Par article</h2><small>${count(a.n)}</small></div><small>Touche une ligne pour voir les marques, les magasins, les dates et saisir tes propres prix.</small>
 <div>${a.lines.map((l,i)=>{
  const o=l.best,runner=l.prices.filter(Boolean).sort((a,b)=>a.total-b.total)[1],diff=runner?runner.total-o.total:0;
  return `<button class="bestLine" data-go="c-prices:${i}"><span class="itemText"><b>${esc(l.x.name)}</b><small>${qtyText(l.x)}</small>
  ${o?badge(o.s)+`<small>${esc(o.name)} · ${esc(o.source)} · ${dLabel(o.date)}${o.weight?' · '+o.weight+' g/pièce':''}</small>`:l.reference?' <small>'+esc(l.reference.name)+' · '+dLabel(l.reference.date)+'</small>':''}</span>
  <span><b>${o?shown(o):l.reference?shown(l.reference):'Saisir un prix'}</b><small>${l.count>1?diff?money(diff)+' de moins':'À égalité':l.count?'Seul prix':l.reference?'Repère commun':'À relever'}</small></span>${ico('next')}</button>`
 }).join('')}</div>${action('tab:2','Ma checklist','tick','btn soft full')}</section>
 </div>${localStudy(b)}${publicInfo(b)}</div>`
}
function projection(a,s){
 const prices=a.lines.map(l=>l.prices[s]||l.reference).filter(Boolean);
 const common=prices.filter(o=>o.source==='Repère commun').length;
 if(!common)return '';
 return `<div class="guidePrice"><div class="row"><span>Avec les repères</span><strong>≈ ${money(sum(prices,o=>o.total))}</strong></div><small>${prices.length}/${a.n} articles · ${common} avec un repère commun. Total exclu du classement.</small></div>`
}
function chainView(s){
 const a=compare(),p=a.single.find(p=>p.ids[0]===s);
 show(stores[s],`<div class="stack">${shopAddress(s)}<div class="note"><b>${p.count?(p.complete?'Estimation':'Sous-total')+' · '+(p.fr?'≈ ':'')+money(p.raw):'Aucun prix connu'}</b><small>${p.count} sur ${a.n} avec un prix${p.fr?' · dont '+p.fr+' indicatif(s)':''}</small></div>${projection(a,s)}
 ${action('batch:'+s,'Saisir les prix de ce magasin','edit','btn soft full')}
 ${a.lines.map((l,i)=>`<div class="offerCell"><div class="row"><b>${esc(l.x.name)} · ${qtyText(l.x)}</b><b>${l.prices[s]?shown(l.prices[s]):asGuide(l)||'À relever'}</b></div>
 ${l.prices[s]?offerDetail(l.prices[s]):'<small>Aucun prix propre à ce magasin</small>'}${action('prices:'+i,'Comparer ou saisir un prix','edit')}</div>`).join('')}</div>`,mainButton('route:'+s,'Faire mes courses ici','cart'))
}


function batch(s){
 const b=get();
 show('Mes prix · '+stores[s],`<div class="stack"><small>Entre les prix vus en rayon ou sur ton drive, pour le format indiqué. Laisse vide si tu ne sais pas. Tu peux aussi coller une colonne de prix dans l’ordre de ta liste.</small>
 ${b.list.map((x,j)=>{
  const old=b.prices.find(p=>p.s===s&&p.key===productKey(x));
  return `<label class="priceSet"><span>${esc(x.name)}<small>${display(x.q,x.u)}${old?' · '+dLabel(old.date):''}</small></span><input aria-label="Prix ${esc(x.name)}" id="priceRow${j}" inputmode="decimal" placeholder="€" value="${old?val(old.c):''}"></label>`
 }).join('')}
 <small>Pour supprimer un ancien prix, efface le champ correspondant. Tes prix restent prioritaires sur les relevés publics pour cette enseigne.</small></div>`,action('chain:'+s,'Retour')+action('batchSave:'+s,'Enregistrer','tick','btn'));
 b.list.forEach((x,j)=>$('#priceRow'+j).onpaste=e=>{
  const col=e.clipboardData?.getData('text')?.trim().split(/\r?\n/);
  if(!col||col.length<=1)return;
  e.preventDefault();
  if(j+col.length>b.list.length||col.some(str=>str.trim()&&!int(cents(str),999999,1)))return alert('Colle uniquement une colonne de prix par ligne dans l’ordre de la liste.');
  col.forEach((str,k)=>{if(str.trim())$('#priceRow'+(j+k)).value=val(cents(str))})
 })
}
async function batchSave(s){
 const b=get();let prices=b.prices.slice();
 for(const [j,x] of b.list.entries()){
  const key=productKey(x),str=$('#priceRow'+j).value.trim(),c=cents(str),old=prices.find(p=>p.s===s&&p.key===key);
  if(str&&!int(c,999999,1)){alert('Vérifie le prix de '+x.name+'.');$('#priceRow'+j).focus();return}
  if(str&&old?.c===c)continue;
  prices=prices.filter(p=>p!==old);
  if(str)prices.push({key,s,c,date:today()})
 }
 if(await store({...b,prices,trip:null})){resetFocus();closeRender();notice('Prix enregistrés · '+stores[s])}
}
function resetFocus(){filterStore=-2;focusAisle=-1;showDone=true}
function checklist(b){
 const n=b.list.length;if(!n)return `<section class="card">${empty('Aucun article','Prépare ta liste pour commencer.',action('tab:0','Faire ma liste','plus','btn'))}</section>`;
 const a=compare(),picked=b.list.filter(x=>x.done).length;
 const rows=b.list.map((x,i)=>{const s=b.trip?.[i]??-1;return {x,i,s,offer:a.lines[i].prices[s]||a.lines[i].reference||(!b.trip?a.lines[i].best:null)}});
 const shops=b.trip?[...new Set(rows.map(t=>t.s))]:[];
 if(!shops.includes(filterStore))filterStore=-2;
 const group=rows.filter(t=>filterStore===-2||t.s===filterStore);
 const zones=sections.map((_,i)=>i).filter(i=>group.some(t=>t.x.r===i));
 if(!zones.includes(focusAisle))focusAisle=-1;
 const visible=group.filter(t=>(focusAisle<0||t.x.r===focusAisle)&&(showDone||!t.x.done));
 const checked=group.filter(t=>t.x.done),priced=checked.filter(t=>t.offer);
 return `<div class="grid shopGrid resultsGrid"><section class="card stack shopProgress">
 <div><div class="row"><h2>${picked===n?'Tout est coché !':'Dans mon panier'}</h2><strong>${picked} / ${n}</strong></div>
 <div class="track"><span style="width:${100*picked/n}%;background:var(--green)"></span></div>
 <small>${priced.length?'Estimation cochée · '+money(sum(priced,t=>t.offer.total))+' pour '+priced.length+' sur '+checked.length+(filterStore>=0?' chez '+shopName(filterStore):''):picked===n?'Tu peux maintenant scanner ton ticket.':count(n-picked)+' à prendre'} </small></div>
 ${shops.length?`<div class="picks">${action('store:-2','Tous','','pill'+(filterStore===-2?' picked':''))}${shops.map(s=>action('store:'+s,badge(s)+' · '+rows.filter(t=>t.s===s&&!t.x.done).length,'','pill'+(filterStore===s?' picked':''))).join('')}</div>`:'<small>Liste libre par rayon. Utilise « Comparer » pour choisir les magasins.</small>'}
 <label>Aller au rayon<select id="shopAisle"><option value="-1">Tous les rayons</option>${zones.map(r=>`<option value="${r}" ${focusAisle===r?'selected':''}>${sectionName(r)} · ${group.filter(t=>t.x.r===r&&!t.x.done).length} à prendre</option>`).join('')}</select></label>
 <div class="row wrap">${action('hide',showDone?'Masquer les cochés':'Voir les cochés',showDone?'hide':'eyes')}${action('checkMore','Gérer la liste','prefs')}</div>
 </section>
 <section class="card stack">
 ${grouped(visible,({x,s,i,offer:o})=>`<button role="checkbox" aria-checked="${x.done}" class="checkItem" data-go="c-check:${i}"><span class="box">${x.done?ico('tick'):''}</span><span class="itemText">
 <b>${esc(x.name)}</b><small>${qtyText(x)}${s>=0?' · '+shopName(s):''}</small>${o?`<small>${esc(o.name)}${o.brand?' · '+esc(o.brand):''} · ${o.source==='Repère commun'?'Repère commun · ':''}${o.loose?'Vrac':(o.packs>1?o.packs+' × ':'')+display(o.q,o.u)}</small>`:''}</span>${o?'<b>'+shown(o)+'</b>':''}</button>`)||'<small>Plus rien à prendre dans cette sélection.</small>'}
 ${focusAisle!==-1?action('zoneNext','Rayon suivant','next','btn soft full'):''}
 ${picked===n?mainButton('finish','Terminer et garder la liste','tick'):''}
 <a href="#scanner" class="button full">${ico('scan')}Scanner un ticket</a><small>Cocher ne crée aucune dépense. Seuls les achats validés dans ton carnet sont comptabilisés.</small>
 </section></div>`
}
function more(){
 show('Gérer la liste',`<div class="stack">
 ${action('uncheck','Tout décocher','loop','btn soft')}
 ${action('finish','Terminer et garder la liste','tick','btn soft')}
 <small>La dernière liste terminée peut être reprise. Tes prix personnels restent disponibles.</small>
 ${action('empty','Vider la liste en cours','trash','text negative')}
 ${get().saved.length?action('forget','Oublier la dernière liste','trash','text negative'):''}
 ${get().prices.length?action('forgetPrices','Effacer mes prix saisis','trash','text negative'):''}
 </div>`)
}
function view(){
 const b=get();return `<div class="shopPage"><div class="title row wrap"><h1>Mes courses</h1>${action('settings','Mes magasins','prefs','btn soft slim')}</div>
 <div class="shopTabs" aria-label="Étapes des courses">${['Ma liste','Comparer','En magasin'].map((name,i)=>`<button type="button" aria-pressed="${page===i}" data-go="c-tab:${i}">${ico(['journal','bilan','cart'][i])}${name}</button>`).join('')}</div>
 ${page===0?listPanel(b):page===1?comparePanel(b):checklist(b)}</div>`
}
function bind(){
 const f=$('#shopInput');
 if(f){
  f.oninput=()=>{term=f.value;f.nextElementSibling.hidden=!term;$('#shopHints').innerHTML=suggestions(term)};
  f.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();handle('add')}};
  f.onpaste=e=>{const t=e.clipboardData?.getData('text');if(t&&/[\n;]|,(?!\d)/.test(t)){e.preventDefault();paste();$('#shopPaste').value=t.slice(0,8000);$('#shopPaste').dispatchEvent(new Event('input'))}}
 }
 if($('#shopAisle'))$('#shopAisle').onchange=e=>{focusAisle=+e.target.value;render()};
 if(!feed&&!loading&&!message&&page!==0)loadData()
}
let saving=false;
async function store(b){
 if(saving||locked)return false;
 if(!valid(b)){alert('Vérifie les formats. La liste accepte jusqu’à 350 articles et 99 exemplaires par ligne.');return false}
 saving=true;
 try{return await commit({...db,shopping:b})}finally{saving=false}
}
function closeRender(){if(modal.open)modal.close();render()}
function pageTo(k){
 page=k;term='';closeRender();window.scrollTo(0,0);
 if(k===1&&get().list.length)recent()
}
async function addRows(rows,mode='close'){
 if(!rows.length)return alert('Indique un article à ajouter.');
 const b=get(),list=b.list.slice();
 for(const x of rows){
  const pos=list.findIndex(y=>productKey(y)===productKey(x)),t=list[pos];
  if(t)list[pos]={...t,n:t.n+(x.n||1),done:false};
  else list.push({...x,id:uid(),n:x.n||1,done:false})
 }
 if(await store({...b,list,trip:null})){
  term='';resetFocus();
  closeRender();
  if(mode==='focus')$('#shopInput')?.focus({preventScroll:true})
 }
}
async function handle(k,v,w){
 const b=get(),i=Number(v),x=b.list[i];
 switch(k){
 case 'chain':chainView(i);break;
 case 'tab':if(i!==2)resetFocus();pageTo(i);break;
 case 'add':{const raw=$('#shopInput')?.value.trim()||'';if(!raw){$('#shopInput')?.focus();return}await addRows(raw.split(/[\n;]+|,(?!\d)/).map(parseLine).filter(Boolean),'focus');break}
 case 'paste':paste();break;
 case 'import':await addRows(readPaste());break;
 case 'dept':browse(i);break;
 case 'toList':jumpTo('#myShopping');break;
 case 'toGrid':term='';render();jumpTo('#chooseProducts');break;
 case 'clearQuery':{
  const field=$('#'+v);if(!field)break;
  field.value='';field.oninput();field.focus({preventScroll:true});break}
 case 'shelfAdd':{
  const t=writeIn($('#shelfInput')?.value.trim()||'',aisle);if(!t)break;
  await changeRow('typed',t,'shelf');break}
 case 'star':case 'inc':case 'dec':await changeRow(k,pools[v]?.[+w],v);break;
 case 'dismiss':modal.close();$('#chooseProducts')?.focus({preventScroll:true});break;
 case 'cancelPrice':closeRender();break;
 case 'edit':editItem(i);break;
 case 'plus':case 'minus':case 'save':case 'remove':{
  if(!x)return;
  const list=b.list.slice(),n=x.n+(k==='plus'?1:-1);
  if(k==='save'){
   const next=readEdit(x);if(!next)return alert('Vérifie le nom, l’unité et les quantités.');
   if(list.some((y,j)=>j!==i&&productKey(y)===productKey(next)))return alert('Ce produit est déjà dans la liste. Ajuste sa quantité sur la ligne existante.');
   list[i]=next
  }else if(k==='remove'||!n){list.splice(i,1)}else{list[i]={...x,n}}
  const before=db;
  if(await store({...b,list,trip:null})){
   if(!list.length)page=0;closeRender();
   if(list.length<b.list.length)undoable(before,'Article retiré')
  }
  break}
 case 'batch':batch(i);break;
 case 'batchSave':await batchSave(i);break;
 case 'prices':await loadData();if(current==='courses'&&!locked&&get().list[i]?.id===x?.id)priceEditor(i);break;
 case 'priceSave':await priceSave(i);break;
 case 'quote':{const [price,date]=w.split('_'),el=$('#own'+v);el.value=val(+price);el.dataset.ticket=date;el.oninput=()=>delete el.dataset.ticket;el.focus();break}
 case 'settings':settings();break;
 case 'settingsSave':await saveSettings();break;
 case 'fresh':recent(true);break;
 case 'full':reloadAll();break;
 case 'publicData':{
  if(!feed)return;const link=document.createElement('a');link.download='open-prices-france.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(feed)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);break}
 case 'partial':case 'route':{
  const a=compare(),p=a.plans.find(p=>p.ids.join('-')===v);if(!p)return;
  const trip=p.choices.map(o=>o?.s??(k==='partial'?-1:p.ids[0]));
  if(await store({...b,trip})){resetFocus();pageTo(2)}break}
 case 'store':filterStore=i;focusAisle=-1;render();break;
 case 'hide':showDone=!showDone;render();break;
 case 'check':{
  if(!x)return;
  const list=b.list.map((t,j)=>i===j?{...t,done:!t.done}:t);
  if(await store({...b,list})){render();$('[data-go="c-check:'+i+'"]')?.focus({preventScroll:true})}break}
 case 'zoneNext':{
  const zones=[...new Set(b.list.filter((x,j)=>!x.done&&(filterStore===-2||b.trip?.[j]===filterStore)).map(x=>x.r))].sort((a,b)=>a-b);
  focusAisle=zones.find(r=>r>focusAisle)??zones.find(r=>r!==focusAisle)??-1;render();break}
 case 'more':case 'checkMore':more();break;
 case 'reuse':if(!b.list.length||confirm('Ajouter les produits de la dernière liste à cette liste ?'))await addRows(b.saved);break;
 case 'uncheck':if(await store({...b,list:b.list.map(x=>({...x,done:false}))})){resetFocus();closeRender()}break;
 case 'finish':case 'empty':case 'forget':case 'forgetPrices':{
  const msg={finish:'Mémoriser cette liste à la place de la précédente et démarrer une liste vide ?',empty:'Vider cette liste de courses ?',forget:'Supprimer la dernière liste mémorisée ?',forgetPrices:'Retirer les prix saisis en gardant les tickets ?'};
  if(!confirm(msg[k]))return;
  const before=db;
  if(k==='finish')b.saved=b.list.map(x=>({...x,done:false}));
  if(k==='finish'||k==='empty'){b.list=[];b.trip=null}
  if(k==='forget')b.saved=[];
  if(k==='forgetPrices'){b.prices=[];b.trip=null}
  if(await store(b)){resetFocus();pageTo(0);undoable(before,k==='finish'?'Liste mémorisée':'Liste mise à jour')}break}
 }
}
function open(zip){initialZip=zip||'';page=0;term='';resetFocus()}
function reset(){pools.main=[];pools.shelf=[];initialZip='';page=0;aisle=-1;term='';cache=null;resetFocus()}
document.addEventListener('click',e=>{
 const go=e.target.closest('[data-go]')?.dataset.go;if(!go||locked)return;
 if(go==='courses'){if(!get().list.length)page=0;return}
 if(!go.startsWith('c-')||current!=='courses')return;
 const [k,v,w]=go.slice(2).split(':');handle(k,v,w).catch(()=>alert('Impossible de terminer cette action. Vérifie la liste puis réessaie.'))
});
return {valid,view,bind,banner,reset,open}
})();

