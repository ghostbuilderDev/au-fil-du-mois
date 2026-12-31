'use strict';
// Parsing du ticket en centimes. Le montant payé reste indépendant de la somme des produits.
function parseTicket(raw,db){
 const lines=raw.normalize('NFKC').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 let date='',items=[],total=0,quality=0,pending='',possible='',end=false,source='',warn=[];
 const shopRx=/\b(leclerc|e leclerc|intermarche|super u|hyper u|systeme u|auchan|lidl|aldi|carrefour|casino|monoprix|picard|franprix|netto|marche des halles|biocoop|grand frais|u express|leroy merlin|decathlon|action|pharmacie|boulangerie|boulanger|bricomarche|la mie caline|supermarche)\b/;
 const price=/([-−–]?\s*(?:(?:\d{1,3}[ .]\d{3})|\d{1,7})\s*[,.]\s*[0-9oOiIl]{2})\s*(?:€|EUR(?:OS?)?)?\s*[-−–]?\s*(?:[a-fA-F]|\*|TTC)?\s*$/i;
 let name=lines.slice(0,12).find(s=>shopRx.test(norm(s))&&!price.test(s)&&!/merci|fidelite|carte |bienvenue/.test(norm(s)))||
 lines.slice(0,6).find(s=>/[\p{Letter}]{3}/u.test(s)&&!price.test(s)&&!/facture|ticket|telephone|tel |siret|contact|heure|date|duplicata|merci|bienvenue|client|caisse|recu|www|^rue |^avenue /.test(norm(s)))||'';
 for(let j=0;j<lines.length;j++){
  const l=lines[j].replace(/[−–]/g,'-'),lineKey=norm(l);
  const dt=l.match(/\b(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})\b/),d2=l.match(/\b(20\d{2})-(\d\d)-(\d\d)\b/);
  if(!date&&(dt||d2)){
   let v=d2?d2[0]:(dt[3].length===2?'20':'')+dt[3]+'-'+pad(+dt[2])+'-'+pad(+dt[1]);if(validDay(v))date=v;
  }
  if(/^(sous total|s total|s total ht|total (ht|tva|remises?|economie|reduction|avantage|fidelite|points?|articles?|bon|carte|gain)|dont |tva|rendu|monnaie|sur votre|solde|base ht|montant ht|ht |montant rendu|cumul |economies|quantite |code tva|montant de la remise|votre cagnotte|avantages? |avoir fidelite|points |prix unitaire|nombre d articles)/.test(lineKey)){pending='';continue}
  let m=l.match(price),label=m?l.slice(0,m.index).replace(/[. :*·=€]+$/g,'').trim():l;
  if(!m){
   if(dt||d2||l===name||!lineKey||/^\d+ (rue|avenue|boulevard)|^\d{5}|^ticket|^tel |^siret|^caisse|^date |^article|^libelle|^designation|^merci|^(?:\d+ )?(?:articles|produits)$|fidelite|bienvenue|^heure|^ref |^site |^rcs |^mode /.test(lineKey)){pending='';continue}
   if(/[a-zÀ-ÿ]/i.test(l)&&l.length<90)pending=l;
   continue
  }
  let rawPrice=m[1].replace(/\s/g,'').replace(/[oO]/g,'0').replace(/[iIl]/g,'1').replace(/\.(?=\d{3}[.,])/,'');
  let amount=cents(rawPrice);if(!Number.isFinite(amount))continue;
  if(/-\s*[A-F]?\s*$/i.test(l))amount=-Math.abs(amount);
  const quant=/^(?:(?:\d+[,.]?\d*)\s*(?:kg|g|l|ml|u|pcs|x)\b|\d+\s*[x×*]\s*\d)/i;
  if(pending&&(!label||quant.test(label)||/^(total|net a payer)/.test(norm(pending))&&!/[a-zA-Z]/.test(label)))label=pending+' '+label;
  pending='';
  let key=norm(label).replace(/\bt[0o]ta[1li]\b/g,'total');
  const rank=/^(?:montant |total |net |reste |total net |total ttc )?a (?:payer|regler)|^net ttc|^total net\b|^net a payer|^total du\b/.test(key)?4:/^total ttc|^montant ttc|^total eur|^total de vos achats|^total des achats|^tot ttc|^total a regler/.test(key)?3:/^(?:total|montant|tot|montant du|net|total achat|total caisse|total articles ttc)(?: |$)/.test(key)?2:/^(cb |cb$|carte bancaire|carte bleue|visa|mastercard|paiement cb|pay[e]? par carte|reglement cb)/.test(key)?1:0;
  if(rank){
   if(amount>0&&rank>=quality){if(rank===quality&&total!==amount)warn.push('Plusieurs totaux figurent sur ce ticket.');total=amount;quality=rank;source=label}
   end=true;continue
  }
  if(end||/^(especes|recu|ticket|cheque|mode de paiement|paiement|reglement|carte|siret|tel |date |epargne|acquis|totalise|a rendre|rendu|versement|code |ht$|montant ht|montant de tva)/.test(key))continue;
  if(!label||!key||!/[\p{Letter}]/u.test(label)||!amount)continue;
  if(/remise|reduction|promo |bon d achat|ristourne|rabais|coupon|reduc\b|immediate|rem imm/.test(key))amount=-Math.abs(amount);
  label=label.replace(/^\d{8,14}\s+/,'').replace(/\s{2,}/g,' ').trim().slice(0,160);
  if(!label)continue;
  let cat=amount<0&&items.length?items.at(-1).cat:guess(label,db,true);
  items.push({name:label,amount,cat});
 }
 if(!name&&lines[0]&&!price.test(lines[0])&&/[A-Za-z]/.test(lines[0]))name=lines[0];
 return {name:name.trim().slice(0,160),date,items,total,quality,source,warn}
}
function receiptScore(raw,db){
 const p=parseTicket(raw,db),match=p.total>0&&p.items.length&&sum(p.items)===p.total;
 return p.quality*17+(match?180:0)+(p.date?8:0)+Math.min(50,p.items.length*4)+(p.name?3:0)+Math.min(15,p.items.filter(i=>i.cat!==12).length*2)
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

