'use strict';
function toolsMenu(){toolSheet()}
function updateTips(){smartAlerts()}
function caps(){
 const m=activeMonth,limit=db.caps?.[m]||{},tx=ofMonth(db,m);
 show('Enveloppes · '+fmtM(m),'<div class="stack"><small>Montants facultatifs. Chaque achat actualise son enveloppe et une alerte apparaît à partir de 80 %. Ces plafonds ne sont pas déduits une deuxième fois du budget.</small>'+
 categories.map((v,k)=>{
 const spent=sum(flatten(tx).filter(i=>i.cat===k));
 return '<div class="row capInput"><div><b>'+v+'</b><small class="'+(limit[k]&&spent>limit[k]?'negative':'')+'">'+money(spent)+' dépensés</small></div><input inputmode="decimal" aria-label="Plafond '+v+'" placeholder="Libre" value="'+(limit[k]?val(limit[k]):'')+'" id="cap'+k+'"></div>'
 }).join('')+tickBox('carryCaps','Reprendre ces enveloppes les 11 mois suivants, sans remplacer les montants déjà définis.')+'</div>',btn('saveCaps','Enregistrer les plafonds','tick','btn full'))
}
async function saveCaps(){
 const s={};for(const k of categories.keys()){
  const raw=$('#cap'+k).value.trim(),v=cents(raw);
  if(raw&&!(v>0))return alert('Vérifie le plafond pour '+categories[k]+'.');if(raw)s[k]=v
 }
 const values={...db.caps,[activeMonth]:s};
 if($('#carryCaps').checked)for(let i=1;i<12;i++){
  const m=addM(activeMonth,i);if(m<='2199-12')values[m]={...s,...values[m]}
 }
 if(await commit({...db,caps:values})){modal.close();render();notice('Enveloppes enregistrées')}
}
function goals(){
 const list=db.goals||[];
 show('Mon épargne','<div class="stack"><small>Indique ce que tu as déjà mis de côté. Cette vue suit tes objectifs sans créer de dépense ni modifier le plafond.</small>'+
 list.map(x=>'<div class="panel"><div class="row"><b class="ellips">'+esc(x.name)+'</b>'+iconbtn('goal:'+x.id,'Modifier','edit')+'</div><div class="track"><span style="width:'+(masked?0:Math.min(100,x.saved*100/x.target))+'%"></span></div><div class="row"><span>'+money(x.saved)+' sur '+money(x.target)+'</span><b>'+money(Math.max(x.target-x.saved,0))+' à mettre de côté</b></div>'+goalRate(x)+btn('contribute:'+x.id,'Ajouter un versement','plus')+'</div>').join('')+btn('goal','Nouvel objectif','plus','btn full')+'</div>')
}
function goal(id){
 const g=db.goals?.find(x=>x.id===id);
 show('Objectif d’épargne','<div class="stack">'+input('goalName','Projet',g?.name||'','placeholder="Imprévus, vacances…" maxlength="120"')+input('goalTarget','Somme souhaitée (€)',g?val(g.target):'','inputmode="decimal"')+input('goalSaved','Déjà de côté (€)',g?val(g.saved):'0','inputmode="decimal"')+input('goalUntil','Mois cible (facultatif)',g?.until||'','type="month"')+(g?btn('delGoal:'+id,'Retirer cet objectif','trash','text negative'):'')+'</div>',btn('goals','Retour')+btn('storeGoal:'+(id||''),'Enregistrer','tick','btn'))
}
async function storeGoal(id){
 const name=$('#goalName').value.trim(),target=cents($('#goalTarget').value),saved=cents($('#goalSaved').value);
 if(!name||!(target>0)||!(saved>=0))return alert('Vérifie les montants et le nom du projet.');
 const goals=(db.goals||[]).filter(g=>g.id!==id);goals.push({name,id:id||uid(),target,saved,until:$('#goalUntil').value||undefined});if(await commit({...db,goals}))showGoals()
}
function showGoals(){render();goals()}
function recurring(db){
 const map=new Map();
 for(const t of db.tx.filter(x=>!x.kind&&x.name&&x.date>=shift(today(),-150)).sort(sortDate)){
  const k=norm(t.name);if(!map.has(k))map.set(k,[]);map.get(k).push(t)
 }
 const out=[];
 for(const a of map.values()){
  const t=a[0],prev=a.find(v=>Math.abs((day(t.date)-day(v.date))/86400000-30.5)<5);
  if(!prev||!t.name||/^(ticket|autre|a classer|courses|alimentation)$/.test(norm(t.name)))continue;
  const isCharge=t.mode===2||[8,9].includes(t.cat)||t.bill;
  if(!isCharge&&!(Math.abs(t.amount-prev.amount)<=30&&a.length>=3&&!t.items.length))continue;
  out.push({t,prev})
 }
 return out
}
function recur(){
 const list=recurring(db),future=stats(db,activeMonth).pending;
 show('Paiements réguliers','<div class="stack"><small>Hypothèses basées sur tes opérations des cinq derniers mois. Elles nécessitent une confirmation. Seules les charges que tu as prévues sont réservées.</small><h3>Échéances de '+fmtM(activeMonth)+'</h3>'+
 (future.length?future.map(b=>'<div class="row"><span class="ellips">'+esc(b.name)+' · '+fmt(b.date)+'</span><b class="money">'+money(b.amount)+'</b></div>').join(''):'<small>Aucune charge à régler saisie.</small>')+btn('plan','Gérer mes charges','edit','btn soft')+
 '<h3>Récurrences possibles</h3>'+(list.length?list.map(({t,prev})=>'<div class="panel"><div class="row"><strong class="ellips">'+esc(t.name)+'</strong><b>'+money(t.amount)+'</b></div><small>'+fmt(prev.date)+' · '+money(prev.amount)+' puis '+fmt(t.date)+' · '+money(t.amount)+'</small>'+
 (t.amount>prev.amount?'<small class="negative">Hausse de '+money(t.amount-prev.amount)+'</small>':'')+btn('repeat:'+t.id,'Prévoir la prochaine échéance','plus')+'</div>').join(''):'<small>Pas assez d’échéances comparables pour l’instant.</small>')+'</div>')
}
function repeat(t){
 const m=addM(month(t.date),1);
 if(db.bills.some(b=>month(b.date)===m&&norm(t.name)===norm(b.name)))return alert('Cette charge est déjà prévue pour ce mois.');
 setPeriod(m);bill();if($('#billAccount'))$('#billAccount').value=accOf(t);$('#billName').value=t.name;$('#billAmount').value=val(t.amount);
 $('#billDate').value=[m+t.date.slice(7),monthEnd(m)].sort()[0];$('#billCat').value=t.cat;render()
}
function priceUnit(i){
 let s=i.name.toLowerCase().replace(/(\d),(\d)/g,'$1.$2').replace(/×/g,'x');
 let u='ligne',qty=1;
 const m=s.match(/\b(?:(\d{1,2})\s*x\s*)?(\d+(?:\.\d+)?)\s*(kg|g|l|ml|cl)\b/);
 const n=s.match(/(?:^|\s)(\d+)\s*x\s*(\d+[.]\d\d)?(?:\s|$)/);
 if(m){
  qty=Number(m[1]||1)*Number(m[2])*({kg:1,g:.001,l:1,cl:.01,ml:.001})[m[3]];
  u=['kg','g'].includes(m[3])?'kg':'L';s=s.replace(m[0],' ');
  if(qty<=0||qty>1000)return null
 }else if(n&&Number(n[1])>0){qty=Number(n[1]);s=s.replace(n[0],' ');u='unité'}
 const key=norm(s);if(key.length<2||/^reste du ticket|^remise|^reduc|^promo/.test(key))return null;
 return {key:key+'|'+u,title:key,unit:u,qty,price:Math.round(i.amount/qty)}
}
function priceHistory(){
 const map=new Map();
 for(const t of [...db.tx].sort(sortDate)){
  if(t.kind!==0)continue;
  for(let n=0;n<t.items.length;n++){
   const i=t.items[n];if(i.amount<=0)continue;
   const next=t.items[n+1],discount=next?.amount<0&&next.cat===i.cat?next.amount:0;
   const unit=priceUnit({...i,amount:i.amount+discount});if(!unit||unit.price<=0)continue;
   if(!map.has(unit.key))map.set(unit.key,[]);map.get(unit.key).push({...unit,t,raw:i.name})
  }
 }
 return [...map.values()].sort((a,b)=>b.length-a.length||a[0].title.localeCompare(b[0].title))
}
function prices(){
 const list=priceHistory();
 show('Mes prix en magasin','<div class="stack"><small>Les libellés identiques sont regroupés. Si le format est indiqué, le prix est ramené au kilo, au litre ou à l’unité. Sinon, le prix est celui de la ligne entière. Vérifie les lots et les remises.</small><input type="search" aria-label="Nom de produit" id="searchPrice" placeholder="Rechercher un produit"><div id="pRows" class="stack"></div></div>');
 function refreshPrices(){
  let match=list.filter(a=>a[0].title.includes(norm($('#searchPrice').value)));
  $('#pRows').innerHTML=match.map(a=>{
   const last=a[0],old=a[1],low=a.reduce((r,x)=>x.price<r.price?x:r),diff=old?last.price-old.price:0;
   return '<div class="panel"><div class="row"><b class="ellips">'+esc(cap(last.title))+'</b><b class="money">'+money(last.price)+' / '+last.unit+'</b></div><small>'+esc(last.t.name)+' · '+fmt(last.t.date)+'</small>'+
    (old?'<small class="'+(diff>0?'negative':'positive')+'">'+(diff>0?'+':'')+money(diff)+' par '+last.unit+' depuis le relevé précédent</small><small>Prix le plus bas · '+money(low.price)+' chez '+esc(low.t.name)+'</small>':'')+
    (last.price>low.price&&last.unit!=='ligne'?'<small>Écart indicatif sur la dernière quantité · '+money(Math.round((last.price-low.price)*last.qty))+'</small>':'')+
    '<details><summary>'+countLabel(a.length,'relevé')+'</summary>'+a.map(v=>'<div class="row"><span class="ellips">'+esc(v.t.name)+' · '+fmt(v.t.date,{day:'2-digit',month:'2-digit',year:'2-digit'})+'</span><b class="money">'+money(v.price)+'</b></div><small>'+esc(v.raw)+'</small>').join('')+'</details></div>'
  }).join('')||'<small>Aucun produit correspondant. Ajoute des tickets détaillés pour comparer les prix.</small>'
 }
 $('#searchPrice').oninput=refreshPrices;refreshPrices()
}

function quickParse(s){
 let phrase=s.trim().replace(/(\d+)\s*(?:euros?|€)\s*(\d{1,2})(?:\s*centimes?)?\b/i,(_,x,y)=>x+','+y.padStart(2,'0')+' €');
 let m=phrase.match(/\b(\d{1,7}(?:[.,]\d\d?)?)\s*(?:euros?\b|€)/i)||phrase.match(/\b(\d{1,7}(?:[.,]\d\d?)?)\b/i);
 if(!m||!(cents(m[1])>0))return null;
 const n=norm(phrase),kind=/rembours/.test(n)?2:/salaire|revenu|encaisse/.test(n)?1:0;
 const name=phrase.replace(m[0],' ').replace(/\b(par carte|en (?:liquide|espèces|especes)|hier|aujourd.hui|pour|chez|euros?|de|remboursement|j.ai payé|j.ai dépensé)\b/gi,' ').replace(/ +/g,' ').trim().slice(0,160);
 return {amount:cents(m[1]),kind,name:cap(name),date:/\bhier\b/.test(n)?shift(today(),-1):today(),cat:guess(name,db),reason:motifs.findIndex(x=>n.includes(norm(x)))>0?motifs.findIndex(x=>n.includes(norm(x))):0,mode:/liquide|especes/.test(n)?1:0}
}
let activeVoice;
function quick(){
 show('Dicter ou écrire','<div class="stack"><small>Exemple · « Boulangerie 4 euros 50 en espèces ». Tu peux utiliser le micro de ton clavier Android ou saisir le montant en chiffres.</small><textarea id="sentence" aria-label="Phrase dictée" placeholder="Boulangerie 4,50 € en espèces"></textarea><small id="voiceInfo"></small>'+btn('speak','Démarrer la dictée','','btn soft')+'</div>',btn('parseQuick','Vérifier mon achat','tick','btn full'));$('#sentence').focus()
}
function speak(){
 const R=window.SpeechRecognition||window.webkitSpeechRecognition,hint=$('#voiceInfo'),field=$('#sentence');
 if(!R){hint.textContent='Utilise le micro du clavier.';field.focus();return}
 if(!('processLocally' in R.prototype)&&!confirm('La dictée de ce navigateur peut transmettre ta voix au fournisseur de reconnaissance vocale. Continuer ?'))return;
 activeVoice?.abort();const r=activeVoice=new R();r.lang='fr-FR';if('processLocally' in r)r.processLocally=true;
 r.onresult=e=>{field.value=e.results[0][0].transcript;hint.textContent='Vérifie le texte puis touche le bouton de validation.'};
 r.onerror=()=>{hint.textContent='Dictée indisponible. Utilise le micro du clavier Android.';field.focus()};
 r.onend=()=>{if(hint.textContent==='Écoute en cours…')hint.textContent='Écoute terminée.'};
 try{r.start();hint.textContent='Écoute en cours…'}catch{hint.textContent='Utilise le micro du clavier Android.'}
}
modal.addEventListener('close',()=>activeVoice?.abort());
function answerQuestion(text){
 const q=norm(text),now=today(),m=month(now),ago=/mois (dernier|precedent)/.test(q),mo=ago?addM(m,-1):m;
 let from=mo+'-01',to=ago?monthEnd(mo):now,label=fmtM(mo);
 if(/cette annee|cette an|cette annee/.test(q)){from=now.slice(0,4)+'-01-01';label='Cette année'}
 if(/7 jours|semaine/.test(q)){from=shift(now,-6);to=now;label='7 derniers jours'}
 if(/aujourd hui|hier/.test(q)){from=to=q.includes('hier')?shift(now,-1):now;label=fmtD(from)}
 const tx=db.tx.filter(t=>t.date>=from&&t.date<=to),s=stats(db,mo);
 if(/par jour|chaque jour|depenser aujourd hui/.test(q)){
  const r=dailyRoom(db,mo);return !r?'Définis le plafond du mois en cours pour obtenir un repère quotidien.':r.left<0?'Le plafond est dépassé de '+money(-r.left)+', charges prévues comprises.':money(r.perDay)+' par jour sur '+countLabel(r.days,'jour')+', aujourd’hui inclus et charges prévues déduites.'
 }
 if(/echeance|factures? a payer|charges? a (regler|venir)/.test(q))return fmtM(mo)+' · '+money(s.future)+' de charges et '+money(s.expected)+' de revenus à confirmer.';
 if(/rembours/.test(q))return label+' · '+money(sum(tx.filter(t=>t.kind===2)))+' de remboursements saisis.';
 if(/solde/.test(q))return listAccounts(db).length?'Aujourd’hui · '+money(sum(listAccounts(db),a=>accountAt(db,a)))+' sur les comptes suivis, selon tes saisies.':'Ajoute un premier compte dans Budget pour suivre ton solde.';
 if(/reste|disponible/.test(q))return s.limit?fmtM(mo)+' · '+money(s.left)+' disponibles après les charges prévues.':'Définis le plafond du mois pour connaître le reste.';
 if(/revenu|salaire|rentrees/.test(q))return label+' · '+money(sum(tx.filter(t=>t.kind===1)))+' de revenus saisis.';
 if(/plus gros|premier poste|le plus|ou va/.test(q)){const top=breakdown(tx)[0];return top?label+' · '+top.label+' en tête, avec '+money(top.amount)+'.':'Aucun achat enregistré.'}
 if(/petit|moins de 10/.test(q)){const x=tx.filter(t=>!t.kind&&t.amount<1000);return label+' · '+countLabel(x.length,'achat')+' de moins de 10 €, soit '+money(sum(x))+'.'}
 let term=q.replace(/\b(aujourd hui|les 7 derniers jours|7 jours|cette semaine|cette annee|ce mois ci|ce mois|le mois dernier|mois dernier|du mois|mois precedent|hier|combien|j ai|ai je|depense|depenses|depensee|depenses|paye|total|quel|est|ma|mon|pour|le|la|les|de|du|a|chez|en|sur|d|l|mes|aux|des|achats|argent|budget|mes)\b/g,' ').replace(/ +/g,' ').trim();
 if(['courses','alimentaire','nourriture'].includes(term))term='alimentation';
 if(!term)return label+' · '+money(sum(tx,net))+' de dépenses nettes.';
 const items=flatten(tx).filter(i=>norm([i.name,i.t.name,motifs[i.t.reason],categories[i.cat],i.t.note].join(' ')).includes(term));
 if(!items.length)return 'Aucun résultat pour « '+term+' ». Essaie un produit, un magasin ou une catégorie.';
 return label+' · '+money(sum(items))+' pour « '+term+' » sur '+countLabel(new Set(items.map(i=>i.t.id)).size,'opération')+'.'
}
function assistantLocal(){
 const suggestions=['Combien pour les courses ce mois ?','Où va mon argent ?','Petits achats sur 7 jours','Combien me reste-t-il ?','Combien puis-je dépenser par jour ?','Mes prochaines échéances ?'];
 show('Mes questions','<div class="stack"><small>Réponses calculées dans ton carnet à partir des mots de ta question. Essaie un magasin, un article, un motif ou un poste.</small><input type="search" aria-label="Question" id="question" placeholder="Combien chez Lidl ce mois ?">'+btn('answer','Calculer','bilan','btn')+'<div class="note" role="status" id="answer" hidden></div>'+suggestions.map((q,i)=>btn('ask:'+i,q,'','btn soft slim')).join('')+'</div>');
 $('#question').onkeydown=e=>{if(e.key==='Enter')respond()}
}
function respond(){
 const q=$('#question').value.trim();if(!q)return;
 $('#answer').textContent=answerQuestion(q);$('#answer').hidden=false
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-go]');if(!b||locked)return;
 const [k,v]=b.dataset.go.split(':');
 switch(k){
 case 'options':toolsMenu();break;
 case 'assist':assistantLocal();break;
 case 'ask':$('#question').value=b.textContent;respond();break;
 case 'answer':respond();break;
 case 'quick':quick();break;
 case 'speak':speak();break;
 case 'parseQuick':{const d=quickParse($('#sentence').value);if(!d)return alert('Indique le montant en chiffres, par exemple 4,50 €.');activeVoice?.abort();start(d);break}
 case 'recur':recur();break;
 case 'repeat':repeat(db.tx.find(x=>x.id===v));break;
 case 'goals':goals();break;
 case 'goal':goal(v);break;
 case 'storeGoal':await storeGoal(v);break;
 case 'delGoal':if(confirm('Retirer cet objectif ?')&&await commit({...db,goals:db.goals.filter(x=>x.id!==v)}))showGoals();break;
 case 'caps':caps();break;
 case 'saveCaps':await saveCaps();break;
 case 'prices':prices();break;
 }
});
updateTips()


function projection(){
 const m=activeMonth,d=day(today()).getDate(),days=day(monthEnd(m)).getDate(),data=stats(db,m);
 let variable=data.tx.filter(t=>!t.bill&&t.mode!==2&&![8,9].includes(t.cat)&&t.kind!==1);
 if(m!==month(today())||d<7||new Set(variable.map(t=>t.date)).size<4||days===d)return '';
 const remaining=Math.round(Math.max(0,sum(variable,net))*(days-d)/d);
 return '<div class="panel section"><b>Projection de fin de mois · '+money(data.spent+data.future+remaining)+'</b><small>Estimation à partir des dépenses saisies, des charges à régler et de '+money(remaining)+' de dépenses variables supplémentaires au rythme actuel.</small></div>'
}
function csvRows(text){
 const raw=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n'),sep=raw.split('\n')[0].includes(';')?';':',';
 const result=[];let cell='',line=[],quote=false;
 for(let i=0;i<raw.length;i++){
  const char=raw[i];
  if(char==='"'){if(quote&&raw[i+1]==='"'){cell+='"';i++}else quote=!quote}
  else if(!quote&&(char===sep||char==='\n')){line.push(cell.trim());cell='';if(char==='\n'){result.push(line);line=[]}}
  else cell+=char
 }
 line.push(cell.trim());if(line.some(Boolean))result.push(line);
 if(quote)throw Error('Guillemets incomplets dans le fichier.');
 return result
}
function bankData(raw,account){
 const rows=csvRows(raw),cols=rows.shift()?.map(norm)||[];
 const idx=pattern=>cols.findIndex(c=>pattern.test(c));
 const when=idx(/^date$|^date (operation|de l operation|comptable|d operation)$/),title=idx(/^(libelle|libelle operation|libelle de l operation|description|intitule|beneficiaire|operation)$/),amount=idx(/^montant( eur| en euro| en euros)?$/),debit=idx(/^debit/),credit=idx(/^credit/);
 if(when<0||title<0||(amount<0&&debit<0&&credit<0)||cols.includes('article'))throw Error('Prévois une première ligne Date, Libellé et Montant signé, ou Débit et Crédit.');
 const tx=[];let ignored=0;
 const signed=s=>cents((s||'').replace(/EUR|\+/gi,'').replace(/\.(?=\d\d\d,)/,''));
 for(const row of rows){
  if(!row.some(Boolean))continue;
  const name=row[title]?.trim().slice(0,160);
  const a=amount>=0?signed(row[amount]):row[debit]&&signed(row[debit])?-Math.abs(signed(row[debit])):Math.abs(signed(row[credit]));
  const date=(row[when]||'').replace(/^(\d\d)[/.-](\d\d)[/.-](\d{4})$/,'$3-$2-$1');
  if(!name||!a||!validDay(date)||date>today()){ignored++;continue}
  const t={...blank(a<0?0:1),name,amount:Math.abs(a),date,cat:guess(name,db),mode:/prelevement|prlv/.test(norm(name))?2:0};
  if(account)t.account=account;
  const duplicate=[...db.tx,...tx.map(i=>i.t)].some(i=>accOf(i)===accOf(t)&&i.kind===t.kind&&i.amount===t.amount&&Math.abs(day(t.date)-day(i.date))<=3*86400000);
  const transfer=/\b(virement|vir|retrait|transfert|epargne|remboursement|debit differe)\b/.test(norm(name));
  tx.push({t,duplicate,transfer})
 }
 return {tx,ignored}
}
let bankReview=[];
function fileCSV(){
 show('Importer un relevé','<div class="stack"><div class="note">Import local facultatif, sans connexion à la banque. Utilise un CSV en euros avec une opération par ligne. Le premier champ peut contenir la date au format JJ/MM/AAAA.</div><small>Colonnes attendues · Date, Libellé, Montant (négatif pour un achat), ou Date, Libellé, Débit, Crédit. Les virements, retraits et doublons probables sont décochés par défaut.</small>'+accountSelect('bankAccount','Compte destinataire')+'<label class="button nativeInput">Choisir mon CSV<input type="file" id="csvLocal" accept=".csv,text/csv"></label><small>Pour rétablir un ancien carnet, utilise la restauration JSON dans les réglages.</small></div>');
 $('#csvLocal').onchange=async e=>{
  const f=e.target.files[0],source=$('#bankAccount')?.value;if(!f)return;
  try{
   if(f.size>1500000)throw Error('Choisis un relevé plus court.');
   const bytes=await f.arrayBuffer();let raw;try{raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{raw=new TextDecoder('windows-1252').decode(bytes)}
   if(!modal.open||!$('#csvLocal')||demo||locked)return;const {tx,ignored}=bankData(raw,source);if(!tx.length||tx.length>500)throw Error('Choisis un relevé de 1 à 500 opérations reconnues.');
   bankReview=tx;
   show('Vérifier le relevé','<div class="stack"><small>'+countLabel(ignored,'ligne ignorée','lignes ignorées')+'. Contrôle les opérations avant de les inclure. Pour un remboursement, change le type après import dans le journal.</small>'+
    tx.map(({t,duplicate,transfer},i)=>'<label class="review"><input type="checkbox" class="bankcheck" value="'+i+'" '+(duplicate||transfer?'':'checked')+'><span>'+esc(t.name)+'<small>'+fmtD(t.date)+' · '+(t.kind?'+':'−')+money(t.amount)+(duplicate?' · doublon possible':'')+(transfer?' · à contrôler':'')+'</small></span></label>').join('')+'</div>',btn('importChecked','Ajouter la sélection','tick','btn full'))
  }catch(e){alert(e.message)}
 }
}
document.addEventListener('click',async e=>{
 if(locked||demo)return;const k=e.target.closest('[data-go]')?.dataset.go;
 if(k==='bankCSV')fileCSV();
 if(k==='importChecked'){
  const items=Array.from(document.querySelectorAll('.bankcheck:checked'),i=>bankReview[+i.value].t);
  if(!items.length)return alert('Choisis les lignes à ajouter.');
  const before=db;if(confirm('Ajouter '+items.length+' opérations à ton carnet ?')&&await commit({...db,tx:[...items,...db.tx]})){bankReview=[];modal.close();render();undoable(before,'Import terminé')}
 }
});
modal.addEventListener('close',()=>{bankReview=[]});


document.addEventListener('click',dailyAction);
