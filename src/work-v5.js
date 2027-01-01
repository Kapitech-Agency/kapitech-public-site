import {cmsProjects as projects,cmsProjectsState,selectedCmsProjects,projectAsset,projectPath,slugify} from './cms-work-services.js';
import industryAliases from './cms-industry-aliases.json';
import industryCatalog from './cms-industry-catalog.json';
import {tr,esc,locale,prefersReduced} from './shared.js';
import './work-v5.css';

const pad=n=>String(n).padStart(2,'0');
const href=projectPath;
const art=(n,alt,attrs='')=>projectAsset(n)?'<img src="'+esc(projectAsset(n))+'" alt="'+esc(alt)+'" '+attrs+' decoding="async">':'<div class="cms-art-empty" aria-hidden="true"></div>';
const label=(en,id)=>locale()==='id'?id:en;
const kicker=(a,b)=>'<div class="section-kicker"><span>'+a+'</span><span>'+b+'</span></div>';

// Four first classifications use published CMS snapshot. The last three use
// descriptions in the approved real company portfolio (not speculative sectors).
export function workIndustries(){
 const groups=new Map(),idLabels={fintech:'FinTech & Layanan Keuangan',healthcare:'Kesehatan & HealthTech',saas:'AI, SaaS & Produk Digital',commerce:'Perdagangan & Konsumen',industrial:'Industri & Infrastruktur',mobility:'Mobilitas & Logistik',hospitality:'Hospitality, Properti & Lifestyle',media:'Media, Gaming & Budaya'};
 for(const p of projects){const raw=slugify(p.industry)||'unspecified',id=industryAliases[raw]||raw,label=industryCatalog.find(x=>x.slug===id)?.label||p.industry;if(!groups.has(id))groups.set(id,{id,en:label,idLabel:idLabels[id]||label,slugs:[]});groups.get(id).slugs.push(p.slug)}
 return [...groups.values()].sort((a,b)=>a.en.localeCompare(b.en));
}
const featured=selectedCmsProjects;

function ways(){
 // V4-approved section: preserve structure and copy.
 return '<section class="ways-out work-v7-ways"><div class="wrap">'+kicker(tr('NEXT','SELANJUTNYA'),tr('YOUR TURN','GILIRAN ANDA'))+'<h2 class="paired-heading"><span>'+tr('Two ways to start.','Dua cara memulai.')+'</span></h2><div class="ways-grid"><a class="way-card" href="/contact/?start=creative"><span class="section-code">'+tr('YOU NEED CREATIVE WORK','ANDA MEMBUTUHKAN KARYA KREATIF')+'</span><h3>'+tr('Discuss your idea','Diskusikan ide Anda')+'</h3><p>'+tr('Identity, campaign, and visual content shaped together.','Identitas, kampanye, dan konten visual yang dibangun bersama.')+'</p><span class="round"><span aria-hidden="true">→</span></span></a><a class="way-card" href="/contact/?start=digital"><span class="section-code">'+tr('YOU NEED A DIGITAL PRODUCT','ANDA MEMBUTUHKAN PRODUK DIGITAL')+'</span><h3>'+tr('Plan your build','Rencanakan pengembangan')+'</h3><p>'+tr('From an existing design or a new business need.','Dari desain yang sudah ada atau kebutuhan bisnis baru.')+'</p><span class="round"><span aria-hidden="true">→</span></span></a></div></div></section>';
}
function hero(){
 return '<section class="page-intro dark-zone work-v5-hero" data-dark-zone><div class="wrap">'+kicker(tr('WORK','KARYA'),tr(projects.length+' SELECTED PROJECTS',projects.length+' PROYEK PILIHAN'))+
 '<div class="intro-grid"><h1 class="page-title"><span>'+tr('Work made real.','Karya yang nyata.')+'</span><span class="muted-title">'+tr('See the details.','Lihat detailnya.')+'</span></h1><div class="work-v5-intro-side"><p class="page-lead">'+tr('Explore the original design and digital experiences from our portfolio. Follow each project from one visual to the next.','Jelajahi desain asli dan pengalaman digital dalam portofolio kami. Ikuti setiap proyek dari satu visual ke visual berikutnya.')+'</p><a class="work-v5-explore" href="#'+(featured().length?'selected-work':'work-archive')+'">'+tr('Explore selected work','Jelajahi karya pilihan')+'<span aria-hidden="true">↓</span></a></div></div>'+
 '<div class="work-v5-hero-footer"><span class="section-code">'+tr('CREATIVE + IT DEVELOPMENT','KREATIF + IT DEVELOPMENT')+'</span><span class="work-v5-hero-divider"></span><a href="#work-archive" class="work-v5-index-link">'+tr('View archive','Lihat arsip')+' <span aria-hidden="true">↘</span></a></div></div></section>';
}
function viewer(){if(!featured().length)return '';return `<div class="home-v5 work-v8-home-parity"><section class="work-track" id="selected-work" aria-label="Selected work" data-label-en="Selected work" data-label-id="Karya pilihan"><div class="work-stage">
 <div class="work-shell wrap">
  <div class="work-top"><div><p class="section-code"><span>(01)</span><span data-en="SELECTED WORK" data-id="KARYA PILIHAN">SELECTED WORK</span></p><h2 data-en="Selected work" data-id="Karya pilihan">Selected work</h2></div><a id="all-work" class="outline light" href="#work-archive"><span data-en="All work (${projects.length})" data-id="Semua karya (${projects.length})">All work (${projects.length})</span><span class="arrow" aria-hidden="true">→</span></a></div>
  <div class="work-grid"><div class="work-info" id="work-info" aria-live="polite"><div class="work-index section-code"><span id="work-count">01 / ${pad(featured().length)}</span><span id="work-type"></span></div><h3 id="work-title"></h3><dl><div><dt data-en="PROJECT" data-id="PROYEK">PROJECT</dt><dd id="work-client"></dd></div><div><dt data-en="WE DID" data-id="PEKERJAAN">WE DID</dt><dd id="work-category"></dd></div><div><dt data-en="YEAR" data-id="TAHUN">YEAR</dt><dd id="work-year"></dd></div></dl><p class="section-code" data-en="ABOUT THE PROJECT" data-id="TENTANG PROYEK">ABOUT THE PROJECT</p><p id="work-desc"></p><a class="primary" id="view-project" href="/work/"><span data-en="View project" data-id="Detail proyek">View project</span><span class="arrow" aria-hidden="true">→</span></a></div>
   <div class="gallery-panel" aria-label="Interactive project gallery" data-label-en="Interactive project gallery" data-label-id="Galeri proyek interaktif"><div class="gallery-stack" id="gallery-stack"></div>
   <div class="work-foot"><div class="image-steps" id="image-steps" aria-label="Project images" data-label-en="Project images" data-label-id="Gambar proyek"></div><span class="slide-number" id="slide-number">01 / 03</span><div class="work-controls"><button class="round" id="work-prev" aria-label="Previous project" data-label-en="Previous project" data-label-id="Proyek sebelumnya"><span aria-hidden="true">←</span></button><button class="round" id="work-next" aria-label="Next project" data-label-en="Next project" data-label-id="Proyek berikutnya"><span aria-hidden="true">→</span></button></div></div></div></div>
 </div>
</div></section></div>`}
function archive(){
 return '<section class="archive-section work-v5-archive" id="work-archive"><div class="wrap">'+kicker('02',tr('PROJECT ARCHIVE','ARSIP PROYEK'))+'<h2 class="archive-title">'+tr('Archive','Arsip')+' <sup id="archive-count">'+projects.length+'</sup></h2><div class="archive-toolbar"><div class="filter-pills" role="group" aria-label="Filter work"><button data-filter="All" aria-pressed="true">'+tr('All','Semua')+' <small>'+projects.length+'</small></button><button data-filter="Creative" aria-pressed="false">'+tr('Creative','Kreatif')+' <small>'+projects.filter(p=>p.group==='Creative').length+'</small></button><button data-filter="IT Development" aria-pressed="false">'+tr('IT Development','Pengembangan IT')+' <small>'+projects.filter(p=>p.group==='IT Development').length+'</small></button></div>'+
 '<div class="work-v5-archive-tools"><div class="work-v5-industry"><span class="work-v5-industry-label" id="work-v5-industry-label">'+tr('Industry','Industri')+'</span><div class="work-v7-select"><button id="work-v5-industry-select" type="button" aria-labelledby="work-v5-industry-label work-v7-selection" aria-haspopup="listbox" aria-expanded="false" aria-controls="work-v7-options"><span id="work-v7-selection">'+tr('All industries','Semua industri')+'</span><span class="work-v7-chevron" aria-hidden="true"></span></button><div id="work-v7-options" role="listbox" aria-labelledby="work-v5-industry-label" hidden>'+[{id:'all',en:'All industries',idLabel:'Semua industri'},...workIndustries()].map((x,i)=>'<button type="button" role="option" tabindex="-1" data-industry="'+esc(x.id)+'" aria-selected="'+(i===0)+'">'+tr(x.en,x.idLabel)+'</button>').join('')+'</div></div></div>'+
 '<div class="view-switch" role="group" aria-label="View type"><button data-view="list" aria-pressed="true">☰ '+tr('List','Daftar')+'</button><button data-view="grid" aria-pressed="false">▦ '+tr('Grid','Kisi')+'</button></div></div></div>'+
 '<div id="archive-list" class="archive-list view-list"></div></div></section>';
}
export function workPageV5(){return hero()+viewer()+archive()+ways()}

function initViewer(){
 if(!featured().length)return;
 const track=document.querySelector('#selected-work'),workStage=track?.querySelector('.work-stage');if(!track||!workStage)return;
 const $=q=>track.querySelector(q),$$=q=>Array.from(track.querySelectorAll(q));
 const projects=featured();let active=0,detailFrame=0;
 const short=(en,id)=>locale()==='id'?id:en;
 const mobile=matchMedia('(max-width: 900px), (max-height: 680px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const trackTop=()=>track.getBoundingClientRect().top+scrollY;
 const projectTitlesId=['Sistem Manajemen Penjualan','Pengalaman merek dalam gerak','Pengalaman situs web perusahaan','Arah visual otomotif'];
const projectCategoriesId=['Produk digital / Aplikasi web','Kreatif / Konten sosial','Desain web / Pengembangan','Kreatif / Desain visual'];
const available=projects.length;
const shots=projects.flatMap((p,project)=>p.images.map((name,frame)=>({project,frame,name,alt:p.name+' — original portfolio design '+(frame+1)})));
const shotIndex=(project,frame)=>shots.findIndex(s=>s.project===project&&s.frame===frame);
const wrapShot=i=>shots[((i%shots.length)+shots.length)%shots.length];
let visualShot=-1,visualDirection=1;
// Warm the actual portfolio images, so folder movement never exposes a
// loading rectangle while the next card travels to the foreground.
const warmed=shots.map(s=>{const image=new Image();image.decoding='sync';image.src=projectAsset(s.name);image.decode().catch(()=>{});return image});
if(shots.length<2)track.classList.add('is-single');
if(shots.length>0&&shots.length<4)track.style.setProperty('--actual-stack-layers',String(shots.length-1));
function makeCard(shot,depth){
 const card=document.createElement('div');card.className='portfolio-stack-card stack-depth-'+depth;
 card.dataset.shot=String(shotIndex(shot.project,shot.frame));card.dataset.depth=String(depth);
 const art=document.createElement('img');art.alt=depth===0?shot.alt:'';art.decoding='sync';art.addEventListener('error',()=>card.classList.add('is-unavailable'),{once:true});art.src=projectAsset(shot.name);
 if(depth===0)art.id='stack-current';else card.setAttribute('aria-hidden','true');
 const tab=document.createElement('span');tab.className='portfolio-folder-tab';tab.textContent=pad(shot.frame+1)+' / '+pad(projects[shot.project].images.length)+'  ·  '+projects[shot.project].name;tab.setAttribute('aria-hidden','true');
 const fallback=document.createElement('span');fallback.className='portfolio-image-error';fallback.dataset.en='Image unavailable';fallback.dataset.id='Gambar tidak tersedia';fallback.textContent=fallback.dataset[locale()];card.append(art,tab,fallback);return card;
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
 const tiers=[];for(let depth=Math.min(3,shots.length-1);depth>=1;depth--)tiers.push(makeCard(wrapShot(next+depth*direction),depth));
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
 const oldActive=active;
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
 $('#work-client').textContent=p.name;$('#view-project').href=projectPath(p);$('#work-type').textContent=short(p.category,p.categoryId).split(' / ')[0].toUpperCase();$('#work-title').textContent=short(p.title,p.titleId);$('#work-desc').textContent=short(p.desc,p.idDesc);$('#work-category').textContent=short(p.category,p.categoryId);const frontImage=$('#stack-current');if(frontImage)frontImage.alt=p.name+' — '+short('original portfolio design','desain portofolio asli')+' '+(detailFrame+1);$('#work-year').textContent=p.year;
 $('#slide-number').textContent=pad(detailFrame+1)+' / '+pad(p.images.length);
 $('#image-steps').innerHTML=p.images.map((x,i)=>'<button class="frame-step" aria-label="'+short('Show image ','Tampilkan gambar ')+(i+1)+'" aria-pressed="'+(i===detailFrame)+'" data-frame="'+i+'"></button>').join('');
 $$('#image-steps [data-frame]').forEach(b=>b.addEventListener('click',()=>{
  const n=Number(b.dataset.frame);renderWork(active,n,true,Math.sign(n-detailFrame));lastScrollFrame=n;
  if(shots.length>1&&!mobile.matches&&!reduced.matches){const rg=track.offsetHeight-workStage.offsetHeight;window.scrollTo({top:trackTop()+((active+(n+.3)/p.images.length)/available)*rg,behavior:'instant'});}
 }));
}
function goWork(n){if(available<2)return;const idx=(n+available)%available;renderWork(idx,0,true,Math.sign(n-active));lastScrollIndex=idx;lastScrollFrame=0;if(shots.length>1&&!mobile.matches&&!reduced.matches){const range=track.offsetHeight-workStage.offsetHeight;window.scrollTo({top:trackTop()+((idx+.075)/available)*range,behavior:'instant'});}}
$('#work-next').disabled=available<2;$('#work-prev').disabled=available<2;$('#work-next').addEventListener('click',()=>goWork(active+1));$('#work-prev').addEventListener('click',()=>goWork(active-1));let touchStart=null;$('#gallery-stack').addEventListener('touchstart',e=>{touchStart=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});$('#gallery-stack').addEventListener('touchend',e=>{if(!touchStart)return;let x=e.changedTouches[0].clientX-touchStart[0],y=e.changedTouches[0].clientY-touchStart[1];touchStart=null;if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.5){const delta=x<0?1:-1;if(matchMedia('(max-width:767px)').matches){const next=detailFrame+delta;const inside=next>=0&&next<projects[active].images.length;const nextProject=inside?active:(active+delta+available)%available;const nextFrame=inside?next:delta>0?0:projects[nextProject].images.length-1;renderWork(nextProject,nextFrame,true,delta);lastScrollFrame=nextFrame;lastScrollIndex=nextProject}else goWork(active+delta)}},{passive:true});

 let lastScrollIndex=0,lastScrollFrame=0,scheduled=false;
 function updateScroll(){
   scheduled=false;
   if(mobile.matches||reduced.matches||shots.length<2)return;
   const y=scrollY,top=trackTop(),range=track.offsetHeight-workStage.offsetHeight;
   if(y>=top-6&&y<=top+range+6){const q=Math.max(0,Math.min(.999,(y-top)/Math.max(1,range))),z=q*available,i=Math.min(available-1,Math.floor(z)),f=Math.min(projects[i].images.length-1,Math.floor((z-i)*projects[i].images.length));if(i!==lastScrollIndex||f!==lastScrollFrame){lastScrollIndex=i;lastScrollFrame=f;renderWork(i,f);}}
 }
 addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(updateScroll)}},{passive:true});
 document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>requestAnimationFrame(()=>{renderWork(active,detailFrame,false);track.querySelectorAll('[data-label-en][data-label-id]').forEach(el=>el.setAttribute('aria-label',locale()==='id'?el.dataset.labelId:el.dataset.labelEn))})));
 renderWork(0,0,false);updateScroll();
}
function initArchive(){
 const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
 const select=$('#work-v5-industry-select'),options=$$('[data-industry]'),listbox=$('#work-v7-options'),selection=$('#work-v7-selection');
 let filter='All',mode='list',industry='all';
 const rawFilter=new URLSearchParams(location.search).get('industry'),legacy={energy:'industrial','gold-retail':'commerce',corporate:'industrial',automotive:'mobility',creative:'media',banking:'fintech',workforce:'saas'},pending=industryAliases[rawFilter]||legacy[rawFilter]||rawFilter;
 if(workIndustries().some(x=>x.id===pending))industry=pending;
 function syncSelection(){const choice=options.find(o=>o.dataset.industry===industry);options.forEach(o=>o.setAttribute('aria-selected',String(o===choice)));selection.innerHTML=choice.innerHTML}
 function setOpen(open,focus=true){select.setAttribute('aria-expanded',String(open));listbox.hidden=!open;const mobile=matchMedia('(max-width:767px)').matches;if(open&&focus){const option=options.find(o=>o.dataset.industry===industry);option?.focus({preventScroll:mobile});if(mobile&&option){listbox.scrollTop=Math.max(0,option.offsetTop-listbox.clientHeight/2)}}else if(!open&&focus)select.focus({preventScroll:mobile})}
 function choose(value){industry=value;syncSelection();setOpen(false);archiveRows()}
 select.addEventListener('click',()=>setOpen(select.getAttribute('aria-expanded')!=='true'));
 select.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();setOpen(true);if(e.key==='Home')options[0].focus();if(e.key==='End')options.at(-1).focus()}});
 options.forEach((o,i)=>{o.addEventListener('click',()=>choose(o.dataset.industry));o.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();setOpen(false)}else if(e.key==='Tab'){setOpen(false,true)}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();options[e.key==='Home'?0:e.key==='End'?options.length-1:(i+(e.key==='ArrowDown'?1:options.length-1))%options.length].focus()}})});
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.work-v7-select'))setOpen(false,false)});
 syncSelection();
 function archiveRows(){
   const sectors=industry==='all'?null:workIndustries().find(x=>x.id===industry)?.slugs;
   const subset=projects.filter(p=>(filter==='All'||p.group===filter)&&(!sectors||sectors.includes(p.slug)));
   const list=$('#archive-list');list.className='archive-list view-'+mode;$('#archive-count').textContent=subset.length;
   list.innerHTML=subset.length?subset.map((p,i)=>'<a class="archive-row" href="'+href(p)+'"><div class="archive-thumb">'+art(p.images[0],p.name,'loading="lazy"')+'</div><span class="archive-number section-code">'+pad(i+1)+'</span><div class="archive-project"><h3>'+tr(p.title,p.titleId||p.title)+'</h3><span>'+esc(p.name)+'</span></div><span class="archive-category">'+tr(p.category,p.categoryId||p.category)+'</span><span class="archive-year section-code">'+esc(p.year)+'</span><span class="round archive-arrow">↗</span></a>').join(''):'<div class="work-v5-archive-empty"><p>'+(cmsProjectsState==='error'?tr('Portfolio is temporarily unavailable. Please try again.','Portofolio sementara tidak tersedia. Silakan coba lagi.'):projects.length?tr('No projects match these filters.','Tidak ada proyek yang cocok dengan filter ini.'):tr('No projects have been published yet.','Belum ada proyek yang dipublikasikan.'))+'</p><button type="button" id="work-v5-reset-filters">'+(cmsProjectsState==='error'?tr('Try again','Coba lagi'):tr('Clear filters','Hapus filter'))+'</button></div>';
   {
    list.querySelectorAll('.archive-thumb').forEach(thumb=>{
     const fallback=()=>{const box=document.createElement('span');box.className='cms-art-empty archive-art-unavailable';box.dataset.en='No visual';box.dataset.id='Visual tidak tersedia';box.textContent=box.dataset[locale()];thumb.replaceChildren(box)};
     const image=thumb.querySelector('img');
     if(!image){fallback();return}
     image.addEventListener('error',fallback,{once:true});
     if(image.complete&&!image.naturalWidth)fallback();
    });
   }
   list.querySelectorAll('[data-en][data-id]').forEach(el=>{el.textContent=el.dataset[locale()]});if(!subset.length){list.querySelector('#work-v5-reset-filters')?.addEventListener('click',()=>{if(cmsProjectsState==='error'){location.reload();return;}filter='All';industry='all';syncSelection();$$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.filter==='All')));archiveRows()});list.querySelectorAll('[data-en][data-id]').forEach(el=>{el.textContent=el.dataset[locale()]})}
 }
 $$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;$$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));archiveRows()}));
 $$('[data-view]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.view;$$('[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));archiveRows()}));

 archiveRows();
}
export function initWorkV5(){initViewer();initArchive()}
