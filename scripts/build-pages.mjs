import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {
 staticManifest,industryAliases,siteUrl,slugify,validSlug,canonicalPath,canonicalIndustrySlug,
 staticMeta,projectMeta,serviceMeta,industryMeta,articleMeta,notFoundMeta,renderSeoPage,renderSitemap,renderApacheRules,renderDynamicDetailShell,dynamicDetailEntry,productionRobots,stagingRobots
} from './production-seo.mjs';
import {addMarkdownAlternate,writeAiReadability,addAiApacheRules,markdownPath,markdownRoutes} from './ai-readability.mjs';

const production=process.env.VITE_KAPITECH_RELEASE_MODE==='production';
const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const dist=path.join(root,'dist');
const sourceJson=async name=>JSON.parse(await fs.readFile(path.join(root,'src',name),'utf8'));
const manifestPath=path.join(dist,'.kapitech-route-manifest.json');
const prior=await fs.readFile(manifestPath,'utf8').then(x=>JSON.parse(x)).catch(()=>null);
// npm run build clears dist via Vite. Also safely clean generated entries when
// invoked independently: never remove other assets in a route directory.
for(const [route,item] of Object.entries(prior?.routes||{})){
 if(route==='/'||!item.entry)continue;
 const expected=canonicalPath(route).slice(1)+'/index.html';
 if(item.entry===expected)await fs.rm(path.join(dist,expected),{force:true});
 if(item.markdown===markdownPath(route).slice(1))await fs.rm(path.join(dist,item.markdown),{force:true});
}
if(prior?.routes?.['/']?.markdown==='index.md')await fs.rm(path.join(dist,'index.md'),{force:true});
await fs.rm(path.join(dist,'llms.txt'),{force:true});
const base=(await fs.readFile(path.join(dist,'index.html'),'utf8')).replace(/<script type="module" crossorigin/g,'<script type="module" blocking="render" crossorigin');
const routeMetas=new Map();
let aiRecords={projects:[],services:[],articles:[]};
const redirects=new Map();
const add=meta=>{
 if(!meta)return;
 const p=canonicalPath(meta.path);
 if(routeMetas.has(p))throw new Error('[seo] duplicate canonical route: '+p);
 routeMetas.set(p,{...meta,path:p});
};
const redirect=(from,to,status=301)=>{
 from=canonicalPath(from);const split=String(to).split('#');
 const dest=canonicalPath(split[0]);to=dest+(split[1]?'#'+split[1]:'');
 if(from===dest)return;
 if(routeMetas.has(from))return; // canonical route wins over any stale alias
 if(!routeMetas.has(dest))throw new Error('[seo] redirect target not public: '+from+' -> '+to);
 const existing=redirects.get(from);
 if(existing&&(existing.location!==to||existing.status!==status))throw new Error('[seo] ambiguous redirect: '+from);
 redirects.set(from,{location:to,status});
};
if(production){
 // Public-only GET snapshots were captured from the authoritative live CMS,
 // explicitly filtered by publication at build time. Never put them in a
 // frontend import or serve raw records. The runtime server must validate
 // publication again before returning any CMS-backed detail or metadata.
 const snap=await sourceJson('cms-public-snapshot.json');
 const routeSnap=await sourceJson('cms-work-services-routes.json');
 const insightSnap=await sourceJson('cms-insights-seo-snapshot.json');
 const list=(key,field)=>{
  const response=snap[key];
  if(response?.success!==true||!Array.isArray(response[field]))throw new Error('[seo] authoritative successful '+key+' snapshot is required for production');
  return response[field];
 };
 const projects=list('projects','projects').filter(x=>x?.isPublished===true);
 const services=list('services','services').filter(x=>x?.isPublished===true&&slugify(x.slug||x.id||x.title)!=='mobile-app-design');
 const rawArticles=[...list('insightsEn','insights'),...list('insightsId','insights')].filter(x=>x?.status==='published');
 if(!Array.isArray(routeSnap.projects)||!Array.isArray(routeSnap.services)||!Array.isArray(routeSnap.industries)||!Array.isArray(insightSnap))throw new Error('[seo] invalid CMS route snapshots');
 function verifySet(actual,expected,kind){
  const a=[...actual].sort(),b=[...expected].sort();
  if(JSON.stringify(a)!==JSON.stringify(b))throw new Error('[seo] inconsistent '+kind+' route snapshots. Refresh checked public CMS data before release.');
 }
 verifySet(projects.map(x=>slugify(x.slug||x.id||x.title)),routeSnap.projects.map(x=>x.slug),'published project');
 verifySet(services.map(x=>slugify(x.slug||x.id||x.title)),routeSnap.services.map(x=>x.slug),'published service');
 verifySet(rawArticles.map(x=>x.slug),insightSnap.filter(x=>x.status==='published').map(x=>x.slug),'published insight');
 const industries=new Set(projects.map(x=>canonicalIndustrySlug(x.industry)).filter(Boolean));
 // Prior public service/solution entries are built only when CMS currently
 // marks them public; no static fallback restores an unpublished record.
 for(const r of staticManifest.routes){
  if(r.kind==='service'||r.kind==='industry')continue;
  add(staticMeta(r.path));
 }
 add(staticMeta('/cookie-preferences'));
 for(const entry of routeSnap.industries){
  add(industryMeta(entry.slug,industries.has(entry.slug),entry.label));
 }
 for(const raw of projects){
  const m=projectMeta(raw);if(!m)throw new Error('[seo] invalid published project metadata: '+raw.id);add(m);
 }
 for(const raw of services){
  const m=serviceMeta(raw);if(!m)throw new Error('[seo] invalid published service metadata: '+raw.id);add(m);
 }
 const detailBySlug=new Map(insightSnap.map(x=>[x.slug,x]));
 const articles=rawArticles.map(raw=>({...raw,...detailBySlug.get(raw.slug),status:raw.status}));
 aiRecords={projects,services,articles};
 for(const raw of articles){
  const m=articleMeta(raw,articles);if(!m)throw new Error('[seo] invalid published insight metadata: '+raw.id);add(m);
 }
 // Preserve canonical public URLs from the old production website. Approved
 // design labels remain unchanged; /about is the original canonical path.
 redirect('/agency','/about');redirect('/studio','/about');
 redirect('/book-a-call','/contact#project-inquiry-form',302);
 redirect('/services/mobile-app-design','/services');
 for(const [old,canonical] of Object.entries(industryAliases)){
  if(routeMetas.has('/industries/'+canonical))redirect('/industries/'+old,'/industries/'+canonical);
 }
 for(const p of routeSnap.projects){
  if(!validSlug(p.slug))throw new Error('[seo] invalid published project slug: '+p.slug);
  for(const alias of p.aliases||[])if(validSlug(alias))redirect('/work/'+alias,'/work/'+p.slug);
 }
 for(const s of routeSnap.services){
  if(!validSlug(s.slug))throw new Error('[seo] invalid published service slug: '+s.slug);
  const current=s.type==='solution'?'/solutions/':'/services/',legacy=s.type==='solution'?'/services/':'/solutions/';
  redirect(legacy+s.slug,current+s.slug);
 }
}else{
 // Keep the existing preview's route set and noindex policy. We never turn
 // on robots via NODE_ENV alone: only the explicit release-mode flag works.
 const previewPages={
  '/':'Kapitech® — Creative ideas. Built to work.',
  '/privacy':'Privacy Policy','/terms':'Terms of Service','/ai-instructions':'AI Instructions','/editorial-policy':'Editorial Policy',
  '/cookie-policy':'Cookie Policy','/cookie-preferences':'Cookie Preferences','/faq':'FAQ','/work':'Work','/services':'Services','/agency':'Agency','/studio':'Agency','/about':'Agency',
  '/insights':'Insights','/careers':'Careers','/contact':'Start a Project',
  '/work/pertamina-sales-management':'Pertamina','/work/navees-gold':'Navees Gold','/work/ina-solusi-indonesia':'INA Solusi Indonesia','/work/mobilku':'Mobilku.com',
  '/work/kartope-visual':'Kartope Visual','/work/markplus-bank-btn':'Markplus × Bank BTN','/work/saguruku':'Saguruku'
 };
 for(const a of await sourceJson('insights-v5-data.json'))if(a.status==='published'&&validSlug(a.slug))previewPages['/insights/'+a.slug]=a.title;
 for(const [p,title] of Object.entries(previewPages))add({path:p,kind:'preview',cms:null,title:p==='/'?title:title+' · Kapitech Agency',description:'A private motion-first design prototype for Kapitech Agency.',robots:stagingRobots});
}
const routes={};
const inlineScriptHashes=new Set();
function collectInlineScripts(html){
 for(const [,attrs,body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  if(/\bsrc\s*=/.test(attrs)||!body.trim())continue;
  const type=attrs.match(/\btype\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
  if(type&&!['module','text/javascript','application/javascript'].includes(type))continue;
  inlineScriptHashes.add("'sha256-"+createHash('sha256').update(body).digest('base64')+"'");
 }
}

const publicMarkdown=new Set(production?markdownRoutes([...routeMetas.values()]).map(m=>m.path):[]);
for(const [p,meta] of routeMetas){
 const entry=p==='/'?'index.html':p.slice(1)+'/index.html';
 const output=path.join(dist,entry);
 await fs.mkdir(path.dirname(output),{recursive:true});
 const html=renderSeoPage(base,meta,{production});collectInlineScripts(html);
 await fs.writeFile(output,publicMarkdown.has(p)?addMarkdownAlternate(html,meta):html);
 routes[p]={kind:meta.kind,indexable:production&&meta.robots.startsWith('index'),canonical:meta.canonical||p,entry,cms:meta.cms||null,...(meta.slug?{slug:meta.slug}:{}),...(publicMarkdown.has(p)?{markdown:markdownPath(p).slice(1)}:{})};
}
const errorPage=renderSeoPage(base,notFoundMeta(),{production});collectInlineScripts(errorPage);await fs.writeFile(path.join(dist,'404.html'),errorPage);
await fs.writeFile(path.join(dist,'robots.txt'),production?productionRobots:'User-agent: *\nDisallow: /\n');
if(production){
 await fs.writeFile(path.join(dist,'sitemap.xml'),renderSitemap([...routeMetas.values()]),'utf8');
 await writeAiReadability(dist,[...routeMetas.values()],aiRecords,await sourceJson('legal-v7-data.json'));
 const dynamicShell=renderDynamicDetailShell(base);
 collectInlineScripts(dynamicShell);
 const csp=["default-src 'self'","script-src 'self' "+[...inlineScriptHashes].join(' '),"style-src 'self' 'unsafe-inline'","img-src 'self' https: data: blob:","font-src 'self' data:","media-src 'self' https: blob:","connect-src 'self' https://ams.kapitech.id","object-src 'none'","base-uri 'self'","frame-src 'self'","frame-ancestors 'self'","form-action 'self' https://ams.kapitech.id","upgrade-insecure-requests"].join('; ');
 await fs.writeFile(path.join(dist,'.htaccess'),addAiApacheRules(renderApacheRules(redirects,{csp}),[...routeMetas.values()]),'utf8');
 await fs.writeFile(path.join(dist,dynamicDetailEntry),dynamicShell,'utf8');
}else{
 await fs.rm(path.join(dist,'sitemap.xml'),{force:true});
 await fs.rm(path.join(dist,'.htaccess'),{force:true});
 await fs.rm(path.join(dist,dynamicDetailEntry),{force:true});
}
await fs.writeFile(manifestPath,JSON.stringify({version:1,production,canonicalOrigin:production?siteUrl:null,dynamicFallback:production?dynamicDetailEntry:null,routes,redirects:Object.fromEntries(redirects)},null,2)+'\n','utf8');
console.log('[seo] '+(production?'PRODUCTION':'PRIVATE STAGING')+': '+routeMetas.size+' independently addressable page documents; '+Object.values(routes).filter(r=>r.indexable).length+' indexable canonical routes; '+redirects.size+' redirects.');
