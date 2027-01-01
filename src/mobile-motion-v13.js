// Mobile motion is driven by native viewport entry and deliberate taps;
// never replace iOS momentum scrolling or force a desktop pinned section.
export function mountMobileMotion(){
 const phone=matchMedia('(max-width:900px)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!('IntersectionObserver' in window))return;
 const targets=[
  'main .gallery-stack','main .work-info','main .route-card','main .service-card',
  'main .principle-grid>div','main .client-logo-cell','main .why-grid>div',
  'main .service-detail-visual','main .archive-row','main .way-card',
  'main .agency-photo','main .agency-office-card','main .ci-article-card',
  'main .ci-network-card','main .ci-culture-card','main .ci-reading-figure',
  'main .contact-channel','main .case-gallery figure:not([data-reveal])',
  'main .case-narrative-grid>div','main .journey-art','main .contact-form-card',
  'main .ci-reading-main h2:not(.editorial-title)','main .lv7-section h2',
  'footer .footer-v6-top','footer .footer-recognition'
 ].join(',');
 const seen=new WeakSet();
 let observer;
 function stop(){observer?.disconnect();observer=null}
 function observe(root=document){
  if(!observer)return;
  const nodes=[...(root.matches?.(targets)?[root]:[]),...root.querySelectorAll?.(targets)||[]];
  for(const el of nodes){
   if(seen.has(el)||!el.isConnected)continue;
   const r=el.getBoundingClientRect();
   // Above-fold content (and the video poster) must paint immediately.
   if(r.top<innerHeight*.76&&r.bottom>0&&scrollY===0){seen.add(el);continue;}
   observer.observe(el);
  }
 }
 function start(){
  stop();
  if(!phone.matches||reduced.matches)return;
  observer=new IntersectionObserver(entries=>{
   for(const e of entries){
    if(!e.isIntersecting)continue;
    seen.add(e.target);observer?.unobserve(e.target);
    e.target.classList.add('mobile-entered');
    const finish=()=>e.target.classList.remove('mobile-entered');
    e.target.addEventListener('animationend',finish,{once:true});
    // Browser backgrounding or compositor cancellation must never leave
    // useful content clipped or dimmed.
    setTimeout(finish,950);
   }
  },{threshold:.08,rootMargin:'0px 0px -4% 0px'});
  observe();
 }
 start();
 const app=document.querySelector('#app');
 if(app)new MutationObserver(es=>es.forEach(e=>e.addedNodes.forEach(n=>{if(n.nodeType===1)observe(n)}))).observe(app,{subtree:true,childList:true});
 phone.addEventListener('change',start);reduced.addEventListener('change',start);
 const taps=new WeakMap();
 document.addEventListener('pointerdown',e=>{
  if(!phone.matches||reduced.matches||e.pointerType!=='touch')return;
  const target=e.target.closest('.cta-editorial,.nav-wave-ready,.work-controls .round,.timeline-foot .round, .industry-arrow');
  if(!target||target.disabled)return;
  clearTimeout(taps.get(target));
  target.classList.remove('mobile-tap-motion');void target.offsetWidth;target.classList.add('mobile-tap-motion');
  taps.set(target,setTimeout(()=>target.classList.remove('mobile-tap-motion'),820));
 },{passive:true,capture:true});
}
