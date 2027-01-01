// Production consent control. Analytics/attribution are handled elsewhere;
// this file never loads an optional provider or posts data.
import './cookie-consent-v11.css';
export const productionCookieMode=import.meta.env.VITE_KAPITECH_RELEASE_MODE==='production';
export const consentStorageKey=productionCookieMode?'kapitech_cookie_consent':'kapitech-preview-cookie-preferences-v7';
let volatileChoice;
const validChoice=value=>value==='accepted'||value==='necessary';
export function getCookieConsent(){
 if(volatileChoice!==undefined)return volatileChoice;
 try{
  const value=window.localStorage.getItem(consentStorageKey);
  return validChoice(value)?value:volatileChoice===undefined?null:volatileChoice;
 }catch{return volatileChoice===undefined?null:volatileChoice}
}
function removeOptionalStorage(){
 if(!productionCookieMode)return;
 // Match the previous public website's recognised optional analytics keys.
 // Never reset language, form drafts or unrelated website cookies.
 try{localStorage.removeItem('kapitech_attribution_v1');localStorage.removeItem('kapitech_anonymous_id_v1')}catch{}
 try{
  const cookies=String(document.cookie||'').split(';').map(x=>x.trim().split('=')[0]).filter(n=>/^_ga(?:_|$)/i.test(n)||/^_gid$/i.test(n));
  for(const name of cookies){
    const domains=['',location.hostname,'.'+location.hostname,...(location.hostname==='kapitech.id'||location.hostname.endsWith('.kapitech.id')?['.kapitech.id']:[])];
    for(const domain of new Set(domains)){document.cookie=name+'=; Path=/;'+(domain?' Domain='+domain+';':'')+' Max-Age=0; SameSite=Lax'}
  }
 }catch{}
}
export function setCookieConsent(choice){
 if(choice!=='reset'&&!validChoice(choice))return;
 volatileChoice=choice==='reset'?null:choice;
 try{if(choice==='reset')localStorage.removeItem(consentStorageKey);else localStorage.setItem(consentStorageKey,choice)}catch{}
 if(productionCookieMode){
  if(choice!=='accepted')removeOptionalStorage();
  // Existing attribution/analytics listen for this verified legacy event.
  // A reset means no new consent and must be treated as "necessary" until
  // the visitor explicitly opts in again.
  window.dispatchEvent(new CustomEvent('kapitech_consent_changed',{detail:{choice:choice==='reset'?'necessary':choice,reset:choice==='reset'}}));
 }
}
const languages={
 en:{label:'Cookie preferences',title:'Your privacy choices.',body:'Essential storage keeps this website working. Optional analytics and attribution run only with your consent and when configured.',policy:'Cookie policy',preferences:'Manage preferences',necessary:'Only necessary',accept:'Accept all'},
 id:{label:'Preferensi cookie',title:'Pilihan privasi Anda.',body:'Penyimpanan esensial menjaga fungsi website. Analytics dan attribution opsional hanya berjalan dengan persetujuan Anda dan jika dikonfigurasi.',policy:'Kebijakan cookie',preferences:'Kelola preferensi',necessary:'Hanya yang diperlukan',accept:'Terima semua'}
};
const currentLang=()=>document.documentElement.lang==='id'?'id':'en';
const isPreferencePage=()=>location.pathname.replace(/\/+$/,'')==='/cookie-preferences';
let mounted=false;
export function mountCookieConsent(){
 // Explicit opt-in build mode only. Private previews remain unchanged.
 if(mounted||!productionCookieMode)return;
 mounted=true;
 let banner=null,sizeObserver=null,langObserver=null;
 function applyLang(){
  if(!banner)return;
  const strings=languages[currentLang()];
  banner.setAttribute('aria-label',strings.label);
  for(const element of banner.querySelectorAll('[data-cookie-copy]'))element.textContent=strings[element.dataset.cookieCopy];
 }
 function clear(){
  sizeObserver?.disconnect();sizeObserver=null;langObserver?.disconnect();langObserver=null;
  document.body.classList.remove('has-kapitech-cookie-banner');document.body.style.removeProperty('--kapitech-cookie-banner-space');
  banner?.remove();banner=null;
 }
 function sync(){
  if(getCookieConsent()||isPreferencePage()){clear();return}
  if(banner){applyLang();return}
  banner=document.createElement('aside');banner.className='kapi-cookie-v11';
  banner.setAttribute('role','region');
  banner.innerHTML='<div class="kapi-cookie-v11-text"><p class="kapi-cookie-v11-title" data-cookie-copy="title"></p><p class="kapi-cookie-v11-description" data-cookie-copy="body"></p><div class="kapi-cookie-v11-links"><a href="/cookie-policy" data-cookie-copy="policy"></a><a href="/cookie-preferences" data-cookie-copy="preferences"></a></div></div><div class="kapi-cookie-v11-actions"><button type="button" data-cookie-choice="necessary" data-cookie-copy="necessary"></button><button type="button" data-cookie-choice="accepted" data-cookie-copy="accept"></button></div>';
  applyLang();document.body.appendChild(banner);
  document.body.classList.add('has-kapitech-cookie-banner');
  const measure=()=>{if(banner)document.body.style.setProperty('--kapitech-cookie-banner-space',(banner.offsetHeight+32)+'px')};
  measure();if(typeof ResizeObserver==='function'){sizeObserver=new ResizeObserver(measure);sizeObserver.observe(banner)}
  langObserver=new MutationObserver(applyLang);langObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  banner.addEventListener('click',event=>{
   const control=event.target.closest('[data-cookie-choice]');if(!control)return;
   const keyboard=event.detail===0;
   setCookieConsent(control.dataset.cookieChoice);
   // Remove the notice whether or not browser storage is available.
   clear();
   if(keyboard){const main=document.querySelector('#main,main');if(main){if(!main.hasAttribute('tabindex'))main.setAttribute('tabindex','-1');main.focus({preventScroll:true})}}
  });
 }
 window.addEventListener('kapitech_consent_changed',sync);
 window.addEventListener('storage',event=>{if(event.key===consentStorageKey||event.key===null){volatileChoice=undefined;sync()}});
 window.addEventListener('kapitech_open_cookie_preferences',()=>{if(!isPreferencePage())location.assign('/cookie-preferences')});
 sync();
}
