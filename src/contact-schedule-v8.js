import {tr,esc} from './shared.js';
const pad=n=>String(n).padStart(2,'0');
export const zones=[
 ['Asia/Jakarta','Jakarta · WIB (UTC+7)'],['Asia/Singapore','Singapore (UTC+8)'],
 ['Asia/Kuala_Lumpur','Kuala Lumpur (UTC+8)'],['Asia/Bangkok','Bangkok (UTC+7)'],
 ['Asia/Tokyo','Tokyo (UTC+9)'],['Australia/Perth','Perth (UTC+8)'],['Europe/London','London'],
 ['Europe/Berlin','Berlin'],['America/New_York','New York'],['America/Los_Angeles','Los Angeles']
];
const times=Array.from({length:48},(_,i)=>pad(Math.floor(i/2))+':'+(i%2?'30':'00'));
const dateIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="15" rx="2"/><path d="M7.5 3v5m9-5v5M4 11h16"/></svg>';
const clockIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
const globeIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="4" ry="8.5"/><path d="M3.5 12h17"/></svg>';
const chevron='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>';
const dateKey=d=>[d.getUTCFullYear(),pad(d.getUTCMonth()+1),pad(d.getUTCDate())].join('-');
const parseDate=k=>new Date(k+'T00:00:00Z');
const activeLang=()=>document.documentElement.lang==='id'?'id':'en';
const text=(en,id)=>activeLang()==='id'?id:en;
function nowInZone(zone){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
 const val=k=>parts.find(p=>p.type===k).value;
 return {date:[val('year'),val('month'),val('day')].join('-'),time:val('hour')+':'+val('minute')};
}
function validDate(k){return /^\d{4}-\d{2}-\d{2}$/.test(k||'')&&!Number.isNaN(parseDate(k).getTime())&&dateKey(parseDate(k))===k}
function field(key,name,title,titleId,icon,placeholder,placeholderId,value='',type='listbox'){
 const id='consultation-'+key;
 return '<div class="schedule-picker" data-picker="'+key+'"><span class="schedule-field-label" id="'+id+'-label">'+tr(title,titleId)+'</span><button class="schedule-field-trigger" id="'+id+'-trigger" type="button" aria-haspopup="'+type+'" aria-expanded="false" aria-controls="'+id+'-popover" aria-labelledby="'+id+'-label '+id+'-value" disabled><span class="schedule-field-icon">'+icon+'</span><span class="schedule-field-value" id="'+id+'-value">'+tr(placeholder,placeholderId)+'</span><span class="schedule-field-chevron">'+chevron+'</span></button><input type="hidden" id="'+id+'" name="'+name+'" value="'+esc(value)+'" disabled><div class="schedule-popover schedule-'+key+'-popover" id="'+id+'-popover" '+(type==='dialog'?'role="dialog" aria-modal="false"':'role="listbox"')+' aria-labelledby="'+id+'-label" hidden></div></div>';
}
export function schedulePanelV8(){
 return '<section class="contact-schedule"><button class="schedule-toggle" id="schedule-toggle" type="button" aria-expanded="false" aria-controls="schedule-options"><span class="schedule-toggle-icon">'+dateIcon+'</span><span><strong>'+tr('Schedule a consultation','Jadwalkan konsultasi')+'</strong><small>'+tr('Choose a preferred date and time (optional).','Pilih tanggal dan waktu yang diinginkan (opsional).')+'</small></span><span class="schedule-expand">'+chevron+'</span></button>'+
 '<div id="schedule-options" class="schedule-options" hidden><p class="schedule-note">'+tr('No calendar slot is reserved automatically. Kapitech will confirm your requested time.','Slot belum otomatis dipesan. Tim Kapitech akan mengonfirmasi waktu yang Anda inginkan.')+'</p>'+
 '<div class="form-row schedule-date-time">'+field('date','preferredDate','Preferred date','Tanggal pilihan',dateIcon,'Select date','Pilih tanggal','','dialog')+field('time','preferredTime','Preferred time','Waktu pilihan',clockIcon,'Select time','Pilih waktu')+'</div>'+
 field('zone','timezone','Time zone','Zona waktu',globeIcon,zones[0][1],zones[0][1],zones[0][0])+
 '<div class="schedule-actions"><button type="button" class="schedule-clear" id="schedule-clear">'+tr('Clear date & time','Hapus tanggal & waktu')+'</button><p id="schedule-summary" class="section-code" role="status" aria-live="polite"></p></div><p class="schedule-validation" id="schedule-validation" role="status" aria-live="polite" hidden></p></div></section>';
}

export function initScheduleV8(form,query){
 const toggle=form.querySelector('#schedule-toggle'),panel=form.querySelector('#schedule-options');
 const pickers=Object.fromEntries(['date','time','zone'].map(key=>{
   const node=panel.querySelector('[data-picker="'+key+'"]');return [key,{node,field:node.querySelector('input'),trigger:node.querySelector('button'),value:node.querySelector('.schedule-field-value'),popover:node.querySelector('.schedule-popover')}];
 }));
 const get=k=>pickers[k].field.value;
 const set=(k,v)=>{pickers[k].field.value=v;renderValues()};
 let enabled=false,current=null,calendarDate=null,focusedDay=null;
 function minDate(){return nowInZone(get('zone')).date;}
 function availableTimes(){const now=nowInZone(get('zone'));return times.filter(t=>get('date')!==now.date||t>now.time);}
 function clearValidation(){const e=panel.querySelector('#schedule-validation');e.hidden=true;e.textContent='';Object.values(pickers).forEach(p=>p.trigger.removeAttribute('aria-invalid'));}
 function renderValues(){
  const date=get('date'),time=get('time');
  pickers.date.value.textContent=date?new Intl.DateTimeFormat(activeLang()==='id'?'id-ID':'en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(parseDate(date)):text('Select date','Pilih tanggal');
  pickers.time.value.textContent=time||text('Select time','Pilih waktu');
  pickers.zone.value.textContent=zones.find(z=>z[0]===get('zone'))?.[1]||zones[0][1];
  for(const key of ['date','time'])pickers[key].trigger.classList.toggle('has-value',!!get(key));
  const output=panel.querySelector('#schedule-summary');output.textContent=date&&time?pickers.date.value.textContent+' · '+time+' · '+pickers.zone.value.textContent:'';
 }
 function correctValues(){
  if(get('date')&&get('date')<minDate())pickers.date.field.value='';
  if(get('time')&&!availableTimes().includes(get('time')))pickers.time.field.value='';
  renderValues();clearValidation();
 }
 function closePicker(restore=false){
  if(!current)return;const p=pickers[current];p.popover.hidden=true;p.trigger.setAttribute('aria-expanded','false');p.node.classList.remove('picker-open');
  current=null;if(restore)p.trigger.focus();
 }
 function showSchedule(next){
  enabled=next;panel.hidden=!next;toggle.setAttribute('aria-expanded',String(next));
  for(const p of Object.values(pickers)){p.field.disabled=!next;p.trigger.disabled=!next;}
  if(!next)closePicker();else correctValues();
  clearValidation();
 }
 function moveMonth(count){
  const y=calendarDate.getUTCFullYear(),m=calendarDate.getUTCMonth();
  const target=new Date(Date.UTC(y,m+count,1)),first=minDate().slice(0,7);
  if(dateKey(target).slice(0,7)<first)return;
  calendarDate=target;focusedDay=focusedDay&&focusedDay.slice(0,7)===dateKey(target).slice(0,7)?focusedDay:dateKey(target);
  if(focusedDay<minDate())focusedDay=minDate();renderCalendar(true);
 }
 function focusDate(d){
  let key=dateKey(d);if(key<minDate())key=minDate();focusedDay=key;const parsed=parseDate(key);calendarDate=new Date(Date.UTC(parsed.getUTCFullYear(),parsed.getUTCMonth(),1));
  renderCalendar(true);
 }
 function renderCalendar(focus=false){
  const p=pickers.date,year=calendarDate.getUTCFullYear(),month=calendarDate.getUTCMonth(),start=new Date(Date.UTC(year,month,1)),days=new Date(Date.UTC(year,month+1,0)).getUTCDate(),offset=(start.getUTCDay()+6)%7,minimum=minDate(),selected=get('date');
  const title=new Intl.DateTimeFormat(activeLang()==='id'?'id-ID':'en-GB',{month:'long',year:'numeric',timeZone:'UTC'}).format(start);
  const weekdays=activeLang()==='id'?['Sen','Sel','Rab','Kam','Jum','Sab','Min']:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const prevDisabled=dateKey(start).slice(0,7)<=minimum.slice(0,7);
  const cells=Array.from({length:Math.ceil((offset+days)/7)*7},(_,i)=>{
   const d=i-offset+1;if(d<1||d>days)return '<span role="gridcell" class="calendar-blank" aria-hidden="true"></span>';
   const key=dateKey(new Date(Date.UTC(year,month,d))),past=key<minimum,selectedNow=key===selected,today=key===minimum;
   return '<span role="gridcell" aria-selected="'+selectedNow+'"><button type="button" class="calendar-day'+(today?' calendar-today':'')+(selectedNow?' calendar-selected':'')+'" data-day="'+key+'" tabindex="'+(!past&&key===focusedDay?'0':'-1')+'" aria-label="'+esc(new Intl.DateTimeFormat(activeLang()==='id'?'id-ID':'en-GB',{dateStyle:'full',timeZone:'UTC'}).format(parseDate(key)))+'" '+(today?'aria-current="date" ':'')+(past?'disabled':'')+'>'+d+'</button></span>';
  });
  const rows=Array.from({length:cells.length/7},(_,i)=>'<div class="calendar-week" role="row">'+cells.slice(i*7,(i+1)*7).join('')+'</div>').join('');
  p.popover.innerHTML='<div class="calendar-head"><button type="button" class="calendar-nav calendar-prev" aria-label="'+text('Previous month','Bulan sebelumnya')+'" '+(prevDisabled?'disabled':'')+'>'+chevron+'</button><strong aria-live="polite">'+title+'</strong><button type="button" class="calendar-nav calendar-next" aria-label="'+text('Next month','Bulan berikutnya')+'">'+chevron+'</button></div><div class="calendar-grid" role="grid" aria-label="'+esc(title)+'"><div class="calendar-week calendar-weekdays" role="row">'+weekdays.map(w=>'<span role="columnheader">'+w+'</span>').join('')+'</div>'+rows+'</div><div class="calendar-footer"><button type="button" data-calendar-action="clear">'+text('Clear','Hapus')+'</button><button type="button" data-calendar-action="today">'+text('Today','Hari ini')+'</button></div>';
  if(focus)(p.popover.querySelector('[data-day="'+focusedDay+'"]:not([disabled])')||p.popover.querySelector('.calendar-next')).focus({preventScroll:true});
 }
 function chooseDate(key){set('date',key);correctValues();closePicker(true);}
 function renderList(key,focus=true){
  const p=pickers[key],options=key==='time'?availableTimes().map(t=>[t,t]):zones;
  if(!options.length){p.popover.innerHTML='<p class="schedule-no-options">'+text('No remaining times today. Select another date.','Tidak ada waktu tersisa hari ini. Pilih tanggal lain.')+'</p>';return;}
  p.popover.innerHTML=options.map(([value,label],i)=>'<button type="button" role="option" aria-selected="'+(value===get(key))+'" class="schedule-list-option" tabindex="-1" data-value="'+esc(value)+'"><span>'+esc(label)+'</span>'+(value===get(key)?'<span class="schedule-selected-mark" aria-hidden="true">✓</span>':'')+'</button>').join('');
  const option=p.popover.querySelector('[aria-selected=true]')||p.popover.querySelector('[role=option]');
  if(option){option.tabIndex=0;if(focus){option.focus({preventScroll:true});option.scrollIntoView({block:'nearest',inline:'nearest'});}}
 }
 function openPicker(key){
  if(current===key){closePicker(true);return;}closePicker();current=key;const p=pickers[key];p.popover.hidden=false;p.trigger.setAttribute('aria-expanded','true');p.node.classList.add('picker-open');
  if(key==='date'){focusedDay=get('date')||minDate();const d=parseDate(focusedDay);calendarDate=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1));renderCalendar(true);}
  else renderList(key);
 }
 toggle.addEventListener('click',()=>showSchedule(!enabled));
 for(const [key,p] of Object.entries(pickers)){
  p.trigger.addEventListener('click',()=>openPicker(key));
  p.trigger.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();if(current!==key)openPicker(key);}});
  p.popover.addEventListener('click',e=>{
   const target=e.target.closest('button');if(!target)return;
   if(key==='date'){
    if(target.matches('[data-day]'))chooseDate(target.dataset.day);
    else if(target.matches('.calendar-prev'))moveMonth(-1);
    else if(target.matches('.calendar-next'))moveMonth(1);
    else if(target.dataset.calendarAction==='today')chooseDate(minDate());
    else if(target.dataset.calendarAction==='clear')chooseDate('');
   }else if(target.matches('[data-value]')){set(key,target.dataset.value);correctValues();closePicker(true);}
  });
  p.popover.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();closePicker(true);return;}
   if(key==='date'&&e.target.matches('[data-day]')){
    const d=parseDate(e.target.dataset.day),delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
    if(delta){e.preventDefault();d.setUTCDate(d.getUTCDate()+delta);focusDate(d);}
    else if(e.key==='Home'||e.key==='End'){e.preventDefault();const offset=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()+(e.key==='Home'?-offset:6-offset));focusDate(d);}
    else if(e.key==='PageUp'||e.key==='PageDown'){e.preventDefault();moveMonth(e.key==='PageUp'?-1:1);}
   }else if(key!=='date'&&e.target.matches('[role=option]')){
    const opts=Array.from(p.popover.querySelectorAll('[role=option]')),i=opts.indexOf(e.target);let n;
    if(e.key==='ArrowDown')n=Math.min(i+1,opts.length-1);else if(e.key==='ArrowUp')n=Math.max(i-1,0);else if(e.key==='Home')n=0;else if(e.key==='End')n=opts.length-1;
    if(n!==undefined){e.preventDefault();opts.forEach((o,j)=>o.tabIndex=j===n?0:-1);opts[n].focus({preventScroll:true});opts[n].scrollIntoView({block:'nearest',inline:'nearest'});}
   }
  });
 }
 document.addEventListener('pointerdown',e=>{if(current&&!pickers[current].node.contains(e.target))closePicker();});
 document.addEventListener('focusin',e=>{if(current&&!pickers[current].node.contains(e.target))closePicker();});
 panel.querySelector('#schedule-clear').addEventListener('click',()=>{set('date','');set('time','');clearValidation();closePicker();pickers.date.trigger.focus();});
 const qzone=query.get('timezone');if(zones.some(z=>z[0]===qzone))set('zone',qzone);
 const qdate=query.get('date'),qtime=query.get('time');
 if(validDate(qdate)&&qdate>=minDate()&&times.includes(qtime)){set('date',qdate);if(availableTimes().includes(qtime)){set('time',qtime);showSchedule(true);}else set('date','');}
 renderValues();
 new MutationObserver(()=>{renderValues();if(current==='date')renderCalendar();else if(current)renderList(current,false);}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 return {
  isScheduled:()=>enabled&&!!get('date')&&!!get('time'),
  details:()=>enabled&&get('date')&&get('time')?{date:get('date'),time:get('time'),timezone:get('zone')}:null,
  reset:()=>{set('date','');set('time','');set('zone',zones[0][0]);showSchedule(false);},
  validate:()=>{
   if(!enabled)return true;
   const beforeDate=get('date'),beforeTime=get('time');correctValues();const date=get('date'),time=get('time');
   if((beforeDate&&!date)||(beforeTime&&!time)){
    const p=pickers[!date?'date':'time'],error=panel.querySelector('#schedule-validation');
    error.hidden=false;error.textContent=text('Your preferred date or time is no longer available. Please choose again or clear the schedule.','Tanggal atau waktu pilihan Anda tidak lagi tersedia. Silakan memilih kembali atau hapus jadwal.');
    p.trigger.setAttribute('aria-invalid','true');p.trigger.focus();return false;
   }
   if(!date&&!time)return true;
   if(date&&time)return true;
   const missing=!date?'date':'time',p=pickers[missing];const error=panel.querySelector('#schedule-validation');error.hidden=false;error.textContent=missing==='date'?text('Choose a preferred date.','Pilih tanggal yang diinginkan.'):text('Choose a preferred time.','Pilih waktu yang diinginkan.');p.trigger.setAttribute('aria-invalid','true');p.trigger.focus();return false;
  }
 };
}
