import './style.css';
import './home-v5.css';
import {clientLogosSection} from './client-logos-v7.js';
import {mountCinema} from './cinema.js';
import {services,routes,icon} from './data.js';
import {cmsProjects,cmsServices,selectedCmsProjects,projectAsset,cmsProjectsState,cmsServicesState,servicePath} from './cms-work-services.js';
import {headerHTML,footerHTML,mountCommon,prefersReduced,locale as readLocale,translateStatic,esc} from './shared.js';
export function mountHome(){
// The public CMS boundary is authoritative, including an empty published list.
// Keeping the approved homepage composition does not authorize bundled projects.
const cinemaPoster=matchMedia('(max-width:900px)').matches?'/cinema-v7/poster-mobile.webp':'/cinema-v7/poster.webp';
const projects=selectedCmsProjects().map(p=>({...p,images:(Array.isArray(p.images)?p.images:[]).filter(n=>projectAsset(n)).slice(0,6)})).filter(p=>p.images.length);
const serviceTargetSlugs=[
 ['brand-identity','logo-design','rebranding'],
 ['web-development','corporate-websites','wow-websites','landing-page','website-design'],
 ['ui-ux-design','mvp-design','product-ux-ui-audit'],
 ['graphic-design','motion-graphic-design','creative-design','2d-animation','3d-visualization'],
 ['mvp-development','web-application','erp-crm-system'],
 ['website-redesign','product-redesign','it-support-infrastructure','product-ux-ui-audit']
];
const homeServices=services.slice(0,6).map((x,i)=>({capability:x,index:i,service:serviceTargetSlugs[i].map(slug=>cmsServices.find(s=>s.slug===slug)).find(Boolean)})).filter(s=>Boolean(s.service));
const I={arrow:'<span class="arrow" aria-hidden="true">↗</span>',next:'<span aria-hidden="true">→</span>',prev:'<span aria-hidden="true">←</span>'};
let locale=readLocale(),active=0,detailFrame=0,route=0;
const short=(a,b)=>locale==='id'?b:a;
const localText=(en,id)=>'<span data-en="'+esc(en)+'" data-id="'+esc(id)+'">'+esc(en)+'</span>';
const routeMeta=[
 ['UNTUK MEREK & TIM PEMASARAN','Identitas, kampanye, dan konten yang dibangun bersama.'],
 ['UNTUK PENDIRI & PELAKU BISNIS','Desain, pengembangan, dan peluncuran dalam satu tempat.'],
 ['UNTUK TIM DENGAN PRODUK YANG SUDAH ADA','Tingkatkan merek, situs web, atau sistem yang sudah ada.']
];
const serviceTags=['MEREK / DESAIN GRAFIS','PENGEMBANGAN WEB / CMS','DESAIN PRODUK / UX','MOTION / DESAIN GRAFIS','SISTEM / APLIKASI','PEMELIHARAAN / DUKUNGAN'];
const homePrinciples=[
 ['DEFINE','Understand the problem and agree what we are building.','DEFINISIKAN','Pahami masalah dan sepakati apa yang akan dibangun.'],
 ['DESIGN','Explore a clear direction and review the experience.','DESAIN','Temukan arah yang jelas dan tinjau pengalamannya.'],
 ['BUILD','Develop and refine through collaboration.','BANGUN','Kembangkan dan sempurnakan melalui kolaborasi.'],
 ['DELIVER','Verify the output and discuss ongoing needs.','SERAHKAN','Verifikasi hasil dan diskusikan kebutuhan selanjutnya.']
];
const logo='<img src="/brand/kapitech-white.png" alt="" class="brand-symbol"><span>KAPITECH<sup>®</sup></span>';
const img=(n,alt='',cls='')=>{const url=projectAsset(n);return url?'<img class="'+esc(cls)+'" src="'+esc(url)+'" alt="'+esc(alt)+'" loading="lazy" decoding="async">':'<div class="journey-image-unavailable"><span>'+short('Portfolio image unavailable','Gambar portofolio tidak tersedia')+'</span></div>'};
const publishedWorkCount=cmsProjects.length;
const allWorkEn=cmsProjectsState==='loaded'?'All work ('+publishedWorkCount+')':'All work';
const allWorkId=cmsProjectsState==='loaded'?'Semua karya ('+publishedWorkCount+')':'Semua karya';
const workEmptyTitle=cmsProjectsState==='loaded'?'No featured work to show':'Portfolio is temporarily unavailable';
const workEmptyTitleId=cmsProjectsState==='loaded'?'Belum ada karya pilihan untuk ditampilkan':'Portofolio sementara tidak tersedia';
const workEmptyCopy=cmsProjectsState==='loaded'?'Explore our services or contact us to discuss your next project.':'Please check our work page again shortly, or contact us to learn about our capabilities.';
const workEmptyCopyId=cmsProjectsState==='loaded'?'Jelajahi layanan kami atau hubungi kami untuk membahas proyek Anda.':'Silakan kunjungi kembali halaman karya atau hubungi kami untuk mengetahui kemampuan kami.';
const workBody=projects.length?`<div class="work-grid"><div class="work-info" id="work-info" aria-live="polite"><div class="work-index section-code"><span id="work-count"></span><span id="work-type"></span></div><h3 id="work-title"></h3><dl><div><dt data-en="PROJECT" data-id="PROYEK">PROJECT</dt><dd id="work-client"></dd></div><div><dt data-en="WE DID" data-id="PEKERJAAN">WE DID</dt><dd id="work-category"></dd></div><div><dt data-en="YEAR" data-id="TAHUN">YEAR</dt><dd id="work-year"></dd></div></dl><p class="section-code" data-en="ABOUT THE PROJECT" data-id="TENTANG PROYEK">ABOUT THE PROJECT</p><p id="work-desc"></p><a class="primary" id="view-project" href="/work/"><span data-en="View project" data-id="Detail proyek">View project</span>${I.arrow}</a></div>
 <div class="gallery-panel" aria-label="Interactive project gallery" data-label-en="Interactive project gallery" data-label-id="Galeri proyek interaktif"><div class="gallery-stack" id="gallery-stack"></div><div class="work-foot"><div class="image-steps" id="image-steps" aria-label="Project images" data-label-en="Project images" data-label-id="Gambar proyek"></div><span class="slide-number" id="slide-number"></span><span class="mobile-gallery-hint" data-en="Swipe artwork" data-id="Geser karya">Swipe artwork</span><div class="work-controls"><button class="round" id="work-prev" aria-label="Previous project" data-label-en="Previous project" data-label-id="Proyek sebelumnya">${I.prev}</button><button class="round" id="work-next" aria-label="Next project" data-label-en="Next project" data-label-id="Proyek berikutnya">${I.next}</button></div></div></div></div>`:
 `<div class="work-empty" role="status"><h3>${localText(workEmptyTitle,workEmptyTitleId)}</h3><p>${localText(workEmptyCopy,workEmptyCopyId)}</p><a class="primary" href="/contact/">${localText('Discuss your project','Diskusikan proyek Anda')}${I.arrow}</a></div>`;
const serviceEmptyEn=cmsServicesState==='loaded'?(cmsServices.length?'Explore our current service list.':'No services have been published yet.'):'Our service list is temporarily unavailable.';
const serviceEmptyId=cmsServicesState==='loaded'?(cmsServices.length?'Jelajahi daftar layanan kami saat ini.':'Belum ada layanan yang dipublikasikan.'):'Daftar layanan kami sementara tidak tersedia.';
document.querySelector('#app').innerHTML=`
<a class="skip" href="#top" data-en="Skip to main content" data-id="Lewati ke konten utama">Skip to main content</a>
${headerHTML('/',true)}
<main id="top" class="home-v5" tabindex="-1">
<section class="hero-track" data-dark-zone aria-label="The Art of Building" data-label-en="The Art of Building" data-label-id="Seni Membangun"><div class="hero-stage" id="hero-stage">
 <div class="hero-backdrop"></div><div class="hero-floor"></div>
 <div class="hero-content wrap" id="hero-copy">
  <div class="hero-copy start"><div class="hero-kicker"><span data-en="CREATIVE & IT DEVELOPMENT" data-id="KREATIF & PENGEMBANGAN TI">CREATIVE & IT DEVELOPMENT</span><span>JAKARTA / TANGERANG</span></div><h1 data-en="Creative ideas.\nBuilt to work." data-id="Ide kreatif.\nDibangun nyata."><span class="hero-line">Creative ideas.</span><span class="hero-line hero-line-right">Built to work.</span></h1>
   <p class="lead" data-en="Creative and technology for brands and businesses. From the first idea to the experience people use." data-id="Kreativitas dan teknologi untuk merek dan bisnis. Dari ide pertama sampai pengalaman yang digunakan orang.">Creative and technology for brands and businesses. From the first idea to the experience people use.</p>
   <div class="hero-actions"><a class="primary" href="/contact/"><span data-en="Start a project" data-id="Mulai proyek">Start a project</span><span class="arrow">→</span></a><a href="#work" class="outline"><span data-en="See the work" data-id="Lihat karya">See the work</span><span class="arrow" aria-hidden="true">↓</span></a></div>
  </div>
 </div>
 <div class="cinema-scene" id="hero-model" aria-hidden="true"><video class="cinema-frame cinema-video" poster="${cinemaPoster}" loop muted playsinline preload="none" data-src="/cinema-v7/hero.mp4" data-mobile-src="/cinema-v7/hero-mobile.mp4" aria-hidden="true"></video></div><button class="motion-control" data-cinema-toggle type="button" aria-label="Pause background motion" aria-pressed="false"><span class="motion-control-icon" aria-hidden="true">Ⅱ</span><span class="motion-control-text" data-en="Pause motion" data-id="Jeda gerakan">Pause motion</span></button>
</div></section>
<section class="manifesto" id="studio"><div class="wrap"><div class="section-kicker"><span>(02)</span><span data-en="WHY KAPITECH" data-id="MENGAPA KAPITECH">WHY KAPITECH</span></div><h2 class="reveal-heading" data-en="Good ideas deserve to work in the real world. We bring creativity and engineering together, from first concept to final delivery." data-id="Ide yang baik harus bisa bekerja di dunia nyata. Kami menyatukan kreativitas dan engineering, dari konsep hingga hasil akhir.">Good ideas deserve to work in the real world. We bring creativity and engineering together, from first concept to final delivery.</h2><div class="why-grid"><p data-en="Kapitech is a creative and IT development agency, based in Jakarta and Tangerang." data-id="Kapitech adalah agensi kreatif dan pengembang TI di Jakarta dan Tangerang.">Kapitech is a creative and IT development agency, based in Jakarta and Tangerang.</p><div><strong>2021</strong><span data-en="FOUNDED" data-id="DIDIRIKAN">FOUNDED</span></div><div><strong data-en="Creative" data-id="Kreatif">Creative</strong><span data-en="DESIGN & VISUAL COMMUNICATION" data-id="DESAIN & KOMUNIKASI VISUAL">DESIGN & VISUAL COMMUNICATION</span></div><div><strong data-en="IT" data-id="TI">IT</strong><span data-en="DEVELOPMENT & DIGITAL PRODUCTS" data-id="PENGEMBANGAN & PRODUK DIGITAL">DEVELOPMENT & DIGITAL PRODUCTS</span></div></div></div></section>
${clientLogosSection()}
<section class="work-track ${projects.length?'':'is-empty'}" id="work" aria-label="Selected work" data-label-en="Selected work" data-label-id="Karya pilihan"><div class="work-stage">
 <div class="work-shell wrap">
  <div class="work-top"><div><p class="section-code"><span>(03)</span><span data-en="SELECTED WORK" data-id="KARYA PILIHAN">SELECTED WORK</span></p><h2 data-en="Selected work" data-id="Karya pilihan">Selected work</h2></div><a id="all-work" class="outline light" href="/work/">${localText(allWorkEn,allWorkId)}${I.arrow}</a></div>
  ${workBody}
 </div>
</div></section>
<section class="routes" id="how"><div class="wrap"><div class="section-kicker"><span>(04)</span><span data-en="HOW WE WORK" data-id="CARA KERJA">HOW WE WORK</span></div><h2 class="paired-heading"><span data-en="Three ways in." data-id="Tiga cara memulai.">Three ways in.</span><span data-en="One studio, start to finish." data-id="Satu studio, dari awal hingga akhir.">One studio, start to finish.</span></h2><div class="route-grid">${routes.map((r,i)=>'<article class="route-card '+(i===0?'active':'')+'" data-route-card="'+i+'"><p class="section-code">0'+(i+1)+' '+localText(r.tag,routeMeta[i][0])+'</p><h3 data-en="'+r.title+'" data-id="'+r.id+'">'+r.title+'</h3><p data-en="'+r.summary+'" data-id="'+routeMeta[i][1]+'">'+r.summary+'</p><div class="route-actions"><button class="primary brief-open" data-brief="'+i+'">'+localText('Discuss project','Diskusikan proyek')+I.arrow+'</button><button class="route-select" data-route="'+i+'">'+localText('Your route ↓','Alur Anda ↓')+'</button></div></article>').join('')}</div></div></section>
<section class="timeline-track" id="route-flow" data-dark-zone><div class="timeline-stage"><div class="wrap timeline-head"><span class="section-code" data-en="YOUR ROUTE, START TO FINISH" data-id="ALUR ANDA, DARI AWAL KE AKHIR">YOUR ROUTE, START TO FINISH</span><div class="route-tabs" role="tablist" aria-label="Project starting point" data-label-en="Project starting point" data-label-id="Titik awal proyek">${routes.map((r,i)=>'<button type="button" role="tab" aria-selected="'+(i===0)+'" data-route-tab="'+i+'" data-en="'+r.title+'" data-id="'+r.id+'">'+r.title+'</button>').join('')}</div></div><div class="timeline-window"><div class="timeline-strip" id="timeline-strip"></div></div><div class="wrap timeline-foot"><span id="timeline-count">01 / 05</span><div class="timeline-progress"><i id="timeline-progress"></i></div><div><button class="round" id="timeline-prev" aria-label="Previous step" data-label-en="Previous step" data-label-id="Tahap sebelumnya">←</button><button class="round" id="timeline-next" aria-label="Next step" data-label-en="Next step" data-label-id="Tahap berikutnya">→</button></div></div><p class="wrap mobile-timeline-hint" data-en="Swipe or use the arrows to explore the stages." data-id="Geser atau gunakan panah untuk melihat tahap berikutnya.">Swipe or use the arrows to explore the stages.</p></div></section>
<section class="expertise-track" id="expertise"><div class="wrap"><div class="section-kicker"><span>(05)</span><span data-en="WHAT WE DO" data-id="LAYANAN KAMI">WHAT WE DO</span></div><div class="service-heading"><h2 class="paired-heading"><span data-en="What we can" data-id="Apa yang bisa">What we can</span><span data-en="build for you." data-id="kami bangun.">build for you.</span></h2><a href="/services/" class="outline"><span data-en="All services" data-id="Semua layanan">All services</span><span class="arrow">→</span></a></div><div class="service-grid" id="service-grid">${homeServices.length?homeServices.map(({capability:x,index:i,service},j)=>'<a class="service-card" href="'+esc(servicePath(service))+'" data-service-card="'+j+'" data-cms-service="'+esc(service.slug)+'"><span class="service-icon">'+icon(x[5])+'</span><h3 data-en="'+esc(x[0])+'" data-id="'+esc(x[1])+'">'+esc(x[0])+'</h3><p data-en="'+esc(x[2])+'" data-id="'+esc(x[3])+'">'+esc(x[2])+'</p><span class="section-code" data-en="'+esc(x[4])+'" data-id="'+esc(serviceTags[i])+'">'+esc(x[4])+'</span></a>').join(''):'<div class="home-services-empty" role="status">'+localText(serviceEmptyEn,serviceEmptyId)+'</div>'}</div><div class="principles"><p class="section-code" data-en="HOW WE APPROACH PROJECTS" data-id="PENDEKATAN KAMI">HOW WE APPROACH PROJECTS</p><h2 class="reveal-heading" data-en="Clear scope. Thoughtful design. Reliable development. A team that works with you." data-id="Cakupan yang jelas. Desain yang matang. Pengembangan yang andal. Tim yang bekerja bersama Anda.">Clear scope. Thoughtful design. Reliable development. A team that works with you.</h2><div class="principle-grid">${homePrinciples.map(x=>'<div><span class="section-code" data-en="'+x[0]+'" data-id="'+x[2]+'">'+x[0]+'</span><p data-en="'+x[1]+'" data-id="'+x[3]+'">'+x[1]+'</p></div>').join('')}</div></div></div></section>
<section id="contact" class="contact" data-dark-zone><div class="contact-stage"><div class="cinema-scene contact-cinema" id="contact-model" aria-hidden="true"><video class="cinema-frame cinema-video" poster="${cinemaPoster}" loop muted playsinline preload="none" data-src="/cinema-v7/hero.mp4" data-mobile-src="/cinema-v7/hero-mobile.mp4" aria-hidden="true"></video></div><button class="motion-control" data-cinema-toggle type="button" aria-label="Pause background motion" aria-pressed="false"><span class="motion-control-icon" aria-hidden="true">Ⅱ</span><span class="motion-control-text" data-en="Pause motion" data-id="Jeda gerakan">Pause motion</span></button><div class="wrap contact-content"><div class="section-kicker"><span>(06)</span><span data-en="YOUR TURN" data-id="GILIRAN ANDA">YOUR TURN</span></div><h2 data-en="Have an idea or a project?\nLet’s make it work." data-id="Punya ide atau proyek?\nMari wujudkan bersama.">Have an idea or a project?<br>Let’s make it work.</h2><a class="primary" id="contact-open" href="/contact/"><span data-en="Discuss your project" data-id="Diskusikan proyek Anda">Discuss your project</span><span class="arrow">→</span></a><p><span data-en="Or write to" data-id="Atau kirim email ke">Or write to</span> <a href="mailto:hello@kapitech.id">hello@kapitech.id</a></p></div></div></section>
</main>
${footerHTML()}

`;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function prepareReveal(){ $$('.reveal-heading').forEach(el=>{const words=el.textContent.trim().split(/\s+/);el.replaceChildren(...words.flatMap((w,i)=>{const span=document.createElement('span');span.className='reveal-word';span.textContent=w;return i===words.length-1?[span]:[span,document.createTextNode(' ')];}));});}
const media=n=>projectAsset(n), pad=n=>String(n).padStart(2,'0');
function lang(l){locale=l;document.documentElement.lang=l;$$('[data-en][data-id]').forEach(el=>{const str=el.dataset[l];if(el.matches('.hero-copy h1, .contact h2')){const parts=str.split('\n');el.textContent='';parts.forEach((p,i)=>{const isHero=el.matches('.hero-copy h1');if(i&&!isHero)el.append(document.createElement('br'));const segment=document.createElement('span');if(isHero)segment.className='hero-line'+(i?' hero-line-right':'');if(false){segment.textContent=p.slice(0,-1);const punct=document.createElement('span');punct.className='red';punct.textContent=p.slice(-1);segment.append(punct);el.append(segment);}else{segment.textContent=p;if(el.matches('.manifesto h2')&&i===0)segment.className='manifesto-first';el.append(segment);}});}else el.textContent=str;});$$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===l)));$$('[data-label-en][data-label-id]').forEach(el=>el.setAttribute('aria-label',l==='id'?el.dataset.labelId:el.dataset.labelEn));if(available)renderWork(active,detailFrame,false);renderRoute(route,false);prepareReveal();onScroll();}

const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 900px), (max-height: 680px)'),compact=matchMedia('(max-width: 767px)');
const timelineWindow=$('.timeline-window');
function syncTimelineKeyboard(){
 if(!timelineWindow)return;
 if(compact.matches){timelineWindow.tabIndex=0;timelineWindow.setAttribute('role','region');timelineWindow.setAttribute('aria-label',short('Project journey stages','Tahapan perjalanan proyek'))}
 else{timelineWindow.removeAttribute('tabindex');timelineWindow.removeAttribute('role');timelineWindow.removeAttribute('aria-label')}
}
syncTimelineKeyboard();compact.addEventListener('change',syncTimelineKeyboard);
document.addEventListener('kapitech:language',syncTimelineKeyboard);
mountCinema($('#hero-model'));mountCinema($('#contact-model'));
const heroArea=$('.hero-track'), track=$('.work-track'), workStage=$('.work-stage');
const available=projects.length;
const shots=projects.flatMap((p,project)=>p.images.map((name,frame)=>({project,frame,name,alt:p.name+' — original portfolio design '+(frame+1)})));
const shotIndex=(project,frame)=>shots.findIndex(s=>s.project===project&&s.frame===frame);
const wrapShot=i=>shots[((i%shots.length)+shots.length)%shots.length];
let visualShot=-1,visualDirection=1;
// Warm the actual portfolio images, so folder movement never exposes a
// loading rectangle while the next card travels to the foreground.
const warmed=shots.map(s=>{const image=new Image();image.decoding='sync';image.src=media(s.name);image.decode().catch(()=>{});return image});
if(shots.length<2)track.classList.add('is-single');if(shots.length>0&&shots.length<4)track.style.setProperty('--actual-stack-layers',String(shots.length-1));
function makeCard(shot,depth){
 const card=document.createElement('div');card.className='portfolio-stack-card stack-depth-'+depth;
 card.dataset.shot=String(shotIndex(shot.project,shot.frame));card.dataset.depth=String(depth);
 const art=document.createElement('img');art.alt=depth===0?shot.alt:'';art.decoding='sync';art.addEventListener('error',()=>card.classList.add('is-unavailable'),{once:true});art.src=media(shot.name);
 if(depth===0)art.id='stack-current';else card.setAttribute('aria-hidden','true');
 const tab=document.createElement('span');tab.className='portfolio-folder-tab';tab.textContent=pad(shot.frame+1)+' / '+pad(projects[shot.project].images.length)+'  ·  '+projects[shot.project].name;tab.setAttribute('aria-hidden','true');
 const fallback=document.createElement('span');fallback.className='portfolio-image-error';fallback.textContent=short('Image unavailable','Gambar tidak tersedia');card.append(art,tab,fallback);return card;
}
function drawStack(next,direction,animate){
 const stack=$('#gallery-stack');
 if(next===visualShot)return;
 const previous=stack.querySelector('.stack-depth-0');
 const motion=animate&&!reduced.matches&&visualShot>=0&&!!previous;
 const oldFront=motion?previous:null;
 if(oldFront){oldFront.style.setProperty('--out-start',getComputedStyle(oldFront).transform);oldFront.querySelector('img').removeAttribute('id');oldFront.querySelector('img').alt='';oldFront.setAttribute('aria-hidden','true');}
 // Keep the previous foreground mounted during transition, so there is no
 // flash of an undecoded frame when a project is replaced.
 const existing=Array.from(stack.children);
 for(const card of existing){if(card!==oldFront)card.remove();}
 // Three unmistakable exposed folders behind the current artwork. Each
 // rear tier is a real subsequent image, not a decorative duplicate.
 const tiers=[];
 // Fewer than four real published photographs means fewer physical tiers,
 // never a decorative repeated image or a bundled unpublished work.
 for(let depth=Math.min(3,shots.length-1);depth>=1;depth--)tiers.push(makeCard(wrapShot(next+depth*direction),depth));
 const front=makeCard(wrapShot(next),0);
 stack.append(...tiers,front);
 stack.style.setProperty('--stack-direction',String(direction));
 stack.dataset.motion=motion?'folder':'still';
 if(motion){
  // Move the outgoing *entire frame* sideways, tuck it into the back of
  // the pile, and promote the next frame forward. The stack remains physical
  // rather than crossfading two photographs inside a stationary mask.
  oldFront.className='portfolio-stack-card stack-outgoing';
  oldFront.removeAttribute('data-depth');
  front.classList.add('stack-enter');
  tiers.forEach(t=>t.classList.add({'1':'stack-promote','2':'stack-arrive','3':'stack-rear-arrive'}[t.dataset.depth]));
  oldFront.addEventListener('animationend',()=>{oldFront.remove();if(stack.dataset.motion==='folder')stack.dataset.motion='still';},{once:true});
 }
 visualShot=next;visualDirection=direction;
}
function renderWork(index,frame=0,animate=true,directionHint=0){
 if(!available)return;const oldActive=active;
 active=(index+available)%available;const p=projects[active];
 detailFrame=(frame+p.images.length)%p.images.length;
 const requested=shotIndex(active,detailFrame);
 let direction=directionHint||Math.sign(requested-visualShot)||visualDirection;
 if(visualShot<0)direction=1;
 // Ensure the cards move right-to-left for a forward carousel wrap, and
 // left-to-right for a reverse wrap rather than jumping the long way.
 if(Math.abs(requested-visualShot)>shots.length/2&&!directionHint)direction=-direction;
 drawStack(requested,direction,animate);
 if(animate&&!reduced.matches&&oldActive!==active){$('#work-info').classList.remove('slide-in');void $('#work-info').offsetWidth;$('#work-info').classList.add('slide-in');}
 $('#work-count').textContent=pad(active+1)+' / '+pad(available);
 $('#work-client').textContent=p.client||p.name;$('#view-project').href='/work/'+encodeURIComponent(p.slug)+'/';$('#work-type').textContent=short(p.category,p.categoryId||p.category).split(' / ')[0].toUpperCase();$('#work-title').textContent=short(p.title,p.titleId||p.title);$('#work-title').classList.toggle('is-long', $('#work-title').textContent.length>42);$('#work-desc').textContent=short(p.desc,p.idDesc||p.desc)||short('Project details are available on the work page.','Informasi proyek tersedia di halaman karya.');$('#work-category').textContent=short(p.category,p.categoryId||p.category);const frontImage=$('#stack-current');if(frontImage)frontImage.alt=p.name+' — '+short('original portfolio design','desain portofolio asli')+' '+(detailFrame+1);$('#work-year').textContent=p.year||'—';
 $('#slide-number').textContent=pad(detailFrame+1)+' / '+pad(p.images.length);
 $('#image-steps').innerHTML=p.images.map((x,i)=>'<button class="frame-step" aria-label="'+short('Show image ','Tampilkan gambar ')+(i+1)+'" aria-pressed="'+(i===detailFrame)+'" data-frame="'+i+'"></button>').join('');
 $$('#image-steps [data-frame]').forEach(b=>b.addEventListener('click',()=>{
  const n=Number(b.dataset.frame);renderWork(active,n,true,Math.sign(n-detailFrame));lastScrollFrame=n;
  if(shots.length>1&&!mobile.matches&&!reduced.matches){const rg=Math.max(0,track.offsetHeight-workStage.offsetHeight);window.scrollTo({top:track.offsetTop+((active+(n+.3)/p.images.length)/available)*rg,behavior:'instant'});}
 }));
}
function goWork(n){if(available<2)return;const idx=(n+available)%available;renderWork(idx,0,true,Math.sign(n-active));lastScrollIndex=idx;lastScrollFrame=0;if(shots.length>1&&!mobile.matches&&!reduced.matches){const range=Math.max(0,track.offsetHeight-workStage.offsetHeight);window.scrollTo({top:track.offsetTop+((idx+.075)/available)*range,behavior:'instant'});}}
if(available){$('#work-next').disabled=available<2;$('#work-prev').disabled=available<2;$('#work-next').addEventListener('click',()=>goWork(active+1));$('#work-prev').addEventListener('click',()=>goWork(active-1));}let touchStart=null;$('#gallery-stack')?.addEventListener('touchstart',e=>{touchStart=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});$('#gallery-stack')?.addEventListener('touchend',e=>{if(!touchStart)return;let x=e.changedTouches[0].clientX-touchStart[0],y=e.changedTouches[0].clientY-touchStart[1];touchStart=null;if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.5){const delta=x<0?1:-1;const next=detailFrame+delta;if(compact.matches){const inside=next>=0&&next<projects[active].images.length;const nextProject=inside?active:(active+delta+available)%available;const nextFrame=inside?next:delta>0?0:projects[nextProject].images.length-1;renderWork(nextProject,nextFrame,true,delta);lastScrollFrame=nextFrame;lastScrollIndex=nextProject}else goWork(active+delta)}},{passive:true});
let currentStep=0;
const stepId=[
 [['Sampaikan brief','Audiens, tujuan, dan arah kreatif.'],['Sepakati arah','Tentukan konsep, hasil, dan cakupan.'],['Lihat karya berkembang','Tinjau desain dan prototipe visual.'],['Sempurnakan dan serahkan','Siapkan karya akhir dalam format yang disepakati.'],['Jaga konsistensi','Dukung kebutuhan kreatif selanjutnya.']],
 [['Ceritakan kebutuhan Anda','Selaraskan kebutuhan bisnis dan pengguna.'],['Rencanakan pengembangan','Sepakati cakupan, jadwal, dan pendekatan teknis.'],['Desain dan kembangkan','Tinjau prototipe dan hasil pengembangan.'],['Uji dan luncurkan','Periksa fungsi dan tampilan responsif.'],['Dukung dan tingkatkan','Lanjutkan pemeliharaan sesuai kesepakatan.']],
 [['Tunjukkan yang sudah ada','Bagikan merek, situs web, atau sistem saat ini.'],['Temukan kekurangannya','Identifikasi prioritas dan peluang peningkatan.'],['Bangun perubahan','Tinjau pembaruan melalui alur yang disepakati.'],['Verifikasi hasilnya','Periksa peningkatan sebelum penyerahan.'],['Rencanakan langkah berikutnya','Pelihara dan tingkatkan bila diperlukan.']]
];
function publishedJourneyMedia(group){
 const list=group?cmsProjects.filter(p=>p.group===group):cmsProjects;
 const selected=list.filter(p=>projects.some(x=>x.id===p.id));
 const ordered=[...selected,...list.filter(p=>!selected.some(x=>x.id===p.id))];
 const covers=ordered.map(p=>p.images?.[0]).filter(n=>projectAsset(n));const gallery=ordered.flatMap(p=>Array.isArray(p.images)?p.images.slice(1):[]).filter(n=>projectAsset(n));return [...new Set([...covers,...gallery])].slice(0,3);
}
const routeArt=[
 {media:publishedJourneyMedia('Creative'),name:'Creative portfolio',idName:'Portofolio kreatif',types:[['Visual identity','Identitas visual'],['Campaign assets','Aset kampanye'],['Brand guidelines','Panduan merek']],review:[['Visual consistency','Konsistensi visual'],['Output formats','Format keluaran'],['Asset readiness','Kesiapan aset']]},
 {media:publishedJourneyMedia('IT Development'),name:'Digital portfolio',idName:'Portofolio digital',types:[['Interface & flow','Antarmuka & alur'],['Development','Pengembangan'],['Release & support','Rilis & dukungan']],review:[['Responsive layout','Tata letak responsif'],['Functionality','Fungsionalitas'],['Handover notes','Catatan serah terima']]},
 {media:publishedJourneyMedia(),name:'Improvement portfolio',idName:'Portofolio pengembangan',types:[['Existing experience','Pengalaman saat ini'],['Priorities & scope','Prioritas & cakupan'],['Updated deliverables','Hasil pengembangan']],review:[['Detail comparison','Perbandingan detail'],['Agreed improvements','Peningkatan disepakati'],['Next steps','Langkah berikutnya']]}
];
function stepVisual(i,routeIndex){
 const a=routeArt[routeIndex], label=short(a.name,a.idName);
 const art=j=>img(a.media[j],label);
 const head=(left,right)=>'<div class="journey-ui-head"><span>'+left+'</span><span class="journey-signal"><i></i>'+right+'</span></div>';
 const foot=(text)=>'<div class="journey-footer-line"><i></i><span>'+text+'</span></div>';
 const row=(text,k)=>'<div class="journey-item"><span class="journey-num">0'+(k+1)+'</span><strong>'+text+'</strong><span class="journey-outline" aria-hidden="true"></span></div>';
 if(i===0)return '<div class="journey-art journey-brief">'+head(short('01 / INPUT','01 / MASUKAN'),short('DISCOVERY','PENELUSURAN'))+'<div class="journey-composition brief-composition"><div class="journey-sheet"><strong>'+short('Your brief','Brief Anda')+'</strong><div class="journey-fields"><span>'+short('Context','Konteks')+'</span><span>'+short('Goals','Tujuan')+'</span><span>'+short('References','Referensi')+'</span></div></div><div class="journey-image-pair"><div>'+art(0)+'</div><div>'+art(1)+'</div></div></div>'+foot(short('REFERENCE BOARD','PAPAN REFERENSI'))+'</div>';
 if(i===1)return '<div class="journey-art journey-scope">'+head(short('02 / PLAN','02 / RENCANA'),short('SCOPE','CAKUPAN'))+'<div class="journey-composition scope-composition"><div class="journey-sheet journey-scope-sheet"><strong>'+short('Project plan','Rencana proyek')+'</strong><div>'+a.types.map((t,k)=>row(short(t[0],t[1]),k)).join('')+'</div></div></div>'+foot(short('SCOPE → BUILD → REVIEW','CAKUPAN → BANGUN → TINJAU'))+'</div>';
 if(i===2)return '<div class="journey-art journey-preview">'+head(short('03 / CREATE','03 / PRODUKSI'),short('DESIGN & BUILD','DESAIN & PENGEMBANGAN'))+'<div class="journey-composition preview-composition"><div class="journey-window journey-main-work"><div class="journey-window-head"><i></i><i></i><i></i><span>'+short('Main work','Karya utama')+'</span></div>'+art(0)+'</div><div class="journey-window journey-detail-work"><div class="journey-window-head"><span>'+short('Detail','Detail')+'</span></div>'+art(1)+'</div></div>'+foot(short('WORK IN REVIEW','KARYA DALAM TINJAUAN'))+'</div>';
 if(i===3)return '<div class="journey-art journey-quality">'+head(short('04 / CHECK','04 / PERIKSA'),short('REVIEW','TINJAUAN'))+'<div class="journey-composition quality-composition"><div class="journey-window journey-quality-image">'+art(2)+'</div><div class="journey-sheet journey-check-sheet"><strong>'+short('Review criteria','Kriteria tinjauan')+'</strong><div>'+a.review.map((t,k)=>row(short(t[0],t[1]),k)).join('')+'</div></div></div>'+foot(short('REFINE → VERIFY → DELIVER','PERBAIKI → VERIFIKASI → SERAHKAN'))+'</div>';
 return '<div class="journey-art journey-handover">'+head(short('05 / CONTINUE','05 / LANJUTKAN'),short('HANDOVER','SERAH TERIMA'))+'<div class="journey-composition handover-composition"><div class="journey-delivery"><div class="journey-window">'+art(1)+'</div><div class="journey-delivery-label"><b>KAPITECH®</b><span>'+short('Project package','Paket proyek')+'</span></div></div><div class="journey-sheet journey-check-sheet"><strong>'+short('Deliverables','Hasil proyek')+'</strong><div>'+a.types.map((t,k)=>row(short(t[0],t[1]),k)).join('')+'</div></div></div>'+foot(short('DELIVERY & SUPPORT','SERAH TERIMA & DUKUNGAN'))+'</div>';
}
function syncRouteTabs(){const container=$('.route-tabs');if(!container)return;container.dataset.activeRoute=String(route);const tabs=[...container.querySelectorAll('button[role=tab]')];tabs.forEach((tab,j)=>{const selected=j===route;tab.setAttribute('aria-selected',selected?'true':'false');tab.tabIndex=selected?0:-1;tab.classList.toggle('is-selected',selected)});}
function attachJourneyImageFallbacks(){ $$('.journey-art img').forEach(image=>image.addEventListener('error',()=>{const message=document.createElement('div');message.className='journey-image-unavailable';message.textContent=short('Portfolio image unavailable','Gambar portofolio tidak tersedia');image.replaceWith(message);},{once:true}));}
function renderRoute(i,reset=true){i=Number(i);if(!Number.isInteger(i)||i<0||i>=routes.length||!Array.isArray(routes[i]?.steps)||!Array.isArray(stepId[i]))return false;const strip=$('#timeline-strip');if(!strip||!$('#timeline-count')||!$('#timeline-progress'))return false;route=i;$$('[data-route-card]').forEach((b,j)=>b.classList.toggle('active',j===i));syncRouteTabs();requestAnimationFrame(syncRouteTabs);strip.innerHTML=routes[i].steps.map((s,j)=>'<article class="timeline-card"><p class="section-code">'+pad(j+1)+' / '+short('PROJECT JOURNEY','ALUR PROYEK')+'</p><h3>'+short(s[0],stepId[i][j][0])+'</h3><p>'+short(s[1],stepId[i][j][1])+'</p><div class="step-visual" aria-hidden="true">'+stepVisual(j,i)+'</div></article>').join('');attachJourneyImageFallbacks();setStep(reset?0:currentStep);if(compact.matches)requestAnimationFrame(()=>scrollCompactStep(currentStep,'instant'));return true;}
let slideProgress=0,slideGoal=0,slideRAF=0;
function easeTrack(){slideRAF=0;slideProgress+=(slideGoal-slideProgress)*.18;if(Math.abs(slideGoal-slideProgress)<.35)slideProgress=slideGoal;$('#timeline-strip').style.transform=mobile.matches||reduced.matches?'none':'translate3d(-'+slideProgress+'px,0,0)';if(Math.abs(slideGoal-slideProgress)>.35)slideRAF=requestAnimationFrame(easeTrack);}
function setStep(step,fraction=null){currentStep=Math.max(0,Math.min(4,step));const strip=$('#timeline-strip'),cards=$$('.timeline-card'),first=cards[0];if(!first)return;const gap=Number.parseFloat(getComputedStyle(strip).columnGap)||16;const max=Math.max(0,strip.scrollWidth-strip.parentElement.clientWidth);slideGoal=fraction===null?Math.min(currentStep*(first.offsetWidth+gap),max):Math.max(0,Math.min(1,fraction))*max;if(!slideRAF)slideRAF=requestAnimationFrame(easeTrack);cards.forEach((c,i)=>c.classList.toggle('active',i===currentStep));$('#timeline-count').textContent=pad(currentStep+1)+' / 05';$('#timeline-progress').style.width=((fraction===null?(currentStep+1)/5:(.2+.8*fraction))*100)+'%';if(compact.matches){$('#timeline-prev').disabled=currentStep===0;$('#timeline-next').disabled=currentStep===cards.length-1}else{$('#timeline-prev').disabled=false;$('#timeline-next').disabled=false}}
function scrollCompactStep(step,behavior='smooth'){if(!compact.matches)return;const windowEl=$('.timeline-window'),card=$$('.timeline-card')[step];if(!windowEl||!card)return;const gutter=parseFloat(getComputedStyle(windowEl).scrollPaddingLeft)||0;const target=windowEl.scrollLeft+card.getBoundingClientRect().left-windowEl.getBoundingClientRect().left-gutter;windowEl.scrollTo({left:Math.max(0,target),behavior:reduced.matches?'instant':behavior});}
let compactScrollRAF=0;
$('.timeline-window')?.addEventListener('scroll',()=>{if(!compact.matches||compactScrollRAF)return;compactScrollRAF=requestAnimationFrame(()=>{compactScrollRAF=0;const scroller=$('.timeline-window'),cards=$$('.timeline-card');if(!cards.length)return;const x=scroller.getBoundingClientRect().left+(parseFloat(getComputedStyle(scroller).scrollPaddingLeft)||0);let best=0,dist=Infinity;cards.forEach((card,i)=>{const d=Math.abs(card.getBoundingClientRect().left-x);if(d<dist){dist=d;best=i}});if(best!==currentStep)setStep(best);})},{passive:true});
compact.addEventListener('change',()=>{setStep(currentStep);if(compact.matches)scrollCompactStep(currentStep,'instant')});
function goStep(n){setStep(n);if(compact.matches){scrollCompactStep(currentStep);return}const flow=$('#route-flow');if(!mobile.matches&&!reduced.matches)window.scrollTo({top:flow.offsetTop+(flow.offsetHeight-$('.timeline-stage').offsetHeight)*(currentStep/4),behavior:'instant'});else $$('.timeline-card')[currentStep]?.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});}
// The document also has data-route (the current URL); only Home's journey
// controls may change the selected workflow. Prevent stale/invalid indices.
$$('#how .route-select[data-route]').forEach(b=>b.addEventListener('click',()=>{if(!renderRoute(b.dataset.route))return;goStep(0);if(mobile.matches)$('#route-flow').scrollIntoView({behavior:'smooth'});}));
$$('#route-flow .route-tabs button[data-route-tab]').forEach(b=>{
 b.addEventListener('click',()=>{if(renderRoute(b.dataset.routeTab))goStep(0)});
 b.addEventListener('keydown',e=>{
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
  const i=Number(b.dataset.routeTab),count=routes.length;
  if(!Number.isInteger(i)||i<0||i>=count||!count)return;
  e.preventDefault();
  const j=(i+(e.key==='ArrowRight'?1:count-1))%count;
  if(renderRoute(j)){
   $('#route-flow .route-tabs button[data-route-tab="'+j+'"]')?.focus();
   goStep(0);
  }
 });
});
let lastStepClick=0;for(const [selector,delta] of [['#timeline-prev',-1],['#timeline-next',1]]){const btn=$(selector);let intended=null;btn.addEventListener('pointerdown',e=>{intended=currentStep+delta;e.preventDefault()});btn.addEventListener('click',()=>{const now=performance.now();if(now-lastStepClick<350)return;lastStepClick=now;goStep(intended??currentStep+delta);intended=null;});}
let lastScrollIndex=0,lastScrollFrame=0,scheduled=false;
function onScroll(){scheduled=false;const y=window.scrollY;const h=window.innerHeight;
 if(!mobile.matches&&!reduced.matches){const range=Math.max(0,track.offsetHeight-workStage.offsetHeight);
 if(available&&shots.length>1&&y>=track.offsetTop-6&&y<=track.offsetTop+range+6){const q=Math.max(0,Math.min(.999,(y-track.offsetTop)/Math.max(1,range)));const z=q*available,i=Math.min(available-1,Math.floor(z)),f=Math.min(projects[i].images.length-1,Math.floor((z-i)*projects[i].images.length));if(i!==lastScrollIndex||f!==lastScrollFrame){lastScrollIndex=i;lastScrollFrame=f;renderWork(i,f);}}const flow=$('#route-flow'),fr=flow.offsetHeight-$('.timeline-stage').offsetHeight;if(y>=flow.offsetTop&&y<=flow.offsetTop+fr+5){const v=Math.max(0,Math.min(1,(y-flow.offsetTop)/Math.max(1,fr)));const i=Math.round(v*4);setStep(i,v);}}

 $('#header').classList.toggle('scrolled',y>20);
 const heroRect=heroArea.getBoundingClientRect(),contactRect=$('#contact').getBoundingClientRect(),timelineRect=$('#route-flow').getBoundingClientRect();$('#header').classList.toggle('dark',heroRect.bottom>66||contactRect.top<66||(timelineRect.top<66&&timelineRect.bottom>66));$$('.reveal-heading').forEach(el=>{const r=el.getBoundingClientRect();const start=h*.88,end=h*.35-r.height;const p=reduced.matches?1:Math.max(0,Math.min(1,(start-r.top)/Math.max(1,start-end)));const words=el.querySelectorAll('.reveal-word');words.forEach((w,i)=>w.classList.toggle('visible',i<Math.ceil(p*words.length)));});
}
function requestScroll(){if(!scheduled){scheduled=true;requestAnimationFrame(onScroll)}}
window.addEventListener('scroll',requestScroll,{passive:true});window.addEventListener('resize',requestScroll);reduced.addEventListener('change',requestScroll);mobile.addEventListener('change',requestScroll);
$$('[data-brief]').forEach(b=>b.addEventListener('click',()=>{location.href='/contact/?start='+['creative','digital','improve'][Number(b.dataset.brief)]}));
mountCommon({onLanguage:lang,initialDark:true});
prepareReveal();if(available)renderWork(0,0,false);renderRoute(0,false);if(locale==='id')lang(locale);onScroll();

}
