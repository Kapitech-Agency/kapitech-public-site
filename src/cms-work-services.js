import {cmsGet} from './cms-api.js';
export const slugify=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const txt=x=>typeof x==='string'?x.trim():'';
const strArray=x=>Array.isArray(x)?x.map(txt).filter(Boolean):[];
const array=x=>Array.isArray(x)?x.filter(v=>v&&typeof v==='object'&&!Array.isArray(v)):[];
const dedupe=a=>[...new Set(a)];
const curated={
 verified_case_pertamina_sales_management_system:{alias:'pertamina-sales-management',name:'Pertamina',art:['pertamina-01','pertamina-02','pertamina-03'],rank:0},
 verified_case_navees_gold_video_social:{alias:'navees-gold',name:'Navees Gold',art:['navees-01','navees-02','navees-03'],rank:1},
 verified_case_ina_solusi_company_website:{alias:'ina-solusi-indonesia',name:'INA Solusi Indonesia',art:['ina-01','ina-02','ina-03'],rank:2},
 verified_case_mobilku_social_design:{alias:'mobilku',name:'Mobilku.com',art:['mobilku-01','mobilku-02'],rank:3},
};
const creativeServices=new Set(['UI/UX Design','Video Production','2D Animation','Branding & Identity','Motion & Graphic Design','Creative Design','3D Visualization']);
const localArt=new Set(Object.values(curated).flatMap(x=>x.art));
export function projectAsset(value){
 const v=txt(value);if(localArt.has(v))return '/media/'+v+'.webp';
 if(v.startsWith('/')&&!v.startsWith('//')&&!/[\\\x00-\x1f]/.test(v))return v;
 try{const u=new URL(v);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}
 return '';
}
function availableMedia(v){const url=projectAsset(v);return url&&!/\/case-study-fallback\.svg(?:\?|$)/i.test(url)}
const selectionKnown=(x)=>curated[x.id]&&x.images.some(m=>localArt.has(m));
const categoryTranslations={'UI/UX Design':'Desain UI/UX','Video Production':'Produksi video','2D Animation':'Animasi 2D','Branding & Identity':'Branding & identitas','Motion & Graphic Design':'Motion & desain grafis','Creative Design':'Desain kreatif','3D Visualization':'Visualisasi 3D','Company Profile Website':'Website profil perusahaan','E-Commerce Website':'Website e-commerce','Web Application':'Aplikasi web','ERP / CRM System':'Sistem ERP / CRM','IT Support & Infrastructure':'Dukungan & infrastruktur TI'};
export function normalizeProjects(rows){
 if(!Array.isArray(rows))return null;
 return array(rows).filter(x=>x.isPublished===true).flatMap(raw=>{
   const id=txt(raw.id),title=txt(raw.title)||txt(raw.name),slug=slugify(txt(raw.slug)||id||title);if(!id||!title||!slug)return [];
   const local=curated[id],service=txt(raw.service)||'',pillar=txt(raw.pillar);
   const group=pillar==='Visual Experience'||(pillar!=='Innovation Development'&&creativeServices.has(service))?'Creative':'IT Development';
   const cmsImages=dedupe([txt(raw.image)||txt(raw.coverImage),...strArray(raw.gallery)].filter(availableMedia));
   // Approved authentic artwork is used for these exact IDs only; an editor's
   // newly added non-placeholder CMS gallery takes precedence.
   const oldPertamina=cmsImages.length===1&&cmsImages[0].startsWith('https://shots.codepen.io/username/pen/yLKvRVJ-800.jpg');
   const images=local&&(!cmsImages.length||oldPertamina)?local.art:cmsImages;
   return [{...raw,id,slug,title,titleId:txt(raw.titleId)||title,name:local?.name||txt(raw.client)||txt(raw.company)||title,client:txt(raw.client)||txt(raw.company),industry:txt(raw.industry)||'Unspecified',group,category:service,categoryId:categoryTranslations[service]||service,year:txt(raw.year)||'—',desc:txt(raw.desc)||txt(raw.description),idDesc:txt(raw.descId)||txt(raw.desc)||txt(raw.description),images,featured:raw.featured===true,isPublished:true,aliases:dedupe([slug,slugify(id),slugify(title),local?.alias].filter(Boolean)),deliverables:strArray(raw.deliverables),technologies:strArray(raw.technologies),impact:array(raw.impact).filter(m=>txt(m.label)&&txt(m.value))}];
 });
}
export function normalizeServices(rows){
 if(!Array.isArray(rows))return null;
 return array(rows).filter(x=>x.isPublished===true).flatMap(s=>{
   const slug=slugify(txt(s.slug)||txt(s.id).replace(/^seed[-_]srv[-_]/,''));if(!slug||slug==='mobile-app-design'||!txt(s.title))return [];
   return [{...s,slug,title:txt(s.title),type:s.type==='solution'?'solution':'service',category:txt(s.category),capabilities:array(s.capabilities),metrics:array(s.metrics),caseStudySlugs:strArray(s.caseStudySlugs),problemsSolutions:array(s.problemsSolutions),processStages:array(s.processStages),tools:strArray(s.tools),faqs:array(s.faqs),businessOutcomes:s.businessOutcomes&&typeof s.businessOutcomes==='object'?s.businessOutcomes:{}}]
 });
}
function extract(payload,key){let v=payload;for(let i=0;i<4;i++){if(Array.isArray(v))return v;if(!v||typeof v!=='object')return null;const col=v[key]??v.items??v.records;if(Array.isArray(col))return col;v=v.data??v.result??v.payload}return null}
export let cmsProjects=[],cmsServices=[],cmsProjectsState='idle',cmsServicesState='idle';
const inflight=new Map();
function loadPublication(kind,force){
 if(inflight.has(kind))return inflight.get(kind);
 const projects=kind==='projects';
 const state=projects?cmsProjectsState:cmsServicesState;
 if(!force&&state==='loaded')return Promise.resolve();
 if(projects)cmsProjectsState='loading';else cmsServicesState='loading';
 const settle=data=>{
  if(projects){cmsProjects=data??[];cmsProjectsState=data===null?'error':'loaded';}
  else{cmsServices=data??[];cmsServicesState=data===null?'error':'loaded';}
 };
 const task=cmsGet('/api/cms/'+kind).then(r=>settle(r?.success?(projects?normalizeProjects:normalizeServices)(extract(r.data,kind)):null)).catch(()=>settle(null)).finally(()=>inflight.delete(kind));
 inflight.set(kind,task);return task;
}
export async function loadCmsWorkServices({force=false,projects=true,services=true}={}){
 const requests=[];
 if(projects)requests.push(loadPublication('projects',force));
 if(services)requests.push(loadPublication('services',force));
 await Promise.all(requests);
}
export const findCmsProject=slug=>cmsProjects.find(p=>p.aliases.includes(slugify(slug)));
export const findCmsService=slug=>cmsServices.find(s=>s.slug===slugify(slug));
export const servicePath=s=>'/'+(s.type==='solution'?'solutions':'services')+'/'+encodeURIComponent(s.slug)+'/';
export const cmsServicePath=servicePath;
export function selectedCmsProjects(){return [...cmsProjects.filter(p=>p.images.length)].sort((a,b)=>(selectionKnown(a)?curated[a.id].rank:100)-(selectionKnown(b)?curated[b.id].rank:100)||Number(b.featured)-Number(a.featured)).slice(0,4)}
export const projectPath=p=>'/work/'+encodeURIComponent(p.slug)+'/';
