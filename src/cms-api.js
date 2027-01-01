// Public-only bridge for the existing AMS website CMS; no credentials or admin endpoints.
// The reviewed prototype never writes. Production writes only from the exact live host.
export const isProductionRelease=import.meta.env.VITE_KAPITECH_RELEASE_MODE==='production';
const isDev=import.meta.env.DEV;
const prodOrigin='https://kapitech.id';
const amsBase='https://ams.kapitech.id/api';
const localHost=h=>['localhost','127.0.0.1','[::1]'].includes(h);
const configured=String(import.meta.env.VITE_KAPITECH_CMS_BASE_URL||'').replace(/\/+$/,'');
const readBase=isDev?(configured||'/__cms-read'):amsBase;
const mockWrites=isDev&&import.meta.env.VITE_KAPITECH_MOCK_WRITES==='true'&&configured&&(()=>{try{return localHost(new URL(configured,window.location.href).hostname)&&localHost(window.location.hostname)}catch{return false}})();
const liveWrites=()=>isProductionRelease&&window.location.origin===prodOrigin;
const writeBase=()=>mockWrites?configured:amsBase;
function normal(endpoint){return String(endpoint||'').replace(/^\/api(?=\/)/,'').replace(/^(?!\/)/,'/')}
const publicRead=/^\/cms\/(?:public-settings|projects|services|testimonials|careers|insights(?:\/[a-z0-9-]{1,160})?|insight-categories)(?:\?[^#]*)?$/i;
function boundedQuery(endpoint){
 const [path,q='']=normal(endpoint).split('?');const params=new URLSearchParams(q);
 const keys=new Set(['language','categoryId','search','page','pageSize','featured']);
 for(const [k,v] of params){if(!keys.has(k)||v.length>200)throw new Error('Invalid public CMS query')}
 return path+(params.size?'?'+params.toString():'');
}
function errorResult(error,status){return {success:false,error:String(error||'Request failed'),status}}
async function request(url,opts={},timeout=12000){
 const abort=new AbortController(), timer=setTimeout(()=>abort.abort(),timeout);
 try{
  const r=await fetch(url,{...opts,credentials:'omit',signal:abort.signal,cache:'no-store',headers:{Accept:'application/json',...(opts.headers||{})}});
  const data=await r.json().catch(()=>null);
  if(!r.ok||!data||typeof data!=='object'||data.success===false)return {...errorResult(data?.error||data?.message||'HTTP '+r.status,r.status),data};
  return {success:true,data,status:r.status}
 }catch(e){return errorResult(e?.name==='AbortError'?'Request timed out. Please check again.':e?.message||'Network request failed')}
 finally{clearTimeout(timer)}
}
const getsInFlight=new Map();
export async function cmsGet(endpoint){
 try{
  const path=boundedQuery(endpoint);
  if(!publicRead.test(path))return errorResult('Invalid public CMS endpoint',400);
  // Production retains the proven static site's direct existing AMS public API.
  // Dev reads use the scoped read-only proxy or loopback fixture.
  if(configured&&isDev){const u=new URL(configured,location.href);if(!localHost(u.hostname))return errorResult('Mock CMS must be loopback',400)}
  const target=readBase+path;
  if(getsInFlight.has(target))return getsInFlight.get(target);
  const p=request(target,{method:'GET'},9000).finally(()=>getsInFlight.delete(target));
  getsInFlight.set(target,p);return p;
 }catch(e){return errorResult(e?.message,400)}
}
function newSubmissionId(){return 'web_'+(crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''))}
function safeAttribution(){
 // Original attribution protocol: no persistent identifiers or tracking without consent.
 const current={landing_path:location.pathname,language:document.documentElement.lang||'en'};
 if(document.referrer)try{current.referrer_host=new URL(document.referrer).hostname}catch{}
 let accepted=false;try{accepted=localStorage.getItem('kapitech_cookie_consent')==='accepted'||JSON.parse(localStorage.getItem('kapitech-cookie-preferences-v7')||'{}')?.analytics===true}catch{}
 if(accepted){const url=new URL(location.href);for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid','li_fat_id']){const val=url.searchParams.get(key);if(val)current[key]=val.slice(0,200)}}
 return {firstTouch:current,lastTouch:current};
}
export async function submitPublicLead(payload){
 if(!liveWrites()&&!mockWrites)return errorResult('Submission is disabled in private preview.',403);
 if(!payload||typeof payload!=='object'||Array.isArray(payload))return errorResult('Invalid submission',400);
 const submissionId=String(payload.submissionId||newSubmissionId());
 const result=await request(writeBase()+'/leads/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,submissionId,attribution:safeAttribution()})},20000);
 const id=result.data?.id||result.data?.data?.id;
 if(!result.success||typeof id!=='string'||!id.trim())return {...errorResult(result.error||'No confirmed submission receipt. Please contact Kapitech before retrying.',result.status),submissionId};
 return {success:true,id,submissionId,status:result.status};
}
async function upload(file,kind){
 if(!liveWrites()&&!mockWrites)return errorResult('Upload is disabled in private preview.',403);
 const isResume=kind==='resume',size=isResume?5:10;
 const allowed=isResume?new Set(['application/pdf']):new Set(['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']);
 const suffix=isResume?/\.pdf$/i:/\.(pdf|doc|docx)$/i;
 if(!file||file.size<=0||file.size>size*1024*1024||!suffix.test(file.name)||(file.type&&!allowed.has(file.type)))return errorResult('Invalid file or file exceeds '+size+' MB.',400);
 const header=isResume?'X-Resume-Filename':'X-Project-Brief-Filename';
 const r=await request(writeBase()+'/leads/'+kind+'-upload',{method:'POST',headers:{'Content-Type':file.type||'application/octet-stream',[header]:encodeURIComponent(file.name)},body:file},30000);
 if(!r.success)return r;
 const data=r.data?.data||r.data;
 if(typeof data?.[isResume?'resumeUrl':'briefUrl']!=='string')return errorResult('Upload was not confirmed.',r.status);
 return {...r,data};
}
export const uploadPublicResume=file=>upload(file,'resume');
export const uploadProjectBrief=file=>upload(file,'brief');
