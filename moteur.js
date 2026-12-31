'use strict';
const categories=['Alimentation','Maison','Hygiène','Transport','Sorties','Santé','Loisirs','Famille','Logement','Abonnements','Vêtements','Autre','À classer'];
const motifs=['Non précisé','Quotidien','Plaisir','Imprévu','Cadeau','Vacances','Dépannage'];
const modes=['Carte','Espèces','Prélèvement','Virement','Chèque','Autre'];
const types=['Dépense','Revenu','Remboursement'];
const norm=s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const pad=n=>String(n).padStart(2,'0');
const iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const day=s=>new Date(s+'T12:00:00');
const today=()=>iso(new Date());
const month=s=>s.slice(0,7);
const shift=(s,n)=>{let d=day(s);d.setDate(d.getDate()+n);return iso(d)};
const addM=(s,n)=>{let d=day(s+'-01');d.setMonth(d.getMonth()+n);return month(iso(d))};
const monthEnd=m=>shift(addM(m,1)+'-01',-1);
const validDay=s=>typeof s==='string'&&/^(19|20|21)\d\d-\d\d-\d\d$/.test(s)&&iso(day(s))===s;
const val=n=>(n/100).toFixed(2).replace('.',',');
function cents(s){let v=String(s).trim().replace(/[\s€]/g,'').replace(',','.'); if(!/^-?\d{1,8}(\.\d{0,2})?$/.test(v))return NaN; return Math.round(Number(v)*100)}
const sum=(a,f=t=>t.amount)=>a.reduce((s,t)=>s+f(t),0);
const net=t=>t.kind===0?t.amount:t.kind===2?-t.amount:0;
const sortDate=(a,b)=>b.date.localeCompare(a.date)||b.time-a.time;
const ofMonth=(db,m)=>db.tx.filter(t=>month(t.date)===m).sort(sortDate);
const initDB=()=>({version:1,tx:[],bills:[],limits:{}});
const uid=()=>crypto.randomUUID();
function stats(db,m){
 const tx=ofMonth(db,m),spent=sum(tx,net),income=sum(tx.filter(t=>t.kind===1)),limit=db.limits[m]||0;
 const bills=db.bills.filter(b=>month(b.date)===m),confirmed=new Set(tx.map(t=>t.bill).filter(Boolean));
 const unconfirmed=bills.filter(b=>!confirmed.has(b.id)),pending=unconfirmed.filter(b=>!b.income);
 const expected=sum(unconfirmed.filter(b=>b.income)),future=sum(pending),left=limit-spent-future;
 return {tx,spent,income,bills,pending,unconfirmed,expected,limit,future,left};
}
function linesOf(t){return t.items.length?t.items:[{name:t.name,cat:t.cat,amount:t.amount}]}
function flatten(tx){return tx.filter(t=>t.kind!==1).flatMap(t=>linesOf(t).map(i=>({...i,amount:i.amount*(t.kind===2?-1:1),t})))}
const keyFor=(i,by)=>by==='mode'?modes[i.t.mode]:by==='cat'?categories[i.cat]:by==='store'?i.t.name:by==='reason'?motifs[i.t.reason]:i.name;
function breakdown(tx,by='cat'){
 let groups=new Map();
 for(let i of flatten(tx)){
  const label=keyFor(i,by),key=norm(label)||label;
  if(!groups.has(key))groups.set(key,{label,amount:0,ids:new Set(),cat:i.cat});
  let g=groups.get(key);g.amount+=i.amount;g.ids.add(i.t.id);
 }
 return [...groups.values()].sort((a,b)=>b.amount-a.amount);
}
const rules=[
 [2,/savon|dentif|deodo|shamp|hygiene|coton|rasoir|gel douche|couche|papier toil|brosse a dent|deo /],
 [1,/lessive|liquide vaiss|vaisselle|eponge|menage|lave vaiss|entretien|deterg|bricolage|sopalin|nettoy|javel|ampoule|essuie tout|sac poub|pile /],
 [3,/gazole|essence|carburant|diesel|peage|parking|station service|totalenergies|sncf|taxi|transport|train|sp95|sp98|bus |garage/],
 [4,/restaurant|brasserie|pizzeria|kebab|fast food|bar du|mcdo|burger king|bistro|bar tabac/],
 [5,/pharmac|docteur|medecin|dentiste|sante|mutuelle|opticien|para[c]/],
 [6,/cinema|jouet|puzzle|livre|magazine|console|theatre|concert|loisir|jeu video|jeu de cartes|sport/],
 [7,/cantine|ecole|creche|garderie|enfant|fourniture/],
 [8,/loyer|electricite|edf|engie|chauffage|fioul|habitation|logement|assurance maison/],
 [9,/abonnement|netflix|spotify|mobile|internet|orange fibre|forfait|sfr|bouygues/],
 [10,/habit|pantalon|chemise|chaussure|t shirt|pull |chaussette|vetement/],
 [0,/confiserie|bonbon|pitch|pasquier|chocolatine|viennois|pain au|lutti|creme dessert|crepe|brioche|madeleine|muesli|soda|cola|biscotte|jus de|yaourt|choco|sucette|pomme|bouteille|sirop|granola|limonade|lait|oeuf|œuf|beurre|tomate|yaourt|legume|fruit|fromage|baguette|boulanger|pomme|poire|poulet|huile|banane|pates|jambon|farine|sauc|viande|steak|thon|saumon|pain|riz |cereale|confiture|patisser|biscu|sucre|chocol|cafe|boisson|biere|fromag|emmental|creme|jus |orange|carotte|oignon|champi|poisson|salade|courgette|mozza|pizza|eau |fraise|melon|raisin|merguez|epicerie|compote|choux|chou |soupe|coca|peche|biscuit|yaour|brioche|coquillette|choco|lardon|volaille|porc|boeuf|miel|frites|mineral|croissant|gateau|cornichon|cacao|the vert|pdt |kilo pomme/]
];
function guess(name,db,product=false){
 let k=norm(name);if(!k)return 12;
 for(let t of [...db.tx].sort(sortDate)){
  if(t.kind===1)continue;
  if(product){const item=t.items.find(i=>norm(i.name)===k&&i.cat!==12);if(item)return item.cat}
  else if(!t.items.length&&t.cat!==12&&norm(t.name)===k)return t.cat;
 }
 return rules.find(r=>r[1].test(k+' '))?.[0]??12;
}
function validDB(x){
 const num=(n,signed=false)=>Number.isSafeInteger(n)&&n!==0&&Math.abs(n)<1e10&&(signed||n>0);
 const label=s=>typeof s==='string'&&s.trim()&&s.length<=160;
 const id=s=>typeof s==='string'&&/^[a-zA-Z0-9-]{1,60}$/.test(s);
 const ix=(n,arr)=>Number.isInteger(n)&&n>=0&&n<arr.length;
 const base=t=>t&&id(t.id)&&validDay(t.date)&&num(t.amount)&&label(t.name)&&ix(t.cat,categories);
 if(!(x&&x.version===1&&Array.isArray(x.tx)&&Array.isArray(x.bills)&&x.limits&&typeof x.limits==='object'&&!Array.isArray(x.limits)))return false;
 if(x.goals!==undefined&&(!Array.isArray(x.goals)||!x.goals.every(g=>g&&id(g.id)&&label(g.name)&&(g.until===undefined||typeof g.until==="string"&&validDay(g.until+"-01"))&&num(g.target)&&(g.saved===0||num(g.saved)))||new Set(x.goals.map(g=>g.id)).size!==x.goals.length))return false;
 if(x.caps!==undefined&&(!x.caps||typeof x.caps!=='object'||Array.isArray(x.caps)||!Object.entries(x.caps).every(([k,s])=>validDay(k+'-01')&&s&&typeof s==='object'&&Object.entries(s).every(([ix0,v])=>String(+ix0)===ix0&&ix(+ix0,categories)&&num(v)))))return false;
 if(!Object.entries(x.limits).every(([k,n])=>validDay(k+'-01')&&num(n)))return false;
 if(!x.tx.every(t=>t&&typeof t==='object'&&(t.checked===undefined||typeof t.checked==='boolean')))return false;
 if(!validAdditions(x,id,num,label))return false;
 if(!x.bills.every(base)||new Set([...x.tx,...x.bills].map(b=>b.id)).size!==x.bills.length+x.tx.length)return false;
 const seen=new Set();
 return x.tx.every(t=>{
  if(!base(t)||!ix(t.reason,motifs)||!ix(t.kind,types)||!ix(t.mode,modes)||typeof t.note!=='string'||t.note.length>500||!Number.isSafeInteger(t.time)||!Array.isArray(t.items))return false;
  if(t.bill){if(seen.has(t.bill)||!x.bills.some(b=>b.id===t.bill&&t.kind===(b.income?1:0)&&month(b.date)===month(t.date)))return false;seen.add(t.bill)}
  return !t.items.length||(t.kind!==1&&t.items.every(i=>i&&label(i.name)&&num(i.amount,true)&&ix(i.cat,categories))&&sum(t.items)===t.amount);
 })
}
