'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3z',
 journal:'M5 3h14v19l-3.5-2.5L12 22l-3.5-2.5L5 22zM9 8h6M9 12h6M9 16h3',
 bilan:'M4 20v-7m8 7V4m8 16V9',
 plus:'M5 12h14M12 5v14',x:'M6 6l12 12M6 18 18 6',
 prefs:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h4m4 0h10M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m-7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 eyes:'M2 12Q12 -3 22 12Q12 27 2 12zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',hide:'M3 3l18 18M9 5Q17 4 22 12l-3 4M6 7l-4 5q6 9 14 6',
 scan:'M3 8V5q0-2 2-2h3m8 0h3q2 0 2 2v3M3 16v3q0 2 2 2h3m8 0h3q2 0 2-2v-3M2 12h20M8 8h8m-8 8h5',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 cart:'M2 4h3l3 12h11l3-9H6M9 20h1m7 0h1',
 drop:'M12 2C7 9 5 11 5 14a7 7 0 0 0 14 0c0-3-3-6-7-12z',
 car:'M3 11l3-7h12l3 7v8H3ZM3 11h18M6 15h2m8 0h2M6 19v2m12-2v2',
 cup:'M4 6h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 7h1a3 3 0 0 1 0 6h-1M3 21h16',
 heart:'M12 21 3 12C-1 5 7 0 12 7c5-7 13-2 9 5z',
 spark:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z',
 star:'M12 3 9 9l-7 .5 5.5 5-1.6 7L12 18l6.1 3.5-1.6-7 5.5-5L15 9z',
 loop:'M20 9a9 9 0 0 0-16-3L2 9m0-5v5h5m-3 6a9 9 0 0 0 16 3l2-3m0 5v-5h-5',
 bag:'M4 8h16l1 13H3zM8 10V6a4 4 0 0 1 8 0v4',
 cash:'M21 5H3v14h18zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 12h.2M18 12h.2',
 prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',
 save:'M4 15v6h16v-6M12 3v13m-5-5 5 5 5-5',
 camera:'M3 7h4l2-3h6l2 3h4v13H3ZM8 13a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
 image:'M3 4h18v16H3zM3 17l6-6 8 9m-3-4 3-3 4 4M14 9h1',
 edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',trash:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15m-9 4v7m4-7v7',
 tick:'M4 12l5 5L20 6'
};
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const colors=['#5f51da','#258a87','#c5578d','#d38130','#bf553b','#168060','#8b51ad','#b64d79','#22639f','#6175b1','#b85827','#605e75','#766f8d'];
const sym=['cart','home','drop','car','cup','heart','spark','star','home','loop','bag','journal','journal'];
const btn=(go,label,icon='',cls='text')=>`<button type="button" class="${cls}" data-go="${esc(go)}">${icon?ico(icon):''}${label}</button>`;
const iconbtn=(go,label,icon)=>`<button type="button" class="mini" aria-label="${esc(label)}" data-go="${go}">${ico(icon)}</button>`;
const options=(a,n)=>a.map((v,i)=>`<option value="${i}" ${n===i?'selected':''}>${esc(v)}</option>`).join('');
const sel=(id,label,a,n)=>`<label>${label}<select id="${id}">${options(a,n)}</select></label>`;
const input=(id,label,v='',attr='')=>`<label>${label}<input id="${id}" value="${esc(v)}" ${attr}></label>`;
const tabs=(prefix,a,idx)=>'<div class="tabs">'+a.map((l,i)=>btn(prefix+':'+i,l,'','tab'+(i===idx?' active':''))).join('')+'</div>';
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const fmt=(s,opts={day:'numeric',month:'long'})=>day(s).toLocaleDateString('fr-FR',opts);
const fmtM=m=>cap(fmt(m+'-01',{month:'long',year:'numeric'}));
const fmtD=s=>s===today()?'Aujourd’hui':s===shift(today(),-1)?'Hier':cap(fmt(s,{weekday:'long',day:'numeric',month:'long'}));
const countLabel=(n,one,many=one+'s')=>n+' '+(n>1?many:one);
const euros=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}),cash=n=>euros.format(n/100);
const money=n=>masked?'••• €':cash(n);
const storageKey='afdm.v2.'+new URL('.',document.baseURI).pathname,modal=$('#modal');
let db=initDB(),problem='',demo=false,masked=false,current='home',activeMonth=month(today()),metric=0,period=0,filter={},noticeTimer;
let lastSaved=null,locked=false;
try{lastSaved=localStorage.getItem(storageKey);if(lastSaved){const json=JSON.parse(lastSaved);if(json?.format==='afdm2')locked=true;else if(!validDB(json))throw Error();else db=json}}catch(e){problem='Stockage inaccessible ou données illisibles. Les nouvelles écritures sont bloquées.'}
async function commit(next){
 if(problem&&!demo){alert(problem);return false}
 if(!validDB(next)){alert('Vérifie les montants, les dates et les libellés. Aucune modification enregistrée.');return false}
 if(!demo&&!(await persist(next)))return false;
 db=next;return true
}
function notice(s){clearTimeout(noticeTimer);$('#notice').textContent=s;noticeTimer=setTimeout(()=>$('#notice').textContent='',3400)}
function show(title,body,foot=''){
 modal.innerHTML=`<div class="dhead"><h2 id="titre">${esc(title)}</h2>${iconbtn('close','Fermer','x')}</div><div class="dbody">${body}</div>${foot?'<div class="dfoot">'+foot+'</div>':''}`;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function empty(head,sub,action=''){return `<div class="empty">${ico('journal')}<strong>${head}</strong><p class="small">${sub}</p>${action}</div>`}
const mark=(cat,k=0)=>`<span class="ico" style="color:${k?'#107459':colors[cat]};background:${k?'#e4f7ed':colors[cat]+'17'}">${ico(k===1?'cash':k===2?'loop':sym[cat])}</span>`;
function entry(t,recent=false,portion=null){
 const cat=t.items.length?[...new Set(t.items.map(i=>categories[i.cat]))]:[categories[t.cat]];
 const text=t.kind?types[t.kind]:cat.length>1?cat.length+' catégories':cat[0];
 return `<button class="trans" data-go="edit:${t.id}">${mark(t.items.length?t.items[0].cat:t.cat,t.kind)}<div><strong>${esc(t.name)}</strong><small>${recent?fmtD(t.date)+' · ':''}${text}${portion!==null?' · sur '+money(t.amount):t.items.length?' · '+countLabel(t.items.length,'ligne'):' · '+modes[t.mode]}</small></div><b class="money ${t.kind?'positive':''}">${masked?'':!t.kind===(Number(portion??t.amount)>=0)?'− ':'+ '}${money(Math.abs(portion??t.amount))}</b></button>`
}
function groups(list,by='cat',from='',to=''){
 let max=Math.max(1,sum(list,g=>Math.abs(g.amount)));
 return '<div class="cats">'+list.map((g,i)=>{
 let color=by==='cat'?colors[g.cat]:colors[i%colors.length];
 return `<button data-go="group:${i}" class="cat"><div class="row"><span class="inline"><i class="dot" style="background:${color}"></i><span class="ellips">${esc(g.label)}</span></span><b class="money">${money(g.amount)}</b></div><div class="track"><span style="background:${color};width:${masked?0:100*Math.abs(g.amount)/max}%"></span></div><small>${countLabel(g.ids.size,'opération')}</small></button>`
 }).join('')+'</div>'
}
let selectedGroups=[],groupBy='cat',interval=[];
function chart(tx,by,from,to,n=100){
 selectedGroups=breakdown(tx,by).slice(0,n);groupBy=by;interval=[from,to];
 return selectedGroups.length?groups(selectedGroups,by):empty('Aucun achat sur la période','Les dépenses et les remboursements apparaîtront ici.')
}
function budgetCard(m){
 const {spent,limit,left,future}=stats(db,m),a=Math.max(0,spent);
 return `<section class="card budgetcard"><div class="row"><h2>Budget du mois</h2>${btn('plan',limit?'Gérer':'Configurer')}</div>
 <div><small>${limit?(left<0?'Dépassement prévu':'Reste à dépenser'):'Dépenses nettes · '+fmt(m+'-01',{month:'long'})}</small>
 <div class="big ${limit&&left<0?'negative':''}">${money(limit?left:spent)}</div>
 ${limit?`<div class="track"><span style="width:${masked?0:Math.min(100,a/limit*100)}%"></span><span class="future" style="width:${masked?0:Math.max(0,Math.min(future,limit-a)/limit*100)}%"></span></div><div class="row small"><span>${money(spent)} dépensés</span><span>sur ${money(limit)}</span></div>`:'<div class="small">Tu peux suivre tes dépenses sans fixer de limite.</div>'}</div>
 ${future?btn('plan',money(future)+' de charges à venir','loop','btn soft slim full'):limit?'<div class="small">Aucune charge prévue en attente.</div>':btn('plan','Définir mon budget','plus','btn soft slim full')}</section>`
}
function home(){
 const d=today(),m=month(d);activeMonth=m;
 const past=shift(d,-6),week=db.tx.filter(t=>t.date>=past&&t.date<=d),list=ofMonth(db,m),vals=Array.from({length:7},(_,i)=>sum(week.filter(t=>t.date===shift(past,i)),net)),max=Math.max(...vals,1);
 return `<div class="title row"><div><h1>Aujourd’hui</h1><p class="muted cap">${fmt(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div>${!demo&&!db.tx.length?btn('demo','Voir un exemple'):''}</div>
 <div class="grid"><section class="hero"><img class="illu" src="ticket.svg" alt=""><div><div class="super">Dépenses nettes du jour</div><div class="big heroamt">${money(vals[6])}</div><span class="small">${countLabel(week.filter(t=>t.date===d&&t.kind===0).length,'achat enregistré','achats enregistrés')}</span></div>
 <div class="pair"><a href="#scanner" class="btn button" id="scanNow">${ico('scan')}Scanner un ticket</a>${btn('new','Ajouter','plus','btn alt')}</div></section>
 ${budgetCard(m)}</div>
 <div class="shortcut">${btn('quick','Dicter ou écrire','edit')}${btn('assist','Mes questions','spark')}${btn('options','Mes outils','prefs')}</div><div id="insights"></div>
 <div class="grid section"><section class="card"><div class="subhead"><h2>Dernières opérations</h2>${btn('journal','Tout voir')}</div>
 ${db.tx.length?[...db.tx].sort(sortDate).slice(0,6).map(t=>entry(t,true)).join(''):empty('Ton carnet est prêt','Scanne un ticket ou ajoute un achat sans justificatif.',btn('example','Essayer un ticket fictif','journal','btn soft slim'))}</section>
 <div><section class="card"><div class="row"><h2>Sur 7 jours</h2><b>${money(sum(week,net))}</b></div><div class="bars">${vals.map((a,i)=>{const s=shift(past,i);return `<button class="bar ${i===6?'today':''}" data-go="day:${s}" aria-label="${fmtD(s)} · ${money(a)}" title="${money(a)}"><span><i style="height:${masked?0:Math.max(a,0)/max*100}%"></i></span>${cap(fmt(s,{weekday:'short'})).replace('.','')}</button>`}).join('')}</div></section>
 <section class="card section"><div class="subhead"><h2>Ce mois-ci</h2>${btn('bilan','Voir le bilan')}</div>${chart(list,'cat',m+'-01',d,4)}</section></div></div>`
}
function monthCtrl(){return `<div class="month">${iconbtn('prev','Mois précédent','prev')}<strong>${fmtM(activeMonth)}</strong>${iconbtn('next','Mois suivant','next')}</div>`}
function journal(){
 return `<div class="title row wrap"><h1>Journal</h1>${monthCtrl()}</div><section class="card"><div class="filters"><input type="search" id="query" placeholder="Magasin, article, note…" aria-label="Recherche" value="${esc(filter.q||'')}"><select id="category" aria-label="Catégorie"><option value="">Toutes catégories</option>${options(categories,filter.cat)}</select><select id="kind" aria-label="Opération"><option value="">Toutes opérations</option>${options(types,filter.kind)}</select></div><div id="results"></div></section>`
}
function matches(){
 let f=filter,rows=[],subtotal=0,inc=0;
 const {from,to}=f;
 let tx=from?db.tx.filter(t=>t.date>=from&&t.date<=to).sort(sortDate):ofMonth(db,activeMonth);
 for(const t of tx){
  if(f.kind!=null&&f.kind!==t.kind)continue;
  if(f.small&&!(t.amount<1000&&t.kind===0))continue;
  let q=norm(f.q||''),whole=norm([t.name,t.note,motifs[t.reason],modes[t.mode]].join(' ')).includes(q);
  if(t.kind===1&&(f.cat!=null||f.by))continue;
  const lines=linesOf(t).filter(i=>(f.cat==null||i.cat===f.cat)&&(!f.by||norm(keyFor({...i,t},f.by))===norm(f.group))&&(whole||norm(i.name+' '+categories[i.cat]).includes(q)));
  if(!lines.length)continue;
  const a=sum(lines);if(t.kind===1)inc+=a;else subtotal+=a*(t.kind===2?-1:1);
  rows.push({t,a,partial:lines.length!==linesOf(t).length})
 }
 const dates=[...new Set(rows.map(r=>r.t.date))];
 $('#results').innerHTML=`<div class="row wrap section"><div><strong>${f.by?esc(f.group):f.small?'Achats de moins de 10 €':from&&from===to?fmtD(from):'Résultat'}</strong><small>${from&&from!==to?fmt(from)+' – '+fmt(to)+' · ':''}${countLabel(rows.length,'opération')}</small></div>${Object.keys(f).length?btn('clear','Effacer les filtres','x'):''}</div><div class="panel row wrap section"><b>Net dépensé · ${money(subtotal)}</b><span>Revenus · ${money(inc)}</span></div>`+(rows.length?dates.map(d=>{
 const batch=rows.filter(r=>r.t.date===d);
 return `<div class="row listday"><h3>${fmtD(d)}</h3><span class="small">${money(sum(batch,r=>r.t.kind===1?0:r.a*(r.t.kind===2?-1:1)))} nets</span></div>`+batch.map(r=>entry(r.t,false,r.partial?r.a:null)).join('')
 }).join(''):empty('Aucune opération','Tu peux modifier les filtres ou ajouter un achat.',btn('new','Ajouter','plus','btn soft slim')))
}
function range(){
 let d=today(),m=activeMonth,e=m===month(d)?d:monthEnd(m),p=addM(m,-1);
 if(period===1)return [shift(e,-6),e,shift(e,-13),shift(e,-7)];
 if(period===2){let y=m.slice(0,4);return [y+'-01-01',y===d.slice(0,4)?d:y+'-12-31',(+y-1)+'-01-01',(+y-1)+(y===d.slice(0,4)?(d.endsWith('02-29')?'-02-28':d.slice(4)):'-12-31')]}
 return [m+'-01',e,p+'-01',m===month(d)?[monthEnd(p),p+e.slice(7)].sort()[0]:monthEnd(p)]
}
const bys=['cat','store','reason','item'];
function bilan(){
 const [a,b,c,d]=range(),tx=db.tx.filter(t=>t.date>=a&&t.date<=b),prev=db.tx.filter(t=>t.date>=c&&t.date<=d),spent=sum(tx,net),inc=sum(tx.filter(t=>t.kind===1)),small=tx.filter(t=>!t.kind&&t.amount<1000),diff=spent-sum(prev,net),by=bys[metric],old=breakdown(prev,by),now=breakdown(tx,by);
 let changes=now.map(g=>({...g,diff:g.amount-(old.find(o=>norm(o.label)===norm(g.label))?.amount||0)})).sort((x,y)=>y.diff-x.diff);
 let top=changes[0], reason=sum(tx.filter(t=>!t.kind&&t.reason!==0));
 return `<div class="title row wrap"><h1>Mon bilan</h1>${monthCtrl()}</div><div class="card stack">${tabs('period',['Mois','7 jours','Année'],period)}<small>Du ${fmt(a)} au ${fmt(b,{day:'numeric',month:'long',year:'numeric'})} · opérations saisies</small><div class="summary"><div><small>Dépenses nettes</small><b>${money(spent)}</b></div><div><small>Revenus</small><b>${money(inc)}</b></div><div><small>Entrées − sorties</small><b class="${inc<spent?'negative':'positive'}">${money(inc-spent)}</b></div></div>
 <div class="note">${prev.some(t=>t.kind!==1)&&tx.some(t=>t.kind!==1)?`Sur tes saisies, ${diff===0?'même dépense nette':money(Math.abs(diff))+(diff>0?' de plus':' de moins')} par rapport à la période du ${fmt(c)} au ${fmt(d)} ${d.slice(0,4)}.${top?.diff>0?' Plus forte hausse · <b>'+esc(top.label)+' (+'+money(top.diff)+')</b>.':''}`:'La comparaison apparaîtra dès que les deux périodes contiendront des achats.'}</div></div>
 ${period===0?projection():''}<div class="shortcut">${btn('prices','Prix par article','cart')}${btn('recur','Abonnements','loop')}${btn('goals','Épargne','star')}</div>
 <div class="grid section"><section class="card"><div class="subhead"><h2>Où va mon argent ?</h2></div>${tabs('metric',['Poste','Lieu','Motif','Article'],metric)}
 <p class="small section">${['Chaque article compte dans son propre poste.','Montants regroupés par enseigne ou libellé.','Motif renseigné pour '+money(reason)+' d’achats bruts.','Libellés identiques regroupés. Un achat sans détail apparaît sous son libellé.'][metric]}</p>
 <div class="section">${chart(tx,by,a,b)}</div></section>
 <div><section class="card stack"><h2>Les petits achats</h2><div><div class="big">${money(sum(small))}</div><small>${countLabel(small.length,'paiement')} de moins de 10 € avant remboursements.</small></div>${small.length?btn('small','Voir les paiements','','btn soft'):''}</section><div class="section">${budgetCard(activeMonth)}</div></div></div>`
}
function render(){
 if(locked)return;
 $('#menu').innerHTML=['home','journal','bilan'].map((k,i)=>btn(k,['Aujourd’hui','Journal','Bilan'][i],k,current===k?'active':'')).join('');
 $('#eyes').innerHTML=ico(masked?'hide':'eyes');$('#eyes').ariaLabel=masked?'Afficher les montants':'Masquer les montants';$('#settings').innerHTML=ico('prefs');
 $('#status').innerHTML=demo?'Exemple fictif · Modifications temporaires '+btn('exit','Quitter l’exemple'):problem?esc(problem):'';
 $('#body').innerHTML=({home,journal,bilan})[current]()+`<div class="foot wrap">${ico('lock')} Sur cet appareil · ${btn('prefs','Sauvegarder')}<span class="offline-state"></span></div>`;
 if(current==='home'&&typeof updateTips==='function')updateTips();
 if(current==='journal'){
  matches();
  $('#query').oninput=e=>{filter.q=e.target.value;matches()};
  for(const [id,k] of [['category','cat'],['kind','kind']])$('#'+id).onchange=e=>{filter[k]=e.target.value===''?null:+e.target.value;matches()};
 }
}
function go(k){current=k;render();window.scrollTo(0,0)}

let draft=null,ocrText='',imgSrc='',run=0,worker=null,chooseCat=false;
const blank=(kind=0)=>({id:uid(),kind,amount:0,date:today(),name:'',cat:12,mode:0,reason:0,note:'',items:[],time:Date.now()});
function start(data={},scan=false){
 draft={...blank(),...structuredClone(data)};chooseCat=!!draft.name;
 if(!scan){ocrText='';imgSrc='';photo=null}
 editor()
}
function scanSummary(x){
 const n=x.items.filter(i=>i.amount>0).length,rebates=x.items.length-n;
 const matches=x.amount>0&&n&&sum(x.items)===x.amount&&(!x.stated||n===x.stated);
 const parts=[n+' article'+(n>1?'s':'')+(x.stated?' sur '+x.stated:'')+(rebates?' et '+rebates+' remise'+(rebates>1?'s':''):'')];
 if(matches)parts.push('Détail conforme au total');
 else if(x.amount&&n)parts.push('À vérifier');
 const msg=x.ocrMsg||'';
 return '<div class="note scanCheck '+(matches?'good':'warn')+'"><b>'+esc(parts.join(' · '))+'</b><small>'+esc(msg)+'</small></div>'+
 (currentCapture?'<div class="scanActions">'+btn('reframe','Ajuster le cadre','edit')+btn('deepOCR','Lecture approfondie','scan')+'</div>':'')
}
function editor(){
 const x=draft,exists=db.tx.some(t=>t.id===x.id),has=x.items.length>0;
 show(exists?'Modifier l’opération':ocrText?(demo?'Vérifier le ticket fictif':'Vérifier le ticket'):x.bill?'Confirmer le paiement':'Nouvelle opération',
 `<div class="stack">${demo?'<small class="note">Mode exemple · Rien ne sera ajouté à ton carnet personnel.</small>':''}${!x.bill&&!has&&!ocrText?tabs('type',types,x.kind):'<div class="small">'+types[x.kind]+(x.bill?' · charge prévue':'')+'</div>'}
 ${ocrText?`${scanSummary(x)}<details><summary>Voir le ticket et le texte lu</summary>${imgSrc?'<img class="imgpreview" alt="Photo du ticket" src="'+imgSrc+'">':''}<textarea id="raw" aria-label="Texte du ticket">${esc(ocrText)}</textarea>${btn('reparse','Relire le texte corrigé')}</details>`:''}
 ${input('amount',has?'Total payé (€)':'Montant (€)',x.amount?val(x.amount):'','inputmode="decimal" placeholder="0,00" class="amount" autocomplete="off"')}
 ${input('name',x.kind===1?'Origine du revenu':'Magasin ou libellé (facultatif)',x.name,'maxlength="160" placeholder="'+(x.kind===1?'Salaire, autre revenu…':'Ex. Boulangerie')+'"')}
 ${!has&&x.kind!==1?sel('cat','Catégorie',categories,x.cat):''}
 ${has?`<div><div class="row"><h3>Détail du ticket</h3>${btn('additem','Ligne','plus')}</div><small>Prix par ligne, remises en négatif. Les lignes en jaune restent à classer.</small><div id="items"></div><div id="match"></div><div class="row wrap">${btn('additem','Ajouter une ligne','plus')}${btn('dropitems','Garder le total seul')}</div></div>`:''}
 ${!has&&x.kind!==1?btn('additem','Répartir par article','plus'):''}
 <div class="pair">${input('date','Date',x.date,'type="date" max="'+today()+'"')}${sel('mode','Paiement',modes,x.mode)}</div>
 ${x.kind!==1?sel('reason','Pourquoi ? (facultatif)',motifs,x.reason):''}
 ${input('note','Note (facultatif)',x.note,'maxlength="500" placeholder="Un détail à retenir…"')}
 ${exists?btn('del','Supprimer cette opération','trash','text negative'):''}
 ${demo?'':'<small>Seules les informations validées sont conservées dans ce navigateur.</small>'}</div>`,btn('save',exists?'Enregistrer les modifications':'Enregistrer','tick','btn full'));
 if(has)paintLines();
 $('#amount').oninput=reconcile;
 if($('#cat')){
  $('#cat').onchange=()=>{chooseCat=true};
  $('#name').oninput=e=>{if(!chooseCat)$('#cat').value=guess(e.target.value,db)}
 }
 if(!exists&&!ocrText&&!x.amount)$('#amount').focus()
}
function paintLines(){
 $('#items').innerHTML=draft.items.map((i,n)=>`<div class="ticketline">
 <input aria-label="Article ${n+1}" class="iname" placeholder="Article" maxlength="160" value="${esc(i.name)}">
 <input aria-label="Prix ${n+1}" class="iprice" inputmode="text" placeholder="Prix €" value="${i.amount?val(i.amount):''}">
 <select aria-label="Catégorie ${n+1}" class="icat ${i.cat===12?'uncertain':''}">${options(categories,i.cat)}</select>
 ${iconbtn('remove:'+n,'Retirer la ligne '+(n+1),'x')}</div>`).join('');
 $('#items').oninput=e=>{
  let row=e.target.closest('.ticketline'),cat=row.querySelector('select');
  if(e.target.matches('select'))cat.dataset.set='1';
  if(e.target.matches('.iname')&&!cat.dataset.set)cat.value=guess(e.target.value,db,true);
  cat.classList.toggle('uncertain',+cat.value===12);reconcile()
 };reconcile()
}
function readLines(){return Array.from(document.querySelectorAll('.ticketline'),r=>({name:r.querySelector('.iname').value.trim(),amount:cents(r.querySelector('.iprice').value),cat:+r.querySelector('.icat').value}))}
function reconcile(){
 if(!$('#match'))return;
 const lines=readLines(),total=cents($('#amount').value),amount=sum(lines),diff=total-amount;
 if($('.scanCheck'))$('.scanCheck').outerHTML=scanSummary({...draft,amount:total,items:lines}).split('<div class="scanActions">')[0];
 let info=!Number.isFinite(amount)?'Complète les prix de chaque ligne.':!Number.isFinite(total)?'Renseigne le montant payé sur le ticket.':diff?'Écart de '+cash(diff)+' à corriger.':'Le détail correspond au total.';
 $('#match').className='note '+(diff===0?'good':'warn');
 $('#match').innerHTML=(Number.isFinite(amount)?'<b>Lignes · '+cash(amount)+'</b><br>':'')+info+(Number.isFinite(diff)&&diff>0?'<br>'+btn('remainder','Ajouter le reste « À classer »'):'');
}
function readDraft(){
 Object.assign(draft,{name:$('#name').value.trim(),date:$('#date').value,amount:cents($('#amount').value),mode:+$('#mode').value,cat:+($('#cat')?.value??12),note:$('#note').value.trim(),reason:+($('#reason')?.value??0),items:readLines()});
}
async function save(){
 readDraft();const x=structuredClone(draft);delete x.ocrMsg;delete x.stated;
 if(!(x.amount>0))return alert('Indique un montant positif en euros, avec deux décimales au maximum.');
 if(!validDay(x.date)||x.date>today())return alert('Choisis une date valide jusqu’à aujourd’hui. Pour prévoir une facture, ouvre le budget du mois.');
 if(x.bill&&(x.kind!==0||month(x.date)!==month(db.bills.find(b=>b.id===x.bill).date)))return alert('Une charge liée doit rester dans son mois de prévision.');
 if(x.items.some(i=>!i.name||!i.amount))return alert('Complète les articles et les prix ou retire les lignes vides.');
 if(x.items.length&&sum(x.items)!==x.amount)return alert('Le détail doit correspondre au montant payé. Corrige les lignes ou garde uniquement le total.');
 x.name=x.name||(x.kind===1?'Revenu':x.items.length?'Ticket':categories[x.cat]);
 const other=db.tx.filter(t=>t.id!==x.id);
 if(other.some(t=>t.date===x.date&&t.kind===x.kind&&t.amount===x.amount&&norm(t.name)===norm(x.name))&&!confirm('Même date, même libellé et même montant. Enregistrer quand même cette opération en plus ?'))return;
 if(!x.bill&&!x.kind){
  const found=stats(db,month(x.date)).pending.find(b=>b.amount===x.amount&&norm(x.name)===norm(b.name));
  if(found&&confirm('Ce montant correspond à une charge prévue. Marquer cette charge comme réglée ?'))x.bill=found.id
 }
 if(await commit({...db,tx:[x,...other]})){modal.close();if(current==='journal'){activeMonth=month(x.date);filter={}}render();notice(demo?'Ajouté à l’exemple uniquement':'Opération enregistrée')}
}
function analyse(text,img=''){
 let s=parseTicket(text,db);
 if(!text.trim())throw Error('Aucun texte lisible.');
 ocrText=text;imgSrc=img;
 const msg=[metaScan,...s.warn,s.date?'':'Date non lue. Vérifie la date proposée.',s.quality===1?'Montant lu sur la ligne de paiement.':!s.total?'Montant payé non reconnu.':'',s.items.length?'':'Aucune ligne détaillée reconnue.',s.weak?'Vérifie les prix dont les décimales sont peu lisibles.':'Vérifie les prix avant de valider.'].filter(Boolean).join(' ');
 start({name:s.name,date:s.date||today(),amount:s.total,items:s.items,cat:guess(s.name,db),ocrMsg:msg,mode:s.mode,stated:s.stated},true)
}
function sample(){
 let c=document.createElement('canvas');c.width=1000;c.height=940;const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='bold 44px monospace';
 const data=[['MARCHE DES HALLES'],[today().split('-').reverse().join('/')],[''],['FRUITS ET LEGUMES','14,80'],['POULET FERMIER','12,40'],['LAIT','3,20'],['LESSIVE','9,90'],['SHAMPOOING','4,50'],['JEU DE CARTES','6,00'],['REMISE','-1,00'],['TOTAL TTC','49,80'],['CARTE BANCAIRE','49,80']];
 data.forEach(([label,price],i)=>{g.fillText(label,55,75+i*72);if(price)g.fillText(price,930-g.measureText(price).width,75+i*72)});
 return c
}
modal.addEventListener('close',()=>{if(!modal.open)cancelRead()});
function plan(){
 const m=activeMonth,{bills,tx,limit,future,spent,left}=stats(db,m),p=stats(db,addM(m,-1));
 show('Budget · '+fmtM(m),`<div class="stack">
 <div>${input('limit','Plafond du mois, charges comprises (€)',limit?val(limit):'','inputmode="decimal" placeholder="Facultatif"')}<small>Choisis le montant à consacrer à toutes tes dépenses, après avoir réservé ton épargne. Laisse vide pour retirer le plafond.</small></div>
 ${btn('setlimit','Enregistrer le plafond','tick','btn full')}
 ${limit?`<div class="panel stack"><div class="row"><span>Déjà dépensé, net</span><b>${money(spent)}</b></div><div class="row"><span>Charges à régler</span><b>${money(future)}</b></div><div class="row"><strong>Reste prévu</strong><b>${money(left)}</b></div></div>`:''}
 <hr><h3>Charges du mois</h3><small>Les charges prévues sont réservées. Confirme chaque paiement une seule fois en utilisant « Réglée ».</small>
 ${bills.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(b=>{
  let t=tx.find(t=>t.bill===b.id);
  return `<div class="row"><div><strong class="ellips">${esc(b.name)}</strong><small>${fmt(b.date)} · ${money(t?.amount??b.amount)}</small></div><div class="inline">${t?btn('edit:'+t.id,'Payée','tick','text positive'):btn('pay:'+b.id,'Réglée','','btn soft slim')}${!t?iconbtn('bill:'+b.id,'Modifier cette charge','edit'):''}</div></div>`
 }).join('')}
 ${btn('caps','Budgets par catégorie','bilan','btn soft full')}${btn('bill','Prévoir une charge','plus','btn alt full')}
 ${(p.limit||p.bills.length)&&!bills.length&&!limit?btn('copy','Reprendre le mois précédent','loop'):''}
 <small>Les revenus saisis servent au bilan. Ils ne modifient pas le plafond. Ce calcul dépend de tes saisies et ne donne pas ton solde bancaire.</small></div>`)
}
function bill(id){
 const b=db.bills.find(x=>x.id===id)||{name:'',amount:0,date:activeMonth===month(today())?today():activeMonth+'-01',cat:8};
 show('Charge prévue',`<div class="stack">${input('billName','Libellé',b.name,'maxlength="160" placeholder="Loyer, électricité…"')}${input('billAmount','Montant (€)',b.amount?val(b.amount):'','inputmode="decimal"')}${input('billDate','Échéance',b.date,'type="date" min="'+activeMonth+'-01" max="'+monthEnd(activeMonth)+'"')}${sel('billCat','Catégorie',categories,b.cat)}
 ${id?btn('delbill:'+id,'Retirer cette prévision','trash','text negative'):''}</div>`,btn('plan','Retour')+btn('addbill:'+(id||''),'Enregistrer','tick','btn'))
}
function prefs(){
 show('Réglages et sauvegarde',`<div class="stack">
 <h3>Mon carnet personnel</h3><div id="installGroup"></div>
 ${!demo?secureSettings():''}
 <div class="note">Les écritures sont conservées dans ce navigateur sur cet appareil. Si tu effaces les données du navigateur ou changes de téléphone, il te faudra une sauvegarde.</div>
 ${demo?btn('exit','Quitter l’exemple','','btn'):btn('demo','Explorer un exemple fictif','journal','btn soft')}
 ${!demo?`<hr><h3>Mes données</h3>
 ${btn('backup',vaultKey?'Sauvegarde chiffrée (JSON)':'Sauvegarde complète (JSON)','save','btn')}${btn('restore','Restaurer une sauvegarde','loop','btn alt')}${btn('bankCSV','Importer un relevé CSV','journal','btn alt')}${btn('csv','Exporter les écritures (CSV)','save','btn alt')}
 <small>Le CSV reste en clair. Le JSON est chiffré si tu actives le chiffrement du carnet. Le CSV contient une ligne par article ou par opération simple. Seul le JSON permet de restaurer le carnet.</small>
 <details><summary>Effacer le carnet</summary>${btn('erase','Supprimer toutes les données','trash','text negative')}</details>`:''}
 <hr>${btn('testocr','Tester le scanner','scan','btn soft')}<details><summary>À propos de la lecture des tickets</summary>
 <p class="small">Les images et PDF sont traités dans ce navigateur. Les photos ne sont pas conservées par le carnet. Le classement s’appuie sur des mots clés et sur les libellés déjà classés. Une photo floue, un ticket abrégé ou plusieurs prix sur une ligne peuvent fausser la lecture.</p>
 <small>Lecture avec <a href="Tesseract-LICENSE.md">Tesseract.js</a>, <a href="LICENCE-Apache.txt">Tesseract et le modèle français</a>, <a href="PDFjs-LICENSE.txt">PDF.js</a>. Police <a href="OFL.txt">DM Sans</a>.</small></details>
 </div>`);setupInstall()
}
function download(csv){
 let data=vaultKey?JSON.stringify({...JSON.parse(lastSaved),bio:undefined}):JSON.stringify(db),ext='json';
 if(csv){
  let rows=[['Opération','Date','Type','Libellé','Article','Catégorie','Montant signé (€)','Paiement','Motif','Note']];
  for(let t of [...db.tx].sort(sortDate))for(let i of linesOf(t))rows.push([t.id,t.date,types[t.kind],t.name,t.items.length?i.name:'',t.kind===1?'Revenu':categories[i.cat],val(i.amount*(t.kind===0?-1:1)),modes[t.mode],motifs[t.reason],t.note]);
  data='\ufeff'+rows.map(row=>row.map((v,k)=>'"'+((k!==6&&/^[\s]*[=+@-]/.test(v)?"'":'')+v).replaceAll('"','""')+'"').join(';')).join('\r\n');ext='csv';
 }
 let link=document.createElement('a');link.download='Au-fil-du-mois-'+today()+'.'+ext;link.href=URL.createObjectURL(new Blob([data],{type:csv?'text/csv;charset=utf-8':'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('#restore').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f||demo)return;
 try{
  await restoreInput(JSON.parse(await f.text()));
 }catch{alert('Sauvegarde non reconnue. Le carnet est inchangé.')}
};
let liveDB;
function exampleDB(){
 const a=initDB(),m=month(today()),d=today();
 a.limits[m]=170000;
 const add=(name,amount,cat,n,reason=1,kind=0,items=[])=>a.tx.push({...blank(kind),date:shift(d,-n),name,cat,amount,reason,items,time:Date.now()-n*1000});
 add('Marché des Halles',4980,0,0,1,0,[['Fruits et légumes',1480,0],['Poulet fermier',1240,0],['Lait',320,0],['Lessive',990,1],['Shampooing',450,2],['Jeu de cartes',600,6],['Remise',-100,6]].map(([name,amount,cat])=>({name,amount,cat})));
 add('Café de la place',280,4,0,2);add('Station-service',5710,3,1);add('Boulangerie',490,0,2);add('Cinéma',2160,6,2,2);add('Pharmacie',1340,5,4,3);add('Supermarché',8320,0,5);add('Librairie',1490,6,6,4);add('Abonnement mobile',1599,9,10);add('Loyer',68000,8,Math.min(25,day(d).getDate()-1));add('Salaire',204000,11,day(d).getDate()-1,0,1);
 add('Épicerie',3450,0,33);add('Essence',4200,3,36);add('Café de la place',350,4,32,2);
 a.bills=[{name:'Électricité',id:uid(),date:monthEnd(m),cat:8,amount:7850}];return a
}
document.addEventListener('click',async e=>{
 const button=e.target.closest('[data-go]');if(!button||locked)return;const [k,v]=button.dataset.go.split(':');
 switch(k){
 case 'home':case 'journal':case 'bilan':activeMonth=month(today());period=metric=0;filter={};go(k);break;
 case 'prev':case 'next':{
  const next=addM(activeMonth,(k==='next'?1:-1)*(current==='bilan'&&period===2?12:1));
  if(next<'1900-01'||next>'2199-12')return;activeMonth=next;filter={};render();break}
 case 'eyes':masked=!masked;render();break;
 case 'prefs':prefs();break;
 case 'demo':if(!demo){liveDB=db;db=exampleDB();demo=true;modal.close();go('home')}break;
 case 'exit':if(demo){db=liveDB;demo=false;modal.close();go('home')}break;
 case 'clear':filter={};render();break;
 case 'day':activeMonth=month(v);filter={from:v,to:v};go('journal');break;
 case 'period':period=+v;render();break;
 case 'metric':metric=+v;render();break;
 case 'group':filter={from:interval[0],to:interval[1],by:groupBy,group:selectedGroups[+v].label};go('journal');break;
 case 'small':{let [from,to]=range();filter={from,to,small:true};go('journal');break}
 case 'new':start();break;
 case 'edit':start(db.tx.find(t=>t.id===v));break;
 case 'close':case 'cancel':modal.close();break;
 case 'save':await save();break;
 case 'del':if(confirm('Supprimer cette opération ?')&&await commit({...db,tx:db.tx.filter(t=>t.id!==draft.id)})){modal.close();render();notice('Opération retirée')}break;
 case 'type':readDraft();draft.kind=+v;editor();break;
 case 'additem':case 'remove':case 'dropitems':case 'remainder':{
  let y=modal.scrollTop;readDraft();
  if(k==='additem')draft.items.push({name:'',amount:0,cat:12});
  if(k==='remove')draft.items.splice(+v,1);
  if(k==='dropitems'){if(!confirm('Retirer les lignes et conserver seulement le total ?'))return;draft.items=[]}
  if(k==='remainder')draft.items.push({name:'Reste du ticket',cat:12,amount:draft.amount-sum(draft.items)});
  editor();modal.scrollTop=y;if(k==='additem')Array.from(document.querySelectorAll('.iname')).at(-1).focus();break}
 case 'scan':scan();break;
 case 'rotate':rotatePhoto();break;
 case 'readPhoto':cropPhoto();break;
 case 'reframe':cropScreen(true);break;
 case 'deepOCR':if(currentCapture&&confirm('Relire la photo en cinq passages ? Les corrections en cours seront remplacées.'))readAll([currentCapture],false,true);break;
 case 'testocr':readAll([sample()],true);break;
 case 'example':if(!demo){liveDB=db;db=exampleDB();demo=true}db.tx=db.tx.filter(t=>!(norm(t.name)==='marche des halles'&&t.amount===4980));go('home');readAll([sample()]);break;
 case 'restore':$('#'+k).click();break;
 case 'reparse':{const raw=$(k==='paste'?'#pasted':'#raw').value;if(raw.trim())analyse(raw,k==='paste'?'':imgSrc);else alert('Colle d’abord le texte du ticket.');break}
 case 'plan':plan();break;
 case 'setlimit':{
  let n=cents($('#limit').value),limits={...db.limits};
  if(!$('#limit').value.trim())delete limits[activeMonth];else if(n>0)limits[activeMonth]=n;else return alert('Entre un plafond positif ou laisse le champ vide.');
  if(await commit({...db,limits})){render();plan()}break}
 case 'bill':bill(v);break;
 case 'addbill':{
  const b={id:v||uid(),name:$('#billName').value.trim(),date:$('#billDate').value,amount:cents($('#billAmount').value),cat:+$('#billCat').value};
  if(!b.name||!(b.amount>0)||!validDay(b.date)||month(b.date)!==activeMonth)return alert('Vérifie le nom, le montant et la date dans le mois choisi.');
  if(await commit({...db,bills:[...db.bills.filter(t=>t.id!==b.id),b]})){plan();render()}break}
 case 'delbill':if(confirm('Retirer cette prévision ?')&&await commit({...db,bills:db.bills.filter(t=>t.id!==v)})){plan();render()}break;
 case 'pay':{const b=db.bills.find(b=>b.id===v);if(activeMonth>month(today()))return alert('Le mois de cette charge n’a pas encore commencé.');start({name:b.name,amount:b.amount,date:b.date>today()?today():b.date,mode:2,cat:b.cat,bill:v,reason:1});break}
 case 'copy':{const p=stats(db,addM(activeMonth,-1)),limits={...db.limits};
  if(p.limit)limits[activeMonth]=p.limit;
  const bills=p.bills.map(b=>({...b,id:uid(),date:[activeMonth+b.date.slice(7),monthEnd(activeMonth)].sort()[0]}));
  if(await commit({...db,bills:[...db.bills,...bills],limits})){plan();render()}break}
 case 'backup':case 'csv':if(!demo&&(!vaultKey||k!=='csv'||confirm('Le CSV sera en clair. Continuer ?')))download(k==='csv');break;
 case 'erase':if(!demo&&confirm('Les opérations, les charges et les plafonds de ce navigateur seront perdus. Continuer ?')&&prompt('Saisis EFFACER pour confirmer.')==='EFFACER'&&await commit(initDB())){modal.close();go('home')}break
 }
});
render();
let shown=today();function refresh(){if(shown!==today()&&!modal.open){shown=today();render()}}
setInterval(refresh,45000);document.addEventListener('visibilitychange',refresh);window.addEventListener('storage',e=>{if(e.key===storageKey){if(locked||(!modal.open&&!demo))location.reload();else notice('Carnet modifié dans un autre onglet. Recharge la page.')}});

