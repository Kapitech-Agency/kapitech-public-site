// Production CMS adapter for the approved V11 editorial and Careers design.
// Bundled editorial data is used only as an allowlisted artwork map; never as
// a production publication/role fallback.
import {cmsGet,submitPublicLead,uploadPublicResume} from './cms-api.js';
import approvedArtwork from './insight-artwork-map-v11.json';

const SITE='https://kapitech.id';
const asString=v=>typeof v==='string'?v.trim():'';
const stringList=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim()):[];
export const validInsightSlug=s=>typeof s==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)&&s.length<=160;
const allowedLang=l=>l==='id'?'id':'en';
function reqResult(response){if(!response?.success||response.data?.success===false)return {success:false,status:response?.status,error:'unavailable'};return {success:true,data:response.data,status:response.status}}
function apiQuery(path,params){const q=new URLSearchParams();for(const [key,val] of Object.entries(params))if(val!==undefined&&val!==null&&val!=='')q.set(key,String(val));return path+(q.size?'?'+q.toString():'')}
export function safeCmsUrl(raw){
 const v=asString(raw);if(!v||v.length>2048||/[\u0000-\u001f\u007f\\]/.test(v)||v.startsWith('//'))return '';
 try{const url=new URL(v,SITE);if(url.protocol!=='https:'||url.username||url.password)return '';if(url.origin===SITE)return url.pathname+url.search+url.hash;return url.href}catch{return ''}
}
function localPath(raw){const safe=safeCmsUrl(raw);if(!safe||!safe.startsWith('/'))return '';try{return decodeURI(new URL(safe,SITE).pathname)}catch{return ''}}
function knownArtwork(slug,url,cover=false,language='en'){
 const entry=approvedArtwork.find(x=>x.slug===slug),path=localPath(url);if(!entry||!path)return safeCmsUrl(url);
 const local=entry.coverImage,folder=local.split('/').slice(0,-1).join('/'),legacyFolder=folder.replace('/insights-v5/','/insights/');
 if(cover){
  const allowed=[legacyFolder+'/hero.svg',legacyFolder+'/hero-en.svg',local];
  if(allowed.includes(path))return local;
  return safeCmsUrl(url);
 }
 for(const approvedUrl of entry.imageUrls??[]){const old=approvedUrl.replace('/insights-v5/','/insights/');const oldDefault=old.endsWith('-id.svg')?old.replace(/-id\.svg$/i,'.svg'):old;if([old,oldDefault,approvedUrl].includes(path))return approvedUrl}
 return safeCmsUrl(url);
}
function normalizeCategory(c,lang){
 if(!c||typeof c!=='object'||!asString(c.id)||!asString(c.slug))return null;
 const name=asString(c.name?.[lang])||asString(c.displayName)||asString(c.name?.en)||asString(c.name?.id);
 return name?{id:asString(c.id),slug:asString(c.slug),name}:null;
}
function normalizeBlock(b,slug,lang){
 if(!b||typeof b!=='object'||typeof b.type!=='string')return null;
 const text=typeof b.text==='string'?b.text:'';
 switch(b.type){
 case 'paragraph':case 'quote':return text?{type:b.type,text,attribution:asString(b.attribution)}:null;
 case 'heading':return text?{type:'heading',text,level:b.level===2?2:3}:null;
 case 'list':case 'checklist':{const items=stringList(b.items);return items.length?{type:b.type,items,ordered:b.ordered===true,title:asString(b.title)}:null}
 case 'image':{const url=knownArtwork(slug,b.url,false,lang);if(!url)return null;const isMapped=url.startsWith('/insights-v5/');return {type:'image',url,alt:asString(b.alt),caption:asString(b.caption),width:isMapped?1600:Number(b.width)||undefined,height:isMapped?900:Number(b.height)||undefined}}
 case 'table':{const headers=stringList(b.headers);if(!headers.length||!Array.isArray(b.rows)||!b.rows.every(r=>Array.isArray(r)&&r.length===headers.length&&r.every(x=>typeof x==='string')))return null;return {type:'table',headers,rows:b.rows,caption:asString(b.caption)}}
 case 'callout':return text?{type:'callout',text,title:asString(b.title),tone:asString(b.tone)}:null;
 case 'code':return typeof b.code==='string'?{type:'code',code:b.code,language:asString(b.language)}:null;
 case 'link':{const url=safeCmsUrl(b.url),label=asString(b.label);return url&&label?{type:'link',url,label}:null}
 case 'divider':return {type:'divider'};
 case 'promo':return (asString(b.title)&&asString(b.description))?{type:'promo',eyebrow:asString(b.eyebrow),title:asString(b.title),description:asString(b.description),ctaLabel:asString(b.ctaLabel),ctaUrl:safeCmsUrl(b.ctaUrl)}:null;
 default:return null;
 }
}
export function normalizePublishedInsight(a,{detail=false}={}){
 if(!a||a.status!=='published'||!validInsightSlug(a.slug)||!['en','id'].includes(a.language)||!asString(a.id)||!asString(a.title))return null;
 const lang=a.language,cover=knownArtwork(a.slug,a.coverImage,true,lang),isMapped=cover.startsWith('/insights-v5/'),cat=normalizeCategory(a.category,lang);
 const categoryId=asString(a.categoryId)||cat?.id||'';
 const result={id:asString(a.id),contentGroupId:asString(a.contentGroupId),slug:a.slug,language:lang,status:'published',title:asString(a.title),excerpt:asString(a.excerpt),coverImage:cover,coverImageAlt:asString(a.coverImageAlt)||asString(a.title),coverImageWidth:isMapped?1600:Number(a.coverImageWidth)||0,coverImageHeight:isMapped?900:Number(a.coverImageHeight)||0,categoryId,categorySlug:cat?.slug||'',categoryName:cat?.name||'',authorName:asString(a.author?.name),isFeatured:a.isFeatured===true,readingTime:Number.isFinite(Number(a.readingTime))&&Number(a.readingTime)>0?Math.round(Number(a.readingTime)):null,tags:Array.isArray(a.tags)?a.tags.filter(x=>asString(x?.name)).map(x=>({slug:asString(x.slug),name:asString(x.name)})):[],publishedAt:asString(a.publishedAt),updatedAt:asString(a.updatedAt),seoTitle:asString(a.seoTitle),seoDescription:asString(a.seoDescription),canonicalUrl:asString(a.canonicalUrl),ogImage:safeCmsUrl(a.ogImage)};
 result.alternateLanguages=Array.isArray(a.alternateLanguages)?a.alternateLanguages.filter(x=>x&&validInsightSlug(x.slug)&&['id','en'].includes(x.language)&&x.language!==lang&&x.slug!==a.slug).map(x=>({language:x.language,slug:x.slug})):[];
 if(detail){
  if(!Array.isArray(a.content)||!a.content.length)return null;
  // A malformed or unsupported published block must not silently disappear.
  result.content=a.content.map(x=>normalizeBlock(x,a.slug,lang));
  if(result.content.some(x=>!x)||!result.content.some(x=>x.type!=='divider'))return null;
  result.keyTakeaways=stringList(a.keyTakeaways);
  result.faq=Array.isArray(a.faq)?a.faq.map(x=>Array.isArray(x)?[asString(x[0]),asString(x[1])]:[asString(x?.question),asString(x?.answer)]).filter(x=>x[0]&&x[1]):[];
  result.relatedInsights=Array.isArray(a.relatedInsights)?a.relatedInsights.map(x=>normalizePublishedInsight(x)).filter(x=>x&&x.slug!==a.slug&&x.language===lang).slice(0,3):[];
 }
 return result;
}
export async function getInsightCategories(language,api=cmsGet){
 const res=reqResult(await api(apiQuery('/cms/insight-categories',{language:allowedLang(language)})));
 if(!res.success)return res;
 if(!Array.isArray(res.data?.categories))return {success:false,error:'invalid-content'};
 const categories=res.data.categories.map(x=>normalizeCategory(x,allowedLang(language))).filter(Boolean);
 return {success:true,categories};
}
export async function getPublishedInsights({language='en',categoryId='',search='',page=1,pageSize=9}={},api=cmsGet){
 const lang=allowedLang(language),res=reqResult(await api(apiQuery('/cms/insights',{language:lang,categoryId,search:asString(search),page,pageSize})));
 if(!res.success)return res;
 if(!Array.isArray(res.data?.insights))return {success:false,error:'invalid-content'};
 const items=res.data.insights.map(x=>normalizePublishedInsight(x)).filter(x=>x&&x.language===lang);
 // Public endpoint is expected to return published records of the requested language only.
 // Do not surface untrusted counts or partially valid data if that contract is violated.
 if(items.length!==res.data.insights.length)return {success:false,error:'invalid-content'};
 const m=res.data.meta||{},total=Number(m.total),totalPages=Number(m.totalPages),current=Number(m.page);
 if(!Number.isSafeInteger(total)||total<0||total<items.length||!Number.isSafeInteger(totalPages)||totalPages<0||!Number.isSafeInteger(current)||current<1)return {success:false,error:'invalid-content'};
 return {success:true,items,total,page:current,totalPages:Math.max(1,totalPages)};
}
export async function getPublishedInsight(slug,api=cmsGet){
 if(!validInsightSlug(slug))return {success:false,error:'not-found',status:404};
 const res=reqResult(await api('/cms/insights/'+encodeURIComponent(slug)));
 if(!res.success)return {...res,error:res.status===404?'not-found':res.error};
 const raw=res.data?.insight;
 if(!raw||raw.status!=='published'||raw.slug!==slug)return {success:false,error:'not-found',status:404};
 const article=normalizePublishedInsight(raw,{detail:true});
 if(!article)return {success:false,error:'invalid-content'};
 return {success:true,article};
}
function activePosition(row){
 if(!row||typeof row!=='object'||!asString(row.id)&&!asString(row.slug))return false;
 if(row.isActive===false||row.active===false||row.isPublished===false)return false;
 if(asString(row.status)&&!['published','active','open','available'].includes(asString(row.status).toLowerCase()))return false;
 return !!(asString(row.title)||asString(row.titleId));
}
export function normalizeCareerPositions(rows,lang='en'){
 if(!Array.isArray(rows))return [];
 const locale=allowedLang(lang),seen=new Set();
 return rows.filter(activePosition).map(row=>{
  const get=k=>asString(locale==='id'?row[k+'Id']:row[k])||asString(row[k])||asString(row[k+'Id']);
  const list=k=>{const v=locale==='id'?stringList(row[k+'Id']):stringList(row[k]);return v.length?v:stringList(row[k])};
  const id=asString(row.id)||asString(row.slug);
  return {id,title:get('title'),department:get('department'),location:get('location'),workplace:get('workplace'),workplaceEn:asString(row.workplace)||get('workplace'),type:get('type'),badge:get('badge'),summary:get('summary'),responsibilities:list('responsibilities'),requirements:list('requirements'),compensation:get('compensation')};
 }).filter(x=>x.title&&x.id.length<=180&&!seen.has(x.id)&&(seen.add(x.id),true));
}
export async function getCareerPositions(api=cmsGet){
 const res=reqResult(await api('/cms/careers'));if(!res.success)return res;
 if(!Array.isArray(res.data?.positions))return {success:false,error:'invalid-content'};
 return {success:true,rows:res.data.positions.filter(activePosition)};
}
const textField=(v,max)=>typeof v==='string'?v.slice(0,max).replace(/\0|[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]/g,'').replace(/<[^>]*>?/gm,'').replace(/(?:javascript|vbscript|data):/gi,'').replace(/on\w+\s*=/gi,'').trim():'';
const validEmail=v=>/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test(v);
const validPhone=v=>/^\+?[0-9]{7,16}$/.test(v.replace(/[\s\-().]/g,''));
const validPortfolio=v=>{try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password}catch{return false}};
export function validResume(file){return !!file&&Number.isFinite(file.size)&&file.size>0&&file.size<=5*1024*1024&&/\.pdf$/i.test(file.name||'')&&(!file.type||file.type==='application/pdf')}
export function readCareerApplication(data,{job=null,partnerKind=null}={}){
 const partner=partnerKind==='freelance'||partnerKind==='vendor';
 if(!partner&&!job)return {success:false,error:'role-unavailable'};
 const values={fullName:textField(data.get('name'),100),email:textField(data.get('email'),120),phone:textField(data.get('phone'),30),portfolioUrl:textField(data.get('portfolio'),250),message:textField(data.get('message'),2000)};
 if(!values.fullName||!validEmail(values.email)||!validPhone(values.phone)||!validPortfolio(values.portfolioUrl))return {success:false,error:'invalid-fields'};
 if(textField(data.get('company_website'),250))return {success:false,error:'invalid-fields'};
 const candidateFile=data.get('resume'),file=candidateFile&&typeof candidateFile==='object'&&(candidateFile.size>0||candidateFile.name)?candidateFile:null;
 if((!partner&&!file)||(file&&!validResume(file)))return {success:false,error:'invalid-resume'};
 if(partner){
  Object.assign(values,{specialty:textField(data.get('specialty'),120),experienceYears:textField(data.get('experience'),50),rateCard:textField(data.get('rate'),100),tools:textField(data.get('tools'),200),agreedWfa:data.get('agreedWfa')==='on',agreedDevice:data.get('agreedDevice')==='on',agreedNda:data.get('agreedNda')==='on'});
  if(!['Brand Identity & Graphic Design','UI/UX & Product Design','Frontend Web Development','Backend & Full-Stack Development','Motion, Video & 3D','Cloud & DevOps','Editorial & Presentation Design','Other Specialist Role'].includes(values.specialty)||!['1-2 Years','3-5 Years','5-8 Years','8+ Years'].includes(values.experienceYears)||!values.agreedWfa||!values.agreedDevice||!values.agreedNda)return {success:false,error:'invalid-agreements'};
 }
 return {success:true,values,file,partner,partnerKind,job};
}
export function careerLeadPayload(application,resumeUrl='',submissionId){
 const {values:v,partner,partnerKind,job,file}=application;
 const common={fullName:v.fullName,email:v.email,phone:v.phone,portfolioUrl:v.portfolioUrl,resumeUrl:resumeUrl||undefined,submissionId};
 if(!partner)return {...common,positionTitle:job.title,source:'Careers: '+job.title,type:'career',message:'[Studio Role Application: '+job.title+']\nResume File: '+(textField(file?.name,180)||'Uploaded')+'\nResume URL: '+resumeUrl+'\nPortfolio: '+v.portfolioUrl+'\n\nCover Letter:\n'+(v.message||'No cover letter provided.')};
 const label=partnerKind==='vendor'?'Vendor Partner':'Freelance Talent';
 return {...common,type:'vendor',source:'Careers: Freelance Vendor Network ('+label+')',specialty:v.specialty,rateCard:v.rateCard,experienceYears:v.experienceYears,tools:v.tools,ndaRequested:true,message:'['+label+' Application]\nSpecialty: '+v.specialty+'\nExperience: '+v.experienceYears+'\nRate / Project Cost: '+(v.rateCard||'Standard rate')+'\nTools & Stack: '+(v.tools||'-')+'\nPortfolio / CV Link: '+v.portfolioUrl+'\nResume File: '+(textField(file?.name,180)||'Not attached')+(resumeUrl?'\nResume URL: '+resumeUrl:'')+'\n\nAgreements accepted:\n- 100% remote & project-based: Yes\n- Bring your own device and licenses: Yes\n- NDA and milestone commitments: Yes\n\nAdditional Notes:\n'+(v.message||'-')};
}
// Dependency injection is deliberate: integration tests exercise both writes using mock functions.
export async function submitCareerApplication(application,{submissionId,resumeUrl='',onUploaded=()=>{},readPositions=getCareerPositions,upload=uploadPublicResume,submit=submitPublicLead}={}){
 if(!application?.success)return {success:false,error:'invalid-application'};
 if(!application.partner){const current=await readPositions();if(!current.success)return {success:false,error:'role-unavailable'};const job=normalizeCareerPositions(current.rows,'en').find(x=>x.id===application.job.id);if(!job)return {success:false,error:'role-closed'}}
 if(application.file&&!resumeUrl){
  const uploadResult=await upload(application.file);
  if(!uploadResult?.success||!asString(uploadResult.data?.resumeUrl))return {success:false,error:'resume-failed',status:uploadResult?.status};
  resumeUrl=uploadResult.data.resumeUrl;onUploaded(resumeUrl);
 }
 const result=await submit(careerLeadPayload(application,resumeUrl,submissionId));
 if(!result?.success||!asString(result.id))return {success:false,error:'lead-unconfirmed',status:result?.status};
 return {success:true,id:result.id};
}
