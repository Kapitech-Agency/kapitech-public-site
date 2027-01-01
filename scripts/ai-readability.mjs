// Public-only, build-time readable representations. No network, credentials,
// MCP claims, private records, or client-side data exports.
import fs from 'node:fs/promises';
import path from 'node:path';
import {siteUrl,canonicalPath,slugify} from './production-seo.mjs';
import {contactDetails} from '../src/company-data-v5.js';

const publicMeta=m=>m&&m.robots?.startsWith('index')&&m.canonical===m.path&&!['utility','notfound','preview'].includes(m.kind);
const clean=x=>typeof x==='string'?x.trim().replace(/\s+/g,' '):'';
const literal=x=>clean(x).replace(/[\\`*_{}\[\]<>]/g,'\\$&');
const link=(label,url)=>'['+literal(label)+']('+url+')';
const url=m=>siteUrl+m.path;
export function markdownPath(route){const p=canonicalPath(route);return p==='/'?'/index.md':p+'.md'}
export const markdownRoutes=metas=>metas.filter(publicMeta);
const title=m=>m.displayName||m.title;
const getRoute=(metas,p)=>metas.find(m=>m.path===p);
const listLinks=(metas)=>metas.map(m=>'- '+link(title(m),url(m))+': '+literal(m.description));
const h2=(t,lines)=>lines.length?['','## '+t,'',...lines]:[];
const textBlock=x=>typeof x==='string'?x.trim().split(/\n\n+/).map(literal).filter(Boolean):[];
const facts=[
 'Kapitech Agency is an independent creative and IT development agency based in South Tangerang, Banten, Indonesia.',
 'Legal entity: '+contactDetails.legalEntity+'.',
 'Brand tagline: Bridging Art & Technology.',
 'Primary practices: Creative and IT Development. Video Production is also available.',
 'Public website: '+siteUrl+'/.',
];
const contactFacts=[
 'Office: '+contactDetails.address+'.',
 'Telephone / WhatsApp: '+contactDetails.phone+'.',
 ...contactDetails.emails.map(e=>e.label+': '+e.address+'.')
];
function pageLinks(metas,paths){return listLinks(paths.map(p=>getRoute(metas,p)).filter(Boolean))}
function recordLookup(records){
 const map=new Map();
 for(const x of records.projects||[])if(x.isPublished===true)map.set('/work/'+slugify(x.slug||x.id||x.title),x);
 for(const x of records.services||[])if(x.isPublished===true)map.set((String(x.type).toLowerCase()==='solution'?'/solutions/':'/services/')+slugify(x.slug||x.id||x.title),x);
 for(const x of records.articles||[])if(x.status==='published')map.set('/insights/'+x.slug,x);
 return map;
}
function renderMarkdown(meta,metas,records,legal){
 const raw=records.get(meta.path);
 const lines=['# '+literal(title(meta)),'','> '+literal(meta.description),'','Canonical page: '+link(url(meta),url(meta)), ''];
 // The live HTML/CMS remains authoritative. These are factual public
 // summaries of metadata and public policy, not full replications of articles.
 if(meta.path==='/'){
   lines.push(...h2('About Kapitech',facts.map(x=>'- '+literal(x))));
   lines.push(...h2('Contact',contactFacts.map(x=>'- '+literal(x))));
   lines.push(...h2('Explore Kapitech',pageLinks(metas,['/services','/work','/about','/insights','/careers','/contact','/ai-instructions'])));
 }
 if(meta.path==='/about'){
   lines.push(...h2('Company information',facts.map(x=>'- '+literal(x))),...h2('Contact',contactFacts.map(x=>'- '+literal(x))));
 }
 if(meta.path==='/contact'){
   lines.push(...h2('Public contact information',contactFacts.map(x=>'- '+literal(x))),...h2('Request a project',[link('Start a project on the official website',siteUrl+'/contact')]));
 }
 if(meta.path==='/careers'){
   lines.push(...h2('Recruitment and collaboration',[
     'Current openings, freelance opportunities and vendor inquiries can be reviewed on the official Careers page.',
     'Recruitment: recruitment@kapitech.id.',
     'Partnership and vendor inquiries: business@kapitech.id.',
     'Refer to the live Careers page for current availability.'
   ]));
 }
 if(meta.path==='/services')lines.push(...h2('Published services and solutions',listLinks(metas.filter(m=>m.kind==='service'))),...h2('Industries',listLinks(metas.filter(m=>m.kind==='industry'))));
 if(meta.path==='/work')lines.push(...h2('Published portfolio',listLinks(metas.filter(m=>m.kind==='project'))));
 if(meta.path==='/insights')lines.push(...h2('Published insights',listLinks(metas.filter(m=>m.kind==='article'))));
 if(meta.kind==='project'&&raw){
   const info=[raw.service&&'Service: '+literal(raw.service),raw.industry&&'Industry: '+literal(raw.industry)].filter(Boolean);
   const detail=clean(raw.desc)||clean(raw.description);
   if(detail&&detail!==clean(meta.description))lines.push(...h2('Project summary',[literal(detail)]));
   lines.push(...h2('Published project details',info.map(x=>'- '+x)),...h2('Related pages',pageLinks(metas,['/work','/services','/contact'])));
 }
 if(meta.kind==='service'&&raw){
   const detail=clean(raw.heroSubtitle)||clean(raw.description);
   if(detail&&detail!==clean(meta.description))lines.push(...h2('Service summary',[literal(detail)]));
   if(raw.category)lines.push(...h2('Service category',['- '+literal(raw.category)]));
   lines.push(...h2('Related pages',pageLinks(metas,['/services','/work','/contact'])));
 }
 if(meta.kind==='industry'){
   lines.push(...h2('Explore related capabilities',pageLinks(metas,['/services','/work','/contact'])));
 }
 if(meta.kind==='article'&&raw){
   const summary=clean(raw.excerpt);
   if(summary&&summary!==clean(meta.description))lines.push(...h2('Published summary',[literal(summary)]));
   const info=[raw.author?.name&&'Author: '+literal(raw.author.name),raw.category?.displayName&&'Category: '+literal(raw.category.displayName),raw.publishedAt&&'Published: '+literal(String(raw.publishedAt).slice(0,10)),raw.language&&'Language: '+literal(raw.language)].filter(Boolean);
   lines.push(...h2('Article details',info.map(x=>'- '+x)));
   lines.push('',link('Read the complete article on the official website',url(meta)));
 }
 if(meta.path==='/faq'&&Array.isArray(legal.faq)){
   for(const q of legal.faq)if(clean(q.question)&&clean(q.answer))lines.push(...h2(literal(q.question),[literal(q.answer)]));
 }
 const policy=legal[meta.path.slice(1)];
 if(policy&&policy.sections&&Array.isArray(policy.sections.en)){
   if(policy.updated?.en)lines.push('',literal(policy.updated.en));
   if(policy.summary?.en)lines.push('',literal(policy.summary.en));
   for(const section of policy.sections.en){
     const paragraphs=Array.isArray(section.paragraphs)?section.paragraphs.map(literal).filter(Boolean):[];
     const body=textBlock(section.body);
     const bullets=Array.isArray(section.bullets)?section.bullets.map(x=>'- '+literal(x)).filter(x=>x!=='- '):[];
     if(section.title)lines.push(...h2(literal(section.title),[...body,...paragraphs,...bullets]));
   }
 }
 lines.push('', 'This is a build-time summary of published public content. For current content and applicable terms, consult the canonical website and its '+link('AI Instructions',siteUrl+'/ai-instructions')+'.','');
 return lines.join('\n');
}
function renderLlms(metas){
 const lines=['# Kapitech Agency','','> Independent creative and IT development agency based in South Tangerang, Indonesia. Operating under PT Kapitech Digital Indonesia.','','Bridging Art & Technology. Creative and IT Development are the core practices; Video Production is also available.','Use the canonical public pages when checking current services, projects, careers and editorial content. These links reflect the published release snapshot; the canonical website and its live content are authoritative when facts change. The linked AI Instructions provide Kapitech’s public guidance on source accuracy.',''];
 lines.push(...h2('Official sources',pageLinks(metas,['/','/about','/services','/work','/careers','/insights','/contact','/ai-instructions','/faq'])));
 lines.push(...h2('Published services and solutions',listLinks(metas.filter(m=>m.kind==='service'))));
 lines.push(...h2('Published insights',listLinks(metas.filter(m=>m.kind==='article'))));
 lines.push(...h2('Published projects',[link('Full portfolio and current case studies',siteUrl+'/work'),...metas.filter(m=>m.kind==='project').slice(0,7).map(m=>'- '+link(title(m),url(m)))]));
 lines.push(...h2('Policies',pageLinks(metas,['/privacy','/terms','/cookie-policy','/editorial-policy'])));
 lines.push(...h2('Readable representations',['- '+link('Home in Markdown',siteUrl+'/index.md'),'- '+link('Services in Markdown',siteUrl+'/services.md'),'- '+link('Work in Markdown',siteUrl+'/work.md'),'- '+link('AI Instructions in Markdown',siteUrl+'/ai-instructions.md'),'- '+link('Sitemap',siteUrl+'/sitemap.xml')]));
 return lines.join('\n')+'\n';
}
export function addMarkdownAlternate(html,meta){
 if(!publicMeta(meta))return html;
 const tag='<link rel="alternate" type="text/markdown" href="'+siteUrl+markdownPath(meta.path)+'">'+(meta.path==='/'?'\n<link rel="alternate" type="text/plain" href="'+siteUrl+'/llms.txt">':'');
 if(!/<\/head>/i.test(html))throw Error('Missing head for Markdown alternate');
 return html.replace(/<\/head>/i,tag+'\n</head>');
}
export async function writeAiReadability(dist,allMetas,publicRecords,legal){
 const metas=markdownRoutes(allMetas),records=recordLookup(publicRecords);
 for(const meta of metas){
   const dest=path.join(dist,markdownPath(meta.path).slice(1));await fs.mkdir(path.dirname(dest),{recursive:true});
   await fs.writeFile(dest,renderMarkdown(meta,metas,records,legal),'utf8');
 }
 await fs.writeFile(path.join(dist,'llms.txt'),renderLlms(metas),'utf8');
 return metas;
}
export function addAiApacheRules(rules,allMetas){
 const anchor='# Keep files/assets, then serve independently generated canonical route documents.';
 if(!rules.includes(anchor)||!rules.includes('RewriteRule ^$ /index.html [L]'))throw Error('Unexpected Apache routing structure');
 // Existing alias and slash redirects run before content negotiation. Do not
 // add a broad rewrite for unknown detail paths or noindex utility routes.
 const gate=['RewriteCond %{REQUEST_METHOD} ^(?:GET|HEAD)$','RewriteCond %{HTTP:Accept} "(^|,)[[:space:]]*text/markdown([[:space:]]*;[^,]*)?(,|$)" [NC]','RewriteCond %{HTTP:Accept} "!(^|,)[[:space:]]*text/markdown[^,]*;[[:space:]]*q[[:space:]]*=[[:space:]]*0(\\.0*)?([[:space:]]*;|[[:space:]]*,|[[:space:]]*$)" [NC]'];
 const insert=['# Serve Markdown only for explicitly requested, generated public route alternatives.',
  ...gate,'RewriteCond %{DOCUMENT_ROOT}/index.md -f','RewriteRule ^$ /index.md [L,T=text/markdown]',
  ...gate,'RewriteCond %{REQUEST_FILENAME}.md -f','RewriteCond %{REQUEST_FILENAME}/index.html -f','RewriteRule ^([a-z0-9-]+(?:/[a-z0-9-]+)*)$ /$1.md [L,T=text/markdown]',
  'RewriteRule ^$ /index.html [L]',''];
 let result=rules.replace('RewriteRule ^$ /index.html [L]',[
  '# Mark direct Markdown URLs without affecting negotiated canonical pages.',
  'RewriteCond %{THE_REQUEST} "^[A-Z]+[[:space:]]+/[^? ]+\\.md(?:[? ])" [NC]',
  'RewriteRule ^ - [E=KAPITECH_DIRECT_MD:1]'
 ].join('\n')).replace(anchor,insert.join('\n')+'\n'+anchor);
 const head=['','# Public text variants and canonical alternate discovery.','<IfModule mod_mime.c>','  AddType text/markdown .md','  AddCharset UTF-8 .md','</IfModule>','<IfModule mod_headers.c>','  <FilesMatch "\\.(?:html|md)$">','    Header always merge Vary "Accept"','  </FilesMatch>','  <FilesMatch "\\.md$">','    Header always set Cache-Control "no-cache, must-revalidate, max-age=0"','  </FilesMatch>','  <Files "llms.txt">','    Header always set Cache-Control "no-cache, must-revalidate, max-age=0"','  </Files>','  Header always set X-Robots-Tag "noindex, follow" env=KAPITECH_DIRECT_MD','  <FilesMatch "\\.html$">','    Header always merge Link "<'+siteUrl+'/llms.txt>; rel=alternate; type=\\"text/plain\\""','  </FilesMatch>'];
 head.push('</IfModule>','');
 return result+'\n'+head.join('\n');
}
