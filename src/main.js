import './style.css';
import './pages.css';
import './agency-contact-v5.css';
import './careers-insights-v5.css';
import {mountHome} from './home.js';
import {mountPage} from './pages.js';
import './v5-global.css';
import './v6-system.css';
import './v7-system.css';
import './v8-system.css';
import './mobile-system-v12.css';
import './mobile-alignment-v13.css';
import './mobile-motion-v13.css';
import './audit-hardening-v14.css';
import {cmsGet,isProductionRelease} from './cms-api.js';
import {loadCmsWorkServices} from './cms-work-services.js';
import {esc} from './shared.js';
const path=location.pathname.replace(/\/+$/,'')||'/';
document.documentElement.dataset.route=path;
async function boot(){
  const app=document.querySelector('#app');
  // Only request data used by the current route. Keep no-store publication
  // reads authoritative and avoid needless calls to the shared API rate limit.
  const projects=path==='/'||/^\/(?:work|services|solutions|industries|search)(?:\/|$)/.test(path);
  const query=new URLSearchParams(location.search);
  const servicePrefill=path==='/contact'&&[query.get('service'),query.get('serviceId')].some(x=>x&&/^[a-z0-9-]{1,160}$/i.test(x));
  const services=path==='/'||/^\/(?:services|solutions|search)(?:\/|$)/.test(path)||servicePrefill;
  const settingsPromise=cmsGet('/cms/public-settings');
  const workPromise=projects||services?loadCmsWorkServices({projects,services}):Promise.resolve();
  // Wait for first authoritative publication state to avoid leaking stale projects.
  const settings=await settingsPromise;
  const cfg=settings.success?settings.data?.settings:null;
  if(cfg?.maintenanceMode===true){
    document.querySelector('meta[name="robots"]')?.setAttribute('content','noindex,nofollow');
    app.innerHTML='<main class="maintenance-v11" role="status"><span class="section-code">KAPITECH / MAINTENANCE</span><h1>We’re working on the site.</h1><p>Kapitech is performing maintenance. Please check back shortly.</p><p>Website Kapitech sedang dalam pemeliharaan.</p></main>';return;
  }
  // English is intentionally the public site's entry language; explicit ID
  // choices are handled by the same-tab language switcher.
  await workPromise;
  if(path==='/')mountHome();else await mountPage();
  if(isProductionRelease){
    const {mountCookieConsent}=await import('./cookie-consent-v11.js').catch(()=>({mountCookieConsent:null}));
    mountCookieConsent?.();
  }
}
boot().catch(()=>{document.querySelector('#app').innerHTML='<main class="maintenance-v11"><h1>Something went wrong.</h1><p>Please refresh or try again shortly.</p><a href="/">Return home</a></main>'});
