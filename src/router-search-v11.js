import {cmsGet} from './cms-api.js';
import {cmsProjects,cmsServices,cmsProjectsState,cmsServicesState,projectPath,servicePath} from './cms-work-services.js';
import {esc,tr,locale,pill} from './shared.js';
export function searchPage(){return '<section class="page-intro light-zone"><div class="wrap"><div class="section-kicker"><span>SEARCH</span><span>KAPITECH</span></div><h1 class="page-title">'+tr('Find what you need.','Temukan yang Anda butuhkan.')+'</h1><form class="site-search-v11" id="site-search-v11"><label for="search-query-v11">'+tr('Search services, portfolio and insights','Cari layanan, portofolio dan insight')+'</label><div><input id="search-query-v11" type="search" name="q" maxlength="100" required value="'+esc(new URLSearchParams(location.search).get('q')||'')+'"><button class="primary" type="submit">'+tr('Search','Cari')+'<span class="arrow">→</span></button></div></form><div id="search-results-v11" aria-live="polite"></div></div></section>'}
export function initSearch(){
 const f=document.querySelector('#site-search-v11'),out=document.querySelector('#search-results-v11'),inp=document.querySelector('#search-query-v11');let generation=0;
 const show=async()=>{const q=inp.value.trim(),key=++generation;if(!q){out.replaceChildren();return;}let l=locale(),lower=q.toLowerCase(),matches=x=>String(x||'').toLowerCase().includes(lower);
 out.textContent=l==='id'?'Mencari…':'Searching…';
 const r=await cmsGet('/cms/insights?language='+l+'&page=1&pageSize=100&search='+encodeURIComponent(q));if(key!==generation)return;
 const results=[...cmsProjects.filter(p=>matches([p.title,p.titleId,p.client,p.desc,p.idDesc].join(' '))).map(p=>[l==='id'?(p.titleId||p.title):p.title,projectPath(p),l==='id'?'Karya':'Work']),...cmsServices.filter(s=>matches([s.title,s.titleId,s.heroHeadline,s.heroHeadlineId,s.description,s.descriptionId].join(' '))).map(s=>[l==='id'?(s.titleId||s.title):s.title,servicePath(s),l==='id'?'Layanan':'Service']),...(r.success&&Array.isArray(r.data?.insights)?r.data.insights.filter(a=>a.status==='published'&&/^[a-z0-9-]+$/i.test(a.slug)).map(a=>[a.title,'/insights/'+encodeURIComponent(a.slug)+'/',l==='id'?'Insight':'Insight']):[])];
 out.innerHTML=results.length?'<div class="site-search-list">'+results.map(([n,url,kind])=>'<a href="'+esc(url)+'"><span class="section-code">'+esc(kind)+'</span><h2>'+esc(n)+'</h2><span aria-hidden="true">→</span></a>').join('')+'</div>':'<p>'+(r.success&&cmsProjectsState==='loaded'&&cmsServicesState==='loaded'?tr('No matching published results.','Tidak ada hasil terpublikasi yang cocok.'):tr('Search results are temporarily incomplete.','Hasil pencarian sementara belum lengkap.'))+'</p>';
 if(!r.success||cmsProjectsState!=='loaded'||cmsServicesState!=='loaded')out.insertAdjacentHTML('beforeend','<p>'+tr('Some results may be unavailable. Try again shortly.','Sebagian hasil mungkin belum tersedia. Coba kembali sebentar lagi.')+'</p>');
 out.querySelectorAll('[data-en][data-id]').forEach(el=>el.textContent=el.dataset[l]);
 };
 f?.addEventListener('submit',e=>{e.preventDefault();const u=new URL(location.href);u.searchParams.set('q',inp.value.trim());history.replaceState({},'',u);show()});
 inp?.addEventListener('input',()=>{if(!inp.value.trim()){++generation;out.replaceChildren();const u=new URL(location.href);u.searchParams.delete('q');history.replaceState({},'',u);}});
 document.addEventListener('kapitech:language',()=>{if(inp?.value.trim())void show()});
 if(inp?.value)show();
}
