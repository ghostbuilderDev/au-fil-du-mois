'use strict';
const Courses=(()=>{
const stores=['Carrefour','E.Leclerc','Lidl','Aldi','Intermarché'];
const palette=['#1b59bb','#1e77a9','#2245a3','#226581','#bc332e'];
const sections=[
 ['Fruits et légumes','Bananes:1kg|Pommes:1kg|Poires:1kg|Oranges:1kg|Citrons:500g|Clémentines:1kg|Fraises:250g|Kiwis|Raisins:500g|Ananas|Melon|Pêches:1kg|Abricots:500g|Avocats|Salade|Tomates:1kg|Tomates cerises:250g|Carottes:1kg|Pommes de terre:2kg|Courgettes:1kg|Concombre|Oignons:1kg|Ail|Échalotes:250g|Poivrons:500g|Poireaux:1kg|Champignons:250g|Brocolis:500g|Aubergines:500g|Radis|Épinards:500g|Patates douces:1kg|Endives:1kg|Chou-fleur'],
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
const aliases={'volaille':'Poulet','poulet entier':'Poulet','pomme t':'Pommes de terre','pdt':'Pommes de terre','javel':'Eau de Javel','papier alu':'Papier aluminium','coton tige':'Cotons-tiges','pq':'Papier toilette','sopalin':'Essuie-tout','shampooing':'Shampoing','yaourt nature':'Yaourts nature','yahourt':'Yaourts','lait uht':'Lait','pate alimentaire':'Pâtes','eau plate':'Eau','croquette':'Croquettes chat','viande hachee':'Steaks hachés','choco':'Chocolat','lait demi ecreme uht':'Lait demi-écrémé'};
const findProduct=n=>known.get(simple(n))||known.get(simple(aliases[simple(n)]));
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
const get=()=>({...defaults(),...db.shopping});
const int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max;
const isStore=i=>int(i,4);
const isText=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
function valid(b){
 if(b===undefined)return true;
 const check=x=>x&&isText(x.id,60)&&/^[A-Za-z0-9-]+$/.test(x.id)&&isText(x.name,100)&&int(x.q,100000,1)&&['p','g','ml'].includes(x.u)&&int(x.n,99,1)&&int(x.r,sections.length-1)&&typeof x.done==='boolean';
 const items=a=>Array.isArray(a)&&a.length<=350&&a.every(check)&&new Set(a.map(x=>x.id)).size===a.length;
 const favorites=b?.favorites;
 if(favorites!==undefined&&(!Array.isArray(favorites)||favorites.length>350||!favorites.every(x=>x&&isText(x.name,100)&&int(x.q,100000,1)&&['p','g','ml'].includes(x.u)&&int(x.r,sections.length-1))||new Set(favorites.map(productKey)).size!==favorites.length))return false;
 return !!b&&items(b.list)&&items(b.saved)&&Array.isArray(b.prices)&&b.prices.length<=5000&&b.prices.every(p=>p&&isText(p.key,130)&&isStore(p.s)&&validDay(p.date)&&int(p.c,999999,1))&&Array.isArray(b.shops)&&b.shops.length>0&&b.shops.every(isStore)&&new Set(b.shops).size===b.shops.length&&typeof b.zip==='string'&&/^(\d{5})?$/.test(b.zip)&&typeof b.local==='boolean'&&[30,90,180,365].includes(b.days)&&int(b.cost,99999)&&int(b.min,99999)&&b.selected&&typeof b.selected==='object'&&!Array.isArray(b.selected)&&Object.entries(b.selected).every(([i,v])=>isStore(+i)&&int(v,99999999,1))&&(!b.trip||Array.isArray(b.trip)&&b.trip.length===b.list.length&&b.trip.every(i=>i===-1||isStore(i)))
}


let feed=null,loading=null,records=[],stamp='',message='',busy=false,activeWorker=null,revision=0;
let page=0,aisle=-1,filterStore=-2,focusAisle=-1,showDone=true,cache=null;
const publicCache='afdm-prices-fr-1-'+new URL('.',document.baseURI).pathname;
const cacheURL=new URL('prix-fr.json',document.baseURI).href;
function formatIn(str){
 const v=String(str||'').replace(/,/g,'.').toLowerCase();
 const m=v.match(/(?:^|[^a-z0-9])(?:(\d{1,2})\s*[x×]\s*)?(\d+(?:\.\d+)?)\s*(kg|g|ml|cl|l|pcs?|pièces?|unités?|rouleaux?|sachets?|capsules?)\b/i);
 if(m)return amount(+m[2]*+(m[1]||1),Object.hasOwn(factor,m[3])?m[3]:'p');
 return null
}
function rec(row,places){
 const [id,name,brand,pack,amount,unit,code,date,price,ref,bulk,flags]=row,l=places[id];if(!l||!isStore(l[0])||!isText(name,110)||!int(price,50000,5)||!validDay(date)||!Number.isInteger(ref))return;
 let q=amount,u=unit;const alt=formatIn(pack)||formatIn(name);
 if(alt&&(!u||alt.u===u&&alt.q>q&&/[x×]/i.test(pack))){q=alt.q;u=alt.u}
 const n=simple(name),e=n.match(/^(?:(\d{1,2}) )?oeuf\b/);
 if(e&&bulk)return;
 if(e&&e[0]){
  const units=+(e[1]||n.match(/\bx\s?(\d{1,2})\b/)?.[1]||pack?.match(/^(\d{1,2})\s*(?:pcs?|oeufs?|œufs?|unités?)?$/i)?.[1]);
  if(units){u='p';q=units}
 }
 if(!q||!u||!int(q,100000,1)||!['ml','p','g'].includes(u))return;
 return {s:l[0],storeId:id,zip:l[2],place:[l[1],l[3],l[2]].filter(Boolean).join(' · '),name,brand,q,u,code,date,price,ref,flags,bulk:!!bulk,n,words:simple(name+' '+brand)}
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
function tickets(data,from){
 const out=[];
 for(const t of data.tx){
  if(t.kind!==0||t.date<from||t.date>today())continue;
  const s=shopIndex(t.name);if(s<0)continue;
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
  if(test)return test.test(n);
  if(custom)return tokens.every(t=>(' '+r.words+' ').includes(' '+t+' '))&&(reg?reg.test(n):n.startsWith(tokens[0]+' ')||tokens[0]===n||simple(r.brand).split(' ').includes(tokens[0]));
  if(!n.startsWith(key+' ')&&!((reg||key==='yaourt nature')&&tokens.length>1&&n.startsWith(tokens[0]+' ')&&tokens.every(t=>n.split(' ').includes(t))))return false;
  if(x.r===0&&/\b(jus|puree|cuit|boite|sauce|soupe|conserve|grille|confiture|poudre|compote|sirop|seche|surgele|frite|vinaigre|bocal|huile|farc[i]|framboise|fraise|banane|pomme|poire)\b/.test(n.slice(key.length+1)))return false;
  if(key==='thon'&&/salade|tomate|huile|tartiner|rillette|mayonnaise/.test(n))return false;
  return true
 }
}
function offer(x,r){
 if(x.u!==r.u||!(r.q>0))return;
 const need=x.q*x.n,loose=r.bulk&&r.u==='g',packs=loose?need/r.q:Math.ceil(need/r.q);
 if(!loose&&(packs*r.q>need*1.5||packs>Math.max(x.u==='p'?24:x.u==='ml'?12:4,x.n)))return;
 const total=Math.round(r.price*packs);
 if(total<=0)return;
 if(x.r===0&&r.u==='g'&&!r.source&&r.price*1000/r.q>({citron:1000,orange:900,pomme:850,poire:900,tomate:1200,courgette:800,banane:700,oignon:850,carotte:800,'pomme terre':700}[simple(x.name)]||2800))return;
 return {...r,packs,total,loose}
}
function select(x,s,rows,b,from){
 const entered=b.prices.find(p=>p.s===s&&p.key===productKey(x)&&p.date>=from&&p.date<=today());
 if(entered)return {s,total:entered.c*x.n,price:entered.c,packs:x.n,name:x.name,q:x.q,u:x.u,date:entered.date,source:'Mon prix',place:stores[s]};
 const offers=rows.filter(r=>r.s===s).map(r=>offer(x,r)).filter(Boolean);
 const own=offers.filter(o=>o.source==='Ticket').sort((a,b)=>b.date.localeCompare(a.date)||b.time-a.time);
 if(own.length)return own[0];
 const picked=b.selected[s];
 let candidates=picked?offers.filter(r=>r.storeId===picked):b.zip?offers.filter(r=>r.zip===b.zip):[];
 const local=candidates.length>0;
 if(!local){if(b.local)return null;candidates=offers}
 if(!candidates.length)return null;
 // Pour chaque référence et magasin, garder sa dernière observation.
 const latest=new Map();
 for(const r of candidates){
  const k=[r.storeId,r.code||r.n,r.q,r.u].join('/');
  if(!latest.has(k)||latest.get(k).date<r.date)latest.set(k,r)
 }
 const groups=new Map();
 for(const r of latest.values()){
  const k=[r.code||r.n,r.q,r.u].join('/');
  if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)
 }
 // Médiane haute des prix par référence, puis panier le plus économique à quantité suffisante.
 const choices=[];
 for(const g of groups.values()){
  const sorted=g.sort((a,b)=>a.total-b.total||b.date.localeCompare(a.date));
  const mid=sorted[Math.floor(sorted.length/2)];
  choices.push({...mid,source:local?'Secteur':'France',points:g.length})
 }
 choices.sort((a,b)=>a.total-b.total||b.date.localeCompare(a.date));
 return choices[0]
}
function calculate(b,data,pool,now=today()){
 const from=shift(now,-b.days),all=pool.filter(r=>r.date>=from&&r.date<=now&&b.shops.includes(r.s)).concat(tickets(data,from));
 const lines=b.list.map(x=>{
  const ok=matcher(x),matched=all.filter(r=>r.u===x.u&&ok(r));
  const prices=stores.map((_,s)=>b.shops.includes(s)?select(x,s,matched,b,from):null);
  const known=prices.filter(Boolean).sort((a,b)=>a.total-b.total);
  return {x,prices,best:known[0],count:known.length}
 });
 return optimise(b,lines)
}
function optimise(b,lines){
 const n=lines.length,plans=[];
 function plan(ids){
  const choices=lines.map(l=>ids.map(id=>l.prices[id]).filter(Boolean).sort((a,b)=>a.total-b.total)[0]);
  const have=choices.filter(Boolean),count=have.length,raw=sum(have,o=>o.total);
  if(ids.length===2&&new Set(have.map(o=>o.s)).size!==2)return;
  plans.push({ids,choices,raw,total:raw+(ids.length===2?b.cost:0),count,complete:count===n&&n>0,fr:have.filter(o=>o.source==='France').length})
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
const shopName=s=>stores[s]||'À répartir';
const badge=s=>`<span class="shopName"><i style="background:${palette[s]||'#7b7f96'}"></i>${shopName(s)}</span>`;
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
 ${b.zip?'<small class="builderZone">Secteur · '+b.zip+' · modifiable dans Mes magasins</small>':''}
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

const where=(b)=>b.local?(b.zip?'Secteur '+b.zip:'Mes magasins'):(b.zip?b.zip+' et France':'France');
function settings(){
 const b=get();
 show('Mes magasins',`<div class="stack">
 ${input('shopZip','Code postal (facultatif)',b.zip,'inputmode="numeric" maxlength="5" autocomplete="postal-code" placeholder="5 chiffres"')}
 <small>Les prix sont recherchés d’abord dans le code postal indiqué. Tu peux aussi choisir un point de vente par enseigne. Ton secteur reste sur cet appareil.</small>
 <div id="chainRows">${stores.map((name,i)=>`<div class="chainSetting">${tickBox('chain'+i,badge(i),b.shops.includes(i))}<select aria-label="Magasin ${name}" id="branch${i}"></select></div>`).join('')}</div>
 ${tickBox('localOnly','Limiter aux magasins choisis, au code postal et à mes propres relevés',b.local)}
 <div class="pair">${input('shopCost','Coût du détour (€)',val(b.cost),'inputmode="decimal"')}${input('shopMin','Gain net minimum (€)',val(b.min),'inputmode="decimal"')}</div>
 <small>Le coût du trajet supplémentaire est soustrait une fois. Le seuil détermine si deux arrêts valent la peine.</small>
 ${sel('shopAge','Ancienneté maximale des prix',['30 jours','90 jours','180 jours','365 jours'],[30,90,180,365].indexOf(b.days))}
 <small>Les relevés peuvent être anciens et les marques différentes. Une enseigne sans prix connu reste visible.</small>
 </div>`,mainButton('settingsSave','Enregistrer','tick'));
 function choices(){
  const postal=$('#shopZip').value.trim(),available=new Set(records.map(r=>r.storeId));
  for(let i=0;i<5;i++){
   const sel=$('#branch'+i),old=sel.children.length?sel.value:b.selected[i]||'';
   const list=Object.entries(feed?.locations||{}).filter(([id,l])=>l[0]===i&&(available.has(+id)||id===String(old))).sort((a,b)=>Number(b[1][2]===postal)-Number(a[1][2]===postal)||String(a[1][2]).localeCompare(b[1][2]));
   sel.innerHTML='<option value="">'+(list.some(([id,l])=>l[2]===postal&&postal)?'Priorité au '+postal:postal?'Aucun relevé au '+postal:'Tous les points disponibles')+'</option>'+list.map(([id,l])=>`<option value="${+id}" ${String(old)===id?'selected':''}>${esc([l[2],l[3],l[1]].filter(Boolean).join(' · '))} · n°${+id}</option>`).join('');
  }
 }
 choices();$('#shopZip').onchange=choices;if(!feed)loadData().then(()=>{if($('#branch0')&&modal.open)choices()})
}
async function saveSettings(){
 const b=get(),shops=[],selected={},zip=$('#shopZip').value.trim();
 for(let i=0;i<5;i++)if($('#chain'+i).checked){shops.push(i);if(+$('#branch'+i).value)selected[i]=+$('#branch'+i).value}
 const cost=cents($('#shopCost').value||'0'),min=cents($('#shopMin').value||'0'),local=$('#localOnly').checked;
 if(!shops.length)return alert('Sélectionne au moins une enseigne.');
 if(!/^(\d{5})?$/.test(zip)||!int(cost,99999)||!int(min,99999))return alert('Vérifie le code postal, le coût et le gain souhaité.');
 if(local&&!zip&&!Object.keys(selected).length&&!confirm('Sans code postal ni magasin précis, seuls tes prix personnels et tes tickets seront comparés. Continuer ?'))return;
 const days=[30,90,180,365][+$('#shopAge').value];
 if(await store({...b,shops,selected,zip,local,cost,min,days,trip:null})){resetFocus();closeRender()}
}


function publicInfo(b){
 return `<details class="card shopAbout"><summary>Sources et actualisation des prix</summary>
 <div class="stack">
 <small>Catalogue public ${feed?'du '+dLabel(feed.date)+' · '+records.length.toLocaleString('fr-FR')+' relevés avec format':'indisponible'}${stamp?' · Dernière vérification des nouveautés le '+dLabel(stamp):''}.</small>
 <small>Priorité à tes prix saisis et aux tickets dont le format est lisible. Vérifie le magasin sur les tickets. Tes tickets et saisies sont rattachés à l’enseigne, quel que soit le secteur. Les autres prix proviennent de relevés participatifs hors promotions identifiées, sur ${b.days} jours maximum. Ni la disponibilité ni le prix du jour ne sont garantis.</small>
 <small>Par référence, seul le dernier prix de chaque point de vente est retenu. La médiane haute sert de repère, puis le format le moins cher couvrant la quantité souhaitée est proposé. Les paquets sont comptés en entier, le vrac au poids. La marque peut varier. Les relevés « France » peuvent provenir de magasins différents.</small>
 <small>Le bouton Comparer consulte les derniers relevés publics en France et le catalogue enregistré. La liste et le code postal restent sur l’appareil. Le chargement complet renouvelle toutes les références.</small>
 ${busy?'<small>'+esc(message)+'</small>':action('fresh','Vérifier les derniers prix','loop','btn soft slim')+(feed?action('full','Recharger le catalogue complet · ≈ 50 Mo','save','text'):'')}
 <small>Données <a href="https://prices.openfoodfacts.org/" target="_blank" rel="noopener noreferrer">Open Prices · Open Food Facts</a> et © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">contributeurs OpenStreetMap</a> sous <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">ODbL 1.0</a>. <a href="./prix-fr.json" download>Extrait public fourni</a> · ${action('publicData','Exporter les relevés publics actifs')}</small>
 </div></details>`
}
const sourceLabel=o=>o.source+(o.points>1?' · médiane de '+o.points+' magasins':'');
function offerDetail(o){
 const detail=o.loose?display(Math.round(o.packs*o.q),'g')+' en vrac':(o.packs>1?o.packs+' × ':'')+display(o.q,o.u);
 return `<div class="offerDetails"><b>${esc(o.name)}${o.brand?' · '+esc(o.brand):''}</b>
 <small>${detail} · ${money(o.price)}${o.loose?'/kg':' par lot'}${o.u!=='p'&&!o.loose?' · '+money(Math.round(1000*o.price/o.q))+'/'+(o.u==='ml'?'L':'kg'):''}</small>
 <small>${esc(sourceLabel(o))} · ${esc(o.place)} · ${dLabel(o.date)}${o.date<shift(today(),-90)?' · ancien':''}</small>
 ${o.ref?`<a href="https://prices.openfoodfacts.org/prices/${+o.ref}" target="_blank" rel="noopener noreferrer" class="small">Voir le relevé${o.code?' · '+esc(o.code):''}</a>`:''}</div>`
}
function priceEditor(i){
 const b=get(),line=compare().lines[i];if(!line)return;
 const x=b.list[i],key=productKey(x);
 const matches=[];
 for(const t of db.tx){
  const s=shopIndex(t.name);if(t.kind||!b.shops.includes(s)||t.date<shift(today(),-b.days))continue;
  const word=simple(x.name).split(' ')[0];
  for(const item of t.items)if(item.amount>0&&word.length>=3&&simple(item.name).split(' ').some(k=>k===word||k.startsWith(word.slice(0,5))))matches.push({s,name:item.name,date:t.date,c:item.amount})
 }
 show(x.name,`<div class="stack">
 <div class="panel"><div class="row"><b>${qtyText(x)}</b>${action('edit:'+i,'Modifier','edit')}</div>
 <small>Totaux comparés pour cette quantité. Pour remplacer un prix, saisis ce que coûte ${display(x.q,x.u)} à l’unité ou au format indiqué.</small></div>
 ${b.shops.map(s=>{
  const own=b.prices.find(p=>p.s===s&&p.key===key),o=line.prices[s];
  return `<div class="offerCell"><div class="row">${badge(s)}<b class="${o&&o.total===line.best?.total?'positive':''}">${o?money(o.total):'Prix inconnu'}</b></div>
  ${o?offerDetail(o):''}
  ${own?'<small>Prix saisi le '+dLabel(own.date)+(own.date<shift(today(),-b.days)?' · trop ancien':'')+'</small>':''}
  <label class="priceSet"><span>${esc(stores[s])} · ${display(x.q,x.u)} (€)</span><input id="own${s}" inputmode="decimal" placeholder="Mon prix" value="${own?val(own.c):''}"></label>
  ${matches.filter(m=>m.s===s).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2).map(m=>action('quote:'+s+':'+m.c,'Reprendre '+money(m.c)+' · '+esc(m.name)+' · '+dLabel(m.date),'journal','text receiptLink')).join('')}</div>`
 }).join('')}
 <small>Les prix enregistrés concernent cette enseigne et ce format. Efface le champ pour reprendre les relevés disponibles. Vérifie le conditionnement avant de reprendre une ligne de ticket.</small>
 </div>`,action('cancelPrice','Annuler')+action('priceSave:'+i,'Enregistrer','tick','btn'))
}
async function priceSave(i){
 const b=get(),x=b.list[i],key=productKey(x);let prices=b.prices.slice();
 for(const s of b.shops){
  const str=$('#own'+s).value.trim(),c=cents(str),old=prices.find(p=>p.s===s&&p.key===key);
  if(str&&!int(c,999999,1))return alert('Vérifie le prix chez '+stores[s]+'.');
  if(str&&old?.c===c)continue;
  prices=prices.filter(p=>p!==old);
  if(str)prices.push({key,s,c,date:today()})
 }
 if(prices.length>5000)return alert('Trop de prix personnels enregistrés.');
 if(await store({...b,prices})){closeRender();notice('Prix mis à jour')}
}
const planTitle=p=>p.ids.map(shopName).join(' + ');
function ranking(b,a){
 const {first,pair,saving,chosen,full,n}=a;
 let html;
 if(chosen){
  const isPair=chosen===pair;
  const winner=isPair?first.complete?'Deux arrêts avantageux':'Deux enseignes couvrent la liste':full.length>1&&full[1].total===first.total?'Meilleur total à égalité':full.length>1?'Le moins cher des paniers complets':'Seul panier complet estimé';
  html=`<div class="shopResult"><small>${winner}</small><h2>${planTitle(chosen)}</h2><strong class="shopTotal">${money(chosen.total)}</strong>
  ${isPair?`<small>${money(chosen.raw)} en courses + ${money(b.cost)} de détour</small>`:''}
  ${isPair&&saving!==null?`<div class="profit">${money(saving)} économisés par rapport à ${planTitle(first)}, détour déduit</div>`:!isPair&&full.length>1&&full[1].total>first.total?`<div class="profit">${money(full[1].total-first.total)} de moins que chez ${planTitle(full[1])}</div>`:''}
  <small>${n} sur ${n} avec un prix${chosen.fr?' · '+chosen.fr+' au tarif indicatif France':''}</small>
  ${mainButton('route:'+chosen.ids.join('-'),'Utiliser cette répartition','cart')}</div>`
 }else{
  const subset=optimise(b,a.lines.filter(l=>l.best)),p=subset.chosen;
  html=`<div class="unknownResult stack"><h2>${a.fromCount?'Comparaison partielle':'Pas encore de prix comparables'}</h2><small>${a.fromCount} sur ${n} avec un prix. Aucun panier complet chez une ou deux enseignes. Les prix inconnus ne valent jamais zéro.</small>
  ${p?`<div class="panel stack"><div><small>Sur les ${count(a.fromCount)} avec prix uniquement</small>
   <b>${planTitle(p)} · ${money(p.total)}</b>
   <small>${p.ids.length===2?'Détour inclus. ':''}${p.fr?p.fr+' au tarif indicatif France. ':''}Reste à chiffrer · ${a.lines.filter(l=>!l.best).map(l=>esc(l.x.name)).join(' · ')}</small></div>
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
 const isLocal=a.lines.some(l=>l.prices.some(o=>o?.source==='Secteur'));
 const scope=b.zip&&!isLocal&&feed?'Aucun prix public local correspondant à cette liste. ':'';
 return `<div class="stack"><div class="shopInfo"><div><b>${where(b)} · ${b.days} jours max.</b><small>${scope}${b.local?'Relevés du secteur et prix personnels.':'Les prix « France » sont indicatifs et peuvent venir de plusieurs villes.'} Marques et conditionnements à vérifier.</small>
 <small aria-live="polite">${esc(message||(loading?'Chargement des prix…':stamp?'Nouveautés vérifiées le '+dLabel(stamp):''))}</small></div>${mini('settings','Réglages de comparaison','prefs')}</div>
 <div class="grid shopGrid resultsGrid"><div class="stack">
 <section class="card stack">${ranking(b,a)}
 <div class="row"><h3>Par enseigne</h3><small>Articles chiffrés</small></div>
 <div>${a.single.map(p=>`<button data-go="c-chain:${p.ids[0]}" class="chainLine">${badge(p.ids[0])}<small>${p.count}/${a.n}</small><b>${p.count?money(p.total):'—'}${p.count&&!p.complete?'<small>partiel</small>':''}</b>${ico('next')}</button>`).join('')}</div>
 <small>Seuls les paniers complets sont classés par prix. Les autres indiquent le sous-total connu. Touche une enseigne pour voir son panier.</small>
 </section>${splitDetails(b,a)}</div>
 <section class="card stack"><div class="row"><h2>Par article</h2><small>${count(a.n)}</small></div><small>Touche une ligne pour voir les marques, les magasins, les dates et saisir tes propres prix.</small>
 <div>${a.lines.map((l,i)=>{
  const o=l.best,runner=l.prices.filter(Boolean).sort((a,b)=>a.total-b.total)[1],diff=runner?runner.total-o.total:0;
  return `<button class="bestLine" data-go="c-prices:${i}"><span class="itemText"><b>${esc(l.x.name)}</b><small>${qtyText(l.x)}</small>
  ${o?badge(o.s)+`<small>${esc(o.name)} · ${esc(o.source)} · ${dLabel(o.date)}</small>`:''}</span>
  <span><b>${o?money(o.total):'Ajouter un prix'}</b><small>${l.count>1?diff?money(diff)+' de moins':'À égalité':l.count?'Seul prix':'Inconnu'}</small></span>${ico('next')}</button>`
 }).join('')}</div>${action('tab:2','Ma checklist','tick','btn soft full')}</section>
 </div>${publicInfo(b)}</div>`
}
function chainView(s){
 const a=compare(),p=a.single.find(p=>p.ids[0]===s);
 show(stores[s],`<div class="stack"><div class="note"><b>${p.count?(p.complete?'Estimation':'Sous-total')+' · '+money(p.raw):'Aucun prix connu'}</b><small>${p.count} sur ${a.n} avec un prix</small></div>
 ${action('batch:'+s,'Saisir les prix de ce magasin','edit','btn soft full')}
 ${a.lines.map((l,i)=>`<div class="offerCell"><div class="row"><b>${esc(l.x.name)} · ${qtyText(l.x)}</b><b>${l.prices[s]?money(l.prices[s].total):'—'}</b></div>
 ${l.prices[s]?offerDetail(l.prices[s]):'<small>Aucun prix comparable</small>'}${action('prices:'+i,'Comparer ou saisir un prix','edit')}</div>`).join('')}</div>`,mainButton('route:'+s,'Faire mes courses ici','cart'))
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
 const rows=b.list.map((x,i)=>{const s=b.trip?.[i]??-1;return {x,i,s,offer:a.lines[i].prices[s]}});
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
 <b>${esc(x.name)}</b><small>${qtyText(x)}${s>=0?' · '+shopName(s):''}</small>${o?`<small>${esc(o.name)}${o.brand?' · '+esc(o.brand):''} · ${o.loose?'Vrac':(o.packs>1?o.packs+' × ':'')+display(o.q,o.u)}</small>`:''}</span>${o?'<b>'+money(o.total)+'</b>':''}</button>`)||'<small>Plus rien à prendre dans cette sélection.</small>'}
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
 case 'quote':$('#own'+v).value=val(+w);$('#own'+v).focus();break;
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

