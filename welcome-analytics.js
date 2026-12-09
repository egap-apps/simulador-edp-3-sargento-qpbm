/* V3.14.1 — entrada opcional e estatísticas de uso mediante consentimento. */
(function(){'use strict';
const guestKey='edp_entry_guest_v141', consentKey='edp_analytics_consent_v141';
const $=id=>document.getElementById(id);
const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const remove=k=>{try{localStorage.removeItem(k)}catch{}};
let guestThisSession=false, wasAccount=false, started=false, loaded=false, choice=read(consentKey);
const mid=window.EDP_FIREBASE_CONFIG?.measurementId;
const configured=typeof mid==='string'&&/^G-[A-Z0-9]+$/.test(mid);
const modes=new Set(['complete','grouped','random40','subject-legislation','subject-legal','subject-professional','year-2023','year-2024','year-2025','year-2026','directed','adaptive','errors','sim-errors','flashcards']);
const events=new Set(['edp_sim_start','edp_sim_resume','edp_sim_complete','edp_study_start']);
const safeUrl=()=>location.origin+location.pathname;
function analyticsStart(){if(!configured||choice!=='allow')return;window['ga-disable-'+mid]=false;if(loaded){window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});return;}loaded=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});window.gtag('consent','update',{analytics_storage:'granted'});window.gtag('js',new Date());window.gtag('config',mid,{allow_google_signals:false,allow_ad_personalization_signals:false,send_page_view:false,page_location:safeUrl(),page_referrer:'',page_title:'Preparatório EDP'});window.gtag('event','page_view',{page_location:safeUrl(),page_referrer:'',page_title:'Preparatório EDP'});const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(mid);s.onerror=()=>{loaded=false};document.head.appendChild(s);}
function event(name,mode){try{if(!configured||choice!=='allow'||!loaded||!events.has(name)||!modes.has(mode))return;window.gtag('event',name,{study_mode:mode,page_location:safeUrl(),page_referrer:'',page_title:'Preparatório EDP'})}catch(e){console.warn('EDP analytics unavailable')}}
function setConsent(allow){choice=allow?'allow':'deny';write(consentKey,choice);if(configured){window['ga-disable-'+mid]=!allow;if(allow)analyticsStart();else if(loaded)window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});}privacyUI();}
function privacyUI(){const p=$('edpPrivacy');if(!p)return;p.hidden=!configured||choice!==null;const b=$('edpPrivacyMenu');if(b)b.hidden=!configured;const t=$('edpPrivacyStatus');if(t)t.textContent=choice==='allow'?'Estatísticas permitidas neste navegador.':'Estatísticas desativadas neste navegador.';}
function openPrivacy(){if(!configured)return;const p=$('edpPrivacy');p.hidden=false;p.scrollIntoView({behavior:'smooth',block:'center'});}
function openWelcome(){const d=$('edpWelcome');if(!d.open){d.showModal();document.body.classList.add('edp-welcome-lock');}syncWelcome();}
function closeWelcome(){const d=$('edpWelcome');if(d.open)d.close();document.body.classList.remove('edp-welcome-lock');}
function syncWelcome(){const signed=window.edpCloud.isAccount();const original=$('edpCloudLogin');$('edpWelcomeGoogle').disabled=original.disabled||signed;$('edpWelcomeStatus').textContent=$('edpCloudStatus').textContent;$('edpWelcomeRetry').hidden=$('edpCloudRetry').hidden;if(signed){wasAccount=true;guestThisSession=false;remove(guestKey);closeWelcome();}else if(wasAccount){wasAccount=false;guestThisSession=false;remove(guestKey);openWelcome();}}
function guest(){if(window.edpCloud.isAccount())return;guestThisSession=true;write(guestKey,'yes');closeWelcome();}
function start(){if(started)return;started=true;wasAccount=window.edpCloud.isAccount();const d=$('edpWelcome');d.addEventListener('cancel',e=>e.preventDefault());const observer=new MutationObserver(syncWelcome);for(const id of ['edpCloudLogin','edpCloudRetry','edpCloudStatus','edpCloudIdentity'])observer.observe($(id),{attributes:true,childList:true,characterData:true,subtree:true});if(!wasAccount&&!guestThisSession&&read(guestKey)!=='yes')openWelcome();else syncWelcome();privacyUI();if(choice==='allow')analyticsStart();}
window.edpEntry={start,guest,login(){window.edpCloud.login()},retry(){window.edpCloud.sync()},openPrivacy,setConsent,event};
})();
