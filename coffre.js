'use strict';
const encode64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=16000)s+=String.fromCharCode(...bytes.slice(i,i+16000));return btoa(s)};
const decode64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const rng=n=>crypto.getRandomValues(new Uint8Array(n));
const utf=new TextEncoder(),txtDecoder=new TextDecoder();
let vaultKey=null,vaultSalt=null,bioInfo=null,inSave=false,timeoutSave=null;
async function keyForVault(password,salt){
 const start=await crypto.subtle.importKey('raw',utf.encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,hash:'SHA-256',iterations:600000},start,{name:'AES-GCM',length:256},true,['encrypt','decrypt'])
}
async function seal(data,key){
 const iv=rng(12),body=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,data));
 return {iv:encode64(iv),body:encode64(body)}
}
async function unseal(env,key){return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:decode64(env.iv)},key,decode64(env.body)))}
async function packSecure(next,key,salt,bio){
 const sealed=await seal(utf.encode(JSON.stringify(next)),key);
 return JSON.stringify({format:'afdm2',salt:encode64(salt),...sealed,...(bio?{bio}:{})})
}
async function unpackSecure(envelope,key){
 const out=JSON.parse(txtDecoder.decode(await unseal(envelope,key)));
 if(!validDB(out))throw Error('Sauvegarde non reconnue.');return out
}
async function persist(next,key=vaultKey,salt=vaultSalt,bio=bioInfo){
 if(inSave){alert('Un enregistrement est en cours.');return false}
 if(locked){alert('Déverrouille le carnet.');return false}
 inSave=true;
 try{
  const value=key?await packSecure(next,key,salt,bio):JSON.stringify(next);
  if(localStorage.getItem(storageKey)!==lastSaved)throw Error('Carnet modifié dans un autre onglet. Recharge l’application pour voir les modifications.');
  localStorage.setItem(storageKey,value);lastSaved=value;return true
 }catch(e){alert(e.name==='QuotaExceededError'?'Stockage plein. Sauvegarde le carnet avant de libérer de l’espace.':e.message||'Sauvegarde locale impossible.');return false}
 finally{inSave=false}
}
function lockNow(){
 if(!vaultKey||inSave)return;
 document.body.style.visibility='hidden';location.reload()
}
function postpone(){clearTimeout(timeoutSave);if(vaultKey)timeoutSave=setTimeout(()=>{if(!inSave)lockNow();else postpone()},300000)}
for(const ev of ['pointerdown','keydown','input','touchstart'])document.addEventListener(ev,postpone,{passive:true});
let leftPage=0;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)leftPage=Date.now();else if(vaultKey&&leftPage&&Date.now()-leftPage>300000)lockNow()
});
const bioPossible=()=>!!(window.PublicKeyCredential&&navigator.credentials?.create&&navigator.credentials?.get&&window.isSecureContext);
async function getPRF(id,salt){
 const answer=await navigator.credentials.get({publicKey:{allowCredentials:[{type:'public-key',id:decode64(id)}],userVerification:'required',challenge:rng(32),extensions:{prf:{eval:{first:decode64(salt)}}},timeout:60000}});
 const secret=answer?.getClientExtensionResults()?.prf?.results?.first;
 if(!secret)throw Error('Cet appareil ne prend pas en charge les clés d’accès avec chiffrement.');
 return crypto.subtle.importKey('raw',secret,{name:'AES-GCM'},false,['encrypt','decrypt'])
}
async function enroll(){
 const reg=await navigator.credentials.create({publicKey:{rp:{name:'Au fil du mois'},user:{id:rng(32),name:'Mon carnet local',displayName:'Au fil du mois'},challenge:rng(32),pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},extensions:{prf:{}},timeout:60000}});
 if(!reg?.getClientExtensionResults()?.prf?.enabled)throw Error('Le déverrouillage local n’est pas pris en charge par ce gestionnaire de clés. Utilise la phrase secrète.');
 const id=encode64(new Uint8Array(reg.rawId)),salt=encode64(rng(32)),key=await getPRF(id,salt);
 const info={id,salt,...await seal(new Uint8Array(await crypto.subtle.exportKey('raw',vaultKey)),key)};
 if(await persist(db,vaultKey,vaultSalt,info)){bioInfo=info;prefs()}
}
function unlockScreen(){
 const env=JSON.parse(lastSaved);
 document.body.classList.add('locked');
 const panel=document.createElement('section');panel.id='gate';panel.className='card stack';document.body.appendChild(panel);
 panel.innerHTML=`<img width="44" src="marque.svg" alt=""><h1>Mon carnet</h1>
 <small>Ton budget est verrouillé sur cet appareil.</small>${env.bio&&bioPossible()?btn('biologin','Déverrouiller avec l’appareil','lock','btn'):''}
 ${input('unlockKey','Phrase secrète','','type="password" autocomplete="current-password"')}
 ${btn('unlock','Ouvrir mon carnet','','btn soft')}<small id="lockMsg" role="status"></small><small>La phrase reste sur cet appareil. Si tu l’as perdue, elle ne peut pas être récupérée par l’application.</small>`;
 $('#unlockKey').onkeydown=e=>{if(e.key==='Enter')login(false)}
}
async function login(byDevice){
 const env=JSON.parse(lastSaved);let key;
 $('#lockMsg').textContent='Ouverture…';
 try{
 if(byDevice){
  const k=await getPRF(env.bio.id,env.bio.salt);key=await crypto.subtle.importKey('raw',await unseal(env.bio,k),'AES-GCM',true,['encrypt','decrypt'])
 }else key=await keyForVault($('#unlockKey').value,decode64(env.salt));
 db=await unpackSecure(env,key);
 vaultKey=key;vaultSalt=decode64(env.salt);bioInfo=env.bio||null;locked=false;
 $('#gate')?.remove();document.body.classList.remove('locked');postpone();go('home');updateHash()
 }catch(e){if($('#lockMsg'))$('#lockMsg').textContent=byDevice?'Vérification indisponible. Essaie la phrase secrète.':'Phrase incorrecte ou données altérées.'}
}
function secureSettings(){
 return `<div class="panel stack"><h3>${vaultKey?'Carnet chiffré':'Confidentialité'}</h3>
 <small>${vaultKey?'Verrouillage après cinq minutes sans action. Les sauvegardes JSON sont chiffrées.':'Le stockage local est en clair pour le moment. Active le chiffrement avant de saisir ton budget sur un appareil partagé.'}</small>
 ${vaultKey?btn('lock','Verrouiller maintenant','lock','btn soft'):''}
 ${btn('protect',vaultKey?'Changer la phrase secrète':'Activer le chiffrement','lock','btn alt')}
 ${vaultKey&&bioPossible()?btn(bioInfo?'removebio':'bio',bioInfo?'Désactiver l’accès par l’appareil':'Configurer l’empreinte ou le code de l’appareil'):''}</div>`
}
function protect(){
 show('Chiffrer mon carnet',`<div class="stack"><div class="note warn">Conserve ta phrase secrète en lieu sûr. Sans elle, aucune réinitialisation ne permettra de récupérer une sauvegarde chiffrée.</div>
 ${input('secret1','Phrase secrète · 12 caractères minimum','','type="password" autocomplete="new-password"')}${input('secret2','Confirmer la phrase','','type="password" autocomplete="new-password"')}
 <small>Un changement de phrase désactive la clé d’accès locale. Les sauvegardes précédentes gardent leur ancienne phrase.</small></div>`,btn('makekey','Enregistrer et chiffrer','lock','btn full'))
}
async function makeKey(){
 const pw=$('#secret1').value;
 if(pw.length<12||pw!==$('#secret2').value)return alert('Vérifie la longueur et la confirmation de la phrase.');
 if(!crypto.subtle)return alert('Ouvre la version HTTPS dans Chrome.');
 const salt=rng(16),key=await keyForVault(pw,salt);
 if(await persist(db,key,salt,null)){vaultKey=key;vaultSalt=salt;bioInfo=null;postpone();render();prefs()}
}
let waitingRestore=null;
async function restoreInput(next){
 if(next?.format==='afdm2'){
  waitingRestore=next;show('Sauvegarde chiffrée',`<div class="stack">${input('backupKey','Phrase secrète de la sauvegarde','','type="password" autocomplete="off"')}<small>La restauration active le chiffrement avec cette phrase.</small></div>`,btn('doRestore','Lire la sauvegarde','lock','btn full'));return
 }
 if(!validDB(next))throw Error();
 if(confirm('Cette sauvegarde contient '+next.tx.length+' opérations. Remplacer le carnet de ce navigateur par cette sauvegarde ?')&&await commit(next)){modal.close();go('home');notice('Sauvegarde restaurée')}
}
async function restoreSecure(){
 try{
  const salt=decode64(waitingRestore.salt),key=await keyForVault($('#backupKey').value,salt),next=await unpackSecure(waitingRestore,key);
  if(confirm('Remplacer le carnet par cette sauvegarde de '+next.tx.length+' opérations ?')&&await persist(next,key,salt,null)){
   vaultKey=key;vaultSalt=salt;bioInfo=null;db=next;waitingRestore=null;postpone();modal.close();go('home');notice('Carnet restauré')
  }
 }catch{alert('Phrase incorrecte ou sauvegarde invalide. Le carnet reste inchangé.')}
}
document.addEventListener('click',async e=>{
 const k=e.target.closest('[data-go]')?.dataset.go;
 if(locked){if(k==='unlock'||k==='biologin')await login(k==='biologin');return}
 if(demo)return;
 switch(k){
 case 'protect':protect();break;
 case 'makekey':await makeKey();break;
 case 'lock':lockNow();break;
 case 'bio':try{await enroll()}catch(e){alert(e.message||'Opération interrompue. La phrase reste disponible.')}break;
 case 'removebio':if(await persist(db,vaultKey,vaultSalt,null)){bioInfo=null;prefs()}break;
 case 'doRestore':await restoreSecure();break
 }
});
if(locked)unlockScreen();

