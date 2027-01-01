// Attribution attached to a deliberately submitted inquiry/application.
// The modern consent choice is authoritative; an obsolete preference must
// never reactivate referral/campaign tracking after withdrawal.
export function buildPublicAttribution({pathname='/',language='en',referrer='',search='',consent=null}={}){
 const current={landing_path:pathname,language:language==='id'?'id':'en'};
 if(consent==='accepted'){
  if(referrer)try{const u=new URL(referrer);if(['http:','https:'].includes(u.protocol))current.referrer_host=u.hostname}catch{}
  const params=new URLSearchParams(search);
  for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid','li_fat_id']){
   const value=params.get(key);if(value)current[key]=value.slice(0,200);
  }
 }
 return {firstTouch:{...current},lastTouch:{...current}};
}
