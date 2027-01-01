'use strict';
// Relevés publics uniquement. Aucune saisie personnelle ne passe par ce module.
// Source Open Prices (Open Food Facts), lieux © contributeurs OpenStreetMap. ODbL 1.0.
const PublicPrices=(()=>{
const fr={
 'pineapple':'Ananas','spinaches':'Épinards','baby-spinach':'Pousses d’épinards','salads':'Salade','gala-apples':'Pommes Gala','pink-lady':'Pommes Pink Lady','green-apples':'Pommes vertes','red-apples':'Pommes rouges','fuji-apples':'Pommes Fuji','chantecler-apples':'Pommes Chantecler','red-grapes':'Raisins rouges','white-grapes':'Raisins blancs','red-radishes':'Radis rouges','red-tomatoes':'Tomates rouges','vine-tomatoes':'Tomates grappes','round-tomatoes':'Tomates rondes','green-sweet-peppers':'Poivrons verts','green-bell-peppers':'Poivrons verts','yellow-bell-peppers':'Poivrons jaunes','mixed-bell-peppers':'Poivrons','orange-bell-peppers':'Poivrons orange','blond-oranges':'Oranges blondes','navel-oranges':'Oranges Navel','blood-oranges':'Oranges sanguines','yellow-lemons':'Citrons jaunes','green-kiwis':'Kiwis verts','yellow-kiwis':'Kiwis jaunes','plums':'Prunes','blueberries':'Myrtilles','blackberries':'Mûres','lemon':'Citrons','mangos':'Mangues','figs':'Figues','charentais-melons':'Melons charentais','yellow-peaches':'Pêches jaunes','white-peaches':'Pêches blanches','persimmons':'Kakis','clementines-from-corsica':'Clémentines de Corse','hass-avocados':'Avocats Hass','red-potatoes':'Pommes de terre rouges','pomegranates':'Grenades','brown-mushrooms':'Champignons bruns','white-onions':'Oignons blancs','white-mushrooms':'Champignons blancs','butternut-squashes':'Courges butternut',
 'tomatoes':'Tomates','carrots':'Carottes','bananas':'Bananes','cavendish-bananas':'Bananes','sweet-potatoes':'Patates douces','lemons':'Citrons','apples':'Pommes','avocados':'Avocats','zucchini':'Courgettes','potatoes':'Pommes de terre','oranges':'Oranges','pears':'Poires','kiwis':'Kiwis','mangoes':'Mangues','cucumbers':'Concombres','yellow-onions':'Oignons jaunes','red-onions':'Oignons rouges','onions':'Oignons','nectarines':'Nectarines','pomelos':'Pomelos','limes':'Citrons verts','ginger':'Gingembre','peaches':'Pêches','leeks':'Poireaux','lettuces':'Salade','shallots':'Échalotes','conference-pears':'Poires','watermelons':'Pastèques','apricots':'Abricots','endives':'Endives','mandarins':'Mandarines','turnip':'Navets','red-bell-peppers':'Poivrons rouges','passion-fruits':'Fruits de la passion','broccoli':'Brocolis','granny-smith-apples':'Pommes Granny Smith','golden-delicious-apples':'Pommes Golden','cabbages':'Choux','aubergines':'Aubergines','coconuts':'Noix de coco','garlic':'Ail','strawberries':'Fraises','cherry-tomatoes':'Tomates cerises','grapes':'Raisins','cauliflowers':'Choux-fleurs','pineapples':'Ananas','bell-peppers':'Poivrons','mushrooms':'Champignons','clementines':'Clémentines','radishes':'Radis','button-mushrooms':'Champignons de Paris','asparagus':'Asperges','green-beans':'Haricots verts','cherries':'Cerises','eggs':'Œufs','raspberries':'Framboises','kaki':'Kakis','walnuts':'Noix','spinach':'Épinards','pumpkins':'Potirons','lemons-and-limes':'Citrons','melons':'Melons'
};
const clean=(v,n=100)=>String(v||'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n);
function store(l){
 if(!l||l.osm_address_country_code!=='FR')return;
 const name=clean(l.osm_name||l.osm_brand,55),key=clean(l.osm_brand||name).normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
 const s=['carrefour','leclerc','lidl','aldi','intermarche'].findIndex(k=>key.startsWith(k)||key.startsWith('e'+k));
 // Les autres supermarchés contribuent uniquement aux repères communs.
 if(/^(97|98)/.test(l.osm_address_postcode||''))return;
 if(s<0&&(!name||!['supermarket','hypermarket','convenience','greengrocer','marketplace','grocery','discount'].includes(l.osm_tag_value)))return;
 if(/station|essence|pharmacie|parapharm|cultur|voyage|optique|location|sport|brico|fleur|essenc|auto|jardin|carburant|coiffeur/i.test(name))return;
 return [s,name,clean(l.osm_address_postcode,6),clean(l.osm_address_city,50)]
}
function good(p,from,to){
 return p.currency==='EUR'&&!p.price_is_discounted&&!p.duplicate_of&&p.date&&p.date>=from&&p.date<=to&&+p.price>=.05&&+p.price<=500&&p.id>0
}
function convert(p,prod){
 const bulk=p.type==='CATEGORY',code=clean(prod?.code||p.product_code,18);
 const name=bulk?fr[p.category_tag?.replace(/^en:/,'')]:clean(prod?.product_name);
 if(!name||name.length<2)return;
 const tags=new Set(prod?.categories_tags||[]);
 const has=(...keys)=>keys.some(k=>tags.has('en:'+k));
 const flags=(has('meals','prepared-meals','meals-with-meat','meals-with-fish','prepared-dishes','pizzas-pies-and-quiches','sandwiches')?1:0)|
  (has('pet-food','cat-food','dog-food','pet-foods','cat-foods','dog-foods')?2:0)|
  (has('frozen-foods','frozen-vegetables','canned-foods','canned-vegetables','canned-fruits','jams','fruit-juices','dried-foods')?4:0)|
  (has('baby-foods','baby-food','baby-milks','baby-meals')?8:0);
 let unit=bulk?(p.price_per==='KILOGRAM'?'g':p.price_per==='UNIT'?'p':''):{g:'g',ml:'ml'}[prod?.product_quantity_unit]||'';
 let amount=bulk?(unit==='g'?1000:1):Math.round(+prod?.product_quantity)||0;
 if(bulk&&!unit||amount>50000||amount<0)return;
 if(!amount)unit='';
 return [p.location_id,name,clean(prod?.brands,45),clean(prod?.quantity,45),amount,unit,code,p.date,Math.round(+p.price*100),p.id,bulk?1:0,flags]
}
function snapshot(date,locations,rows){
 return {licence:'Open Database License 1.0 · https://opendatacommons.org/licenses/odbl/1-0/',source:'Open Prices by Open Food Facts contributors · https://prices.openfoodfacts.org/ · © OpenStreetMap contributors',date,locations,rows}
}
async function fromExports(read,date,from,progress){
 const locations={},latest=new Map(),products=new Map(),keys=new Set();
 progress('Magasins');
 await read('locations',l=>{const data=store(l);if(data)locations[l.id]=data});
 progress('Prix');
 await read('prices',p=>{
  if(!locations[p.location_id]||!good(p,from,date))return;
  const key=[p.location_id,p.product_id||p.category_tag,p.price_per].join('/');
  const prev=latest.get(key);if(!prev||prev.date<p.date||prev.date===p.date&&prev.id<p.id)latest.set(key,p);
 });
 for(const p of latest.values())if(p.product_id)keys.add(p.product_id);
 progress('Produits');
 await read('products',p=>{if(keys.has(p.id))products.set(p.id,{categories_tags:p.categories_tags,product_name:p.product_name,brands:p.brands,quantity:p.quantity,product_quantity:p.product_quantity,product_quantity_unit:p.product_quantity_unit,code:p.code})});
 const rows=[];
 for(const p of latest.values()){
  const row=convert(p,products.get(p.product_id));if(row)rows.push(row)
 }
 if(rows.length<500)throw Error('Export incomplet');
 return snapshot(date,locations,rows)
}
return {store,convert,good,fromExports,snapshot}
})();
if(typeof module!=='undefined')module.exports=PublicPrices;
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 self.onmessage=async({data})=>{
  try{
   async function read(file,accept){
    const res=await fetch('https://prices.openfoodfacts.org/data/'+file+'.jsonl.gz',{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
    if(!res.ok)throw Error('Export indisponible');
    const reader=res.body.pipeThrough(new DecompressionStream('gzip')).pipeThrough(new TextDecoderStream()).getReader();
    let buffer='';
    for(;;){
     const {done,value}=await reader.read();if(done)break;
     const lines=(buffer+value).split('\n');buffer=lines.pop();
     for(const line of lines)if(line)accept(JSON.parse(line))
    }
    if(buffer.trim())accept(JSON.parse(buffer))
   }
   const result=await PublicPrices.fromExports(read,data.to,data.from,step=>self.postMessage({step}));
   self.postMessage({result})
  }catch{self.postMessage({error:true})}
 }
}

