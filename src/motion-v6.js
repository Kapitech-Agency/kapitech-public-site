// The label is a real, accessible single text, with an aria-hidden replica
// used only within the fixed-height rolling label visual. The arrow stays fixed.
export function mountEditorialMotion(){
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const ctaSelector='a.primary,button.primary,a.outline,button.outline,.ci-button,.work-v5-explore,#primary-nav .mobile-start';
 const navSelector='#primary-nav>a:not(.mobile-start)';
 function setupWave(owner,labelNodes,arrow=null){
  const window=document.createElement('span');window.className='cta-label-window';
  const primary=document.createElement('span');primary.className='cta-label-original';
  const wave=document.createElement('span');wave.className='cta-wave';wave.setAttribute('aria-hidden','true');
  labelNodes.forEach(n=>primary.append(n));
  const update=()=>{
   const label=primary.textContent.trim();
   const chars=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(label)].map(x=>x.segment):Array.from(label);
   wave.replaceChildren(...chars.map((char,i)=>{
    const mask=document.createElement('span');mask.className='cta-char';mask.style.setProperty('--char-delay',Math.min(i,28)*19+'ms');
    const track=document.createElement('span');track.className='cta-char-track';
    const front=document.createElement('span'),back=document.createElement('span');
    front.textContent=back.textContent=/\s/.test(char)?'\u00a0':char;track.append(front,back);mask.append(track);return mask;
   }));
  };
  update();window.append(primary,wave);owner.insertBefore(window,arrow||null);
  new MutationObserver(update).observe(primary,{subtree:true,childList:true,characterData:true});

 }
 function enhanceNav(link){
  if(link.dataset.navWave)return;
  const nodes=[...link.childNodes];
  if(!nodes.length)return;
  link.dataset.navWave='true';
  link.classList.add('nav-wave-ready');
  setupWave(link,nodes);
 }
 function enhanceButton(button){
  if(button.dataset.ctaEnhanced)return;
  const arrow=button.querySelector(':scope>.arrow,:scope>.ci-arrow,:scope>[aria-hidden="true"]')||
   (button.matches('.work-v5-explore')?button.lastElementChild:null);
  if(!arrow)return;
  const labelNodes=[...button.childNodes].filter(n=>n!==arrow);
  if(!labelNodes.length)return;
  button.dataset.ctaEnhanced='true';button.classList.add('cta-motion','cta-editorial');
  arrow.classList.add('cta-fixed-icon');arrow.setAttribute('aria-hidden','true');
  const symbol=arrow.textContent.trim();
  const value=['+','×','X','↗'].includes(symbol)?'→':symbol||'→';
  arrow.dataset.arrow=value;
  arrow.classList.toggle('cta-can-rotate',value==='→');
  const glyph=document.createElement('span');glyph.className='cta-icon-glyph';glyph.textContent=value;
  arrow.replaceChildren(glyph);
  setupWave(button,labelNodes,arrow);
 }
 function enhance(root=document){if(root.matches?.(navSelector))enhanceNav(root);root.querySelectorAll?.(navSelector).forEach(enhanceNav);if(root.matches?.(ctaSelector))enhanceButton(root);root.querySelectorAll?.(ctaSelector).forEach(enhanceButton);root.querySelectorAll?.('.way-card .round').forEach(a=>{if(a.dataset.wayIcon)return;a.dataset.wayIcon='true';a.setAttribute('aria-hidden','true');const g=document.createElement('span');g.className='way-arrow-glyph';g.textContent='→';a.replaceChildren(g)})}
 enhance();
 new MutationObserver(es=>es.forEach(e=>e.addedNodes.forEach(n=>{if(n.nodeType===1)enhance(n)}))).observe(document.querySelector('#app'),{subtree:true,childList:true});
 // Add one-time editorial reveal on the original headings, without wrapping
 // translated text or replacing the Home word-by-word scroll animation.
 const titles=[...document.querySelectorAll('main h1, main .paired-heading, main .work-top h2, main .ci-section-title, main .ci-section-heading h2, main .contact-stage h2')].filter(h=>!h.closest('dialog')&&!h.matches('.reveal-heading'));
 const show=e=>e.classList.add('editorial-visible');
 if(motion.matches||!('IntersectionObserver'in window)){titles.forEach(show);return}
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){show(e.target);observer.unobserve(e.target)}}),{threshold:.05,rootMargin:'0px 0px -6% 0px'});
 for(const title of titles){title.classList.add('editorial-title');const r=title.getBoundingClientRect();if(r.top<window.innerHeight*.92&&r.bottom>0) show(title);else observer.observe(title)}
 // Already visible: entrance animation starts on first paint.
 motion.addEventListener('change',()=>{if(motion.matches)titles.forEach(show)});
}
