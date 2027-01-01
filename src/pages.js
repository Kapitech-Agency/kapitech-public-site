import {cmsProjects,findCmsProject,projectAsset,projectPath,cmsProjectsState,cmsServicesState,findCmsService,cmsServicePath} from './cms-work-services.js';
import {isProductionRelease} from './cms-api.js';
import {searchPage,initSearch} from './router-search-v11.js';
import {titleId,categoryId,groupId} from './project-locales-v7.js';
import {headerHTML,footerHTML,pill,tr,esc,locale,mountCommon,translateStatic} from './shared.js';
import {workPageV5,initWorkV5} from './work-v5.js';
import {servicesPageV5,initServicesV5,serviceDetailPage,industryDetailPage,resolveIndustrySlug} from './services-v5.js';
import {agencyPage,contactPage,initContact} from './agency-contact-v5.js';

const legalRoutes=['privacy','terms','ai-instructions','editorial-policy','cookie-policy','cookie-preferences','faq'];
export async function mountPage(){
 const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 let lang=locale();const t=(en,id)=>lang==='id'?id:en;
 const url=location.pathname.replace(/\/+$/,'')||'/';
 const parts=url.split('/');const route=parts[1],slug=parts.length>3?'__invalid__':parts[2];
 const pad=n=>String(n).padStart(2,'0');
 const artwork=(n,alt,cls='')=>{const u=projectAsset(n);return u?'<img class="'+esc(cls)+'" src="'+esc(u)+'" alt="'+esc(alt)+'" loading="lazy" decoding="async">':''};
 const kicker=(left,right)=>'<div class="section-kicker"><span>'+left+'</span><span>'+right+'</span></div>';
 const href=p=>projectPath(p);
function intro(k,meta,one,two,desc,dark=false){return '<section class="page-intro '+(dark?'dark-zone':'light-zone')+'" '+(dark?'data-dark-zone':'')+'><div class="wrap">'+kicker(k,meta)+'<div class="intro-grid"><h1 class="page-title"><span>'+one+'</span><span class="muted-title">'+two+'</span></h1><p class="page-lead">'+desc+'</p></div></div></section>'}
function ways(){return '<section class="ways-out"><div class="wrap">'+kicker(tr('NEXT','BERIKUTNYA'),tr('YOUR TURN','GILIRAN ANDA'))+'<h2 class="paired-heading"><span>'+tr('Two ways to start.','Dua cara memulai.')+'</span></h2><div class="ways-grid"><a class="way-card" href="/contact/?start=creative"><span class="section-code">'+tr("YOU NEED CREATIVE WORK","BUTUH KARYA KREATIF")+'</span><h3>'+tr('Discuss your idea','Diskusikan ide Anda')+'</h3><p>'+tr('Identity, campaign, and visual content shaped together.','Identitas, kampanye, dan konten visual yang dibangun bersama.')+'</p><span class="round">↗</span></a><a class="way-card" href="/contact/?start=digital"><span class="section-code">'+tr("YOU NEED A DIGITAL PRODUCT","BUTUH PRODUK DIGITAL")+'</span><h3>'+tr('Plan your build','Rencanakan pengembangan')+'</h3><p>'+tr('From an existing design or a new business need.','Dari desain yang sudah ada atau kebutuhan bisnis baru.')+'</p><span class="round">↗</span></a></div></div></section>'}
function casePage(p){
 const next=cmsProjects[(cmsProjects.indexOf(p)+1)%cmsProjects.length];
 const fields=[['Challenge','Tantangan',p.challenge,p.challengeId],['Approach','Pendekatan',p.solution,p.solutionId],['Execution','Pelaksanaan',p.execution,p.executionId],['Outcome','Hasil',p.outcome,p.outcomeId]].filter(x=>typeof x[2]==='string'&&x[2].trim());
 const info=fields.length?'<section class="case-narrative-v11"><div class="wrap">'+kicker('02',tr('PROJECT STORY','CERITA PROYEK'))+'<div class="case-narrative-grid">'+fields.map((x,i)=>'<article><span class="section-code">'+pad(i+1)+'</span><h2>'+tr(x[0],x[1])+'</h2><p>'+tr(x[2],x[3]||x[2])+'</p></article>').join('')+'</div></div></section>':'';
 const img=p.images.filter(projectAsset);
 const gallery=img.length?'<section class="case-gallery"><div class="wrap">'+kicker('01',tr('SELECTED ARTWORK','VISUAL PILIHAN'))+img.map((n,i)=>'<figure data-reveal>'+artwork(n,p.name+' published portfolio visual '+(i+1))+'<figcaption>'+pad(i+1)+' / '+pad(img.length)+' · '+esc(p.name)+'</figcaption></figure>').join('')+'</div></section>':'';
 const lists=[['Deliverables','Hasil pekerjaan',p.deliverables],['Technologies','Teknologi',p.technologies]].filter(a=>a[2]?.length);
 const additional=(lists.length||p.impact?.length)?'<section class="case-narrative-v11"><div class="wrap">'+kicker('03',tr('PROJECT DETAILS','DETAIL PROYEK'))+'<div class="case-narrative-grid">'+lists.map(a=>'<article><h2>'+tr(a[0],a[1])+'</h2><ul>'+a[2].map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul></article>').join('')+(p.impact?.length?'<article><h2>'+tr('Impact','Dampak')+'</h2><dl>'+p.impact.map(m=>'<dt>'+esc(m.label)+'</dt><dd>'+esc(m.value)+'</dd>').join('')+'</dl></article>':'')+'</div></div></section>':'';
 return '<section class="case-title dark-zone" data-dark-zone><div class="wrap"><a class="back-link" href="/work/">'+tr("← ALL WORK","← SEMUA KARYA")+'</a>'+kicker(tr(p.group.toUpperCase(),(groupId[p.group]||p.group).toUpperCase()),esc(p.year==='—'?'PORTFOLIO':p.year))+'<h1 class="page-title"><span>'+tr(p.title,p.titleId||titleId[p.slug]||p.title)+'</span><span class="muted-title">'+esc(p.name)+'</span></h1><div class="case-meta"><div><span class="section-code">'+tr("CLIENT","KLIEN")+'</span><strong>'+esc(p.client||p.name)+'</strong></div><div><span class="section-code">'+tr("DISCIPLINE","BIDANG")+'</span><strong>'+tr(p.category,p.categoryId||categoryId[p.category]||p.category)+'</strong></div><div><span class="section-code">'+tr("YEAR","TAHUN")+'</span><strong>'+esc(p.year)+'</strong></div><p>'+tr(p.desc,p.idDesc)+'</p></div></div></section>'+gallery+info+additional+'<section class="case-narrative-v11"><div class="wrap"><div class="case-next">'+pill('All work','/work/','Semua karya','outline')+(next&&next.id!==p.id?pill('Next project',href(next),'Proyek berikutnya'):'')+'</div></div></section>'+ways();
}
const project=findCmsProject(slug),notFound=()=>intro('404','NOT FOUND',tr('This page','Halaman ini'),tr('is not available.','tidak tersedia.'),pill('Return home','/','Kembali ke home'));
const unavailable=()=>intro('CMS','TEMPORARILY UNAVAILABLE',tr('We’re unable to load','Kami belum dapat memuat'),tr('this content.','konten ini.'),tr('Please try again shortly or return to the homepage.','Silakan coba kembali sebentar lagi atau kembali ke halaman utama.')+'<div class="cms-recovery-actions"><button class="primary" type="button" data-cms-retry>'+tr('Try again','Coba lagi')+'<span class="arrow" aria-hidden="true">→</span></button>'+pill('Return home','/','Kembali ke home','outline')+'</div>');
let content='',name='',dark=false,init=null;
if(route==='work'&&!slug){content=workPageV5();name='Work';dark=true;init=initWorkV5}
else if(route==='work'&&slug){if(project){content=casePage(project);name=project.name;dark=true}else{content=cmsProjectsState==='error'?unavailable():notFound();name=cmsProjectsState==='error'?'Temporarily unavailable':'Not found'}}
else if(route==='services'&&!slug){content=servicesPageV5();name='Services';init=initServicesV5}
else if((route==='services'||route==='solutions')&&slug){const s=findCmsService(slug);content=s?serviceDetailPage(slug):null;content=content||(cmsServicesState==='error'?unavailable():notFound());name=s?.title||(cmsServicesState==='error'?'Temporarily unavailable':'Not found')}
else if(route==='industries'&&slug){content=industryDetailPage(resolveIndustrySlug(slug));name=content?'Industry':'Not found';content=content||notFound()}
else if(route==='search'&&!slug){content=searchPage();name='Search';init=initSearch}
else if(['agency','about','studio'].includes(route)&&!slug){content=agencyPage();name='Agency';dark=true}
else if(route==='contact'&&!slug){content=contactPage();name='Start a Project';init=initContact}
else if(route==='insights'&&!slug){const m=await import('./careers-insights-v5.js');content=m.insightsPage();name='Insights';init=m.initInsights}
else if(route==='insights'&&slug){const m=await import('./careers-insights-v5.js');if(/^[a-z0-9-]{1,160}$/i.test(slug)){const result=await m.resolveInsightDetail(slug);content=result.content||notFound();name=result.name||'Insight';if(result.found)init=m.initInsightDetail}else{content=notFound();name='Not found'}}
else if(route==='careers'&&!slug){const m=await import('./careers-insights-v5.js');content=m.careersPage();name='Careers';dark=true;init=m.initCareers}
else if(legalRoutes.includes(route)&&!slug){const m=await import('./legal-v7.js');content=m.legalPage(route);name=m.legalTitle(route);init=()=>m.initLegal(route)}
else{content=intro('404','NOT FOUND',tr('This page','Halaman ini'),tr('is not available.','tidak tersedia.'),pill('Return home','/','Kembali ke home'));name='Not found'}
const missing=/not found|unavailable/i.test(name);
if(missing){let robots=document.querySelector('meta[name="robots"]');if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.append(robots)}robots.content='noindex, nofollow';document.querySelector('link[rel=canonical]')?.remove();document.title=name+' · Kapitech Agency';}
else if(!isProductionRelease||!document.querySelector('meta[name="kapitech-route-title"]'))document.title=name+' · Kapitech Agency';document.querySelector('#app').innerHTML='<a class="skip" href="#main" data-en="Skip to content" data-id="Lewati ke konten">Skip to content</a>'+headerHTML(url,dark)+'<main id="top" class="inner-page"><div id="main" tabindex="-1">'+content+'</div></main>'+footerHTML();
translateStatic(lang);
mountCommon({initialDark:dark,onLanguage:l=>{lang=l;translateStatic(l)}});
if(init)init();
}
