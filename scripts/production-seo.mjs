// Server-safe SEO helpers for the authorised public Kapitech website.
// No browser APIs, analytics, network calls, or credentials in this module.
// Call only with public CMS records; reject unpublished/invalid detail data.
import fs from 'node:fs';
const read=(path)=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));
export const staticManifest=read('../src/seo-production-static.json');
export const industryAliases=read('../src/cms-industry-aliases.json');
const legal=read('../src/legal-v7-data.json');
const approvedInsightCovers=read('../src/insight-artwork-map-v11.json');
const industriesForHtml=read('../src/cms-industry-catalog.json');
export const siteUrl=staticManifest.siteUrl;
export const siteName=staticManifest.siteName;
export const defaultImage=staticManifest.defaultImage;
export const defaultRobots='index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const noindexRobots='noindex, follow';
export const stagingRobots='noindex,nofollow,noarchive';
export const slugify=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
export const validSlug=slug=>typeof slug==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)&&slug.length<=240;
export const canonicalIndustrySlug=value=>industryAliases[slugify(value)]||slugify(value);
const clean=x=>typeof x==='string'?x.trim().replace(/\s+/g,' '):'';
const hasRealContent=x=>clean(x).length>0;
const cleanPath=path=>{
 if(path==='/')return '/';
 if(typeof path!=='string'||!/^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*\/?$/.test(path))throw new Error('Unsafe/invalid public route: '+path);
 return path.replace(/\/+$/,'');
};
export const canonicalPath=cleanPath;
const date=x=>{if(!x)return undefined;const d=new Date(x);return Number.isNaN(d.getTime())?undefined:d.toISOString()};
export const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const escapeXml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const htmlJson=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
const baseStatic=new Map(staticManifest.routes.map(item=>[item.path,item]));
const publishedArticle=x=>x&&x.status==='published'&&validSlug(x.slug)&&['en','id'].includes(x.language)&&hasRealContent(x.title);
const publishedProject=x=>x&&x.isPublished===true&&validSlug(slugify(x.slug||x.id||x.title))&&hasRealContent(x.title);
const publishedService=x=>x&&x.isPublished===true&&validSlug(slugify(x.slug||x.id||x.title))&&slugify(x.slug||x.id||x.title)!=='mobile-app-design'&&hasRealContent(x.title);
const internalRef=url=>{try{const u=new URL(url,siteUrl);if(u.origin!==siteUrl||u.username||u.password||u.search||u.hash)return null;return cleanPath(u.pathname)}catch{return null}};
const safeImage=url=>{
 try{
  if(!clean(url))return null;
  const u=new URL(url,siteUrl);
  if(u.protocol!=='https:'||u.username||u.password||u.hash)return null;
  if(!/\.(?:png|jpe?g|webp|svg|gif|avif)$/i.test(u.pathname)&&u.origin===siteUrl&&!u.pathname.startsWith('/api/'))return null;
  return u.href;
 }catch{return null}
};
const orgRef={'@id':siteUrl+'/#organization'};
const websiteRef={'@id':siteUrl+'/#website'};
const faqSource=Object.freeze(legal.faq||[]);
const siteGraph=Object.freeze([
 {'@type':'Organization','@id':orgRef['@id'],name:siteName,legalName:'PT Kapitech Digital Indonesia',url:siteUrl+'/',logo:siteUrl+'/brand/kapitech-white.png',email:'business@kapitech.id',telephone:'+6285315295112',
  address:{'@type':'PostalAddress',streetAddress:'Linea Residence, Block G No. 5, Melati Loka Street, Paku Jaya, North Serpong',addressLocality:'South Tangerang',addressRegion:'Banten',postalCode:'15220',addressCountry:'ID'},
  sameAs:['https://instagram.com/kapitech.agency','https://threads.net/@kapitech.agency','https://tiktok.com/@kapitechagency','https://youtube.com/@kapitechagency','https://behance.net/kapitechagency','https://facebook.com/kapitechagency','https://linkedin.com/company/kapitech-agency'],
  contactPoint:[{'@type':'ContactPoint',contactType:'sales',email:'business@kapitech.id',telephone:'+6285315295112'},{'@type':'ContactPoint',contactType:'general inquiries',email:'hello@kapitech.id'},{'@type':'ContactPoint',contactType:'recruiting',email:'recruitment@kapitech.id'}]},
 {'@type':'WebSite','@id':websiteRef['@id'],url:siteUrl+'/',name:siteName,publisher:orgRef,inLanguage:['en','id']}
]);
const titleFor=(name)=>name+' | '+siteName;
function webPage(meta,type='WebPage'){
 const url=siteUrl+meta.canonical;
 return {'@type':type,'@id':url+'#webpage',url,name:meta.title,description:meta.description,inLanguage:meta.lang||'en',isPartOf:websiteRef,about:orgRef,...(meta.path==='/'?{mainEntity:orgRef}:{}),...(meta.path!=='/'?{breadcrumb:{'@id':url+'#breadcrumb'}}:{})};
}
function breadcrumb(meta){
 const pieces=meta.path.split('/').filter(Boolean);
 if(!pieces.length)return null;
 const items=[{'@type':'ListItem',position:1,name:meta.lang==='id'?'Beranda':'Home',item:siteUrl+'/'}];
 if(pieces.length===2){
  const names={work:'Work',services:'Services',solutions:'Services',industries:'Services',insights:meta.lang==='id'?'Insight':'Insights'};
  const targets={work:'/work',services:'/services',solutions:'/services',industries:'/services#industries',insights:'/insights'};
  const section=pieces[0];if(names[section])items.push({'@type':'ListItem',position:2,name:names[section],item:siteUrl+targets[section]});
 }
 items.push({'@type':'ListItem',position:items.length+1,name:meta.displayName||meta.title,item:siteUrl+meta.canonical});
 return {'@type':'BreadcrumbList','@id':siteUrl+meta.canonical+'#breadcrumb',itemListElement:items};
}
function faqNode(items,url){
 const valid=(Array.isArray(items)?items:[]).map(x=>({question:clean(x.question||x.q),answer:clean(x.answer||x.a)})).filter(x=>x.question&&x.answer);
 if(!valid.length)return null;
 return {'@type':'FAQPage','@id':url+'#faq',mainEntity:valid.map(x=>({'@type':'Question',name:x.question,acceptedAnswer:{'@type':'Answer',text:x.answer}}))};
}
const displayNames={'/':'Kapitech Agency','/work':'Work','/services':'Services','/about':'Agency','/careers':'Careers','/insights':'Insights','/contact':'Contact','/privacy':'Privacy Policy','/terms':'Terms of Service','/cookie-policy':'Cookie Policy','/ai-instructions':'AI Instructions','/editorial-policy':'Editorial Policy','/faq':'FAQ','/search':'Search','/cookie-preferences':'Cookie Preferences'};
function normalizeMeta(meta){
 const route=cleanPath(meta.path),canonical=cleanPath(meta.canonical||route);
 return {...meta,path:route,canonical,title:clean(meta.title)||siteName,description:clean(meta.description)||staticManifest.routes[0].description,
  robots:clean(meta.robots)||defaultRobots,lang:meta.lang==='id'?'id':'en',image:safeImage(meta.image)||defaultImage};
}
export function staticMeta(route,{industryHasPublishedWork=true}={}){
 const p=cleanPath(route),record=baseStatic.get(p);
 if(p==='/cookie-preferences')return normalizeMeta({path:p,kind:'utility',displayName:displayNames[p],title:titleFor(displayNames[p]),description:'Review and manage cookie consent preferences for Kapitech Agency.',robots:noindexRobots,cms:null});
 if(!record)return null;
 const {kind='webpage'}=record;
 const meta=normalizeMeta({...record,kind,displayName:displayNames[p]||record.serviceName||record.title.split('|')[0].trim(),cms:null,
  robots:kind==='industry'&&!industryHasPublishedWork?noindexRobots:record.robots});
 if(p==='/faq')meta.entities=[faqNode(faqSource,siteUrl+p)].filter(Boolean);
 return meta;
}
export function projectMeta(raw,{image}={}){
 if(!publishedProject(raw))return null;
 const slug=slugify(raw.slug||raw.id||raw.title),path='/work/'+slug,name=clean(raw.title);
 const desc=clean(raw.seoDescription)||clean(raw.desc)||clean(raw.description)||'Explore this published project in the Kapitech portfolio.';
 const curated={verified_case_pertamina_sales_management_system:'/media/pertamina-01.webp',verified_case_navees_gold_video_social:'/media/navees-01.webp',verified_case_ina_solusi_company_website:'/media/ina-01.webp',verified_case_mobilku_social_design:'/media/mobilku-01.webp'};
 const usable=(url)=>clean(url)&&!/(?:case-study-fallback\.svg|shots\.codepen\.io\/username\/pen\/yLKvRVJ-800\.jpg)/i.test(url);
 const cmsImage=[raw.image,...(Array.isArray(raw.gallery)?raw.gallery:[])].find(usable);
 const cover=safeImage(image)||safeImage(cmsImage)||safeImage(curated[raw.id])||defaultImage;
 const meta=normalizeMeta({path,kind:'project',cms:'projects',slug,displayName:name,title:clean(raw.seoTitle)||titleFor(name),
  description:desc,htmlHeading:name,htmlSummary:clean(raw.desc)||clean(raw.description)||desc,image:cover,lastmod:date(raw.updatedAt)||date(raw.createdAt),robots:defaultRobots});
 meta.entities=[{'@type':'CreativeWork','@id':siteUrl+path+'#case-study',name,description:desc,url:siteUrl+path,creator:orgRef,image:cover,
  ...(clean(raw.industry)?{about:clean(raw.industry)}:{}),...(clean(raw.service)?{keywords:[clean(raw.service),clean(raw.industry)].filter(Boolean).join(', ')}:{})}];
 return meta;
}
export function serviceMeta(raw){
 if(!publishedService(raw))return null;
 const slug=slugify(raw.slug||raw.id||raw.title),path=(String(raw.type).toLowerCase()==='solution'?'/solutions/':'/services/')+slug,name=clean(raw.title),original=baseStatic.get(path);
 const desc=clean(raw.seoDescription)||clean(raw.heroSubtitle)||clean(raw.description)||original?.description||'Explore this Kapitech service and discuss your project.';
 const meta=normalizeMeta({path,kind:'service',cms:'services',slug,displayName:name,title:clean(raw.seoTitle)||original?.title||titleFor(name),
  description:desc,htmlHeading:clean(raw.heroHeadline)||name,htmlSummary:clean(raw.heroSubtitle)||clean(raw.description)||desc,image:raw.ogImage||raw.image,lastmod:date(raw.updatedAt)||date(raw.createdAt),robots:defaultRobots});
 meta.entities=[{'@type':'Service','@id':siteUrl+path+'#service',name,description:desc,url:siteUrl+path,provider:orgRef,...(clean(raw.category||raw.type)?{serviceType:clean(raw.category||raw.type)}:{})}];
 return meta;
}
export function industryMeta(slug,industryHasPublishedWork,label=''){
 const p='/industries/'+slug;if(!validSlug(slug))return null;
 const old=staticMeta(p,{industryHasPublishedWork});
 if(old)return old;
 if(!clean(label)||!industryHasPublishedWork)return null;
 return normalizeMeta({path:p,kind:'industry',displayName:clean(label),title:titleFor(clean(label)+' Digital Work'),description:'Explore Kapitech public work and capabilities represented in '+clean(label)+'.',robots:defaultRobots,cms:null});
}
function articleAuthor(raw){
 const author=raw.author;
 if(!author?.name||author.slug==='kapitech-editorial-team')return {'@type':'Organization','@id':orgRef['@id'],name:siteName};
 return {'@type':'Person',name:clean(author.name),...(clean(author.role)?{jobTitle:clean(author.role)}:{})};
}
export function articleMeta(raw,publishedArticles=[],approvedCover){
 if(!publishedArticle(raw))return null;
 const slug=raw.slug,path='/insights/'+slug,lang=raw.language,suppliedCanonical=internalRef(raw.canonicalUrl);
 const related=new Map(publishedArticles.filter(publishedArticle).map(x=>[x.slug,x]));related.set(slug,raw);
 const canonical=suppliedCanonical&&(suppliedCanonical===path||(suppliedCanonical.startsWith('/insights/')&&related.has(suppliedCanonical.split('/').pop())))?suppliedCanonical:path;
 const mapped=approvedCover||approvedInsightCovers.find(x=>x.slug===slug)?.coverImage;
 const cover=safeImage(mapped)||safeImage(raw.ogImage)||safeImage(raw.coverImage)||defaultImage;
 const description=clean(raw.seoDescription)||clean(raw.excerpt)||clean(raw.title);
 const meta=normalizeMeta({path,canonical,kind:'article',cms:'articles',slug,displayName:clean(raw.title),title:clean(raw.seoTitle)||titleFor(clean(raw.title)),description,htmlSummary:clean(raw.excerpt)||description,lang,image:cover,
  publishedAt:date(raw.publishedAt),lastmod:date(raw.updatedAt)||date(raw.publishedAt),robots:defaultRobots});
 const alternates=new Map([[lang,slug]]);
 for(const candidate of Array.isArray(raw.alternateLanguages)?raw.alternateLanguages:[]){
  const next=related.get(candidate?.slug);
  if(next&&next.language===candidate.language&&next.contentGroupId===raw.contentGroupId&&!alternates.has(next.language))alternates.set(next.language,next.slug);
 }
 meta.alternates=[...alternates].map(([language,value])=>({language,path:'/insights/'+value}));
 const url=siteUrl+canonical;
 meta.entities=[{'@type':'BlogPosting','@id':url+'#article',headline:clean(raw.title),description,image:[cover],datePublished:meta.publishedAt,dateModified:meta.lastmod,author:articleAuthor(raw),
  publisher:{...orgRef,name:siteName},inLanguage:lang,articleSection:clean(raw.category?.displayName||raw.category?.name?.[lang]||raw.category?.name?.en)||undefined,mainEntityOfPage:{'@id':url+'#webpage'},url}];
 // Only explicit CMS FAQ records that are actually visible; no invented FAQs.
 const faq=faqNode(raw.faq,url);if(faq)meta.entities.push(faq);
 return meta;
}
export function notFoundMeta(){return normalizeMeta({path:'/404',kind:'notfound',displayName:'Page Not Found',title:titleFor('Page Not Found'),description:'The requested Kapitech Agency page could not be found.',robots:noindexRobots})}
const metaTag=(attribute,name,value)=>'<meta '+attribute+'="'+escapeHtml(name)+'" content="'+escapeHtml(value)+'">';
const headBlockStart='<!-- KAPITECH_SEO_BEGIN -->';
const headBlockEnd='<!-- KAPITECH_SEO_END -->';
const headBlockRegex=/<!-- KAPITECH_SEO_BEGIN -->[\s\S]*?<!-- KAPITECH_SEO_END -->/gi;
const managedTags=/<title\b[^>]*>[\s\S]*?<\/title>|<meta\b[^>]*(?:name="(?:robots|description|title|kapitech-release-mode|kapitech-route-title|author|twitter:[^"]+)"|property="(?:og:[^"]+|article:[^"]+)")[^>]*>|<link\b[^>]*rel="(?:canonical|alternate)"[^>]*>|<script\b[^>]*id="kapitech-(?:site|page|insight|cms-service)-jsonld"[^>]*>[\s\S]*?<\/script>/gi;
// Visible server-readable HTML for clients without JavaScript. This is real
// page content (not crawler-specific text). The existing application mount
// fully replaces #app, so only one H1 is present before and after hydration.
const fallbackContent={
 '/':['Creative ideas. Built to work.','Creative and technology for brands and businesses. From the first idea to the experience people use. Kapitech is a creative and IT development agency, based in Jakarta and Tangerang.'],
 '/work':['Work made real. See the details.'],
 '/services':['What we build, with purpose.','Creative and IT development form the core of our studio. We also produce video content for brands and campaigns.'],
 '/about':['Creative minds. Technical hands.','Kapitech combines creativity and technology to make ideas work for real people and businesses.'],
 '/contact':['Let’s talk about your project.','A few details are enough to start. Tell us what you need and we can discuss the best approach for your project.'],
 '/careers':['Build good things. With good people.'],
 '/insights':['Ideas for better digital experiences.','Practical lessons from designing products, solving problems, and building useful digital experiences.'],
 '/faq':['Answers before you start a project.'],
 '/search':['Find what you need.'],
 '/cookie-preferences':['Cookie preferences.','Choose whether to allow optional analytics and attribution. Your preferences are remembered by this browser.'],
 '/404':['This page is not available.'],
 '/dynamic-detail':['Explore Kapitech.','Live project, service and insight detail pages require JavaScript to load current public information.']
};
const fallbackMarker='data-kapitech-html-fallback';
const fallbackStyleMarker='data-kapitech-html-fallback-style';
const fallbackStyle='<style '+fallbackStyleMarker+'>html[data-kapitech-enhancing] #app > ['+fallbackMarker+']{display:none}#app > ['+fallbackMarker+']{box-sizing:border-box;min-height:100vh;padding:clamp(24px,5vw,80px);display:grid;align-content:start;gap:clamp(36px,8vw,120px);background:#f2f3f4;color:#17191c;font:400 1rem/1.65 system-ui,sans-serif}#app > ['+fallbackMarker+'][data-dark]{background:#050607;color:#f5f3f1}#app > ['+fallbackMarker+'] nav ul{display:flex;flex-wrap:wrap;gap:12px 24px;list-style:none;padding:0;margin:0}#app > ['+fallbackMarker+'] a{color:inherit;text-decoration:underline;text-underline-offset:.2em}#app > ['+fallbackMarker+'] a:focus-visible{outline:2px solid currentColor;outline-offset:4px}#app > ['+fallbackMarker+'] main{max-width:70rem}#app > ['+fallbackMarker+'] h1{font-size:clamp(2.4rem,7vw,6.4rem);line-height:1.06;letter-spacing:-.045em;margin:0 0 1.5rem;font-weight:500}#app > ['+fallbackMarker+'] p{max-width:48rem;margin:0 0 1rem;white-space:pre-line;overflow-wrap:anywhere}#app > ['+fallbackMarker+'] article{margin-top:3rem}#app > ['+fallbackMarker+'] article section{padding:2rem 0;border-top:1px solid currentColor}#app > ['+fallbackMarker+'] article h2{font-size:clamp(1.25rem,3vw,2rem);line-height:1.3;margin:0 0 1rem}#app > ['+fallbackMarker+'] .fallback-table{max-width:100%;overflow:auto}#app > ['+fallbackMarker+'] table{border-collapse:collapse;width:100%}#app > ['+fallbackMarker+'] th,#app > ['+fallbackMarker+'] td{text-align:left;vertical-align:top;padding:.75rem;border:1px solid currentColor}</style>';
// Progressive enhancement: preserve V11's established initial loading canvas
// when JS runs, but reveal the semantic document after a bounded wait if the
// application cannot mount. Without JS the document is visible immediately.
// The selector is scoped to this one temporary node, not the real live UI.
const fallbackEnhancement='<script data-kapitech-html-fallback-enhancement>(()=>{const root=document.documentElement;root.setAttribute("data-kapitech-enhancing","");let observer;const show=()=>{root.removeAttribute("data-kapitech-enhancing");observer?.disconnect()};const timer=setTimeout(show,4000);const mounted=()=>{const app=document.getElementById("app");if(!app)return;if(!app.querySelector(":scope > [data-kapitech-html-fallback]")){clearTimeout(timer);show();return}observer=new MutationObserver(()=>{if(!app.querySelector(":scope > [data-kapitech-html-fallback]")){clearTimeout(timer);show()}});observer.observe(app,{childList:true})};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mounted,{once:true});else mounted()})();</script>';
function fallbackPolicyText(document,lang){
 const sections=document?.sections?.[lang];if(!Array.isArray(sections))return '';
 const paragraphs=items=>items.filter(x=>typeof x==='string'&&x.trim()).map(x=>'<p>'+escapeHtml(x)+'</p>').join('');
 const table=t=>t&&Array.isArray(t.headers)&&Array.isArray(t.rows)?'<div class="fallback-table" tabindex="0" role="region" aria-label="'+(lang==='id'?'Rincian cookie':'Cookie details')+'"><table>'+(t.caption?'<caption>'+escapeHtml(t.caption)+'</caption>':'')+'<thead><tr>'+t.headers.map(x=>'<th scope="col">'+escapeHtml(x)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(row=>'<tr>'+row.map((x,i)=>i===0?'<th scope="row">'+escapeHtml(x)+'</th>':'<td>'+escapeHtml(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'';
 return '<article>'+(document.updated?.[lang]?'<p>'+escapeHtml(document.updated[lang])+'</p>':'')+sections.map(section=>'<section><h2>'+escapeHtml(section.title)+'</h2>'+paragraphs([...(typeof section.body==='string'?section.body.split(/\n\n/):[]),...(Array.isArray(section.paragraphs)?section.paragraphs:[])])+table(section.table)+'</section>').join('')+'</article>';
}
function fallbackFaqText(lang){
 const id=lang==='id';return '<article>'+faqSource.map(x=>'<section><h2>'+escapeHtml(id?x.questionId:x.question)+'</h2><p>'+escapeHtml(id?x.answerId:x.answer)+'</p></section>').join('')+'</article>';
}
function fallbackHtml(meta){
 const lang=meta.lang==='id'?'id':'en',en=lang==='en';
 const policy=legal[meta.path.slice(1)];
 const industry=meta.kind==='industry'?industriesForHtml.find(x=>x.slug===meta.path.split('/').pop()):null;
 const routeText=fallbackContent[meta.path]||[];
 const h=clean(policy?.title?.[lang])||clean(industry?.title)||clean(routeText[0])||clean(meta.htmlHeading)||clean(meta.displayName)||meta.title;
 const summary=clean(policy?.summary?.[lang])||clean(industry?.description)||clean(routeText[1])||clean(meta.htmlSummary)||meta.description;
 const nav=[['/',en?'Home':'Beranda'],['/about',en?'About Kapitech (Agency)':'Tentang Kapitech (Agensi)'],['/work',en?'Work':'Karya'],['/services',en?'Services':'Layanan'],['/insights',en?'Insights':'Insight'],['/careers',en?'Careers':'Karier'],['/contact',en?'Contact':'Kontak']];
 const docs=[['/terms',en?'Terms of Service':'Ketentuan Layanan'],['/privacy',en?'Privacy Policy':'Kebijakan Privasi'],['/cookie-policy',en?'Cookie Policy':'Kebijakan Cookie'],['/ai-instructions',en?'AI Instructions':'Instruksi AI'],['/editorial-policy',en?'Editorial Policy':'Kebijakan Editorial'],['/faq','FAQ'],['/cookie-preferences',en?'Manage Cookie Preferences':'Kelola Preferensi Cookie']];
 const linkList=items=>'<ul>'+items.map(([path,name])=>'<li><a href="'+escapeHtml(path)+'"'+(meta.path===path?' aria-current="page"':'')+'>'+escapeHtml(name)+'</a></li>').join('')+'</ul>';
 const dark=meta.path==='/'||/^\/(?:work|about|careers)(?:\/|$)/.test(meta.path);
 const legalText=meta.path==='/faq'?fallbackFaqText(lang):fallbackPolicyText(policy,lang);
 const contact=meta.path==='/contact'?'<p><a href="mailto:hello@kapitech.id">hello@kapitech.id</a> · <a href="tel:+6285315295112">+62 853-1529-5112</a></p>':'';
 return '<div '+fallbackMarker+(dark?' data-dark':'')+' lang="'+lang+'"><header><nav aria-label="'+(en?'Main navigation':'Navigasi utama')+'">'+linkList(nav)+'</nav></header><main><h1>'+escapeHtml(h)+'</h1><p>'+escapeHtml(summary)+'</p>'+contact+legalText+'</main><footer><nav aria-label="'+(en?'Policies and help':'Kebijakan dan bantuan')+'">'+linkList(docs)+'</nav></footer></div>';
}
// Markers delimit a build-owned block: invoking build-pages again on a
// previously generated shell must never duplicate content or retain Home copy.
const fallbackRegex=/<!-- KAPITECH_HTML_FALLBACK_BEGIN -->[\s\S]*?<!-- KAPITECH_HTML_FALLBACK_END -->/gi;
const fallbackStyleRegex=/<style data-kapitech-html-fallback-style>[\s\S]*?<\/style>/gi;
export function renderSeoPage(template,routeMeta,{production=true}={}){
 const meta=normalizeMeta(routeMeta);
 const title=production?meta.title:(clean(routeMeta.previewTitle)||meta.title);
 const lines=[headBlockStart,'<title>'+escapeHtml(title)+'</title>',metaTag('name','description',production?meta.description:'A private motion-first design prototype for Kapitech Agency.'),
  metaTag('name','robots',production?meta.robots:stagingRobots),metaTag('name','kapitech-release-mode',production?'production':'staging')];
 if(production){
  lines.push(metaTag('name','kapitech-route-title',title),metaTag('name','title',title),metaTag('name','author',siteName));
  if(meta.kind!=='notfound'){
   const url=siteUrl+meta.canonical;
   const graph=[...siteGraph];
   let type=meta.path==='/about'?'AboutPage':meta.path==='/contact'?'ContactPage':['/work','/services','/insights'].includes(meta.path)||meta.kind==='industry'?'CollectionPage':'WebPage';
   graph.push(webPage(meta,type));
   const crumb=breadcrumb(meta);if(crumb)graph.push(crumb);
   for(const entity of meta.entities||[])if(entity)graph.push(entity);
   lines.push('<link rel="canonical" href="'+escapeHtml(url)+'">',metaTag('property','og:type',meta.kind==='article'?'article':'website'),
    metaTag('property','og:url',url),metaTag('property','og:title',title),metaTag('property','og:description',meta.description),
    metaTag('property','og:image',meta.image),metaTag('property','og:image:alt',meta.displayName||title),
    metaTag('property','og:site_name',siteName),metaTag('property','og:locale',meta.lang==='id'?'id_ID':'en_US'),
    metaTag('name','twitter:card','summary_large_image'),metaTag('name','twitter:url',url),metaTag('name','twitter:title',title),
    metaTag('name','twitter:description',meta.description),metaTag('name','twitter:image',meta.image));
   // Social-card metadata is standard; it does not imply a Twitter account.
   if(meta.kind==='article'){
    if(meta.publishedAt)lines.push(metaTag('property','article:published_time',meta.publishedAt));
    if(meta.lastmod)lines.push(metaTag('property','article:modified_time',meta.lastmod));
    for(const a of meta.alternates||[])if(['en','id'].includes(a.language)&&internalRef(a.path))lines.push('<link rel="alternate" hreflang="'+a.language+'" href="'+escapeHtml(siteUrl+cleanPath(a.path))+'">');
    const en=(meta.alternates||[]).find(a=>a.language==='en');
    if(en)lines.push('<link rel="alternate" hreflang="x-default" href="'+escapeHtml(siteUrl+cleanPath(en.path))+'">');
    if((meta.alternates||[]).some(a=>a.language!==meta.lang))lines.push(metaTag('property','og:locale:alternate',meta.lang==='id'?'en_US':'id_ID'));
   }else lines.push(metaTag('property','og:locale:alternate','id_ID'));
   if(meta.robots.startsWith('index')||meta.kind!=='utility')lines.push('<script id="kapitech-page-jsonld" type="application/ld+json">'+htmlJson({'@context':'https://schema.org','@graph':graph})+'</script>');
  }
 }
 lines.push(headBlockEnd);
 let html=String(template).replace(headBlockRegex,'').replace(managedTags,'').replace(fallbackRegex,'').replace(fallbackStyleRegex,'');
 if(production){
  if(!/<div\s+id=[\"']app[\"']\s*>\s*<\/div>/i.test(html))throw new Error('Invalid HTML shell: expected empty #app container');
  html=html.replace(/(<div\s+id=[\"']app[\"']\s*>)\s*(<\/div>)/i,(_all,open,close)=>open+'<!-- KAPITECH_HTML_FALLBACK_BEGIN -->'+fallbackHtml(meta)+'<!-- KAPITECH_HTML_FALLBACK_END -->'+close);
  lines.splice(lines.length-1,0,fallbackStyle,fallbackEnhancement);
 }
 html=html.replace(/<html\b[^>]*>/i,tag=>/\blang="/i.test(tag)?tag.replace(/\blang="[^"]*"/i,'lang="'+meta.lang+'"'):tag.slice(0,-1)+' lang="'+meta.lang+'">');
 if(!/<\/head>/i.test(html))throw new Error('Invalid HTML shell: missing </head>');
 return html.replace(/<\/head>/i,'\n'+lines.join('\n')+'\n</head>');
}
export function renderSitemap(routeMetaList){
 const urls=new Map();
 for(const meta of routeMetaList){
  if(!meta||!clean(meta.robots).startsWith('index'))continue;
  const path=cleanPath(meta.canonical||meta.path);
  if(path!==meta.path)continue;
  const loc=siteUrl+path,item={loc,lastmod:date(meta.lastmod)};
  if(!urls.has(loc))urls.set(loc,item);
 }
 const out=['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
 for(const item of urls.values())out.push('  <url>\n    <loc>'+escapeXml(item.loc)+'</loc>'+(item.lastmod?'\n    <lastmod>'+escapeXml(item.lastmod)+'</lastmod>':'')+'\n  </url>');
 return out.concat('</urlset>','').join('\n');
}
export const productionRobots=[
 'User-agent: *','Allow: /','Content-Signal: search=yes, ai-train=no','','# Keep application and internal build artifacts outside search.',
 'Disallow: /api/','Disallow: /admin/','Disallow: /ams','Disallow: /inbox','Disallow: /__health','Disallow: /.kapitech-route-manifest.json','','Sitemap: '+siteUrl+'/sitemap.xml',''
].join('\n');

// Hostinger currently serves this repository as a static Vite website. Keep
// old Apache security/route behaviour and a conservative noindex dynamic
// shell for newly published, valid CMS detail paths between deployments.
// Runtime publication remains authoritative; the static hosting limitation
// means a newly unknown detail can render the client 404 but HTTP is 200.
export const dynamicDetailEntry='__kapitech-dynamic.html';
export function renderDynamicDetailShell(template){
 const m=normalizeMeta({path:'/dynamic-detail',kind:'notfound',title:siteName,description:'Explore Kapitech’s public work, services and insights.',robots:noindexRobots});
 return renderSeoPage(template,m,{production:true}).replace(/<meta\b[^>]*name="kapitech-route-title"[^>]*>/gi,'').replace(headBlockEnd,metaTag('name','kapitech-route-fallback','dynamic')+'\n'+headBlockEnd);
}
export function renderApacheRules(redirectEntries,{csp=''}={}){
 const entries=redirectEntries instanceof Map?[...redirectEntries]:Object.entries(redirectEntries||{});
 const out=[
  '# Kapitech generated production routing. Source: verified public canonical routes and legacy aliases.',
  'Options -MultiViews -Indexes','RewriteEngine On','RewriteBase /','ErrorDocument 404 /404.html','',
  '# Canonical apex: forms are authorized only from this origin.',
  'RewriteCond %{HTTP_HOST} ^www\\.kapitech\\.id$ [NC]',
  'RewriteRule ^ https://kapitech.id%{REQUEST_URI} [R=301,L,NE]','',
  '<IfModule mod_headers.c>',
  ...(csp?['  Header always set Content-Security-Policy "'+csp+'"']:[]),
  '  Header always set X-Content-Type-Options "nosniff"',
  '  Header always set Referrer-Policy "strict-origin-when-cross-origin"',
  '  Header always set X-Frame-Options "SAMEORIGIN"',
  '  Header always set Permissions-Policy "camera=(), geolocation=(), microphone=()"',
  '  Header always set X-Permitted-Cross-Domain-Policies "none"',
  '  Header always set Strict-Transport-Security "max-age=31536000" env=HTTPS','',
  '  <FilesMatch "\\.html$">',
  '    Header set Cache-Control "no-store, no-cache, must-revalidate, max-age=0"',
  '    Header set Pragma "no-cache"',
  '    Header set Expires "0"',
  '  </FilesMatch>',
  '  <FilesMatch "^(robots\\.txt|sitemap\\.xml)$">',
  '    Header set Cache-Control "no-cache, must-revalidate, max-age=0"',
  '  </FilesMatch>',
  '</IfModule>','',
  '# No internal route manifest, hidden build files or directory listing.',
  'RewriteRule (^|/)\\.(?!well-known(?:/|$)) - [R=404,L,NC]',
  'RewriteRule ^$ /index.html [L]','',
  '# Exact legacy aliases; no broad redirects to the homepage.'
 ];
 for(const [from,entry] of entries){
  const source=cleanPath(from).slice(1);
  const [targetPath,fragment]=entry.location.split('#');
  const target=cleanPath(targetPath);
  if(source===''||![301,302].includes(entry.status)||fragment&& !/^[a-z0-9-]+$/.test(fragment))throw new Error('[seo] invalid Apache redirect: '+from);
  if(fragment){
   // Explicit query-before-fragment so book-a-call UTMs remain query
   // parameters rather than accidentally becoming part of the anchor.
   out.push('RewriteCond %{QUERY_STRING} .+','RewriteRule ^'+source+'/?$ '+target+'?%{QUERY_STRING}#'+fragment+' [R='+entry.status+',L,NE]',
    'RewriteRule ^'+source+'/?$ '+target+'#'+fragment+' [R='+entry.status+',L,NE]');
  }else out.push('RewriteRule ^'+source+'/?$ '+target+' [R='+entry.status+',L,NE]');
 }
 const detail='(?:work|services|solutions|insights)/(?=[a-z0-9-]{1,160}/?$)[a-z0-9]+(?:-[a-z0-9]+)*';
 out.push('','# Canonical existing directory routes and valid dynamic details use no trailing slash.',
  'RewriteCond %{REQUEST_URI} !^/$',
  'RewriteCond %{REQUEST_FILENAME} -d',
  'RewriteRule ^(.+)/$ /$1 [R=301,L,NE]',
  'RewriteRule ^('+detail+')/$ /$1 [R=301,L,NE]','',
  '# Keep files/assets, then serve independently generated canonical route documents.',
  'RewriteCond %{REQUEST_FILENAME} -f',
  'RewriteRule ^ - [L]',
  'RewriteCond %{REQUEST_FILENAME}/index.html -f',
  'RewriteRule ^(.+?)/?$ /$1/index.html [L]','',
  '# Static-host fallback for syntactically valid CMS details. The client only',
  '# renders records which the current public CMS actually publishes. This',
  '# fallback is noindex and has no canonical until the next verified build.',
  'RewriteRule ^'+detail+'/?$ /'+dynamicDetailEntry+' [L]','',
  '# All other unknown routes remain HTTP 404.',
  'RewriteRule ^ - [R=404,L]','');
 return out.join('\n');
}
