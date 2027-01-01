'use strict';
let installPrompt=null,offlineMessage='Préparation du mode hors ligne…',pendingUpdate=null;
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function updateOffline(){
 const label=$('.offline-state');if(label&&label.textContent!==offlineMessage)label.textContent=offlineMessage;
 if($('#installGroup'))setupInstall();
 if(pendingUpdate&&!$('#newVersion')&&!locked){
  const button=document.createElement('button');button.id='newVersion';button.className='text full';button.dataset.go='prefs';button.textContent='Mise à jour disponible · Ouvrir les réglages';
  $('#status').after(button)
 }
}
function setupInstall(){
 const group=$('#installGroup');if(!group)return;
 group.innerHTML='<small>Au fil du mois · 4.1.0</small><p class="small">'+esc(offlineMessage)+'</p>'+
 (standalone()?'<small>Application installée</small>':btn('installPwa','Installer sur mon téléphone','save','btn soft full'))+
 (pendingUpdate?btn('refreshPwa','Appliquer la mise à jour','loop','btn full'):'')
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;setupInstall()});
window.addEventListener('appinstalled',()=>{installPrompt=null;setupInstall();notice('Application installée')});
document.addEventListener('click',async e=>{
 const k=e.target.closest('[data-go]')?.dataset.go;
 if(k==='installPwa'){
  if(installPrompt){const p=installPrompt;installPrompt=null;await p.prompt();await p.userChoice;setupInstall()}
  else show('Installer sur Android','<div class="stack"><p>Ouvre le lien de l’application dans Chrome, puis ouvre son menu ⋮ et choisis « Ajouter à l’écran d’accueil » ou « Installer l’application ».</p><div class="note">Attends la confirmation du mode hors ligne avant de couper Internet. Utilise toujours le même navigateur pour retrouver tes données.</div></div>',btn('prefs','Retour','','btn soft'))
 }
 if(k==='refreshPwa'&&pendingUpdate){navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});pendingUpdate.postMessage({type:'apply'})}
});
new MutationObserver(()=>{const label=$('.offline-state');if(label&&label.textContent!==offlineMessage)label.textContent=offlineMessage}).observe($('#body'),{childList:true});
async function installCache(){
 if(!('serviceWorker' in navigator)||!window.isSecureContext){offlineMessage='Pour installer l’application, ouvre son adresse HTTPS dans Chrome.';updateOffline();return}
 try{
 const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
 function check(){
  if(reg.waiting&&navigator.serviceWorker.controller)pendingUpdate=reg.waiting;
  if(reg.active?.state==='activated')offlineMessage='Application et OCR disponibles hors ligne';
  updateOffline()
 }
 function follow(){
  const worker=reg.installing;
  worker?.addEventListener('statechange',()=>{if(worker.state==='redundant'&&!reg.active)offlineMessage='Installation interrompue. Reconnecte-toi puis recharge la page.';check()});check()
 }
 reg.addEventListener('updatefound',follow);follow();
 navigator.serviceWorker.ready.then(check);
 }catch(e){offlineMessage='Mode hors ligne indisponible. Recharge la page en ligne.';updateOffline()}
}
installCache();


window.addEventListener('hashchange',startFromLink);
startFromLink();
