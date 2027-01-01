// A decorative, original background movie. Playback is native autoplay/loop,
// never tied to scroll position. Pause when the section is offscreen or the
// tab is inactive; reduced-motion users receive the matching static poster.
export function mountCinema(container){
 if(!container)return {dispose(){}};
 const video=container.querySelector('video');
 if(!video)return {dispose(){}};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=true,disposed=false,failed=false;
 const section=container.closest('.hero-stage,.contact-stage');
 const control=section?.querySelector('[data-cinema-toggle]');
 const poster=video.getAttribute('poster')||'/cinema-v7/poster.webp';
 const staticFrame=document.createElement('img');
 staticFrame.className='cinema-frame cinema-poster';
 staticFrame.src=poster;
 staticFrame.alt='';
 staticFrame.decoding='async';
 staticFrame.setAttribute('aria-hidden','true');
 container.prepend(staticFrame);
 video.muted=true;video.defaultMuted=true;video.playsInline=true;
 video.autoplay=true;video.loop=true;
 container.dataset.render='autoplay-loop';
 function sync(){
  if(disposed)return;
  const userPaused=document.documentElement.dataset.cinemaPaused==='true';
  const still=reduced.matches||failed;video.autoplay=!still&&!userPaused;
  container.classList.toggle('cinema-static',still);
  if(control){
   control.hidden=still;
   control.setAttribute('aria-pressed',String(userPaused));
   control.setAttribute('aria-label',document.documentElement.lang==='id'?(userPaused?'Putar animasi latar':'Jeda animasi latar'):(userPaused?'Play background motion':'Pause background motion'));
   control.querySelector('.motion-control-icon').textContent=userPaused?'▶':'Ⅱ';
   const t=control.querySelector('.motion-control-text');
   if(t){t.dataset.en=userPaused?'Play motion':'Pause motion';t.dataset.id=userPaused?'Putar gerakan':'Jeda gerakan';t.textContent=document.documentElement.lang==='id'?t.dataset.id:t.dataset.en;}
  }
  if(still||userPaused||!visible||document.hidden){video.pause();return;}
  video.play().catch(()=>{if(!disposed&&!document.hidden&&visible)container.classList.add('cinema-awaiting-play')});
 }
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  visible=entries.some(e=>e.isIntersecting);
  sync();
 },{threshold:0.02}):null;
 observer?.observe(container);
 function ready(){container.classList.add('cinema-loaded');container.classList.remove('cinema-awaiting-play')}
 function unavailable(){failed=true;container.dataset.videoError='true';sync()}
 video.addEventListener('playing',ready);video.addEventListener('loadeddata',ready);
 video.addEventListener('error',unavailable);
 video.querySelector('source')?.addEventListener('error',unavailable);
 reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 function toggle(){document.documentElement.dataset.cinemaPaused=String(document.documentElement.dataset.cinemaPaused!=='true');document.dispatchEvent(new Event('kapitech:cinema-toggle'));}
 control?.addEventListener('click',toggle);document.addEventListener('kapitech:cinema-toggle',sync);document.addEventListener('kapitech:language',sync);
 // Retry only on the next deliberate interaction if a browser has blocked
 // autoplay despite the muted/playsinline flags.
 function retry(){if(container.classList.contains('cinema-awaiting-play'))sync()}
 document.addEventListener('pointerdown',retry,{once:true,passive:true});
 sync();
 return {dispose(){disposed=true;observer?.disconnect();video.pause();reduced.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);document.removeEventListener('pointerdown',retry);document.removeEventListener('kapitech:cinema-toggle',sync);document.removeEventListener('kapitech:language',sync);control?.removeEventListener('click',toggle);staticFrame.remove();}};
}
