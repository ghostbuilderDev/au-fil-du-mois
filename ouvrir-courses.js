'use strict';
// Cette adresse n'est pas dans le cache des anciennes versions.
// Une visite ne modifie jamais les écritures. Le choix reste dans le carnet.
(async function openNotebook(){
 const note=document.getElementById('info'),resume=document.getElementById('resume');
 const sector=location.hash.match(/^#(\d{5})$/);
 if(sector)resume.href='./#courses-'+sector[1];
 const sw=navigator.serviceWorker;
 const open=()=>location.replace(resume.href);
 if(!sw?.controller)return open();
 const timer=setTimeout(()=>{resume.hidden=false},6000);
 try{
  const reg=await sw.getRegistration('./');
  if(!reg||reg.scope!==new URL('./',location.href).href)return open();
  note.textContent='Vérification de la version de l’application…';
  if(!reg.waiting&&!reg.installing)await reg.update();
  // Si une ancienne version est déjà en attente, vérifier la suivante aussi.
  for(let i=0;i<2;i++){
   const worker=reg.waiting||reg.installing;
   if(!worker)break;
   note.textContent='Mise à jour du comparateur et de l’application…';
   await new Promise((ok,fail)=>{
    function advance(){
     if(worker.state==='installed'){worker.postMessage({type:'apply'});return}
     if(!['activated','redundant'].includes(worker.state))return;
     worker.removeEventListener('statechange',advance);
     if(worker.state==='activated')ok();else fail()
    }
    worker.addEventListener('statechange',advance);advance()
   });
   if(!i)await reg.update()
  }
  clearTimeout(timer);open()
 }catch{
  clearTimeout(timer);note.textContent='La mise à jour n’a pas abouti. Si tu ne vois pas le menu Courses, reconnecte-toi et rouvre ce lien.';
  resume.hidden=false
 }
})();
