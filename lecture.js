'use strict';
// Analyse en centimes. Le montant payé doit avoir été lu sur le document.
// Ni le nombre d'articles ni l'écart de caisse ne servent à inventer un prix.
const storesFR=['Intermarché','E.Leclerc','Carrefour Market','Carrefour City','Carrefour','Monoprix','Franprix','Lidl','Aldi','Super U','Hyper U','U Express','Auchan','Netto','Action','Picard','Biocoop','Grand Frais','Leclerc','Bricomarché','Décathlon','Leroy Merlin','Casino','Système U','Marché des Halles','La Mie Câline','Naturalia','Boulanger','Cora','Colruyt','Cultura','Castorama','Bricorama','Jardiland','Brico Dépôt','Lidl France','IKEA','Carrefour Contact','Auchan Supermarché','Carrefour Express'];
const groceryWords=('ACTIVIA ALIMENTATION ARIEL BAGUETTE BANANES BEURRE BISCUITS BOUTEILLE BOISSON BONDUELLE BOULANGERIE BRIOCHE BRIDEL BURGER CANDIA CAROTTES CEREALES CHARCUTERIE CHIPS CHOCOLAT CITRON CLÉMENTINES COMPOTE CONFITURE COQUILLETTES COURGETTE CREPES CRISTALINE CROISSANT DANONE DENTIFRICE DESSERT EPICERIE EVIAN FARINE FRAIS FRAISE FROMAGE FRUIT FRUITS GATEAU HEINEKEN HERTA HUILE JAMBON KINDER LACTEL LEGUMES LESSIVE LIQUIDE GLUTEN MAGASIN MARQUE LUTTI LUCIEN MAGNUM MOUTARDE NESTLE NUTELLA OIGNON ORANGE PAQUET PASQUIER PATES PERRIER PLAT POMMES POULET POULETS PRESIDENT PRODUITS SALADE SAVON SAUCISSE SAUMON SHAMPOOING SPAGHETTI SUCRE SURGELES TOMATES VAISSELLE VIANDE VITTEL VOLVIC WHAOU YAOURT YOPLAIT').split(' ');
function textGap(a,b,limit){
 if(Math.abs(a.length-b.length)>limit)return limit+1;
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  const next=[i];for(let j=1;j<=b.length;j++)next.push(Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]===b[j-1]?0:1)));
  row=next
 }
 return row[b.length]
}
function readStore(lines){
 const head=lines.slice(0,35).filter(l=>!/\d\s*[,.]\s*\d\d\b|fidelit|site web|bienvenue sur|carte de|merci|www\./i.test(l));
 for(const l of head){
  const k=' '+norm(l)+' ';
  if(/\be ?leclerc\b/.test(k))return 'E.Leclerc';
  for(const name of storesFR)if(k.includes(' '+norm(name)+' '))return name
 }
 for(const s of head.slice(0,19)){
  for(const word of norm(s).split(' '))if(word.length>=7)for(const shop of storesFR)if(!shop.includes(' ')&&textGap(norm(shop),word,1)<=1)return shop
 }
 for(const line of head.slice(0,8)){
  let l=line.replace(/^[^\p{L}]+|[^\p{L}\d]+$/gu,'').trim();
  if(!/\p{L}{3}/u.test(l)||l.length>56||/^\d|\d{4}|%|@|[|\\{}$#]/.test(l)||/facture|ticket|telephone|\btel\b|siret|contact|heure|date|duplicata|merci|bienvenue|client|caisse|recu|^rue |^avenue |capital|code postal|\btva\b|\brcs\b|^www /.test(norm(l)))continue;
  if((l.match(/\p{L}/gu)||[]).length>.66*l.length)return l
 }
 return ''
}
function tidyLabel(s){
 const clean=s.replace(/^\s*\d{8,14}\s+/,'').replace(/^[^\p{L}\d]+/u,'').replace(/[^\p{L}\d%)]+$/u,'').replace(/\s+\|\s*.*$/,'').replace(/\s{2,}/g,' ').trim();
 return clean.slice(0,160)
}
function wordFix(word){
 if(word.length<5||word.length>17||!/^(\p{Lu}{2,}|[\p{Ll}]{1,3}\p{Lu}{3,})$/u.test(word))return word;
 const k=norm(word).toUpperCase();
 if(groceryWords.includes(k))return word.toUpperCase();
 let d=99,pick='',ties=false;
 for(const wrd of groceryWords){
  const gap=textGap(k,wrd,2);
  if(gap<d){d=gap;pick=wrd;ties=false}else if(gap===d)ties=true
 }
 // Deux glyphes incertains sur un mot long exigent un début ou une fin
 // communs d'au moins quatre lettres, sans autre choix aussi proche.
 const stable=k.length>=8&&k.length===pick.length&&(k.slice(-4)===pick.slice(-4)||k.slice(0,4)===pick.slice(0,4));
 return !ties&&(d===1||(d===2&&stable))?pick:word
}
function refineLabels(items){
 for(let item of items){
  item.name=item.name.split(' ').map(wordFix).join(' ');
 }
 // Deux variantes du même produit peuvent présenter une impression différente.
 // Ne partager que le premier mot si les deux mots suivants se correspondent.
 const names=items.map(i=>i.name.split(' '));
 for(let j=0;j<names.length;j++){
  const a=names[j];if(a.length<3||a[0].length<4||a[0].length>15||groceryWords.includes(a[0]))continue;
  const b=names.find(b=>b!==a&&groceryWords.includes(b[0])&&norm(a[1]+' '+a[2]).length>=8&&norm(a[1]+' '+a[2])===norm(b[1]+' '+b[2])&&textGap(norm(a[0]),norm(b[0]),3)<=3&&norm(a[0]).slice(-3)===norm(b[0]).slice(-3));
  if(b)items[j].name=[b[0],...a.slice(1)].join(' ').slice(0,160)
 }
}
// Tolérer les confusions d'OCR dans la colonne monétaire, y compris les codes de TVA.
function endingPrice(line){
 const s=line.normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[−–—]/g,'-').replace(/(\d)\s*[€]\s*(\d\d)\b/g,'$1,$2');
 const re=/(\d{1,7}|[oOilI])\s*([.,:°'’"/·])\s*([0-9oOilI]{2})\s*(-?)\s*(€|EUR(?:OS?)?|E[UIN]R?|F[UI]+R|ER|TTC|E)?\s*(-?)\s*(?:[a-fA-FR*])?\s*[-|!;,.'’“”#*+©®<>\\]*\s*$/i;
 let m=s.match(re);
 if(!m)return null;
 if(/\d{4}\s*[.,]\s*\d{2}/.test(m[0])&&/\d{3}\s+\d{3}/.test(s))return null;
 if(!m[5]&&/^\d{1,2}[/:]\d{2}/.test(m[0])&&(/heure|\bdate|caisse|ticket|le \d|^\d|ouvert|service/i.test(s)||!/[a-zA-Z]{3}/.test(s)))return null;
 const digits=v=>v.replace(/[oO]/g,'0').replace(/[iIl]/g,'1');
 let value=Number(digits(m[1]))*100+Number(digits(m[3]));
 if(!Number.isSafeInteger(value)||!/\d/.test(m[1]+m[3]))return null;
 const prefix=line.slice(0,m.index),negative=m[4]||m[6]||/[-−–—]$/.test(prefix);
 let label=prefix.replace(/[\s\p{P}\p{S}]+$/gu,'').trim();
 if(m[1].length===3&&/\b\d{1,3}[ .]$/.test(prefix)&&/total|montant|payer|regler|carte|^cb/i.test(prefix)){
  const g=prefix.match(/(\d{1,3})[ .]$/);value+=Number(g[1])*100000;label=prefix.slice(0,g.index).trim()
 }
 return {label,value:negative?-value:value,currency:!!m[5],loose:!/[.,]/.test(m[2])||/[oOiIl]/.test(m[1]+m[3])}
}
function isMeta(k){
 return /^(sous total|s total|total (ht|tva|remises?|economie|reduction|avantage|fidelite|points?|articles?\b(?! ttc)|bon|carte|gain|eligible|vign)|dont\b|tva\b|rendu|monnaie|sur votre|solde|base ht|montant ht|ht |montant rendu|cumul |economies|quantite |code tva|montant de la remise|votre cagnotte|avantages? |avoir fidelite|points |prix unitaire|nombre d articles|especes|recu|ticket|cheque|mode de paiement|reglement(?! cb)|siret|tel |date |epargne|acquis|totalise|a rendre|versement|code |ht$|montant de tva)/.test(k)||/\b(capital|sarl|societe|rcs|siret|sire\w?|sir[eé]n|eligible|eligibilite|sous total|cagnotte|economise|vignette|pourcentage|taux tva|reduction totale|sous tot)\b/.test(k)
}
function priceRank(k){
 if(/^(?:montant |total |net |reste |total net |total ttc )?a (?:payer|regler)|^net ttc|^total net\b|^net a payer|^total du\b|^montant (?:du|ttc|net|a payer)\b/.test(k))return 4;
 if(/^total ttc|^total eur|^total de vos achats|^total des achats|^tot ttc|^total a regler/.test(k))return 3;
 if(/^(?:total|montant|tot|net|total achat|total caisse|total articles ttc)(?: |$)/.test(k))return 2;
 if(/^(cb\b|carte bancaire|carte bleue|visa|mastercard|paiement cb|pay[e]? par carte|reglement cb)|\bsans contact\b/.test(k))return 1;
 return 0
}
function parseTicket(raw,db){
 const lines=raw.normalize('NFKC').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 let date='',items=[],total=0,quality=0,pending='',end=false,source='',warn=[],stated=0,weak=0,mode=0;
 const name=readStore(lines);
 for(let j=0;j<lines.length;j++){
  const l=lines[j],lineKey=norm(l);
  const dt=l.match(/\b(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]\s*(\d{4}|\d{2})\b/),d2=l.match(/\b(20\d{2})-(\d\d)-(\d\d)\b/);
  if(!date&&(dt||d2)){
   let v=d2?d2[0]:(dt[3].length===2?'20':'')+dt[3]+'-'+pad(+dt[2])+'-'+pad(+dt[1]);if(validDay(v))date=v
  }
  const count=lineKey.match(/(?:nbre?|n[o0]mbre|quantite)\s+(?:d\s*)?(?:articles?|produits?)(?:\s+vendu[se]*)?\s+(\d{1,3})\b|^(\d{1,3}) articles?(?: vendus?)?$/);
  if(count){if(items.length&&/vendu|nombre d articles/.test(lineKey))end=true;stated=Number(count[1]||count[2]);pending='';continue}
  if((/\brecapitulatif\b|taux tva|^code tva|^total tva/.test(lineKey)&&items.length))end=true;
  if(/^especes\b/.test(lineKey)&&!/\b0 00$/.test(lineKey))mode=1;
  if(dt||d2||!lineKey||isMeta(lineKey)){pending='';continue}
  const got=endingPrice(l);
  if(!got){
   if(l===name||/^\d+ (rue|avenue|boulevard)|^\d{5}|^ticket|^tel |^siret|^caisse|^date |^article|^libelle|^designation|^merci|^(?:\d+ )?(?:articles|produits)$|fidelite|bienvenue|^heure|^ref |^site |^rcs |^mode /.test(lineKey)){pending='';continue}
   if(/[a-zÀ-ÿ]/i.test(l)&&l.length<90)pending=l;
   continue
  }
  let {label,value:amount}=got;
  const quant=/^(?:(?:\d+[,.]?\d*)\s*(?:kg|g|l|ml|u|pcs|x)\b|\d+\s*[x×*]\s*\d)/i;
  if(pending&&(!label||quant.test(label)||priceRank(norm(pending))&&!/[a-zA-Z]/.test(label)))label=pending+' '+label;
  pending='';
  const key=norm(label).replace(/\bt[0o]ta[1li]\b/g,'total').replace(/^m[o0]ntant (?:qu|0u|ou)\b/,'montant du');
  if(isMeta(key))continue;
  const rank=priceRank(key);
  if(rank){
   if(amount!==0&&rank>=quality){if(rank===quality&&total!==Math.abs(amount))warn.push('Plusieurs totaux figurent sur ce ticket.');total=Math.abs(amount);quality=rank;source=label}
   end=true;continue
  }
  if(end||!key||!/[\p{Letter}]{2}/u.test(label)||!amount||/^carte /.test(key))continue;
  if(/remise|reduction|promo |bon d achat|ristourne|rabais|coupon|reduc\b|immediate|rem imm/.test(key))amount=-Math.abs(amount);
  label=tidyLabel(label);if(!label)continue;
  if(got.loose)weak++;
  items.push({name:label,amount,cat:12})
 }
 refineLabels(items);
 for(let i=0;i<items.length;i++){
  const item=items[i];item.cat=item.amount<0&&i?items[i-1].cat:guess(item.name,db,true)
 }
 const found=items.filter(i=>i.amount>0).length;
 if(stated&&found!==stated)warn.push('Le ticket indique '+stated+' articles. Vérifie les '+found+' lignes d’achat et les quantités.');
 return {name,date,items,total,quality,source,warn,stated,weak,mode}
}
function receiptScore(raw,db){
 const p=parseTicket(raw,db),match=p.total>0&&p.items.length&&sum(p.items)===p.total;
 const count=p.items.filter(i=>i.amount>0).length;
 return p.quality*13+(match?230:0)+(p.date?9:0)+(p.name?6:0)+Math.min(80,p.items.length*5)+(p.stated?(count===p.stated?35:-5):0)+Math.min(24,p.items.filter(i=>i.cat!==12).length*2)-p.weak
}
function combineParts(texts){
 let result=[],trimmed=0;
 for(const part of texts){
  let lines=part.split(/\n/).map(l=>l.trim()).filter(Boolean),n=0;
  for(let size=Math.min(16,result.length,lines.length);size>=2;size--){
   const a=result.slice(-size).map(norm),b=lines.slice(0,size).map(norm);
   if(a.join('|')===b.join('|')&&new Set(a).size>=2){n=size;break}
  }
  trimmed+=n;result=result.concat(lines.slice(n))
 }
 return {raw:result.join('\n'),trimmed}
}

