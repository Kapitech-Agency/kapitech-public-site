import {contactDetails} from './company-data-v5.js';
import {socialIcons} from './social-icons.js';
import {mountEditorialMotion} from './motion-v6.js';
import {mountMobileMotion} from './mobile-motion-v13.js';
import {mountSoftScroll} from './scroll-v7.js';
import {isProductionRelease} from './cms-api.js';
export const prefersReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const logo='<img src="/brand/kapitech-white.png" alt="" class="brand-symbol"><span>KAPITECH<sup>®</sup></span>';
const languageKey=isProductionRelease?'kapitech_lang':'kapitech-preview-language';
let initialLanguage;
// English is the primary language for every new visit and reload. Only a
// deliberate same-tab language choice carries between internal page links.
export const locale=()=>{
 if(document.documentElement.dataset.languageMounted==='true')return document.documentElement.lang==='id'?'id':'en';
 if(initialLanguage)return initialLanguage;
 initialLanguage='en';
 try{
  const navigation=performance.getEntriesByType('navigation')[0]?.type;
  const internal=!!document.referrer&&new URL(document.referrer).origin===location.origin;
  if(internal&&navigation!=='reload'&&sessionStorage.getItem(languageKey)==='id')initialLanguage='id';
  sessionStorage.setItem(languageKey,initialLanguage);
  localStorage.removeItem(languageKey); // retire only the obsolete persistent language preference
 }catch{}
 document.documentElement.lang=initialLanguage;
 return initialLanguage;
};
export const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const tr=(en,id)=>'<span data-en="'+esc(en)+'" data-id="'+esc(id)+'">'+esc(en)+'</span>';
export const pill=(label,href,id=label,mode='primary',arrow='→')=>'<a class="'+mode+' cta-motion" href="'+esc(href)+'">'+tr(label,id)+'<span class="arrow" aria-hidden="true" data-arrow="'+esc(arrow)+'">'+arrow+'</span></a>';
const navs=[['Work','Karya','/work/'],['Services','Layanan','/services/'],['Agency','Agensi',isProductionRelease?'/about/':'/agency/'],['Insights','Insight','/insights/'],['Careers','Karier','/careers/']];
function navActive(path,href){if((href==='/agency/'||href==='/about/')&&['/about','/studio','/agency'].includes(path.replace(/\/$/,'')))return true;return path.startsWith(href.replace(/\/$/,''));}
export function headerHTML(path,dark=false){return '<header id="header" class="site-header '+(dark?'dark':'')+'"><div class="nav-shell"><a class="brand" href="/" aria-label="Kapitech home">'+logo+'</a><nav id="primary-nav" aria-label="Main navigation">'+navs.map(([en,id,href])=>'<a href="'+href+'" '+(navActive(path,href)?'aria-current="page"':'')+'>'+tr(en,id)+'</a>').join('')+'<a class="mobile-start" href="/contact/">'+tr('Start a project','Mulai proyek')+' <span aria-hidden="true">→</span></a></nav><div class="nav-right"><div class="languages" role="group" aria-label="Language"><button aria-pressed="true" data-lang="en" aria-label="EN — English">EN</button><button aria-pressed="false" data-lang="id" aria-label="ID — Bahasa Indonesia">ID</button></div>'+pill('Start a project','/contact/','Mulai proyek','primary nav-cta','→').replace('<a ',path.startsWith('/contact')?'<a aria-current="page" ':'<a ')+'<button id="menu" class="menu" aria-label="Open navigation" aria-expanded="false" aria-controls="primary-nav"><span></span><span></span></button></div></div></header>'}
const legalLinks=[['Privacy Policy','Kebijakan Privasi','/privacy'],['Terms of Service','Syarat & Ketentuan','/terms'],['AI Instructions','Panduan & Etika AI','/ai-instructions'],['Editorial Policy','Kebijakan Editorial','/editorial-policy'],['Cookie Policy','Kebijakan Cookie','/cookie-policy'],['Manage Cookie Preferences','Kelola Preferensi Cookie','/cookie-preferences']];
const external=(text,url)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+text+'</a>';
const recognitions=[
 ['graphic-design-2027','6439','Top Clutch Graphic Design Company Indonesia 2027'],
 ['web-developers-2027','1092','Top Clutch Web Developers Indonesia 2027'],
 ['ecommerce-web-design','99980','Top Clutch Web Design Company eCommerce Indonesia'],
 ['design-company-2027','14773','Top Clutch Design Company Indonesia 2027']
];
function recognitionHTML(){return '<div class="footer-recognition"><div class="footer-recognition-partner"><span class="section-code">'+tr('TECHNOLOGY PARTNER','MITRA TEKNOLOGI')+'</span><a href="https://www.hostinger.com/" target="_blank" rel="noopener noreferrer"><img src="/brand/hostinger-partner-badge.svg" alt="Hostinger Partner" width="144" height="54" loading="lazy"></a></div><div class="footer-recognition-awards"><span class="section-code">'+tr('RECOGNITION','PENGAKUAN')+'</span><div class="footer-badges">'+recognitions.map(([file,id,title])=>'<a href="https://clutch.co/share/badges/2566614/'+id+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(title)+'"><img src="/brand/recognition/'+file+'.png" alt="'+esc(title)+'" width="800" height="864" loading="lazy" decoding="async"></a>').join('')+'</div></div></div>'}
export function footerHTML(){
 const d=contactDetails;const socials=[...d.socials.filter(x=>x.label!=='X'&&x.label!=='Twitter'),{label:'LinkedIn',url:'https://linkedin.com/company/kapitech-agency'},{label:'Facebook',url:'https://facebook.com/kapitechagency'}];
 const iconLinks=socials.map(x=>'<a class="social-icon" aria-label="'+esc(x.label)+'" title="'+esc(x.label)+'" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+socialIcons[x.label]+'</a>').join('');
 return '<footer class="site-footer site-footer-v5 site-footer-v6 site-footer-v7" data-dark-zone><div class="wrap footer-v6-shell"><div class="footer-v6-top"><div class="footer-v6-identity"><a class="brand" aria-label="Kapitech home" href="/">'+logo+'</a><h2 class="footer-tagline">Bridging Art &amp; Technology.</h2></div><div class="footer-v6-follow"><p>'+tr('An independent Creative & IT Development agency based in Indonesia.','Agensi Creative & IT Development independen yang berbasis di Indonesia.')+'</p><div class="footer-social-list" aria-label="Official social media">'+iconLinks+'</div></div></div><div class="footer-v6-grid"><div class="footer-nav-col"><p class="section-code">'+tr("EXPLORE","JELAJAHI")+'</p>'+navs.map(([en,id,href])=>'<a href="'+href+'">'+tr(en,id)+'</a>').join('')+'<a href="/contact/">'+tr('Start a project','Mulai proyek')+'</a>'+'<a href="/faq/">'+tr('FAQ','Pertanyaan Umum')+'</a>'+'</div><div class="footer-services-col"><p class="section-code">'+tr("SERVICES","LAYANAN")+'</p><a href="/services/#brand">'+tr("Creative","Kreatif")+'</a><a href="/services/#web">'+tr("IT Development","Pengembangan IT")+'</a><a href="/services/#video">'+tr("Video Production","Produksi Video")+'</a><a href="/services/#industries">'+tr('Industries','Industri')+'</a></div><div class="footer-contact-col"><p class="section-code">'+tr('GET IN TOUCH','HUBUNGI KAMI')+'</p><div class="footer-email-list">'+d.emails.map(x=>'<div><span>'+tr(x.label,x.labelId)+'</span><a href="mailto:'+esc(x.address)+'">'+esc(x.address)+'</a></div>').join('')+'</div></div><div class="footer-office-col"><p class="section-code">'+tr('HEADQUARTERS','KANTOR PUSAT')+'</p><strong>'+esc(d.legalEntity)+'</strong><address>'+tr(d.address,d.addressId)+'</address><div class="footer-phone"><a href="'+esc(d.phoneHref)+'">'+esc(d.phone)+'</a></div><div class="footer-contact-actions">'+pill('Open map',d.mapUrl,'Buka peta','outline','→').replace('<a ','<a target="_blank" rel="noopener noreferrer" ')+pill('WhatsApp',d.whatsapp,'WhatsApp','outline','→').replace('<a ','<a target="_blank" rel="noopener noreferrer" ')+'</div></div></div>'+recognitionHTML()+'<div class="footer-v7-bottom"><div class="footer-copyright-block"><p class="footer-copyright">'+tr(d.copyright,d.copyrightId)+'</p>'+(isProductionRelease?'':'<small class="footer-preview-note">'+tr('PRIVATE CONCEPT PREVIEW','PREVIEW KONSEP PRIVAT')+'</small>')+'</div><div class="footer-legal">'+legalLinks.map(x=>'<a href="'+x[2]+'/">'+tr(x[0],x[1])+'</a>').join('')+'</div><a class="footer-up" href="#top">'+tr('Back to top','Kembali ke atas')+'</a></div></div></footer>';
}

export function translateStatic(l){document.documentElement.lang=l;document.querySelectorAll('[data-en][data-id]').forEach(el=>{el.textContent=el.dataset[l]});document.querySelectorAll('[data-alt-en][data-alt-id]').forEach(el=>el.setAttribute('alt',l==='id'?el.dataset.altId:el.dataset.altEn));document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===l)))}
export function mountCommon({onLanguage=translateStatic,initialDark=false}={}){
 const header=document.querySelector('#header'),menu=document.querySelector('#menu');
 // Retry is a deliberate page reload; never amplify a CMS 429 with a loop.
 document.addEventListener('click',event=>{
  const retry=event.target.closest('[data-cms-retry]');if(retry){event.preventDefault();location.reload();return}
  const skip=event.target.closest('a.skip');if(skip){const target=document.getElementById(skip.hash.slice(1));if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'auto'});event.preventDefault()}}
 });
 // When published image URLs really fail, present an honest neutral state.
 // Capture non-bubbling native image errors, including lazy CMS content.
 const mediaFallback=image=>{
  if(!image.matches?.('.case-gallery img,.journey-art img,.ci-cover img,.ci-feature-cover img,.ci-detail-cover img,.ci-figure-viewport img')||image.dataset.mediaUnavailable)return;
  image.dataset.mediaUnavailable='true';const box=document.createElement('span');
  box.className='audit-media-unavailable';box.dataset.en='Image unavailable';box.dataset.id='Gambar tidak tersedia';box.textContent=box.dataset[locale()];box.setAttribute('role','img');box.setAttribute('aria-label',box.textContent);
  image.hidden=true;image.insertAdjacentElement('afterend',box);
 };
 document.addEventListener('error',event=>{if(event.target instanceof HTMLImageElement)mediaFallback(event.target)},true);
 document.querySelectorAll('main img').forEach(image=>{if(image.complete&&!image.naturalWidth&&image.currentSrc)mediaFallback(image)});
 document.addEventListener('kapitech:language',()=>document.querySelectorAll('.audit-media-unavailable').forEach(box=>box.setAttribute('aria-label',box.textContent)));
 document.documentElement.dataset.languageMounted='true';
 document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{const l=b.dataset.lang;try{sessionStorage.setItem(languageKey,l)}catch{}document.documentElement.lang=l;onLanguage(l);document.dispatchEvent(new Event('kapitech:language'))}));
 const navPhone=matchMedia('(max-width:767px)'),navCompact=matchMedia('(max-width:1000px)');
 const isMenuOpen=()=>menu?.getAttribute('aria-expanded')==='true';
 const menuLabel=open=>document.documentElement.lang==='id'?(open?'Tutup navigasi':'Buka navigasi'):(open?'Close navigation':'Open navigation');
 function setMenu(open,restoreFocus=false){
  if(!menu||!header)return;
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',menuLabel(open));
  header.classList.toggle('menu-open',open);
  document.documentElement.classList.toggle('kapi-mobile-menu-open',open&&navPhone.matches);
  if(!open&&restoreFocus)menu.focus({preventScroll:true});
 }
 if(menu){
  menu.setAttribute('aria-label',menuLabel(false));
  menu.addEventListener('click',()=>setMenu(!isMenuOpen()));
  document.querySelectorAll('#primary-nav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  document.addEventListener('kapitech:language',()=>menu.setAttribute('aria-label',menuLabel(isMenuOpen())));
  document.addEventListener('keydown',e=>{
   if(!isMenuOpen())return;
   if(e.key==='Escape'){e.preventDefault();setMenu(false,true);return}
   if(e.key==='Tab'&&navPhone.matches){
    const focusable=[...header.querySelectorAll('a[href],button:not([disabled])')].filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden');
    const first=focusable[0],last=focusable.at(-1);
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
   }
  });
  document.addEventListener('pointerdown',e=>{if(isMenuOpen()&&!navPhone.matches&&!header.contains(e.target))setMenu(false)});
  navCompact.addEventListener('change',()=>{if(!navCompact.matches)setMenu(false)});
  navPhone.addEventListener('change',()=>{document.documentElement.classList.toggle('kapi-mobile-menu-open',isMenuOpen()&&navPhone.matches)});
 }
 let raf=0;function update(){raf=0;header.classList.toggle('scrolled',scrollY>20);const darkSections=[...document.querySelectorAll('[data-dark-zone]')];if(darkSections.length){const dark=darkSections.some(x=>{let r=x.getBoundingClientRect();return r.top<=header.offsetHeight*.55&&r.bottom>header.offsetHeight*.55});header.classList.toggle('dark',dark)}}
 addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(update)},{passive:true});update();
 const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');obs.unobserve(e.target)}}),{threshold:.10,rootMargin:'0px 0px -4%'});document.querySelectorAll('[data-reveal]').forEach(e=>{if(prefersReduced())e.classList.add('in-view');else obs.observe(e)});
 mountEditorialMotion();mountMobileMotion();mountSoftScroll();const current=locale();document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===current)));
}
