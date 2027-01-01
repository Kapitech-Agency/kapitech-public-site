// Smooth discrete mouse-wheel steps without taking over trackpad, touch,
// keyboard, nested scrolling, or reduced-motion navigation.
export function mountSoftScroll(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const pointer=matchMedia('(pointer: fine)');
 let frame=0,target=0,position=0,last=0;
 function cancel(){if(frame)cancelAnimationFrame(frame);frame=0;last=0}
 function tick(now){
  const delta=last?Math.min(32,now-last):16;last=now;
  const end=Math.max(0,document.documentElement.scrollHeight-innerHeight);
  target=Math.min(end,Math.max(0,target));
  position+=(target-position)*(1-Math.exp(-delta/83));
  if(Math.abs(target-position)<.6){window.scrollTo({top:target,behavior:'instant'});cancel();return}
  window.scrollTo({top:position,behavior:'instant'});frame=requestAnimationFrame(tick)
 }
 function nested(e){
  if(document.querySelector('dialog[open]'))return true;
  return e.composedPath().some(el=>el instanceof HTMLElement&&el!==document.body&&el!==document.documentElement&&
   ((el.scrollHeight>el.clientHeight+3&&/auto|scroll/.test(getComputedStyle(el).overflowY))||el.matches('input,textarea,select,[contenteditable=true],[role=listbox]')))
 }
 addEventListener('wheel',e=>{
  if(!pointer.matches||reduced.matches||e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||nested(e)){cancel();return}
  const step=e.deltaMode===1|| (e.deltaMode===0&&Math.abs(e.deltaY)>=90&&Math.abs(e.deltaY)%100===0);
  if(!step){cancel();return}
  e.preventDefault();
  const distance=e.deltaY*(e.deltaMode===1?38:1);
  if(!frame){position=scrollY;target=position;frame=requestAnimationFrame(tick)}
  target=Math.min(Math.max(0,document.documentElement.scrollHeight-innerHeight),Math.max(0,target+distance))
 },{passive:false});
 for(const type of ['keydown','pointerdown','touchstart','hashchange','resize'])addEventListener(type,cancel,{passive:true});
 reduced.addEventListener('change',cancel);
}
