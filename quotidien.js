'use strict';
// Aucune écriture n'est créée au passage d'un mois ni à l'ouverture du carnet.
const baseAccount='principal';
const accOf=x=>x.account||baseAccount;
const listAccounts=data=>data.accounts||[];
const flows=data=>data.moves||[];
const cashFlow=t=>t.kind?t.amount:-t.amount;
const dueOrder=(a,b)=>a.date.localeCompare(b.date)||a.name.localeCompare(b.name);
const digitsAttr='inputmode="decimal" autocomplete="off"';
const isPaid=(b,data=db)=>data.tx.some(t=>t.bill===b.id);
function validAdditions(x,id,num,label){
 if(!Courses.valid(x.shopping))return false;
 const ac=listAccounts(x),moves=flows(x);
 if(x.accounts!==undefined&&!Array.isArray(x.accounts)||x.moves!==undefined&&!Array.isArray(x.moves))return false;
 if(!ac.every(a=>a&&id(a.id)&&label(a.name)&&validDay(a.date)&&(a.opening===0||num(a.opening,true))))return false;
 const ids=new Set(ac.map(a=>a.id));
 if((ac.length&&ac[0].id!==baseAccount)||ids.size!==ac.length)return false;
 const validRef=o=>o&&(o.account===undefined||ids.has(o.account));
 if(!x.bills.every(b=>validRef(b)&&(b.income===undefined||typeof b.income==='boolean')&&(b.series===undefined||id(b.series))))return false;
 if(!x.tx.every(t=>validRef(t)&&(t.favorite===undefined||typeof t.favorite==='boolean')))return false;
 if(!moves.every(m=>m&&id(m.id)&&ids.has(m.from)&&ids.has(m.to)&&m.from!==m.to&&num(m.amount)&&validDay(m.date)&&typeof m.note==='string'&&m.note.length<=160))return false;
 const objects=[...x.tx,...x.bills,...moves];
 return new Set(objects.map(o=>o.id)).size===objects.length
}
function dailyRoom(data,m,d=today(),cost=0){
 const s=stats(data,m),days=Number(monthEnd(m).slice(-2))-(month(d)===m?Number(d.slice(-2))-1:0);
 if(!s.limit||m<month(d))return null;
 const left=s.left-cost;
 return {left,days,perDay:Math.floor(Math.max(0,left)/days)}
}
function remainStrip(m){
 const r=dailyRoom(db,m);if(!r)return '';
 return `<button class="allowance ${r.left<0?'minus':''}" data-go="whatif">
 <span><b>${r.left<0?'Plafond dépassé':money(r.perDay)+' par jour'}</b><small>${r.left<0?'Charges prévues comprises':'Sur '+countLabel(r.days,'jour')+(m===month(today())?', aujourd’hui inclus':'')}</small></span><span class="inline">Simuler ${ico('next')}</span></button>`
}
function envelope(data,m,k){
 const top=data.caps?.[m]?.[k];if(!top)return null;
 const s=stats(data,m),used=sum(flatten(s.tx).filter(i=>i.cat===k)),reserved=sum(s.pending.filter(b=>b.cat===k));
 return {top,used,reserved,left:top-used-reserved}
}
function simulator(){
 const m=activeMonth;
 show('Simuler un achat',`<div class="stack"><div><small>${fmtM(m)} · Aucun achat enregistré</small></div>
 ${input('trialCost','Prix envisagé (€)','','inputmode="decimal" class="amount" placeholder="0,00"')}
 ${sel('trialCat','Catégorie',categories,12)}
 <div class="stack" id="trialResult" aria-live="polite"></div></div>`,btn('tryPurchase','Saisir cet achat','plus','btn full'));
 function calculate(){
  const raw=$('#trialCost').value.trim(),cost=raw?cents(raw):0,k=+$('#trialCat').value;
  const before=dailyRoom(db,m),after=dailyRoom(db,m,today(),cost),cap=envelope(db,m,k);
  $('#trialResult').innerHTML=!(cost>=0)?'<small class="negative">Entre un montant positif.</small>':
   (after?`<div class="stack panel"><div class="row"><small>Disponible avant l’achat</small><b>${money(before.left)}</b></div>
   <div class="row"><b>Après l’achat</b><strong class="${after.left<0?'negative':'positive'}">${money(after.left)}</strong></div>
   ${after.left<0?`<div class="note warn">Le plafond serait dépassé de ${money(-after.left)}.</div>`:`<div class="note good">Il resterait ${money(after.perDay)} par jour sur ${countLabel(after.days,'jour')}.</div>`}</div>`:
   '<div class="note">Définis le plafond du mois pour connaître l’impact sur ton budget global. '+btn('plan','Définir un plafond')+'</div>')+
   (cap?`<div class="note ${cap.left<cost?'warn':''}">${categories[k]} · ${cap.left<cost?'Dépassement de '+money(cost-cap.left):money(cap.left-cost)+' encore disponibles'} dans l’enveloppe.</div>`:'')+
   '<small>Les charges encore dues sont déjà réservées. Les revenus attendus ne sont pas ajoutés au plafond.</small>';
  const b=$('[data-go="tryPurchase"]');b.disabled=!(cost>0)||m!==month(today());if(m!==month(today()))b.hidden=true
 }
 $('#trialCost').oninput=calculate;$('#trialCat').onchange=calculate;calculate();$('#trialCost').focus()
}
function accountLabel(id,data=db){return listAccounts(data).find(a=>a.id===id)?.name||'Compte principal'}
function accountSelect(key,title,id=baseAccount,allowAll=false){
 const ac=listAccounts(db);
 if(!ac.length)return '';
 return `<label>${title}<select id="${key}">${allowAll?'<option value="">Tous les comptes</option>':''}${ac.map(a=>`<option value="${a.id}" ${a.id===id?'selected':''}>${esc(a.name)}</option>`).join('')}</select></label>`
}
function accountAt(data,a,date=today()){
 const inside=t=>t.date>=a.date&&t.date<=date;
 return a.opening+sum(data.tx.filter(t=>accOf(t)===a.id&&inside(t)),cashFlow)+sum(flows(data).filter(inside),m=>m.to===a.id?m.amount:m.from===a.id?-m.amount:0)
}
function accountForecast(data,a,date=today()){
 const now=accountAt(data,a,date),s=stats(data,month(date));
 const events=s.unconfirmed.filter(b=>accOf(b)===a.id&&b.date>=a.date).sort(dueOrder);
 let low=now,balance=now,when=date;
 for(const ev of events){
  balance+=ev.income?ev.amount:-ev.amount;
  if(balance<low){low=balance;when=ev.date}
 }
 return {now,balance,when,low,events}
}
function accountsPanel(){
 const list=listAccounts(db);
 return `<section class="card stack"><div class="row"><h2>Mes comptes</h2>${btn('accounts',list.length?'Gérer':'Configurer')}</div>${list.length?
  `<div><small>Total suivi aujourd’hui</small><div class="mediumSum">${money(sum(list,a=>accountAt(db,a)))}</div></div>${list.map(a=>`<button class="row lineBtn" data-go="accountLog:${a.id}"><span class="ellips">${esc(a.name)}</span><b>${money(accountAt(db,a))}</b></button>`).join('')}${list.length>1?btn('move','Virement interne','loop','btn soft'):btn('account','Ajouter un compte','plus','btn soft')}`:
  '<small>Suis ton compte courant, tes espèces ou ton épargne à partir d’un solde de départ. Cette option est facultative.</small>'+btn('account','Indiquer mon premier solde','plus','btn soft')}
 </section>`
}
function accountsView(){
 const list=listAccounts(db),d=today();
 show('Mes comptes',`<div class="stack"><small>Soldes calculés à partir de tes saisies depuis chaque date de départ, sans accès à ta banque.</small>
 ${list.length?`<div><small>Total des soldes suivis</small><div class="mediumSum">${money(sum(list,a=>accountAt(db,a)))}</div></div>`:''}
 ${list.map(a=>{const f=accountForecast(db,a);
  return `<div class="panel stack"><div class="row"><b class="ellips">${esc(a.name)}</b>${iconbtn('account:'+a.id,'Modifier '+a.name,'edit')}</div>
  <div class="row"><span>Solde calculé</span><b class="${f.now<0?'negative':''}">${money(f.now)}</b></div>
  ${f.events.length?`<div class="row"><span>Après les échéances</span><b>${money(f.balance)}</b></div>${f.low<0?`<div class="note warn">Solde négatif possible le ${fmt(f.when)} · ${money(f.low)}</div>`:''}`:''}
  <small>Départ le ${fmt(a.date,{day:'numeric',month:'short',year:'numeric'})} à ${money(a.opening)}.</small>
  ${btn('accountLog:'+a.id,'Voir les opérations','journal')}</div>`}).join('')}
 ${list.length?'<small>La projection du mois inclut les échéances encore à confirmer sur le compte, sans anticiper d’autres achats.</small>':''}
 ${btn('account','Ajouter un compte','plus','btn soft')}
 ${list.length>1?btn('move','Virement entre mes comptes','loop','btn'):''}
 ${flows(db).length?`<h3>Virements internes</h3>${[...flows(db)].sort((a,b)=>b.date.localeCompare(a.date)).map(m=>`<button class="lineBtn row" data-go="move:${m.id}"><span>${esc(accountLabel(m.from))} → ${esc(accountLabel(m.to))}<small>${fmtD(m.date)} ${esc(m.note)}</small></span><b>${money(m.amount)}</b></button>`).join('')}`:''}</div>`)
}
function accountForm(id){
 const list=listAccounts(db),a=list.find(x=>x.id===id),first=!list.length;
 const used=a&&(a.id===baseAccount||db.tx.some(t=>accOf(t)===id)||db.bills.some(b=>accOf(b)===id)||flows(db).some(m=>[m.to,m.from].includes(id)));
 show(a?'Repère du compte':'Nouveau compte',`<div class="stack">
 ${input('accName','Nom du compte',a?.name||'','maxlength="46" placeholder="Compte courant, espèces…"')}
 ${input('accDate','Date de départ',a?.date||today(),'type="date" max="'+today()+'"')}
 ${input('accValue','Solde au début de cette journée (€)',a?val(a.opening):'','inputmode="text" placeholder="0,00"')}
 <div class="note" id="accInfo"></div>
 <small>Les mouvements avant cette date restent dans le journal. Le solde de départ peut être négatif.</small>
 ${first?'<small>Ce premier compte regroupera les opérations sans compte et les échéances déjà prévues. Tu pourras ensuite les répartir.</small>':''}
 ${a&&!used?btn('dropAccount:'+id,'Retirer ce compte','trash','text negative'):''}
 </div>`,btn('accounts','Retour')+btn('saveAccount:'+(id||''),'Enregistrer','tick','btn'));
 function preview(){
  const date=$('#accDate').value,opening=cents($('#accValue').value),id0=a?.id||(first?baseAccount:'');
  const current=accountAt(db,{date,opening:0,id:id0});
  $('#accInfo').textContent='Variation saisie depuis ce jour · '+money(current)+(Number.isFinite(opening)?'. Solde calculé aujourd’hui · '+money(opening+current):'.')
 }
 $('#accDate').onchange=preview;$('#accValue').oninput=preview;preview()
}
async function storeAccount(id){
 const list=listAccounts(db),item={name:$('#accName').value.trim(),id:id||(list.length?uid():baseAccount),date:$('#accDate').value,opening:cents($('#accValue').value)};
 if(!item.name||!validDay(item.date)||item.date>today()||!Number.isFinite(item.opening))return alert('Vérifie le nom, la date et le solde de départ.');
 if(list.some(x=>x.id!==item.id&&norm(x.name)===norm(item.name)))return alert('Un compte porte déjà ce nom.');
 if(await commit({...db,accounts:id?list.map(a=>a.id===id?item:a):[...list,item]})){render();accountsView()}
}
function moveForm(id){
 const list=listAccounts(db),m=flows(db).find(v=>v.id===id);if(list.length<2)return accountsView();
 show('Virement interne',`<div class="stack"><small>Déplace de l’argent entre tes comptes. Le budget, les dépenses et les revenus restent inchangés.</small>
 ${accountSelect('fromAcc','Depuis',m?.from||list[0].id)}
 ${accountSelect('toAcc','Vers',m?.to||list[1].id)}
 ${input('moveValue','Montant (€)',m?val(m.amount):'',digitsAttr)}
 ${input('moveDate','Date du mouvement',m?.date||today(),'type="date" max="'+today()+'"')}
 ${input('moveNote','Note',m?.note||'','maxlength="160" placeholder="Retrait au distributeur…"')}
 ${m?btn('delMove:'+m.id,'Supprimer ce virement','trash','text negative'):''}</div>`,btn('accounts','Retour')+btn('saveMove:'+(id||''),'Enregistrer','tick','btn'))
}
async function saveMove(id){
 const row={id:id||uid(),amount:cents($('#moveValue').value),date:$('#moveDate').value,from:$('#fromAcc').value,to:$('#toAcc').value,note:$('#moveNote').value.trim()};
 if(row.from===row.to||!(row.amount>0)||!validDay(row.date)||row.date>today())return alert('Choisis deux comptes différents, un montant positif et une date valide.');
 if(listAccounts(db).some(a=>[row.from,row.to].includes(a.id)&&row.date<a.date))return alert('Le virement doit avoir lieu après le début du suivi des deux comptes, ou le jour même.');
 if(await commit({...db,moves:[row,...flows(db).filter(m=>m.id!==id)]})){render();accountsView()}
}


const tickBox=(key,title,on=false)=>`<label class="tickBox"><input id="${key}" type="checkbox" ${on?'checked':''}><span>${title}</span></label>`;
function generateSchedule(b,cycle,until){
 if(!cycle)return [b];
 const group=uid(),rows=[],dayPart=b.date.slice(-3);
 for(let i=0;i<60;i++){
  const m=addM(month(b.date),cycle*i);
  if(m>until||m>'2199-12')break;
  rows.push({...b,id:i?uid():b.id,date:[m+dayPart,monthEnd(m)].sort()[0],series:group})
 }
 return rows
}
function scheduleForm(id,asIncome=false,date=''){
 const old=db.bills.find(x=>x.id===id);
 const b=old||{name:'',amount:0,date:date||(activeMonth===month(today())?today():activeMonth+'-01'),cat:8,income:asIncome};
 const later=old?.series?db.bills.filter(x=>x.series===old.series&&x.date>old.date&&!isPaid(x)):[];
 show(old?'Modifier l’échéance':'Nouvelle échéance',`<div class="stack">
 ${sel('flowKind','Prévision',['Charge à régler','Revenu attendu'],b.income?1:0)}
 ${input('billName','Libellé',b.name,'maxlength="160" placeholder="Loyer, salaire, assurance…"')}
 <div class="pair">${input('billAmount','Montant (€)',b.amount?val(b.amount):'',digitsAttr)}
 ${input('billDate','Échéance',b.date,'type="date" '+(old?'min="'+month(old.date)+'-01" max="'+monthEnd(month(old.date))+'"':'min="1900-01-01" max="2199-12-31"'))}</div>
 ${accountSelect('billAccount','Compte',accOf(b))}
 <div id="billCategory">${sel('billCat','Catégorie',categories,b.cat)}</div>
 ${old?(later.length?tickBox('applyLater','Appliquer le nom, le type, le compte, la catégorie et le montant aux '+later.length+' prochaines échéances non confirmées. Les dates restent inchangées.'):''):`<label>Répétition<select id="cycle"><option value="0" selected>Une seule fois</option><option value="1">Tous les mois</option><option value="2">Tous les deux mois</option><option value="3">Tous les trimestres</option><option value="6">Tous les semestres</option><option value="12">Tous les ans</option></select></label>
 <div id="cycleEnd" hidden>${input('through','Jusqu’au mois inclus',addM(month(b.date),11),'type="month"')}<small id="previewCycle"></small></div>`}
 <small>Chaque échéance attend ta confirmation. Seules les charges réduisent le budget disponible à l’avance.</small>
 ${old?btn('delbill:'+id,'Retirer cette échéance','trash','text negative'):''}
 ${later.length?btn('stopSeries:'+id,'Retirer celle-ci et les suivantes non confirmées','x','text negative'):''}
 </div>`,btn('plan','Retour')+btn('addbill:'+(id||''),'Enregistrer','tick','btn'));
 function change(){
  $('#billCategory').hidden=$('#flowKind').value==='1';
  if(old)return;
  const cycle=+$('#cycle').value,start=$('#billDate').value;if(!validDay(start))return;
  const first=month(start),last=[addM(first,59),'2199-12'].sort()[0],end=$('#through');
  $('#cycleEnd').hidden=!cycle;end.min=first;end.max=last;
  if(!cycle)return;
  if(!end.value||end.value<first||end.value>last)end.value=[addM(first,11),last].sort()[0];
  const dates=generateSchedule({...b,date:start},cycle,end.value);
  $('#previewCycle').textContent=countLabel(dates.length,'échéance')+' · Les mois plus courts se terminent au dernier jour disponible.'
 }
 $('#flowKind').onchange=change;$('#billDate').onchange=change;
 if(!old){$('#cycle').onchange=()=>{const m=month($('#billDate').value);if(validDay(m+'-01'))$('#through').value=addM(m,+$('#cycle').value===12?35:11);change()};$('#through').onchange=change}
 change()
}
async function scheduleSave(id){
 const old=db.bills.find(b=>b.id===id);
 const b={...old,id:id||uid(),name:$('#billName').value.trim(),date:$('#billDate').value,amount:cents($('#billAmount').value),cat:+$('#billCat').value,income:$('#flowKind').value==='1'};
 if($('#billAccount'))b.account=$('#billAccount').value;
 if(!b.name||!(b.amount>0)||!validDay(b.date)||(old&&month(b.date)!==month(old.date)))return alert('Vérifie le nom, le montant et la date de l’échéance.');
 const cycle=+($('#cycle')?.value||0),until=$('#through')?.value;
 if(cycle&&(!validDay(until+'-01')||month(b.date)>until||until>addM(month(b.date),59)))return alert('Choisis une fin de série dans les cinq prochaines années.');
 const rows=generateSchedule(b,cycle,until),future=$('#applyLater')?.checked;
 const bills=db.bills.filter(x=>x.id!==b.id).map(x=>future&&old?.series&&x.series===old.series&&x.date>old.date&&!isPaid(x)?{...b,date:x.date,id:x.id}:x);
 if(rows.some(r=>bills.some(x=>x.date===r.date&&!!x.income===!!r.income&&norm(x.name)===norm(r.name)&&accOf(x)===accOf(r)))&&!confirm('Une échéance similaire existe déjà à cette date. Ajouter tout de même ?'))return;
 if(await commit({...db,bills:[...bills,...rows]})){setPeriod(month(b.date));plan()}
}
function setPeriod(m){
 if(current==='home'&&m!==month(today()))current='budget';
 if(current==='journal'&&m!==activeMonth)filter={};
 activeMonth=m;render()
}
function unpaidRow(b){
 const t=db.tx.find(x=>x.bill===b.id),over=b.date<today()&&!t;
 return `<div class="scheduleRow"><div class="badgeDate ${over?'late':''}"><b>${b.date.slice(-2)}</b><small>${fmt(b.date,{month:'short'})}</small></div>
 <div><b class="ellips">${esc(b.name)}</b><small class="${b.income?'positive':''}">${b.income?'+':'−'}${money(t?.amount??b.amount)}${over?' · À vérifier':b.series?' · Série':''}</small></div>
 ${t?btn('edit:'+t.id,'Confirmée','tick','text positive'):`<div class="inline">${month(b.date)<=month(today())?btn('pay:'+b.id,b.income?'Reçu':'Réglée','','btn soft slim'):''}${iconbtn('bill:'+b.id,'Modifier '+b.name,'edit')}</div>`}</div>`
}
function confirmDue(id){
 const b=db.bills.find(x=>x.id===id);if(!b||isPaid(b))return;
 if(month(b.date)>month(today()))return alert('Tu pourras confirmer cette échéance au début du mois concerné.');
 const matches=db.tx.filter(t=>!t.bill&&month(t.date)===month(b.date)&&t.kind===(b.income?1:0)&&t.amount===b.amount);
 if(matches.length){
  show('Déjà dans le journal ?',`<div class="stack"><div class="note">${esc(b.name)} · ${money(b.amount)}<br>Choisis l’opération correspondante pour éviter un doublon.</div>${matches.map(t=>`<button data-go="joinDue:${id}:${t.id}" class="row lineBtn"><span class="ellips">${esc(t.name)}<small>${fmtD(t.date)} · ${esc(accountLabel(accOf(t)))}</small></span>${ico('tick')}</button>`).join('')}</div>`,btn('newDue:'+id,'Saisir une nouvelle opération','plus','btn full'))
 }else newDue(b)
}
function newDue(b){
 start({name:b.name,amount:b.amount,date:b.date>today()?today():b.date,mode:b.income?3:2,cat:b.cat,bill:b.id,kind:b.income?1:0,reason:b.income?0:1,account:b.account})
}
function scheduleList(m,paid=true){
 const s=stats(db,m),done=s.bills.filter(b=>isPaid(b));
 return `<div>${s.unconfirmed.length?s.unconfirmed.slice().sort(dueOrder).map(unpaidRow).join(''):'<small>Aucune échéance en attente ce mois-ci.</small>'}
 ${paid&&done.length?`<details><summary>${countLabel(done.length,'échéance confirmée','échéances confirmées')}</summary>${done.sort(dueOrder).map(unpaidRow).join('')}</details>`:''}</div>`
}
function planView(){
 const m=activeMonth,s=stats(db,m),p=stats(db,addM(m,-1));
 show('Budget · '+fmtM(m),`<div class="stack">
 <div>${input('limit','Plafond du mois, charges comprises (€)',s.limit?val(s.limit):'','inputmode="decimal" placeholder="Facultatif"')}<small>Montant que tu souhaites dépenser après ton épargne. Le plafond est indépendant de tes revenus et du solde des comptes.</small></div>
 ${tickBox('carryLimit','Reprendre ce plafond les 11 mois suivants, uniquement si rien n’est défini.')}
 ${btn('setlimit','Enregistrer le plafond','tick','btn full')}
 ${s.limit?`<div class="panel stack"><div class="row"><small>Dépenses nettes</small><b>${money(s.spent)}</b></div><div class="row"><small>Charges réservées</small><b>${money(s.future)}</b></div><div class="row"><strong>Reste prévu</strong><b>${money(s.left)}</b></div></div>`:''}
 ${btn('caps','Budgets par catégorie','bilan','btn soft full')}
 <hr><h3>Échéances du mois</h3>${scheduleList(m)}
 <div class="pair">${btn('bill','Charge','plus','btn soft')+btn('newIncome','Revenu','plus','btn soft')}</div>
 ${(p.limit||p.bills.length||db.caps?.[addM(m,-1)])&&!s.bills.length&&!s.limit?btn('copy','Reprendre le mois précédent','loop'):''}
 <small>Les charges prévues sont réservées jusqu’à confirmation. Les revenus prévus apparaissent uniquement dans les prévisions.</small>
 </div>`)
}
async function storeCeiling(){
 const m=activeMonth,n=cents($('#limit').value),limits={...db.limits};
 if(!$('#limit').value.trim())delete limits[m];else if(n>0)limits[m]=n;else return alert('Entre un montant positif ou laisse le champ vide.');
 if(n>0&&$('#carryLimit').checked)for(let i=1;i<12;i++){const mm=addM(m,i);if(!limits[mm]&&mm<='2199-12')limits[mm]=n}
 if(await commit({...db,limits})){render();plan()}
}
async function reusePrevious(){
 const m=activeMonth,prev=addM(m,-1),p=stats(db,prev),caps={...db.caps},limits={...db.limits};
 if(p.limit)limits[m]=p.limit;
 if(!caps[m]&&caps[prev])caps[m]={...caps[prev]};
 const bills=p.bills.filter(b=>!b.series).map(b=>({...b,id:uid(),date:[m+b.date.slice(-3),monthEnd(m)].sort()[0]}));
 if(!confirm('Reprendre le plafond, les enveloppes et '+countLabel(bills.length,'échéance')+' hors séries ?'))return;
 if(await commit({...db,bills:[...db.bills,...bills],limits,caps})){render();plan()}
}
let calendarFocus='';
function calendarView(m){
 const s=stats(db,m),start=(day(m+'-01').getDay()+6)%7,days=Number(monthEnd(m).slice(-2));
 const chosen=month(calendarFocus)===m?calendarFocus:m===month(today())?today():s.unconfirmed.slice().sort(dueOrder)[0]?.date||m+'-01';
 const values=Array.from({length:days},(_,i)=>{
  const date=m+'-'+pad(i+1),tx=s.tx.filter(t=>t.date===date);
  return {date,spent:sum(tx,net),income:tx.some(t=>t.kind===1),due:s.unconfirmed.some(b=>b.date===date)}
 });
 const max=Math.max(1,...values.map(v=>v.spent));
 return `<section class="card stack calendar"><div class="row"><h2>Mon calendrier</h2>${btn('calToday','Aujourd’hui')}</div>
 <div class="dateGrid">${['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(d=>'<small>'+d+'</small>').join('')}
 ${'<span></span>'.repeat(start)}${values.map(({date,spent,income,due},i)=>`<button type="button" data-go="focusDay:${date}" aria-label="${fmtD(date)} · ${money(spent)} nets${income?' · Revenu':''}${due?' · Échéance':''}" aria-pressed="${chosen===date}" class="calDay ${date===today()?'now':''}" style="--level:${masked?0:Math.min(.22,Math.max(0,spent/max*.22))}"><span>${i+1}</span><div>${spent!==0?'<i></i>':''}${income?'<i class="incomeDot"></i>':''}${due?'<i class="dueDot"></i>':''}</div></button>`).join('')}</div>
 <div class="calKey"><span><i></i>Achats et retours</span><span><i class="incomeDot"></i>Revenus</span><span><i class="dueDot"></i>À confirmer</span></div>
 <div id="dayDetail" class="panel">${dayDetail(chosen)}</div></section>`
}
function dayDetail(d){
 const tx=db.tx.filter(t=>t.date===d).sort(sortDate),due=db.bills.filter(b=>b.date===d&&!isPaid(b));
 return `<div class="row wrap"><b>${cap(fmt(d,{weekday:'long',day:'numeric',month:'long'}))}</b>${d<=today()?btn('spendOn:'+d,'Ajouter','plus'):btn('dueOn:'+d,'Prévoir','plus')}</div>
 ${tx.length?tx.map(t=>entry(t)).join(''):''}${due.map(unpaidRow).join('')}${tx.length||due.length?'':'<small>Aucun mouvement pour cette journée.</small>'}`
}
function budgetView(){
 const m=activeMonth,s=stats(db,m),caps=Object.keys(db.caps?.[m]||{}).map(k=>({k:+k,...envelope(db,m,+k)}));
 const projection=s.income+s.expected-s.spent-s.future;
 const openBefore=db.bills.filter(b=>month(b.date)<m&&month(b.date)<month(today())&&!isPaid(b)).sort(dueOrder);
 return `<div class="title row wrap"><h1>Mon budget</h1>${monthCtrl()}</div>
 <div class="grid dashboard"><div class="stack">
 ${budgetCard(m)}
 <section class="card stack"><div class="row"><h2>Échéances</h2>${btn('bill','Prévoir','plus')}</div>
 <div class="pair statement"><div><small>Charges à régler</small><b>${money(s.future)}</b></div><div><small>Revenus attendus</small><b class="positive">${money(s.expected)}</b></div></div>
 ${scheduleList(m)}
 ${openBefore.length?`<details><summary>${countLabel(openBefore.length,'ancienne échéance','anciennes échéances')} à vérifier</summary><small>Rattachées aux mois précédents, hors calcul du mois affiché.</small>${openBefore.map(unpaidRow).join('')}</details>`:''}
 <div class="panel"><div class="row wrap"><b>Variation prévue</b><b class="${projection<0?'negative':'positive'}">${money(projection)}</b></div><small>Revenus et remboursements moins les dépenses, échéances incluses. Hors virements internes.</small></div>
 <div class="pair">${btn('newIncome','Revenu prévu','plus','btn soft slim')}${btn('recur','Abonnements','loop','btn soft slim')}</div></section>
 ${accountsPanel()}</div>
 <div class="stack">${calendarView(m)}
 <section class="card stack"><div class="row"><h2>Mes enveloppes</h2>${btn('caps','Gérer')}</div>
 ${caps.length?caps.map(g=>`<button class="capLine" data-go="envLog:${g.k}"><div class="row"><b>${categories[g.k]}</b><span class="${g.left<0?'negative':''}">${money(Math.abs(g.left))} ${g.left<0?'en trop':'restants'}</span></div>
 <div class="track"><span style="background:${colors[g.k]};width:${masked?0:Math.min(100,Math.max(0,g.used)/g.top*100)}%"></span><span class="future" style="width:${masked?0:Math.max(0,Math.min(g.reserved,g.top-Math.max(0,g.used)))/g.top*100}%"></span></div><small>${money(g.used)} dépensés${g.reserved?' · '+money(g.reserved)+' réservés':''} sur ${money(g.top)}</small></button>`).join(''):'<small>Définis un plafond pour les courses, les sorties ou les autres catégories à suivre.</small>'+btn('caps','Créer mes enveloppes','plus','btn soft')}
 ${btn('goals','Mes projets d’épargne','star','btn alt')}</section></div></div>`
}


function favouriteBar(){
 const fav=db.tx.filter(t=>t.favorite).sort(sortDate);
 if(!fav.length)return '';
 return `<div class="quickFav">${fav.slice(0,4).map(t=>`<button data-go="again:${t.id}">${ico('plus')}<span class="ellips">${esc(t.name)}</span><b>${money(t.amount)}</b></button>`).join('')}${btn('favorites','Tous les favoris','star')}</div>`
}
function listFavorites(){
 const a=db.tx.filter(t=>t.favorite).sort(sortDate);
 show('Mes favoris',`<div class="stack"><small>Ouvre une opération du journal et coche « Ajouter à mes favoris ». Retrouve-la ensuite ici pour saisir le même achat à la date du jour.</small>
 ${a.map(t=>`<div class="row"><button class="lineBtn row" data-go="again:${t.id}"><span class="ellips">${esc(t.name)}</span><b>${money(t.amount)}</b>${ico('plus')}</button>${iconbtn('unfav:'+t.id,'Retirer des favoris','x')}</div>`).join('')||'<div class="note">Aucun favori pour le moment.</div>'}</div>`,btn('viewJournal','Ouvrir mon journal','journal','btn soft full'))
}
function replicate(id,refund=false){
 const t=db.tx.find(x=>x.id===id);if(!t)return;
 const copy={...t,id:uid(),time:Date.now(),date:today(),favorite:false};
 delete copy.bill;delete copy.checked;
 if(refund){copy.kind=2;copy.note='Remboursement du '+fmtD(t.date);}
 start(copy)
}
function journalFilters(){
 const f=filter,a=!!(f.mode!=null||f.reason!=null||f.from||f.to||f.account||f.floor||f.ceiling||f.check);
 return `<details class="fineFilters" ${a?'open':''}><summary>${a?'Filtres actifs':'Dates, montants et autres filtres'}</summary>
 <div class="filterBody">${input('dateStart','Du',f.from==='1900-01-01'?'':f.from||'','type="date"')}${input('dateEnd','Au',f.to||'','type="date"')}
 ${input('minValue','Montant min. (€)',f.floor?val(f.floor):'',digitsAttr)}${input('maxValue','Montant max. (€)',f.ceiling?val(f.ceiling):'',digitsAttr)}
 <label>Paiement<select id="via"><option value="">Tous</option>${options(modes,f.mode)}</select></label>
 <label>Motif<select id="why"><option value="">Tous</option>${options(motifs,f.reason)}</select></label>
 ${accountSelect('chosenAccount','Compte',f.account||'',true)}
 <label>Pointage<select id="checkState"><option value="">Tout</option><option value="yes" ${f.check==='yes'?'selected':''}>Pointées</option><option value="no" ${f.check==='no'?'selected':''}>À pointer</option></select></label></div>
 <div class="row wrap">${btn('applyFilters','Appliquer','tick','btn soft slim')}${btn('allDates','Tout l’historique','journal')}${btn('clear','Réinitialiser')}</div>
 <small>Les montants filtrent le paiement complet. Une recherche par article affiche la part correspondante.</small></details>`
}
function filterJournal(all){
 const from=all?'1900-01-01':$('#dateStart').value,to=all?today():$('#dateEnd').value;
 const floor=$('#minValue').value?cents($('#minValue').value):0,ceiling=$('#maxValue').value?cents($('#maxValue').value):0;
 if((from&&to&&to<from)||!(floor>=0)||!(ceiling>=0)||(ceiling&&floor>ceiling))return alert('Vérifie les dates et les montants.');
 const f={...filter};delete f.from;delete f.to;
 if(from||to){f.from=from||'1900-01-01';f.to=to||today();if(f.to<f.from)return alert('Vérifie la période.')}
 for(const [k,v] of Object.entries({via:'mode',why:'reason'})){
  const s=$('#'+k).value;if(s!=null&&s!=='')f[v]=+s;else delete f[v]
 }
 f.check=$('#checkState').value;f.account=$('#chosenAccount')?.value;f.floor=floor;f.ceiling=ceiling;
 filter=Object.fromEntries(Object.entries(f).filter(([k,v])=>v!==undefined&&v!==''&&(!['floor','ceiling'].includes(k)||v)));
 render()
}
function includesJournal(t,f){
 return !(f.mode!=null&&f.mode!==t.mode||f.reason!=null&&f.reason!==t.reason||f.account&&accOf(t)!==f.account||f.check&&!!t.checked!==(f.check==='yes')||f.floor&&t.amount<f.floor||f.ceiling&&t.amount>f.ceiling)
}
function possibleDuplicates(data){
 const seen=new Map(),out=[];
 for(const t of [...data.tx].sort(sortDate)){
  const k=[t.kind,t.amount,accOf(t)].join('|'),u=seen.get(k);
  if(u&&shift(t.date,3)>=u.date&&(!t.checked||!u.checked)){
   const a=norm(t.name),b=norm(u.name),same=a===b||Math.min(a.length,b.length)>=5&&(a.includes(b)||b.includes(a));
   if(same||t.date===u.date&&t.mode===u.mode&&t.items.length!==u.items.length)out.push([u,t])
  }
  seen.set(k,t)
 }
 return out
}
function reviewView(){
 const pairs=possibleDuplicates(db),unclassified=db.tx.filter(t=>t.kind!==1&&linesOf(t).some(i=>i.cat===12)).sort(sortDate);
 const outstanding=db.tx.filter(t=>!t.checked&&month(t.date)===activeMonth).sort(sortDate);
 show('À vérifier',`<div class="stack"><small>Aucune opération n’est supprimée automatiquement. Pointe une écriture quand tu l’as vérifiée avec ton relevé ou tes espèces.</small>
 <h3>Doublons possibles · ${pairs.length}</h3>
 ${pairs.slice(0,20).map(pair=>`<div class="panel">${pair.map(t=>entry(t,true)).join('')}</div>`).join('')||'<small>Aucun doublon repéré.</small>'}
 <div class="row"><h3>À classer · ${unclassified.length}</h3>${unclassified.length?btn('allUnknown','Voir tout'):''}</div>
 ${unclassified.slice(0,4).map(t=>entry(t,true)).join('')||'<small>Toutes les dépenses ont une catégorie.</small>'}
 <div class="row"><h3>À pointer · ${outstanding.length}</h3>${btn('notChecked','Journal du mois')}</div>
 <small>${fmtM(activeMonth)} · ${money(sum(outstanding,cashFlow))} de variation non pointée.</small></div>`)
}
function goalRate(g,now=today()){
 if(!g.until||!validDay(g.until+'-01'))return '';
 const m=month(now),length=(+g.until.slice(0,4)- +m.slice(0,4))*12+Number(g.until.slice(-2))-Number(m.slice(-2))+1;
 const left=Math.max(0,g.target-g.saved);
 return '<small>'+(left===0?'Objectif atteint':length>0?money(Math.ceil(left/length))+' à mettre de côté par mois jusqu’en '+fmtM(g.until)+' inclus.':'Date cible passée · '+fmtM(g.until))+ '</small>'
}
function contribute(id){
 const g=db.goals.find(x=>x.id===id);
 show('Avancement du projet',`<div class="stack"><h3>${esc(g.name)}</h3><div class="panel">${money(g.saved)} de côté sur ${money(g.target)}. ${goalRate(g)}</div>
 ${input('increaseBy','Versement (€)','','inputmode="decimal" placeholder="0,00"')}<small>Ce suivi ne modifie aucun solde. Pour déplacer de l’argent entre deux comptes suivis, utilise aussi « Virement interne ».</small></div>`,btn('goals','Retour')+btn('addGoalMoney:'+id,'Ajouter','plus','btn'))
}
function trendPanel(m){
 const months=Array.from({length:6},(_,i)=>addM(m,i-5)).map(k=>({m:k,...stats(db,k)}));
 const max=Math.max(1,...months.flatMap(g=>[g.spent,g.income]));
 const s=months.at(-1),tx=s.tx,days=new Set(tx.filter(t=>!t.kind).map(t=>t.date)),most=largestStore(m);
 const size=month(today())===m?+today().slice(-2):m<month(today())?+monthEnd(m).slice(-2):0;
 return `<section class="card section stack"><div class="row wrap"><h2>Six mois en un coup d’œil</h2><div class="calKey"><span><i></i>Dépenses nettes</span><span><i class="incomeDot"></i>Revenus</span></div></div>
 <div class="monthChart">${months.map(g=>`<button class="trendCol ${g.m===m?'selected':''}" data-go="trend:${g.m}" aria-label="${fmtM(g.m)} · dépenses ${money(g.spent)} · revenus ${money(g.income)}"><span class="plot">
 <i style="height:${masked?0:Math.max(0,g.spent)*100/max}%"></i><i style="height:${masked?0:g.income*100/max}%"></i></span>
 <b>${cap(fmt(g.m+'-01',{month:'short'}))}</b><small>${!g.tx.length?'—':masked?'•••':Math.round(g.spent/100)+' €'}</small></button>`).join('')}</div>
 <small>Montants nets arrondis à l’euro. Un tiret indique un mois sans saisie. Touche un mois pour voir son bilan.</small>
 ${size&&tx.length?`<div class="facts"><div><small>Par jour écoulé</small><b>${money(Math.round(s.spent/size))}</b></div><div><small>Jours sans achat saisi</small><b>${Math.max(0,size-days.size)} / ${size}</b></div><div><small>Remboursements</small><b>${money(sum(tx.filter(t=>t.kind===2)))}</b></div></div>`:''}
 ${most&&most.count>1?`<button class="note row lineBtn" data-go="mostStore"><span>${esc(most.name)} · ${most.count} achats, soit ${money(most.amount)} avant remboursements.</span>${ico('next')}</button>`:''}</section>`
}
function largestStore(m){
 const map=new Map();for(const t of ofMonth(db,m).filter(t=>!t.kind)){
  const k=norm(t.name);if(!map.has(k))map.set(k,{name:t.name,count:0,amount:0});
  const g=map.get(k);g.count++;g.amount+=t.amount
 }
 return [...map.values()].sort((a,b)=>b.count-a.count||b.amount-a.amount)[0]
}
function toolSheet(){
 const groups=[
  ['Au quotidien',[['quick','Dicter ou écrire','edit'],['favorites','Mes favoris','star'],['whatif','Simuler un achat','cart'],['review','À vérifier','tick']]],
  ['Prévoir le mois',[['budgetPage','Calendrier et budget','budget'],['plan','Plafond et échéances','cash'],['accounts','Comptes et virements','loop'],['caps','Enveloppes','bag'],['recur','Abonnements','loop'],['goals','Mon épargne','star']]],
  ['Comprendre mes achats',[['prices','Suivre les prix','cart'],['assist','Mes questions','spark'],['viewJournal','Journal et filtres','journal'],['prefs','Sauvegardes et réglages','prefs']]]
 ];
 show('Mes outils','<div class="stack">'+groups.map(([title,items])=>'<h3>'+title+'</h3><div class="toolGrid">'+items.map(([go,l,ic])=>btn(go,l,ic,'optionTile')).join('')+'</div>').join('')+'</div>')
}
let lastUndo=null;
function undoable(before,msg){
 lastUndo={before,after:db,demo};clearTimeout(noticeTimer);
 $('#notice').innerHTML=esc(msg)+' '+btn('cancelChange','Annuler');
 noticeTimer=setTimeout(()=>{$('#notice').textContent='';lastUndo=null},9500)
}
async function undoEdit(){
 const u=lastUndo;if(!u||u.demo!==demo||u.after!==db)return notice('Ce carnet a changé depuis cette action.');
 if(await commit(u.before)){lastUndo=null;render();notice('Action annulée')}
}
const backupKeyName=()=>storageKey+'.lastExport';
function backupStamp(){try{const d=localStorage.getItem(backupKeyName());return validDay(d)?d:null}catch{return null}}
function backupInfo(){
 const last=backupStamp();
 return '<small>'+(last?'Dernier export JSON demandé le '+fmt(last,{day:'numeric',month:'long',year:'numeric'})+'. Vérifie que le fichier est bien conservé.':'Aucun export JSON enregistré sur cet appareil.')+'</small>'
}
function smartAlerts(){
 const root=$('#insights');if(!root)return;
 const m=month(today()),data=stats(db,m),caps=db.caps?.[m]||{},alerts=[];
 const due=data.unconfirmed.filter(b=>b.date<=shift(today(),5)).sort(dueOrder)[0];
 if(due)alerts.push(btn('budgetPage',esc(due.name)+' · '+fmtD(due.date)+' · '+money(due.amount)+' à confirmer','budget','note warn full'));
 for(const [key,v] of Object.entries(caps)){
  const g=envelope(db,m,+key);
  if(g.left<=v*.2)alerts.push(btn('caps',categories[key]+' · '+money(g.used+g.reserved)+' sur '+money(v)+(g.reserved?' avec les charges prévues':''),'bilan','note warn full'))
 }
 const unknown=db.tx.filter(t=>t.kind!==1&&linesOf(t).some(i=>i.cat===12)).length;
 const doubles=possibleDuplicates(db).length;
 if(doubles||unknown)alerts.push(btn('review',[doubles?countLabel(doubles,'doublon possible','doublons possibles'):'',unknown?countLabel(unknown,'opération')+' à classer':''].filter(Boolean).join(' · '),'tick','note full'));
 const last=backupStamp();if(!demo&&db.tx.length>=5&&(!last||last<=shift(today(),-14)))alerts.push(btn('prefs','Penser à sauvegarder mon carnet','save','text full'));
 if(!vaultKey&&!demo&&db.tx.length>0&&db.tx.length<4)alerts.push(btn('protect','Protéger mon carnet par phrase secrète','lock','text full'));
 root.innerHTML=alerts.length?'<div class="stack section">'+alerts.slice(0,3).join('')+'</div>':''
}


function openLog(f){modal.close();filter=f;go('journal')}
async function removeDue(id,later=false){
 const b=db.bills.find(x=>x.id===id);if(!b||isPaid(b))return;
 const keep=x=>x.id!==b.id&&(!later||!b.series||x.series!==b.series||x.date<b.date||isPaid(x));
 const bills=db.bills.filter(keep),n=db.bills.length-bills.length;
 if(confirm('Retirer '+countLabel(n,'échéance non confirmée','échéances non confirmées')+' ?')&&await commit({...db,bills})){render();plan()}
}
async function joinDue(bid,tid){
 const b=db.bills.find(x=>x.id===bid),t=db.tx.find(x=>x.id===tid);
 if(!b||!t||t.bill||isPaid(b)||month(t.date)!==month(b.date)||t.kind!==(b.income?1:0)||t.amount!==b.amount)return;
 const before=db;
 if(await commit({...db,tx:db.tx.map(x=>x===t?{...x,bill:bid}:x)})){modal.close();render();undoable(before,'Échéance rattachée')}
}
async function dailyAction(e){
 const button=e.target.closest('[data-go]');if(!button||locked)return;
 const [k,v,w]=button.dataset.go.split(':');
 switch(k){
 case 'whatif':simulator();break;
 case 'tryPurchase':{
  const amount=cents($('#trialCost').value),cat=+$('#trialCat').value;
  if(amount>0&&activeMonth===month(today())){start({amount,cat});chooseCat=cat!==12}break}
 case 'accounts':accountsView();break;
 case 'account':accountForm(v);break;
 case 'saveAccount':await storeAccount(v);break;
 case 'dropAccount':{
  if(v!==baseAccount&&confirm('Retirer ce compte inutilisé ?')&&await commit({...db,accounts:listAccounts(db).filter(a=>a.id!==v)})){render();accountsView()}break}
 case 'move':moveForm(v);break;
 case 'saveMove':await saveMove(v);break;
 case 'delMove':if(confirm('Supprimer ce virement ?')&&await commit({...db,moves:flows(db).filter(m=>m.id!==v)})){render();accountsView()}break;
 case 'accountLog':{
  const a=listAccounts(db).find(a=>a.id===v);if(a){activeMonth=month(today());openLog({account:v,from:a.date,to:today()})}break}
 case 'newIncome':scheduleForm('',true);break;
 case 'stopSeries':await removeDue(v,true);break;
 case 'joinDue':await joinDue(v,w);break;
 case 'newDue':newDue(db.bills.find(b=>b.id===v));break;
 case 'focusDay':{
  calendarFocus=v;
  for(const a of document.querySelectorAll('.calDay'))a.setAttribute('aria-pressed',String(a===button));
  $('#dayDetail').innerHTML=dayDetail(v);break}
 case 'calToday':calendarFocus=today();setPeriod(month(today()));break;
 case 'spendOn':start({date:v});break;
 case 'dueOn':scheduleForm('',false,v);break;
 case 'envLog':openLog({cat:+v});break;
 case 'again':replicate(v);break;
 case 'refund':refundChoice(v);break;
 case 'fullRefund':case 'partialRefund':case 'oneRefund':prepareRefund(db.tx.find(x=>x.id===v),k==='fullRefund'?'all':w);break;
 case 'detach':await detachBill(v);break;
 case 'favorites':listFavorites();break;
 case 'unfav':if(await commit({...db,tx:db.tx.map(t=>t.id===v?{...t,favorite:false}:t)})){render();listFavorites()}break;
 case 'allDates':case 'applyFilters':filterJournal(k==='allDates');break;
 case 'review':reviewView();break;
 case 'notChecked':openLog({check:'no'});break;
 case 'allUnknown':openLog({cat:12,from:'1900-01-01',to:today()});break;
 case 'viewJournal':openLog({});break;
 case 'budgetPage':modal.close();go('budget');break;
 case 'trend':period=metric=0;setPeriod(v);window.scrollTo(0,0);break;
 case 'mostStore':openLog({by:'store',group:largestStore(activeMonth).name,kind:0});break;
 case 'contribute':contribute(v);break;
 case 'addGoalMoney':{
  const add=cents($('#increaseBy').value),g=db.goals.find(x=>x.id===v);
  if(!(add>0)||g.saved+add>=1e10)return alert('Vérifie le montant du versement.');
  if(await commit({...db,goals:db.goals.map(x=>x===g?{...x,saved:g.saved+add}:x)}))showGoals();break}
 case 'cancelChange':await undoEdit();break;
 }
}


function refundChoice(id){
 const t=db.tx.find(x=>x.id===id);if(!t||t.kind)return;
 if(!t.items.length)return replicate(id,true);
 show('Que te rembourse-t-on ?',`<div class="stack"><div class="note">${esc(t.name)} · ${money(t.amount)}<small>${fmtD(t.date)} · L’achat d’origine reste dans le journal.</small></div>
 ${btn('fullRefund:'+id,'Le ticket complet','journal','btn soft full')}
 ${btn('partialRefund:'+id,'Un autre montant','edit','btn alt full')}
 <h3>Un article du ticket</h3><div>${t.items.map((item,k)=>item.amount>0?`<button class="row lineBtn" data-go="oneRefund:${id}:${k}"><span>${esc(item.name)}<small>${categories[item.cat]}</small></span><b>${money(item.amount)}</b></button>`:'').join('')}</div>
 <small>Vérifie le montant effectivement reçu, en particulier en cas de remise.</small></div>`,btn('edit:'+id,'Retour'))
}
function prepareRefund(t,part){
 if(!t||t.kind)return;
 const x={...blank(2),name:t.name,cat:t.cat,reason:t.reason,mode:t.mode,account:t.account,note:'Remboursement du '+fmt(t.date,{dateStyle:'long'})};
 if(part==='all'){x.amount=t.amount;x.items=t.items}
 else if(part!==undefined){const i=t.items[+part];if(!i||i.amount<=0)return;x.amount=i.amount;x.items=[i];x.cat=i.cat}
 else x.cat=new Set(t.items.map(i=>i.cat)).size===1?t.items[0].cat:12;
 start(x)
}
async function detachBill(id){
 const t=db.tx.find(x=>x.id===id);if(!t?.bill)return;
 if(!confirm('Conserver l’opération et remettre son échéance dans les prévisions à confirmer ? Les modifications non enregistrées seront perdues.'))return;
 const before=db,tx=db.tx.map(x=>x.id===id?{...x,bill:undefined}:x);
 if(await commit({...db,tx})){modal.close();render();undoable(before,'Échéance détachée')}
}

