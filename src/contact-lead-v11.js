// Public contact intake contract: align with production src/lib/submissions.ts,
// src/pages/Contact.tsx, src/lib/security.ts and apiClient.ts.
export const LEAD_FILE_LIMIT=10*1024*1024;
const FILE_RULES={pdf:'application/pdf',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
export function briefFileError(file){
 if(!file)return null;
 const extension=(file.name.split('.').pop()||'').toLowerCase();
 if(!Object.hasOwn(FILE_RULES,extension)||(file.type&&file.type!==FILE_RULES[extension]))return 'format';
 if(file.size<=0||file.size>LEAD_FILE_LIMIT)return 'size';
 return null;
}
export function cleanContactText(value,limit){
 return String(value??'').slice(0,limit).replace(/\0/g,'').replace(/[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]/g,'').replace(/<[^>]*>?/gm,'').replace(/(?:javascript|vbscript|data):/gi,'').replace(/on\w+\s*=/gi,'').trim();
}
const EMAIL=/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
const phoneValid=v=>/^\+?[0-9]{7,16}$/.test(v.replace(/[\s\-\(\)\.]/g,''));
const START_LABELS=Object.freeze({creative:'Creative work',digital:'Digital product',improve:'Improve what exists'});
const TIMELINES=new Set(['ASAP','1–2 months','Flexible']);
const BUDGETS=new Set(['< Rp10 jt','Rp10–25 jt','Rp25–50 jt','Rp50 jt+','Not sure']);
function safeReference(raw){
 if(!raw||/[\x00-\x20\x7f]/.test(raw))return '';
 try{const u=new URL(raw);return ['http:','https:'].includes(u.protocol)&&u.hostname&&!u.username&&!u.password?raw:'';}catch{return '';}
}
export function buildContactLead(fields,scheduleInfo,specificService){
 const errors={};
 const fullName=cleanContactText(fields.name,100),email=cleanContactText(fields.email,120),company=cleanContactText(fields.company,100),phone=cleanContactText(fields.phone,30),message=cleanContactText(fields.message,2500),industry=cleanContactText(fields.industry,120);
 const referenceRaw=String(fields.reference??'').trim().slice(0,350),reference=safeReference(referenceRaw);
 if(!fullName)errors.name='name';
 if(!email||!EMAIL.test(email))errors.email='email';
 if(phone&&!phoneValid(phone))errors.phone='phone';
 if(message.length<10)errors.message='message';
 if(referenceRaw&&!reference)errors.reference='reference';
 if(fields.consent!=='yes')errors.consent='consent';
 if(fields.company_website_hp)errors.honeypot='honeypot';
 const start=Object.hasOwn(START_LABELS,fields.start)?START_LABELS[fields.start]:'';
 if(!start)errors.start='start';
 if(Object.keys(errors).length)return {errors};
 const timeline=TIMELINES.has(fields.timeline)?fields.timeline:'';
 const budget=BUDGETS.has(fields.budget)?fields.budget:'';
 // Existing API has no standalone reference/timeline field. Keep these
 // customer-entered details as explicit context in the sanitized message.
 const context=[timeline?'Preferred timeline: '+timeline:'',reference?'Website/reference: '+reference:''].filter(Boolean);
 const lead={fullName,email,services:[start],message:message+(context.length?'\n\n'+context.join('\n'):''),source:'Website Contact Form',type:'inquiry',ndaRequested:fields.ndaRequested==='yes'};
 if(specificService?.title&&specificService.start===fields.start)lead.services.push(specificService.title);
 if(company)lead.company=company;if(phone)lead.phone=phone;if(industry)lead.industry=industry;if(budget)lead.budget=budget;
 if(scheduleInfo){lead.availability=scheduleInfo.date+' '+scheduleInfo.time;lead.location=scheduleInfo.timezone;}
 return {lead,errors};
}
export function makeContactSubmissionId(){
 if(globalThis.crypto?.randomUUID)return 'web_'+crypto.randomUUID();
 if(globalThis.crypto?.getRandomValues)return 'web_'+Array.from(crypto.getRandomValues(new Uint8Array(18)),x=>x.toString(16).padStart(2,'0')).join('');
 return 'web_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2);
}
