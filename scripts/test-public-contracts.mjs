import assert from 'node:assert/strict';
import {buildPublicAttribution} from '../src/public-attribution.js';
import {buildContactLead,briefFileError,LEAD_FILE_LIMIT,cleanContactText} from '../src/contact-lead-v11.js';
const input={pathname:'/contact',language:'id',referrer:'https://example.invalid/private/path',search:'?utm_source=agency&utm_campaign=test&gclid=123'};
for(const consent of [null,'necessary','invalid']){
 const attribution=buildPublicAttribution({...input,consent});
 assert.deepEqual(attribution.firstTouch,{landing_path:'/contact',language:'id'});
 assert.deepEqual(attribution.lastTouch,attribution.firstTouch);
}
const accepted=buildPublicAttribution({...input,consent:'accepted'});
assert.equal(accepted.firstTouch.referrer_host,'example.invalid');
assert.equal(accepted.firstTouch.utm_source,'agency');
assert.equal(accepted.firstTouch.gclid,'123');
assert.equal(buildPublicAttribution({...input,consent:'accepted',search:'?utm_source='+('x'.repeat(300))}).firstTouch.utm_source.length,200);
assert.equal(Object.hasOwn(buildPublicAttribution({...input,consent:'accepted',referrer:'javascript:alert(1)'}).firstTouch,'referrer_host'),false);
const fields={start:'digital',name:'QA Synthetic',email:'qa@example.invalid',message:'This is an isolated test, not a real inquiry.',phone:'+6281234567890',consent:'yes',timeline:'Flexible'};
const good=buildContactLead(fields,{date:'2027-01-20',time:'10:00',timezone:'Asia/Jakarta'},{title:'Published service',start:'digital'});
assert.equal(good.errors&&Object.keys(good.errors).length,0);assert.deepEqual(good.lead.services,['Digital product','Published service']);assert.equal(good.lead.availability,'2027-01-20 10:00');
for(const [key,value] of [['name',''],['email','invalid'],['message','short'],['phone','12'],['reference','javascript:alert(1)'],['consent','no'],['start','unverified']]){
 assert(Object.hasOwn(buildContactLead({...fields,[key]:value}).errors,key),key);
}
assert(Object.hasOwn(buildContactLead({...fields,company_website_hp:'bot'}).errors,'honeypot'));
assert.equal(briefFileError({name:'brief.pdf',type:'application/pdf',size:LEAD_FILE_LIMIT}),null);
assert.equal(briefFileError({name:'brief.pdf',type:'application/pdf',size:LEAD_FILE_LIMIT+1}),'size');
assert.equal(briefFileError({name:'brief.exe',type:'application/octet-stream',size:50}),'format');
assert.equal(cleanContactText('QA <script>bad</script>\0',100),'QA bad');
console.log('Public intake and consent contract tests passed');
