import data from './legal-v7-data.json';
import {esc,tr,locale,pill} from './shared.js';
import './legal-v7.css';
import {getCookieConsent,setCookieConsent,productionCookieMode,consentStorageKey} from './cookie-consent-v11.js';

// Both languages and all supplemental sections are retained from the
// authorised Kapitech public-site source (updated 8 October 2026).
// These are documents for design review, not new legal terms.
const policies=['privacy','terms','ai-instructions','editorial-policy','cookie-policy'];
export const legalSlugs=[...policies,'cookie-preferences','faq'];
const localRoutes=new Set(['privacy','terms','ai-instructions','editorial-policy','cookie-policy','cookie-preferences','faq','work','services','agency','about','studio','careers','insights','contact']);
const readLang=()=>locale()==='id'?'id':'en';
const label=(en,id)=>readLang()==='id'?id:en;
const pick=item=>item[readLang()];
const pad=n=>String(n).padStart(2,'0');
const textTitle=title=>String(title).replace(/^\d+[.)]\s*/,'').trim();
const releaseText=(en,id,previewEn,previewId)=>productionCookieMode?tr(en,id):tr(previewEn,previewId);
const routeLink=path=>productionCookieMode&&path!=='/'?path.replace(/\/+$/,''):path;
const legalDocInfo={
  'privacy':{en:'Personal Data, purposes, rights, safeguards and retention.',id:'Data Pribadi, tujuan, hak, safeguard, dan retensi.'},
  'terms':{en:'Website rules, intellectual property and project agreements.',id:'Aturan website, hak kekayaan intelektual, dan perjanjian proyek.'},
  'ai-instructions':{en:'Guidance for representing Kapitech accurately in machine-readable contexts.',id:'Panduan representasi Kapitech yang akurat dalam konteks machine-readable.'},
  'editorial-policy':{en:'Research, review, publication, corrections and editorial standards.',id:'Riset, peninjauan, publikasi, koreksi, dan standar editorial.'},
  'cookie-policy':{en:'Cookie consent, browser storage and optional analytics.',id:'Persetujuan cookie, penyimpanan browser, dan analytics opsional.'}
};
function titleMeta(route){
 if(data[route]?.title)return data[route].title;
 if(route==='cookie-preferences')return {en:'Cookie preferences.',id:'Preferensi cookie.'};
 return {en:'Answers before you start a project.',id:'Jawaban sebelum Anda memulai proyek.'};
}
export const legalTitle=route=>pick(titleMeta(route)).replace(/\.$/,'');
function previewNote(){
 if(productionCookieMode)return '';
 return '<div class="lv7-preview-note"><span class="lv7-preview-dot" aria-hidden="true"></span><p>'+tr('Design preview. The original public-site content is retained for review. This prototype does not activate optional analytics or submit form data.','Preview desain. Isi website publik asli Kapitech dipertahankan untuk ditinjau. Prototipe ini tidak mengaktifkan analytics opsional atau mengirim data formulir.')+'</p></div>';
}
function hero(eyebrow,title,summary,updated='',action=''){
 return '<section class="lv7-hero light-zone"><div class="wrap"><div class="section-kicker"><span>'+eyebrow+'</span><span>'+tr('KAPITECH® / INFORMATION','KAPITECH® / INFORMASI')+'</span></div><div class="lv7-title-grid"><h1 class="lv7-title page-title">'+title+'</h1><div class="lv7-hero-side"><p>'+summary+'</p>'+ (updated?'<p class="lv7-updated section-code"><span aria-hidden="true" class="lv7-plain-dot"></span>'+updated+'</p>':'')+action+'</div></div>'+previewNote()+'</div></section>';
}
function textWithLinks(value){
 // Preserve displayed source text and escape everything, making only supplied
 // email/HTTP links actionable. Known internal routes stay in the preview.
 const text=String(value||'');
 const matcher=/(?:https?:\/\/[^\s<>"“”]+)|(?:[\w.!#$%&'*+/=?^`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+)/g;
 let out='',from=0;
 for(const m of text.matchAll(matcher)){
  let raw=m[0], suffix='';
  if(/^https?:/i.test(raw))while(/[.,;:!?)]$/.test(raw)){suffix=raw.slice(-1)+suffix;raw=raw.slice(0,-1)}
  out+=esc(text.slice(from,m.index));
  let url=raw,external=false;
  if(/^https?:/i.test(raw)){
   try{
    const u=new URL(raw),first=u.pathname.split('/').filter(Boolean)[0]||'';
    if((u.hostname==='kapitech.id'||u.hostname==='www.kapitech.id')&&(!first||localRoutes.has(first))&&u.pathname.split('/').filter(Boolean).length<=1)url=first?routeLink('/'+(productionCookieMode&&['agency','studio'].includes(first)?'about':first)+'/')+u.search+u.hash:'/'+u.search+u.hash;
    else external=true;
   }catch{return esc(text)}
  }else url='mailto:'+raw;
  out+='<a href="'+esc(url)+'"'+(external?' target="_blank" rel="noopener noreferrer"':'')+'>'+esc(raw)+'</a>'+esc(suffix);
  from=m.index+m[0].length;
 }
 return out+esc(text.slice(from));
}
function para(value){return '<p>'+textWithLinks(value)+'</p>'}
function policyTable(table){
 return '<span class="lv7-table-hint">'+tr('Swipe horizontally to read all columns.','Geser ke samping untuk membaca semua kolom.')+'</span><div class="lv7-table-wrap" role="region" aria-label="'+esc(label('Cookie and browser storage details','Rincian cookie dan penyimpanan browser'))+'" tabindex="0"><table>'+ (table.caption?'<caption>'+esc(table.caption)+'</caption>':'')+'<thead><tr>'+table.headers.map(head=>'<th scope="col">'+esc(head)+'</th>').join('')+'</tr></thead><tbody>'+table.rows.map(row=>'<tr>'+row.map((cell,index)=>index===0?'<th scope="row">'+textWithLinks(cell)+'</th>':'<td>'+textWithLinks(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function articleSection(section,index){
 return '<section class="lv7-section" id="policy-section-'+(index+1)+'"><div class="lv7-section-number section-code">'+pad(index+1)+'</div><div class="lv7-section-main"><h2>'+esc(textTitle(section.title))+'</h2><div class="lv7-copy">'+(section.body?section.body.split(/\n\n/).map(para).join(''):'')+(section.paragraphs||[]).map(para).join('')+(section.table?policyTable(section.table):'')+'</div></div></section>';
}
function contents(sections){
 return '<aside class="lv7-index"><details class="lv7-index-details" open><summary><span>'+label('In this document','Dalam dokumen ini')+'</span><span class="lv7-mobile-index-progress" aria-hidden="true"></span><span class="lv7-chevron" aria-hidden="true"></span></summary><div class="lv7-index-meta section-code">'+pad(sections.length)+' '+label('sections','bagian')+'</div><nav class="lv7-index-nav" aria-label="'+esc(label('Policy table of contents','Daftar isi kebijakan'))+'">'+sections.map((item,index)=>'<a href="#policy-section-'+(index+1)+'" data-lv7-index="'+index+'"><span class="lv7-index-number">'+pad(index+1)+'</span><span>'+esc(textTitle(item.title))+'</span></a>').join('')+'</nav></details></aside>';
}
function reading(route){const sections=data[route].sections[readLang()];return contents(sections)+'<article class="lv7-article" aria-label="'+esc(legalTitle(route))+'">'+sections.map(articleSection).join('')+'</article>'}
function related(route){
 const routes=policies.filter(x=>x!==route);
 return '<section class="lv7-related"><div class="wrap"><div class="section-kicker"><span>'+tr('MORE INFORMATION','INFORMASI LAINNYA')+'</span><span>'+tr('POLICIES & GUIDANCE','KEBIJAKAN & PANDUAN')+'</span></div><h2>'+tr('Related documents.','Dokumen terkait.')+'</h2><div class="lv7-related-grid">'+routes.map((x,index)=>'<a class="lv7-related-card" href="'+routeLink('/'+x+'/')+'"><div class="section-code">'+pad(index+1)+'</div><div><h3>'+tr(data[x].title.en,data[x].title.id)+'</h3><p>'+tr(legalDocInfo[x].en,legalDocInfo[x].id)+'</p></div><span class="lv7-doc-arrow" aria-hidden="true">→</span></a>').join('')+'</div></div></section>';
}
function contactCTA(){
 return '<section class="lv7-contact"><div class="wrap"><div class="section-kicker"><span>'+tr('QUESTIONS','PERTANYAAN')+'</span><span>'+tr('YOUR TURN','GILIRAN ANDA')+'</span></div><div class="lv7-contact-grid"><h2>'+tr('Let’s talk.','Mari berdiskusi.')+'</h2><div><p>'+tr('Have a question about Kapitech or this document? Contact our team.','Ada pertanyaan mengenai Kapitech atau dokumen ini? Hubungi tim kami.')+'</p>'+pill('Contact us',routeLink('/contact/'),'Hubungi kami')+'</div></div></div></section>';
}
function policyPage(route){
 const d=data[route];
 const manage=route==='cookie-policy'?'<div class="lv7-hero-action">'+pill('Manage cookie preferences',routeLink('/cookie-preferences/'),'Kelola preferensi cookie','outline')+'</div>':'';
 return hero(tr(d.eyebrow.en,d.eyebrow.id),tr(d.title.en,d.title.id),tr(d.summary.en,d.summary.id),tr(d.updated.en,d.updated.id),manage)+'<section class="lv7-reading"><div class="wrap"><div class="lv7-reading-grid" data-lv7-reading>'+reading(route)+'</div></div></section>'+related(route)+contactCTA();
}
function faqPage(){
 const categories=[...new Set(data.faq.map(item=>item.category))];
 const groups=categories.map(category=>{
  const entries=data.faq.filter(item=>item.category===category);
  const index=categories.indexOf(category);
  return '<section class="lv7-faq-group" id="faq-category-'+(index+1)+'"><header><span class="section-code">'+pad(index+1)+'</span><h2>'+tr(category,entries[0].categoryId)+'</h2></header><div class="lv7-faq-entries">'+entries.map((item,i)=>'<details class="lv7-faq-card"><summary><span class="lv7-faq-number section-code">'+pad(i+1)+'</span><span class="lv7-faq-question">'+tr(item.question,item.questionId)+'</span><span class="lv7-faq-chevron" aria-hidden="true"></span></summary><div class="lv7-faq-answer"><p>'+tr(item.answer,item.answerId)+'</p></div></details>').join('')+'</div></section>';
 }).join('');
 return hero(tr('Frequently asked questions','Pertanyaan yang sering diajukan'),tr(titleMeta('faq').en,titleMeta('faq').id),tr('Understand working models, process, commercial expectations, security, careers, and the path to start a conversation with Kapitech.','Pahami cara kerja, proses, ekspektasi komersial, keamanan, careers, dan jalur untuk memulai percakapan dengan Kapitech.'))+'<section class="lv7-reading lv7-faq-reading"><div class="wrap"><div class="lv7-faq-layout"><aside class="lv7-index"><details class="lv7-index-details" open><summary><span>'+tr('Questions by topic','Pertanyaan berdasarkan topik')+'</span><span class="lv7-mobile-index-progress" aria-hidden="true"></span><span class="lv7-chevron" aria-hidden="true"></span></summary><nav class="lv7-index-nav" aria-label="'+esc(label('FAQ topics','Topik pertanyaan'))+'">'+categories.map((category,index)=>'<a href="#faq-category-'+(index+1)+'" data-lv7-index="'+index+'"><span class="lv7-index-number">'+pad(index+1)+'</span><span>'+tr(category,data.faq.find(item=>item.category===category).categoryId)+'</span></a>').join('')+'</nav></details></aside><div class="lv7-faq-main">'+groups+'</div></div></div></section>'+contactCTA();
}
function prefsPage(){
 return hero(tr('Cookie consent & browser storage','Persetujuan cookie & penyimpanan browser'),tr(titleMeta('cookie-preferences').en,titleMeta('cookie-preferences').id),releaseText('Choose whether to allow optional analytics and attribution. Your preferences are remembered by this browser.','Pilih apakah Anda mengizinkan analytics dan attribution opsional. Preferensi Anda diingat oleh browser ini.','Choose how this preview remembers your cookie preferences on this device.','Pilih cara preview ini mengingat preferensi cookie Anda pada perangkat ini.'),'','<div class="lv7-hero-action">'+pill('Read our cookie policy',routeLink('/cookie-policy/'),'Baca kebijakan cookie','outline')+'</div>')+'<section class="lv7-preferences"><div class="wrap"><div class="lv7-preference-layout"><div class="lv7-preference-info"><div class="section-kicker"><span>'+tr('YOUR CHOICE','PILIHAN ANDA')+'</span></div><h2>'+tr('You are in control.','Anda yang menentukan.')+'</h2><p>'+releaseText('Your choice is remembered locally in this browser. Optional analytics and attribution only operate if you allow them and the relevant services are configured. You can change your choice at any time.','Pilihan Anda diingat secara lokal pada browser ini. Analytics dan attribution opsional hanya berjalan jika Anda mengizinkannya dan layanan terkait dikonfigurasi. Anda dapat mengubah pilihan kapan saja.','Your selection is saved locally in this browser for design review only. No analytics, marketing trackers or optional scripts are loaded by this prototype, regardless of your choice.','Pilihan disimpan secara lokal di browser ini hanya untuk tinjauan desain. Tidak ada analytics, tracker pemasaran, atau skrip opsional yang dimuat prototipe ini, apa pun pilihan Anda.')+'</p><div class="lv7-preference-status" aria-live="polite"><span class="section-code">'+tr('CURRENT PREFERENCE','PREFERENSI SAAT INI')+'</span><strong data-lv7-preference-state></strong><p data-lv7-preference-description></p></div></div><div class="lv7-consent-card"><div class="lv7-consent-row"><div><h3>'+tr('Essential storage','Penyimpanan esensial')+'</h3><p>'+tr('Supports basic website operation, your language selection and your cookie preference.','Mendukung operasi dasar website, pilihan bahasa, dan preferensi cookie Anda.')+'</p></div><span class="lv7-essential-badge">'+tr('Required','Diperlukan')+'</span></div><div class="lv7-consent-row"><div><h3>'+tr('Optional analytics & attribution','Analytics dan attribution opsional')+'</h3><p>'+releaseText('When configured, these services help us understand website usage and campaign performance. They remain disabled unless you choose to allow them.','Jika dikonfigurasi, layanan ini membantu kami memahami penggunaan website dan performa campaign. Layanan tetap dinonaktifkan kecuali Anda memilih untuk mengizinkannya.','On the public website, this choice permits optional analytics and attribution where configured. The preview never loads these services.','Pada website publik, pilihan ini mengizinkan analytics dan attribution opsional jika dikonfigurasi. Preview tidak pernah memuat layanan tersebut.')+'</p></div><span class="lv7-optional-badge" data-lv7-option-status></span></div><div class="lv7-consent-actions"><button type="button" class="outline" data-lv7-choice="necessary">'+tr('Only necessary','Hanya yang diperlukan')+'<span class="arrow" aria-hidden="true">→</span></button><button type="button" class="primary" data-lv7-choice="accepted">'+tr('Accept all','Terima semua')+'<span class="arrow" aria-hidden="true">→</span></button></div><p class="lv7-consent-note">'+tr('You can return to this page and change your choice at any time.','Anda dapat kembali ke halaman ini dan mengubah pilihan kapan saja.')+'</p><button type="button" class="lv7-reset" data-lv7-choice="reset">'+tr('Reset saved preference','Reset preferensi tersimpan')+'</button></div></div></div></section>'+related('cookie-preferences')+contactCTA();
}
export function legalPage(route){
 if(!legalSlugs.includes(route))return '';
 let content=policies.includes(route)?policyPage(route):(route==='faq'?faqPage():prefsPage());
 return '<div class="legal-v7" data-legal-v7="'+esc(route)+'">'+content+'</div>';
}
function cookiePreference(){return getCookieConsent()}
function displayPreference(){
 const state=cookiePreference(),describe=document.querySelector('[data-lv7-preference-description]'),strong=document.querySelector('[data-lv7-preference-state]'),optional=document.querySelector('[data-lv7-option-status]');
 if(!strong||!optional||!describe)return;
 strong.textContent=state==='accepted'?label('Accept all','Terima semua'):state==='necessary'?label('Only necessary','Hanya yang diperlukan'):label('Not set','Belum diatur');
 describe.textContent=state?(productionCookieMode?label('Saved on this device.','Tersimpan pada perangkat ini.'):label('Saved on this device for the private preview.','Tersimpan pada perangkat ini untuk preview privat.')):label('Optional functionality stays disabled by default.','Fungsi opsional tetap dinonaktifkan secara default.');
 optional.textContent=state==='accepted'?(productionCookieMode?label('Allowed by preference','Diizinkan oleh preferensi'):label('Preference allowed · preview off','Preferensi diizinkan · preview nonaktif')):label('Disabled','Dinonaktifkan');
 optional.classList.toggle('allowed',state==='accepted');
 for(const b of document.querySelectorAll('[data-lv7-choice="accepted"],[data-lv7-choice="necessary"]'))b.setAttribute('aria-pressed',String(b.dataset.lv7Choice===state));
}
function updatePreference(choice){setCookieConsent(choice);displayPreference()}
function setupIndex(root){
 const dt=root.querySelector('.lv7-index-details');
 if(dt)dt.open=!matchMedia('(max-width:900px)').matches;
}
export function initLegal(route){
 const root=document.querySelector('[data-legal-v7]');
 if(!root||root.dataset.legalV7!==route)return;
 setupIndex(root);
 if(route==='cookie-preferences'){
  displayPreference();
  window.addEventListener('kapitech_consent_changed',displayPreference);
  window.addEventListener('storage',event=>{if(event.key===consentStorageKey||event.key===null)queueMicrotask(displayPreference)});
  root.addEventListener('click',event=>{
   const control=event.target.closest('[data-lv7-choice]');
   if(control)updatePreference(control.dataset.lv7Choice);
  });
 }
 let queued=false, active=-1;
 function updateIndex(){
  queued=false;
  const nodes=[...root.querySelectorAll(route==='faq'?'.lv7-faq-group':'.lv7-section')];
  const links=[...root.querySelectorAll('[data-lv7-index]')];
  if(!nodes.length||!links.length)return;
  const edge=(document.getElementById('header')?.getBoundingClientRect().bottom||76)+(matchMedia('(max-width:767px)').matches?84:34);
  let current=0;
  for(let i=0;i<nodes.length;i++){if(nodes[i].getBoundingClientRect().top<=edge)current=i;else break}
  const progress=root.querySelector('.lv7-mobile-index-progress');
  if(progress)progress.textContent=pad(current+1)+' / '+pad(nodes.length);
  if(current===active&&links[current]?.getAttribute('aria-current')==='location')return;
  active=current;
  links.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  const nav=links[current]?.parentElement,link=links[current];
  if(nav&&link){
   const nr=nav.getBoundingClientRect(),lr=link.getBoundingClientRect();
   if(lr.top<nr.top)nav.scrollTop-=nr.top-lr.top+4;
   else if(lr.bottom>nr.bottom)nav.scrollTop+=lr.bottom-nr.bottom+4;
  }
 }
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(updateIndex)}},{passive:true});
 updateIndex();
 root.addEventListener('click',event=>{
  const link=event.target.closest('[data-lv7-index]');
  if(link&&matchMedia('(max-width:900px)').matches){
   root.querySelector('.lv7-index-details')?.removeAttribute('open');
   if(matchMedia('(max-width:767px)').matches){
    const hash=link.getAttribute('href'), target=root.querySelector(hash), keyboard=event.detail===0;
    if(target){
     event.preventDefault();
     if(location.hash!==hash)history.pushState(null,'',hash);
     // A long legal document may span dozens of screens. Jump straight to
     // the selected passage, once the compact index has closed, rather than
     // animating through unrelated clauses or leaving keyboard focus hidden.
     requestAnimationFrame(()=>{
      target.scrollIntoView({block:'start',behavior:'instant'});
      if(keyboard){const heading=target.querySelector('h2');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}}
      updateIndex();
     });
    }
   }
  }
 });
 // Different section counts in original EN/ID documents preclude a naive
 // per-section translated string overlay. Regenerate the actual selected
 // language's reading content while leaving header, hero and footer intact.
 document.addEventListener('click',event=>{
  if(!event.target.closest('[data-lang]'))return;
  queueMicrotask(()=>{
   if(policies.includes(route)){
    const grid=root.querySelector('[data-lv7-reading]');
    if(grid){
     const nodes=[...grid.querySelectorAll('.lv7-section')];
     const anchor=nodes.findLast(x=>x.getBoundingClientRect().top<160);
     const preserve=anchor&&grid.getBoundingClientRect().top<160;
     const index=anchor?nodes.indexOf(anchor):-1;
     const offset=anchor?.getBoundingClientRect().top;
     grid.innerHTML=reading(route);setupIndex(root);
     if(preserve&&index>=0){
      const newNodes=grid.querySelectorAll('.lv7-section'),target=newNodes[Math.min(index,newNodes.length-1)];
      if(target){const next=scrollY+target.getBoundingClientRect().top-offset;window.scrollTo({top:Math.max(0,next),behavior:'instant'})}
     }
    }
   }
   if(route==='cookie-preferences')displayPreference();
   const generatedTitle=productionCookieMode&&document.querySelector('meta[name="kapitech-route-title"]')?.content;
   document.title=generatedTitle||legalTitle(route)+' · Kapitech Agency';active=-1;updateIndex();
  });
 });
}
