import {esc, tr, pill, locale} from './shared.js';
import careersData from './career-v5-data.json';
import capabilityData from './career-disciplines-v8.json';
import articleData from './insights-v5-data.json';
import {socialIcons} from './social-icons.js';
import {isProductionRelease} from './cms-api.js';
import {getCareerPositions,normalizeCareerPositions,validResume,readCareerApplication,submitCareerApplication,getPublishedInsights,getInsightCategories,getPublishedInsight,validInsightSlug,safeCmsUrl} from './cms-insights-careers.js';

const $=(s, root=document)=>root.querySelector(s), $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const t=(en,id)=>locale()==='id'?id:en;
const pad=n=>String(n).padStart(2,'0');
const iconArrow='<span class="ci-arrow" aria-hidden="true">↗</span>';
const chevron='<svg class="ci-chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>';
const action=(en,id,attrs='')=>'<button type="button" class="ci-button" '+attrs+'>'+tr(en,id)+iconArrow+'</button>';
const image=(url,alt,priority=false,width=1600,height=900)=>url?'<img src="'+esc(url)+'" alt="'+esc(alt)+'" '+(priority?'fetchpriority="high"':'loading="lazy"')+(width&&height?' width="'+esc(width)+'" height="'+esc(height)+'"':'')+' referrerpolicy="no-referrer" decoding="async">':'<div class="ci-cover-placeholder">'+tr('Kapitech Insights','Insight Kapitech')+'</div>';
const sectionLabel=(a,b)=>'<div class="section-kicker"><span>'+a+'</span><span>'+b+'</span></div>';
const title=(a,b,c,d)=>'<h1 class="page-title"><span>'+tr(a,b)+'</span><span class="muted-title">'+tr(c,d)+'</span></h1>';
const bullets=arr=>'<ul>'+arr.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
function syncLang(){
  const l=locale();document.querySelectorAll('.ci-root [data-en][data-id]').forEach(el=>el.textContent=el.dataset[l]);
}
const disciplines=[
 ['Brand Identity & Graphic Design','Brand Identity & Graphic Design'],
 ['UI/UX & Product Design','UI/UX & Product Design'],
 ['Frontend Web Development','Frontend Web Development'],
 ['Backend & Full-Stack Development','Backend & Full-Stack Development'],
 ['Motion, Video & 3D','Motion, Video & 3D'],
 ['Cloud & DevOps','Cloud & DevOps'],
 ['Editorial & Presentation Design','Editorial & Presentation Design'],
 ['Other Specialist Role','Spesialisasi Lainnya']
];
function workplaceKey(job){
 const w=(job.workplaceEn||job.workplace||'').toLowerCase();
 if(/hybrid|hibrida/.test(w))return 'hybrid';if(/wfo|on.site|office|kantor/.test(w))return 'onsite';if(/remote|wfa|wfh|jarak jauh/.test(w))return 'remote';return w?'work:'+w:'unspecified';
}
function workplaceLabel(job){const k=workplaceKey(job);return k==='hybrid'?t('Hybrid','Hibrida'):k==='onsite'?t('On-site','WFO'):k==='remote'?t('Remote','Jarak jauh'):job.workplace||t('Other','Lainnya')}
function jobRows(positions=careersData[locale()]){
 return positions.map((job,i)=>{
  const id=esc(job.id),work=locale()==='id'?(workplaceKey(job)==='hybrid'?'Hibrida':workplaceKey(job)==='onsite'?'WFO (di kantor)':job.workplace):job.workplace;
  const localizedType=locale()==='id'?(job.type==='Full Time'?'Penuh waktu':job.type==='Commission Based • Contract Freelancer Partnership'?'Kontrak mitra freelance · berbasis komisi':job.type):job.type;const localizedLocation=locale()==='id'?job.location.replace(' & Remote',' & jarak jauh'):job.location;const tags=[['ci-tag-location',localizedLocation],['ci-tag-workplace',work],['ci-tag-type',localizedType],['ci-tag-benefit',job.badge&&!/full time.*on.site/i.test(job.badge)?job.badge:'']].filter(([,x])=>x).map(([cls,x])=>'<span class="'+cls+'">'+esc(x)+'</span>').join('');
  return '<article class="ci-job" data-job="'+id+'" data-workplace="'+esc(workplaceKey(job))+'"><div class="ci-job-head"><span class="ci-number">'+pad(i+1)+'</span><div class="ci-job-main">'+(job.department?'<span class="ci-kicker">'+esc(job.department)+'</span>':'')+'<h3>'+esc(job.title)+'</h3>'+(job.summary?'<p>'+esc(job.summary)+'</p>':'')+'<div class="ci-tags ci-job-tags">'+tags+'</div></div><div class="ci-job-actions"><button class="ci-circle" type="button" data-job-expand="'+id+'" aria-expanded="false" aria-controls="ci-role-'+id+'" aria-label="'+esc(t('View role details','Lihat detail posisi'))+'">'+chevron+'</button><button class="ci-button ci-button-dark" type="button" data-apply="'+id+'">'+tr('Apply','Lamar')+iconArrow+'</button></div></div><div class="ci-job-detail" id="ci-role-'+id+'" hidden>'+(job.responsibilities.length?'<div><h4>'+tr('Responsibilities','Tanggung jawab')+'</h4>'+bullets(job.responsibilities)+'</div>':'')+(job.requirements.length?'<div><h4>'+tr('Requirements','Persyaratan')+'</h4>'+bullets(job.requirements)+'</div>':'')+(job.compensation?'<div class="ci-compensation"><span class="ci-kicker">'+tr('Compensation','Kompensasi')+'</span><p>'+esc(job.compensation)+'</p></div>':'')+'</div></article>';
 }).join('');
}
const studioDesc=['We offer on-site studio roles in South Tangerang as well as a global Freelance Vendor network (100% WFA, Project-Based) to build exceptional digital products together.','Kami membuka kesempatan bagi talenta on-site studio di Tangerang Selatan serta jaringan Freelance Vendor berbasis proyek (100% WFA) untuk berkolaborasi menggarap produk digital kelas dunia.'];
const networkDesc=['We build teams around each client brief and bring in independent specialists when their expertise fits. Share your profile to be considered for relevant projects. This is a project-based collaboration network, not a full-time employment role.','Kami membentuk tim berdasarkan kebutuhan proyek klien dan melibatkan spesialis independen saat keahliannya sesuai. Daftarkan profil Anda untuk dipertimbangkan pada proyek yang relevan. Ini adalah jaringan kolaborasi berbasis proyek, bukan lowongan karyawan penuh waktu.'];
// Existing Kapitech Careers capability index and partner programme, restored from Careers.tsx.
const practiceLabel=area=>area==='Visual Experience'?t('Creative','Kreatif'):t('IT Development','Pengembangan IT');
const availableDisciplines=practice=>capabilityData[locale()].filter(d=>practice==='all'||d.area===practice);
function disciplinePanel(practice='all',selected='frontend-engineering'){
 const all=capabilityData[locale()], visible=availableDisciplines(practice), current=visible.find(d=>d.id===selected)||visible[0];
 return '<div class="ci-capability-index"><div class="ci-capability-head"><div><span class="ci-kicker">'+t('CAPABILITY INDEX','PETA KAPABILITAS')+'</span><p>'+t('Select a discipline to explore its focus','Pilih bidang untuk melihat fokusnya')+'</p></div><span class="ci-kicker">'+pad(visible.length)+' '+t('FIELDS','BIDANG')+'</span></div><div class="ci-filter ci-capability-filters" role="group" aria-label="'+t('Filter practice areas','Filter bidang keahlian')+'">'+[['all',t('All disciplines','Semua bidang')],['Visual Experience',t('Creative','Kreatif')],['Innovation Development',t('IT Development','Pengembangan IT')]].map(([key,label])=>'<button type="button" data-cap-practice="'+key+'" aria-pressed="'+String(practice===key)+'">'+label+' <small>'+pad(availableDisciplines(key).length)+'</small></button>').join('')+'</div><div class="ci-capability-tabs" aria-label="'+t('Disciplines','Bidang keahlian')+'">'+visible.map(d=>'<button type="button" data-cap-select="'+esc(d.id)+'" aria-pressed="'+String(current.id===d.id)+'" aria-controls="ci-capability-current"><span class="ci-number">'+pad(all.findIndex(x=>x.id===d.id)+1)+'</span><span class="ci-capability-tab-label">'+esc(d.title)+'</span>'+chevron+'</button>').join('')+'</div><p class="ci-note">'+t('Practice areas do not mean every discipline is hiring. See current openings above.','Bidang keahlian tidak berarti semua posisi sedang dibuka. Lihat lowongan aktif di atas.')+'</p></div><aside class="ci-capability-current" id="ci-capability-current" aria-live="polite" tabindex="-1"><div class="ci-capability-current-head"><span>'+practiceLabel(current.area)+'</span><span>'+pad(all.indexOf(current)+1)+' / '+pad(all.length)+'</span></div><div class="ci-capability-title"><span class="ci-kicker">'+t('CAPABILITY FOCUS','FOKUS KAPABILITAS')+'</span><h3>'+esc(current.title)+'</h3><p>'+esc(current.focus)+'</p></div><div class="ci-capability-body"><div><span class="ci-kicker">'+t('WHAT THE WORK COVERS','RUANG LINGKUP KERJA')+'</span><p>'+esc(current.scope)+'</p></div><div><span class="ci-kicker">'+t('TYPICAL WORK','CONTOH PEKERJAAN')+'</span>'+bullets(current.examples)+'</div><div><span class="ci-kicker">'+t('TYPICAL OUTPUTS','OUTPUT YANG UMUM')+'</span><div class="ci-tags ci-output-tags">'+current.outputs.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div></div></div><div class="ci-capability-footer"><p>'+t('Interested in contributing?','Ingin berkontribusi?')+'</p>'+pill('View open roles','#open-positions','Lihat lowongan','outline')+'<a class="ci-capability-return" href="#disciplines">'+tr('Back to disciplines','Kembali ke bidang keahlian')+'</a></div></aside>';
}
function disciplineSection(){
 return '<section class="ci-disciplines" id="disciplines"><div class="wrap">'+sectionLabel('(02)',tr('AREAS OF PRACTICE','AREA KEAHLIAN'))+'<div class="ci-section-head"><h2>'+tr('Creative craft meets technical depth.','Kreativitas bertemu ketelitian teknologi.')+'</h2><p>'+tr('Explore the specialist disciplines that bring visual thinking, product experience, and engineering into one connected practice.','Jelajahi spesialisasi yang menyatukan strategi visual, pengalaman produk, dan engineering dalam satu proses kerja.')+'</p></div><div class="ci-capability-layout" id="ci-capability-layout">'+disciplinePanel()+'</div></div></section>';
}
const partnerStandards=[
 ['Defined scope','Ruang lingkup','Goals, responsibilities, and deliverables are agreed.','Target, tanggung jawab, dan hasil kerja disepakati.'],
 ['Transparent fees','Biaya transparan','Rates and payment terms are discussed before work starts.','Rate dan ketentuan pembayaran dibahas sebelum mulai.'],
 ['Professional communication','Komunikasi profesional','Progress updates, feedback, and milestones are handled clearly.','Pembaruan progres, feedback, dan milestone dijaga bersama.']
];
const partnerAreas=[
 ['Product & Experience','Produk & Pengalaman','UI/UX, product design, design systems, and prototyping','UI/UX, desain produk, design system, dan prototyping'],
 ['Engineering & Delivery','Engineering & Pengembangan','Frontend, backend, full-stack, APIs, cloud, and DevOps','Frontend, backend, full-stack, API, cloud, dan DevOps'],
 ['Brand & Visual Systems','Brand & Sistem Visual','Brand identity, graphic design, editorial, and presentations','Identitas brand, desain grafis, editorial, dan presentasi'],
 ['Motion, 3D & Media','Motion, 3D & Media','Motion graphics, video, 3D assets, and interactive visuals','Motion graphics, video, aset 3D, dan visual interaktif']
];
const partnerSteps=[
 ['Share your profile','Kirim profil','Share your specialty, experience, portfolio, and expected rate.','Ceritakan spesialisasi, pengalaman, portofolio, dan kisaran rate Anda.'],
 ['Review the fit','Tinjau kecocokan','Profiles are reviewed against the needs and context of available projects.','Profil ditinjau berdasarkan kebutuhan dan konteks proyek yang tersedia.'],
 ['Agree on the scope','Sepakati scope','When there is a fit, scope, fees, timeline, and expectations are discussed before work starts.','Jika sesuai, ruang lingkup, biaya, timeline, dan ekspektasi dibahas sebelum mulai.']
];
const briefList=(items,cls)=>'<div class="'+cls+'">'+items.map((x,i)=>'<article><span class="ci-kicker">'+pad(i+1)+'</span><div><h4>'+tr(x[0],x[1])+'</h4><p>'+tr(x[2],x[3])+'</p></div></article>').join('')+'</div>';
function partnerProgramme(){
 return '<div class="ci-partner-programme"><div class="ci-partner-standards"><div><span class="ci-kicker">'+tr('CLEAR FROM DAY ONE','JELAS SEJAK AWAL')+'</span><h3>'+tr('Working standards.','Standar kerja sama.')+'</h3></div>'+briefList(partnerStandards,'ci-brief-list')+'</div><div class="ci-partner-areas"><div><span class="ci-kicker">'+tr('AREAS OF COLLABORATION','BIDANG KOLABORASI')+'</span><h3>'+tr('Different specialists. One team when it matters.','Spesialis berbeda. Satu tim saat dibutuhkan.')+'</h3><p>'+tr('We welcome creative and technical specialists who can support digital products from concept through delivery.','Kami terbuka pada spesialisasi kreatif maupun teknis yang mendukung produk digital dari konsep hingga peluncuran.')+'</p></div>'+briefList(partnerAreas,'ci-brief-list')+'</div><div class="ci-partner-process"><div><span class="ci-kicker">'+tr('HOW THE NETWORK WORKS','CARA KERJA JARINGAN')+'</span><h3>'+tr('A clear process, from the first step.','Proses jelas, sejak langkah pertama.')+'</h3></div>'+briefList(partnerSteps,'ci-partner-step-list')+'<p class="ci-partner-note">'+tr('Joining the network does not guarantee a project assignment. We reach out when project needs, expertise, and availability align.','Pendaftaran tidak menjamin penugasan proyek. Kami menghubungi mitra ketika kebutuhan, keahlian, dan ketersediaan sesuai.')+'</p></div></div>';
}
const studioBenefits=[
 ['Uncapped Earnings & Growth','Pendapatan & Karier Bertumbuh','Lucrative performance-driven commissions for BDRs and structured career paths with annual salary reviews.','Komisi performa tanpa batas untuk BDR dan jenjang karier terstruktur dengan tinjauan berkala.'],
 ['Real Enterprise Impact','Dampak Nyata Bersama Klien','Work on genuine client products for high-growth ventures, enterprise leaders, and disruptive global startups.','Berkontribusi pada proyek riil untuk startup berkembang pesat dan perusahaan korporat terkemuka.'],
 ['Inspiring Studio Culture','Budaya Studio yang Menginspirasi','Modern collaborative workspace in South Tangerang equipped with cutting-edge hardware, ergonomic setups, and zero bureaucracy.','Ruang kerja studio kolaboratif di Tangerang Selatan dengan perangkat kerja modern dan komunikasi langsung tanpa birokrasi.'],
 ['Health & Professional Tools','Kesehatan & Fasilitas Alat Kerja','Full Figma Organization licenses, AI tool subscriptions, learning stipends, and comprehensive health coverage.','Lisensi penuh Figma, langganan tool AI, anggaran pengembangan keahlian, dan perlindungan kesehatan komprehensif.']
];
const cultureIcons=[
 '<path d="M4 19l6-6 4 4 6-10M15 7h5v5"/>',
 '<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V5h6v2M4 12h16M10 12v2h4v-2"/>',
 '<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 9h2a3 3 0 0 1 0 6h-2M2 21h20"/>',
 '<path d="M12 21l-8.5-8.5a5 5 0 0 1 7-7L12 7l1.5-1.5a5 5 0 0 1 7 7z"/>'
];
function cultureSection(){
 return '<section class="ci-culture"><div class="wrap">'+sectionLabel('(04)',tr('STUDIO CULTURE & CORE VALUES','NILAI & KEUNTUNGAN STUDIO'))+'<div class="ci-section-head"><h2>'+tr('Craft, autonomy, and real growth.','Lingkungan kerja berorientasi prestasi.')+'</h2><p>'+tr('Explore the values and professional benefits of working with the Kapitech studio.','Kenali nilai dan fasilitas profesional dalam bekerja bersama studio Kapitech.')+'</p></div><div class="ci-culture-grid">'+studioBenefits.map((x,i)=>'<article class="ci-culture-card"><div class="ci-culture-mark"><svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+cultureIcons[i]+'</svg><span class="ci-kicker">'+pad(i+1)+'</span></div><h3>'+tr(x[0],x[1])+'</h3><p>'+tr(x[2],x[3])+'</p></article>').join('')+'</div></div></section>';
}
export function careersPage(){
 return '<div class="ci-root ci-careers"><section class="ci-hero ci-hero-dark dark-zone" data-dark-zone><div class="wrap">'+sectionLabel(tr('CAREERS','KARIR'),tr('SOUTH TANGERANG · REMOTE','TANGERANG SELATAN · REMOTE'))+'<div class="ci-hero-grid"><div>'+title('Build good things.','Bangun hal yang baik.','With good people.','Bersama tim yang tepat.')+'<div class="ci-hero-actions">'+pill('View open roles','#open-positions','Lihat posisi terbuka')+pill('Join the network','#freelance-vendor','Bergabung sebagai mitra','outline')+'</div></div><div class="ci-hero-side"><p>'+tr(...studioDesc)+'</p><div class="ci-hero-meta"><div><strong id="ci-career-total">'+(isProductionRelease?'—':pad(careersData[locale()].length))+'</strong><span>'+tr('Current roles','Posisi saat ini')+'</span></div><div><strong>WFA</strong><span>'+tr('Partner network','Jaringan mitra')+'</span></div></div></div></div><div class="ci-hero-rail"><span>'+tr('CREATIVE / IT DEVELOPMENT','KREATIF / IT DEVELOPMENT')+'</span><span>'+tr('STUDIO + INDEPENDENT SPECIALISTS','STUDIO + SPESIALIS INDEPENDEN')+'</span></div></div></section><section class="ci-opportunities" id="open-positions"><div class="wrap">'+sectionLabel('(01)',tr('CURRENT OPPORTUNITIES','KESEMPATAN KARIR'))+'<div class="ci-section-head"><h2>'+tr('Open positions.','Posisi tersedia.')+'</h2><p>'+tr('Explore roles that are currently listed by Kapitech.','Jelajahi posisi yang tersedia di Kapitech.')+'</p></div><div class="ci-job-toolbar"><div class="ci-filter" id="ci-job-filters" role="group" aria-label="'+esc(t('Filter roles','Filter posisi'))+'"></div><span class="ci-kicker" id="ci-job-count" aria-live="polite">—</span></div><div id="ci-jobs" aria-live="polite">'+(isProductionRelease?'<div class="ci-empty"><p>'+tr('Loading current opportunities…','Memuat lowongan terbaru…')+'</p></div>':jobRows())+'</div></div></section>'+disciplineSection()+'<section class="ci-network dark-zone" id="freelance-vendor" data-dark-zone><div class="wrap">'+sectionLabel('(03)',tr('FREELANCE PARTNER NETWORK','JARINGAN MITRA FREELANCE'))+'<div class="ci-section-head"><h2>'+tr('Your expertise. The right project.','Keahlian Anda. Proyek yang tepat.')+'</h2><p>'+tr(...networkDesc)+'</p></div><div class="ci-network-grid"><article class="ci-network-card"><span class="ci-kicker">01 / '+tr('INDEPENDENT SPECIALISTS','SPESIALIS INDEPENDEN')+'</span><div class="ci-card-heading"><span class="ci-network-icon" aria-hidden="true">+</span><h3>'+tr('Freelance talent.','Talenta freelance.')+'</h3><p>'+tr('Bring your individual expertise and portfolio to our project-based collaboration network.','Bawa keahlian dan portofolio individual Anda ke jaringan kolaborasi berbasis proyek kami.')+'</p></div>'+action('Apply as freelancer','Daftar sebagai freelancer','data-apply="freelance"')+'</article><article class="ci-network-card"><span class="ci-kicker">02 / '+tr('PROFESSIONAL PARTNERS','MITRA PROFESIONAL')+'</span><div class="ci-card-heading"><span class="ci-network-icon ci-network-vendor" aria-hidden="true">⧉</span><h3>'+tr('Vendor partner.','Mitra vendor.')+'</h3><p>'+tr('Register your studio or specialist team to collaborate when your capabilities fit a client brief.','Daftarkan studio atau tim spesialis Anda untuk berkolaborasi sesuai kebutuhan proyek klien.')+'</p></div>'+action('Apply as vendor','Daftar sebagai vendor','data-apply="vendor"')+'</article></div><div class="ci-network-meta"><div><span class="ci-kicker">'+tr('COLLABORATION MODEL','MODEL KOLABORASI')+'</span><h3>'+tr('Independent by nature. Aligned by craft.','Mandiri dalam bekerja. Selaras dalam berkarya.')+'</h3><p>'+tr('Scope, deliverables, and timelines are agreed together before a project begins.','Ruang lingkup, deliverable, dan timeline disepakati bersama sebelum proyek dimulai.')+'</p></div><div class="ci-tags"><span>100% WFA</span><span>'+tr('Project-based','Berbasis proyek')+'</span><span>BYOD</span><span>NDA</span></div></div>'+partnerProgramme()+'</div></section>'+cultureSection()+'<section class="ci-contact-cta"><div class="wrap">'+sectionLabel('(05)',tr('RECRUITMENT INQUIRIES','PERTANYAAN REKRUTMEN'))+'<div class="ci-contact-cta-grid"><h2>'+tr('Questions about joining?','Ada pertanyaan tentang karir?')+'</h2><div><p>'+tr('Connect with the Kapitech recruitment team.','Hubungi tim rekrutmen Kapitech.')+'</p>'+pill('recruitment@kapitech.id','mailto:recruitment@kapitech.id','recruitment@kapitech.id','outline')+'</div></div></div></section><dialog class="ci-dialog" id="ci-apply-dialog" aria-labelledby="ci-dialog-title"><div class="ci-dialog-content" id="ci-dialog-content"></div></dialog></div>';
}
const uploadIcon='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4m-4 4 4-4 4 4M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4"/></svg>';
function resumePicker(partner){
 const label=partner?t('CV / portfolio PDF (optional)','CV / portofolio PDF (opsional)'):t('Resume / CV *','Resume / CV *');
 return '<div class="ci-resume-field"><label id="ci-resume-label" for="ci-resume">'+esc(label)+'</label><span class="ci-resume-control"><input class="ci-resume-input" id="ci-resume" name="resume" type="file" accept=".pdf,application/pdf" aria-labelledby="ci-resume-label" aria-describedby="ci-resume-description ci-resume-error" '+(!partner?'required':'')+'><span class="ci-resume-mark">'+uploadIcon+'</span><span class="ci-resume-meta"><strong id="ci-resume-filename">'+t('No file selected','Belum ada file dipilih')+'</strong><span id="ci-resume-description">'+t('PDF document · max 5 MB','Dokumen PDF · maks 5 MB')+'</span></span><span class="ci-resume-trigger" aria-hidden="true">'+t('Choose PDF','Pilih PDF')+'</span></span><div class="ci-resume-feedback"><span id="ci-resume-error" role="status" aria-live="polite"></span><button type="button" class="ci-resume-remove" data-clear-resume hidden>'+t('Remove file','Hapus file')+'</button></div></div>';
}
function syncResumePicker(input,requireFile=false){
 const file=input.files?.[0],wrap=input.closest('.ci-resume-field');
 const invalid=file&&!validResume(file);
 const error=invalid?t('Choose a PDF file no larger than 5 MB.','Pilih file PDF dengan ukuran maksimal 5 MB.'):requireFile&&!file?t('Please choose your PDF resume.','Silakan pilih resume PDF Anda.'):'';
 input.setCustomValidity(invalid?error:'');input.setAttribute('aria-invalid',String(!!error));
 wrap.classList.toggle('has-file',!!file);wrap.classList.toggle('is-invalid',!!error);
 wrap.querySelector('#ci-resume-filename').textContent=file?file.name:t('No file selected','Belum ada file dipilih');
 wrap.querySelector('#ci-resume-description').textContent=file?(file.size/1048576).toFixed(2)+' MB · PDF':t('PDF document · max 5 MB','Dokumen PDF · maks 5 MB');
 wrap.querySelector('.ci-resume-trigger').textContent=file?t('Replace PDF','Ganti PDF'):t('Choose PDF','Pilih PDF');
 wrap.querySelector('#ci-resume-error').textContent=error;wrap.querySelector('[data-clear-resume]').hidden=!file;
}
function applyForm(key,positions=careersData[locale()],partnerKind=null){
 const job=partnerKind?null:positions.find(x=>x.id===key), partner=!job, vendor=key==='vendor';
 const L=(en,id)=>t(en,id);
 const label=(en,id,input)=>'<label class="ci-form-label"><span>'+L(en,id)+'</span>'+input+'</label>';
 const titleText=job?job.title:(vendor?L('Vendor partner application','Pendaftaran mitra vendor'):L('Freelance application','Pendaftaran freelance'));
 return '<div class="ci-dialog-head"><div><span class="ci-kicker">'+(isProductionRelease?L('APPLICATION','PENDAFTARAN'):L('APPLICATION PREVIEW','PREVIEW PENDAFTARAN'))+'</span><h2 id="ci-dialog-title">'+esc(titleText)+'</h2></div><button type="button" class="ci-circle ci-dialog-close" data-close-dialog aria-label="'+L('Close application','Tutup pendaftaran')+'">×</button></div><div class="ci-form-intro">'+(isProductionRelease?L('Your application will be securely delivered to the Kapitech recruitment team. Read our <a href="/privacy/">Privacy Policy</a>.','Lamaran Anda akan dikirim secara aman kepada tim rekrutmen Kapitech. Baca <a href="/privacy/">Kebijakan Privasi</a>.'):L('Visual prototype only. Information and files will not be transmitted, stored or submitted.','Prototype visual saja. Informasi dan berkas tidak akan dikirim, disimpan, atau disubmit.'))+'</div><form id="ci-application-form" class="ci-application-form" aria-busy="false"><div hidden aria-hidden="true"><label>Company website <input name="company_website" tabindex="-1" autocomplete="off"></label></div><div class="ci-form-grid">'+label(vendor?'Studio / company name *':'Full name *',vendor?'Nama studio / perusahaan *':'Nama lengkap *','<input name="name" required autocomplete="name" maxlength="100">')+label('Email address *','Alamat email *','<input name="email" type="email" required autocomplete="email" maxlength="160">')+label('WhatsApp number *','Nomor WhatsApp *','<input name="phone" type="tel" required autocomplete="tel" maxlength="25">')+label(partner?'Portfolio / GitHub URL *':'Portfolio / LinkedIn URL *',partner?'URL Portofolio / GitHub *':'Tautan Portofolio / LinkedIn *','<input name="portfolio" type="url" required placeholder="https://">')+(partner?label('Primary specialty *','Spesialisasi utama *','<select name="specialty" required><option value="">'+L('Select specialty','Pilih spesialisasi')+'</option>'+disciplines.map(x=>'<option value="'+esc(x[0])+'">'+esc(L(...x))+'</option>').join('')+'</select>')+label('Experience *','Pengalaman *','<select name="experience" required><option value="">'+L('Select experience','Pilih pengalaman')+'</option>'+[["1-2 Years","1–2 years","1–2 tahun"],["3-5 Years","3–5 years (mid-level)","3–5 tahun (menengah)"],["5-8 Years","5–8 years (senior)","5–8 tahun (senior)"],["8+ Years","8+ years (lead / principal)","8+ tahun (lead / principal)"]].map(x=>'<option value="'+esc(x[0])+'">'+L(x[1],x[2])+'</option>').join('')+'</select>')+label('Rate card / project cost (optional)','Rate card / biaya proyek (opsional)','<input name="rate" maxlength="120">')+label('Tools and stack (optional)','Perangkat dan stack (opsional)','<input name="tools" maxlength="150">'):'')+'</div>'+resumePicker(partner)+label(partner?'Additional notes (optional)':'Cover letter (optional)',partner?'Catatan tambahan (opsional)':'Surat pengantar (opsional)','<textarea name="message" rows="3" maxlength="2000"></textarea>')+(partner?'<fieldset class="ci-form-checks"><legend>'+L('Collaboration requirements','Persyaratan kolaborasi')+'</legend>'+[[L('I agree to remote, project-based collaboration.','Saya menyetujui kolaborasi remote berbasis proyek.')],[L('I use my own device and licensed tools.','Saya menggunakan perangkat serta lisensi sendiri.')],[L('I agree to NDA and milestone commitments.','Saya menyetujui NDA dan komitmen milestone.')]].map((x,i)=>'<label><input type="checkbox" name="'+['agreedWfa','agreedDevice','agreedNda'][i]+'" required><span>'+x[0]+'</span></label>').join('')+'</fieldset>':'')+'<div class="ci-form-submit"><button class="ci-button ci-button-dark" type="submit">'+(isProductionRelease?L('Submit application','Kirim lamaran'):L('Preview application','Preview pendaftaran'))+iconArrow+'</button><p id="ci-application-result" aria-live="polite" role="status"></p></div></form>';
}
export function initCareers(){
 const root=$('.ci-careers');if(!root)return;
 const jobs=$('#ci-jobs',root), dialog=$('#ci-apply-dialog',root), content=$('#ci-dialog-content',root), toolbar=$('#ci-job-filters',root);let filter='all',trigger=null,practice='all',selectedDiscipline='frontend-engineering',cmsRows=null,positions=isProductionRelease?[]:careersData[locale()],rolesState=isProductionRelease?'loading':'ready',busy=false,selectedKind=null,selectedRole=null,attemptId='',uploadedUrl='',uploadedFile=null,retrySnapshot=null,completed=false;
 const cap=$('#ci-capability-layout',root);
 function updateCapability(focusSelector=''){const visible=availableDisciplines(practice);if(!visible.some(x=>x.id===selectedDiscipline))selectedDiscipline=visible[0].id;cap.innerHTML=disciplinePanel(practice,selectedDiscipline);syncLang();if(focusSelector)cap.querySelector(focusSelector)?.focus({preventScroll:true});}
 function updateFilter(){let count=0;$$('[data-job]',jobs).forEach(el=>{el.hidden=filter!=='all'&&el.dataset.workplace!==filter;if(!el.hidden)count++});$('#ci-job-count',root).textContent=rolesState==='ready'?pad(count)+' '+t('POSITIONS','POSISI'):'—';}
 function roleStatus(message,retry=false){return '<div class="ci-empty"><p>'+esc(message)+'</p>'+(retry?'<button class="ci-button" type="button" data-reload-careers>'+tr('Try again','Coba lagi')+iconArrow+'</button>':'')+'</div>'}
 function renderRoles(){
  const count=$('#ci-career-total',root);count.textContent=rolesState==='ready'?pad(positions.length):'—';
  if(rolesState==='loading'){toolbar.innerHTML='';jobs.innerHTML=roleStatus(t('Loading current opportunities…','Memuat lowongan terbaru…'))}
  else if(rolesState==='error'){toolbar.innerHTML='';jobs.innerHTML=roleStatus(t('Current opportunities could not be verified. Please try again.','Lowongan terbaru belum dapat diverifikasi. Silakan coba lagi.'),true)}
  else{
   const filterOptions=[['all',t('All roles','Semua posisi')],...Array.from(new Map(positions.map(j=>[workplaceKey(j),workplaceLabel(j)])).entries()).filter(([key])=>key!=='all')];
   if(!filterOptions.some(x=>x[0]===filter))filter='all';
   toolbar.innerHTML=filterOptions.map(([key,label])=>'<button type="button" data-job-filter="'+esc(key)+'" aria-pressed="'+String(key===filter)+'">'+esc(label)+(key==='all'?' <small>'+pad(positions.length)+'</small>':'')+'</button>').join('');
   jobs.innerHTML=positions.length?jobRows(positions):roleStatus(t('No open positions right now. Check back for future opportunities.','Belum ada lowongan aktif. Silakan kunjungi kembali untuk peluang berikutnya.'));
  }
  jobs.setAttribute('aria-busy',String(rolesState==='loading'));updateFilter();syncLang();
 }
 async function loadRoles(){
  rolesState='loading';positions=[];cmsRows=null;renderRoles();
  const result=await getCareerPositions();if(result.success){cmsRows=result.rows;positions=normalizeCareerPositions(cmsRows,locale());rolesState='ready'}else rolesState='error';renderRoles();
 }
 function lockForm(form,locked,allowRetry=false){
  busy=locked;form.setAttribute('aria-busy',String(locked));
  $$('input,select,textarea,button',form).forEach(el=>{el.disabled=locked||allowRetry&&el.type!=='submit'});
  const close=$('[data-close-dialog]',dialog);if(close)close.disabled=locked;
  const submit=$('button[type=submit]',form);if(submit)submit.disabled=locked||completed;
 }
 const submitMessage=(error,partner)=>({
  'invalid-fields':t('Please check your name, email, phone and portfolio URL.','Periksa nama, email, nomor telepon dan URL portofolio.'),
  'invalid-resume':t('Please select a valid PDF no larger than 5 MB.','Pilih PDF yang valid dengan ukuran maksimal 5 MB.'),
  'invalid-agreements':t('Please acknowledge all three collaboration requirements.','Setujui ketiga persyaratan kolaborasi.'),
  'role-unavailable':t('We could not verify this role. Please try again before submitting.','Posisi ini belum dapat diverifikasi. Silakan coba lagi sebelum mengirim.'),
  'role-closed':t('This role is no longer listed. Please check the current openings.','Posisi ini tidak lagi tersedia. Silakan periksa lowongan terbaru.'),
  'resume-failed':t('The PDF upload was not confirmed. Please try again.','Unggahan PDF belum terkonfirmasi. Silakan coba lagi.'),
  'lead-unconfirmed':t('Receipt could not be confirmed. Retry this same application without changing its details, or contact recruitment@kapitech.id.','Penerimaan belum terkonfirmasi. Coba kembali lamaran yang sama tanpa mengubah isinya, atau hubungi recruitment@kapitech.id.')
 }[error]||t('Your application could not be confirmed. Please try again.','Penerimaan lamaran belum terkonfirmasi. Silakan coba lagi.'));
 root.addEventListener('click',e=>{
  const practiceButton=e.target.closest('[data-cap-practice]');if(practiceButton){practice=practiceButton.dataset.capPractice;updateCapability('[data-cap-practice="'+practice+'"]');return}
  const capButton=e.target.closest('[data-cap-select]');if(capButton){selectedDiscipline=capButton.dataset.capSelect;updateCapability('[data-cap-select="'+selectedDiscipline+'"]');if(matchMedia('(max-width:950px)').matches){const current=$('#ci-capability-current',root);current.focus({preventScroll:true});current.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}return}
  if(e.target.closest('[data-reload-careers]')){if(isProductionRelease)void loadRoles();return}
  const f=e.target.closest('[data-job-filter]');if(f){filter=f.dataset.jobFilter;$$('[data-job-filter]',root).forEach(x=>x.setAttribute('aria-pressed',String(x===f)));updateFilter();return}
  const exp=e.target.closest('[data-job-expand]');if(exp){const panel=document.getElementById(exp.getAttribute('aria-controls'));if(!panel)return;const show=exp.getAttribute('aria-expanded')!=='true';exp.setAttribute('aria-expanded',String(show));exp.setAttribute('aria-label',show?t('Hide role details','Sembunyikan detail posisi'):t('View role details','Lihat detail posisi'));panel.hidden=!show;return}
  const app=e.target.closest('[data-apply]');if(app){
   const key=app.dataset.apply,kind=!app.closest('.ci-job')&&['freelance','vendor'].includes(key)?key:null,role=kind?null:positions.find(x=>x.id===key);if(!role&&!kind)return;
   selectedKind=kind;selectedRole=role;trigger=app;busy=false;completed=false;uploadedUrl='';uploadedFile=null;retrySnapshot=null;attemptId='web_'+(crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''));
   content.innerHTML=applyForm(key,positions,kind);dialog.showModal();document.body.classList.add('ci-modal-open');return
  }
  const remove=e.target.closest('[data-clear-resume]');if(remove&&!busy&&!retrySnapshot){const input=$('#ci-resume',dialog);input.value='';uploadedUrl='';uploadedFile=null;syncResumePicker(input);input.focus();return}
  if(e.target.closest('[data-close-dialog]')&&!busy)dialog.close();
 });
 dialog.addEventListener('click',e=>{if(e.target===dialog&&!busy)dialog.close()});
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 dialog.addEventListener('close',()=>{document.body.classList.remove('ci-modal-open');content.textContent='';uploadedFile=null;uploadedUrl='';retrySnapshot=null;selectedRole=null;selectedKind=null;trigger?.focus({preventScroll:true})});
 dialog.addEventListener('change',e=>{if(e.target.name==='resume'){syncResumePicker(e.target);if(e.target.files?.[0]!==uploadedFile){uploadedUrl='';uploadedFile=null}}});
 dialog.addEventListener('invalid',e=>{if(e.target.name==='resume'){e.preventDefault();syncResumePicker(e.target,true);e.target.focus()}},true);
 dialog.addEventListener('submit',async e=>{
  if(e.target.id!=='ci-application-form')return;e.preventDefault();if(busy||completed)return;
  const form=e.target,out=$('#ci-application-result',dialog);
  out.classList.remove('is-success','is-error');
  if(!isProductionRelease){out.textContent=t('Preview complete. Nothing has been sent or saved.','Preview selesai. Tidak ada data yang dikirim atau disimpan.');out.classList.add('is-success');return}
  const application=retrySnapshot||readCareerApplication(new FormData(form),{job:selectedRole,partnerKind:selectedKind});
  if(!application.success){out.textContent=submitMessage(application.error,selectedKind);out.classList.add('is-error');return}
  out.textContent=t('Submitting your application securely…','Mengirim lamaran secara aman…');lockForm(form,true);
  let result;
  try{result=await submitCareerApplication(application,{submissionId:attemptId,resumeUrl:application.file===uploadedFile?uploadedUrl:'',onUploaded:url=>{uploadedUrl=url;uploadedFile=application.file}})}
  catch{result={success:false,error:'lead-unconfirmed'}}
  if(result.success){
   completed=true;out.textContent=t('Application received. Thank you for your interest in Kapitech.','Lamaran telah diterima. Terima kasih atas minat Anda pada Kapitech.');out.classList.add('is-success');
   form.reset();syncResumePicker($('#ci-resume',dialog));uploadedUrl='';uploadedFile=null;retrySnapshot=null;lockForm(form,false,true);return
  }
  if(result.error==='lead-unconfirmed')retrySnapshot=application;
  out.textContent=submitMessage(result.error,selectedKind);out.classList.add('is-error');lockForm(form,false,!!retrySnapshot);
  if(result.error==='role-closed')void loadRoles();
 });
 $$('[data-lang]').forEach(btn=>btn.addEventListener('click',()=>{positions=isProductionRelease?(cmsRows?normalizeCareerPositions(cmsRows,locale()):[]):careersData[locale()];renderRoles();updateCapability();syncLang()}));
 if(isProductionRelease)void loadRoles();else renderRoles();
}

export const insightSlugs=articleData.map(x=>x.slug);
export const insightTitle=slug=>articleData.find(x=>x.slug===slug)?.title||'Insight';
const articlePath=a=>'/insights/'+a.slug+'/';
const category=a=>a.language==='id'?'Produk & Teknologi':'Product & Technology';
const articleMeta=a=>'<span class="ci-kicker">'+(a.categorySlug==='product-technology'?tr('Product & Technology','Produk & Teknologi'):a.categoryName?esc(a.categoryName):tr('Insight','Insight'))+'</span>'+(a.readingTime?'<span>·</span><span>'+esc(a.readingTime)+' '+tr('min read','menit baca')+'</span>':'');
const coverImage=(a,priority=false)=>image(a.coverImage,a.coverImageAlt||a.title,priority,a.coverImageWidth??1600,a.coverImageHeight??900);
const articleCard=a=>'<a class="ci-article-card" href="'+articlePath(a)+'"><div class="ci-cover">'+coverImage(a)+'<span class="ci-article-index">INSIGHT / '+esc(a.language.toUpperCase())+'</span></div><div class="ci-article-content"><div class="ci-article-meta">'+articleMeta(a)+'</div><h3>'+esc(a.title)+'</h3><p>'+esc(a.excerpt)+'</p><div class="ci-article-foot"><span>'+tr('Read article','Baca artikel')+'</span>'+iconArrow+'</div></div></a>';
const featureCard=a=>'<a class="ci-feature" href="'+articlePath(a)+'"><div class="ci-feature-cover">'+coverImage(a,true)+'</div><div class="ci-feature-text"><span class="ci-kicker">'+tr('FEATURED INSIGHT','INSIGHT UNGGULAN')+'</span><div class="ci-article-meta">'+articleMeta(a)+'</div><h2>'+esc(a.title)+'</h2><p>'+esc(a.excerpt)+'</p><span class="ci-feature-cta">'+tr('Read the insight','Baca insight')+iconArrow+'</span></div></a>';
export function insightsPage(){
 return '<div class="ci-root ci-insights"><section class="ci-hero ci-hero-light"><div class="wrap">'+sectionLabel(tr('INSIGHTS','INSIGHT'),tr('KNOWLEDGE / PERSPECTIVE / PRACTICE','PENGETAHUAN / PERSPEKTIF / PRAKTIK'))+'<div class="ci-hero-grid"><div>'+title('Ideas for better','Gagasan untuk','digital experiences.','pengalaman digital yang lebih baik.')+'<div class="ci-hero-actions">'+pill('Explore the library','#insight-library','Telusuri insight')+'</div></div><div class="ci-hero-side"><p>'+tr('Practical lessons from designing products, solving problems, and building useful digital experiences.','Pelajaran praktis dari proses merancang produk, memecahkan masalah, dan membangun pengalaman digital yang berguna.')+'</p><div class="ci-hero-meta"><div><strong id="ci-insight-total">—</strong><span>'+tr('Published insights','Insight terbit')+'</span></div><div><strong>'+t('EN','ID')+'</strong><span>'+tr('Content language','Bahasa konten')+'</span></div></div></div></div></div></section><section class="ci-library" id="insight-library"><div class="wrap">'+sectionLabel('(01)',tr('EDITORIAL LIBRARY','PUSTAKA EDITORIAL'))+'<div class="ci-library-toolbar"><div class="ci-filter" id="ci-insight-filters" role="group" aria-label="'+esc(t('Category filters','Filter kategori'))+'"></div><label class="ci-search"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input type="search" maxlength="180" id="ci-insight-search" aria-label="'+esc(t('Search insights','Cari insight'))+'" placeholder="'+esc(t('Search insights…','Cari insight…'))+'"></label></div><p id="ci-insight-category-status" class="ci-cms-notice" role="status" hidden></p><div id="ci-articles" aria-live="polite" aria-busy="true">'+tr('Loading insights…','Memuat insight…')+'</div></div></section><section class="ci-contact-cta ci-insight-cta"><div class="wrap">'+sectionLabel('(02)',tr('FROM INSIGHT TO EXECUTION','DARI INSIGHT KE EKSEKUSI'))+'<div class="ci-contact-cta-grid"><h2>'+tr('Find the idea that matters. Then build something that works.','Temukan ide yang relevan. Lalu bangun sesuatu yang bekerja.')+'</h2><div><p>'+tr('If a topic is ready to become a website, product or digital system, we can help translate it into delivery.','Kalau ada topik yang ingin Anda terapkan ke website, produk, atau sistem digital, kami bisa membantu menerjemahkannya menjadi delivery.')+'</p>'+pill('Start a project','/contact/','Mulai proyek')+'</div></div></div></section></div>';
}
export function initInsights(){
 const root=$('.ci-insights');if(!root)return;
 const field=$('#ci-insight-search',root),toolbar=$('#ci-insight-filters',root),container=$('#ci-articles',root);
 let filter='all',q='',page=1,categories=[],categoryStatus='idle',seq=0,categorySeq=0,timer=null,totalLanguage=null;
 const categoryOptions=()=>[['all',t('All insights','Semua insight')],...categories.map(c=>[c.id,c.slug==='product-technology'?t('Product & Technology','Produk & Teknologi'):c.name])];
 function drawFilters(){toolbar.innerHTML=categoryOptions().map(([key,name])=>'<button type="button" data-insight-filter="'+esc(key)+'" aria-pressed="'+String(filter===key)+'">'+esc(name)+'</button>').join('');toolbar.setAttribute('aria-label',t('Category filters','Filter kategori'));const status=$('#ci-insight-category-status',root);status.textContent=categoryStatus==='error'?t('Categories could not be loaded. Articles remain available.','Kategori belum dapat dimuat. Artikel tetap tersedia.'):'';status.hidden=!status.textContent}
 function drawResults(articles,total,totalPages,current){
  const featured=page===1&&!q&&filter==='all'?articles.find(a=>a.isFeatured):null,rest=featured?articles.filter(a=>a!==featured):articles;
  container.setAttribute('aria-busy','false');
  const resultHeading=q||filter!=='all'?t('Results','Hasil'):t('Latest insights','Insight terbaru');
  const pagination=totalPages>1?'<nav class="ci-insight-pagination" aria-label="'+esc(t('Article pages','Halaman artikel'))+'"><button type="button" class="ci-button" data-insight-page="'+(current-1)+'" '+(current<=1?'disabled':'')+'>'+tr('Previous','Sebelumnya')+'</button><span aria-live="polite">'+tr('Page','Halaman')+' '+current+' / '+totalPages+'</span><button type="button" class="ci-button" data-insight-page="'+(current+1)+'" '+(current>=totalPages?'disabled':'')+'>'+tr('Next','Selanjutnya')+'</button></nav>':'';
  container.innerHTML=(featured?featureCard(featured):'')+'<div class="ci-results-head"><h2 tabindex="-1">'+resultHeading+'</h2><span class="ci-kicker">'+pad(total)+' '+t('ARTICLES','ARTIKEL')+'</span></div>'+(rest.length?'<div class="ci-article-grid">'+rest.map(articleCard).join('')+'</div>':'<div class="ci-empty"><p>'+t(featured?'No additional articles on this page.':'No published insights match your selection.',featured?'Tidak ada artikel tambahan pada halaman ini.':'Tidak ada insight terbit yang cocok dengan pilihan Anda.')+'</p>'+((q||filter!=='all')?'<button class="ci-button" type="button" data-clear-search>'+tr('Reset filters','Atur ulang filter')+iconArrow+'</button>':'')+'</div>')+pagination;
  syncLang();
 }
 async function loadProduction(focus=false){
  const uid=++seq,lang=locale();container.setAttribute('aria-busy','true');container.innerHTML='<div class="ci-empty"><p>'+t('Loading published insights…','Memuat insight terbit…')+'</p></div>';
  const r=await getPublishedInsights({language:lang,categoryId:filter==='all'?'':filter,search:q,page,pageSize:9});
  if(uid!==seq)return;
  if(!r.success){container.setAttribute('aria-busy','false');container.innerHTML='<div class="ci-empty"><p>'+t('Published insights could not be verified. Please try again.','Insight terbit belum dapat diverifikasi. Silakan coba lagi.')+'</p><button class="ci-button" type="button" data-reload-insights>'+tr('Try again','Coba lagi')+iconArrow+'</button></div>';syncLang();return}
  if(filter==='all'&&!q)totalLanguage=r.total;
  $('#ci-insight-total',root).textContent=totalLanguage===null?'—':pad(totalLanguage);
  if(page>r.totalPages){page=r.totalPages;void loadProduction(focus);return}
  page=r.page;drawResults(r.items,r.total,r.totalPages,r.page);
  if(focus){const el=$('.ci-results-head h2',root);el?.focus({preventScroll:true});el?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
 }
 function drawPreview(){
  const lang=locale(),articles=articleData.filter(x=>x.language===lang);
  const filtered=articles.filter(a=>(filter==='all'||a.categorySlug===filter)&&(!q||[a.title,a.excerpt,...a.tags.map(x=>x.name)].join(' ').toLowerCase().includes(q.toLowerCase())));
  $('#ci-insight-total',root).textContent=pad(articles.length);drawResults(filtered,filtered.length,1,1);
 }
 function refresh(focus=false){if(isProductionRelease)void loadProduction(focus);else drawPreview()}
 async function updateCategories(){
  if(!isProductionRelease){categories=[{id:'product-technology',slug:'product-technology',name:t('Product & Technology','Produk & Teknologi')}];drawFilters();return}
  const uid=++categorySeq;categories=[];categoryStatus='loading';drawFilters();
  const r=await getInsightCategories(locale());if(uid!==categorySeq)return;categories=r.success?r.categories:[];categoryStatus=r.success?'ready':'error';drawFilters();
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-insight-filter]');if(b){filter=b.dataset.insightFilter;page=1;drawFilters();refresh();return}
  const p=e.target.closest('[data-insight-page]');if(p&&!p.disabled){const next=Number(p.dataset.insightPage);if(Number.isSafeInteger(next)&&next>0){page=next;refresh(true)}return}
  if(e.target.closest('[data-clear-search]')){field.value='';q='';filter='all';page=1;drawFilters();refresh();field.focus();return}
  if(e.target.closest('[data-reload-insights]')){void updateCategories();refresh()}
 });
 field.addEventListener('input',()=>{q=field.value.trim().slice(0,180);page=1;clearTimeout(timer);if(isProductionRelease){++seq;container.setAttribute('aria-busy','true');container.innerHTML='<div class="ci-empty"><p>'+t('Searching published insights…','Mencari insight terbit…')+'</p></div>';timer=setTimeout(()=>refresh(),250)}else refresh()});
 $$('[data-lang]').forEach(btn=>btn.addEventListener('click',()=>{clearTimeout(timer);filter='all';page=1;totalLanguage=null;$('#ci-insight-total',root).textContent='—';const langLabel=$('.ci-hero-meta>div:nth-child(2) strong',root);if(langLabel)langLabel.textContent=locale().toUpperCase();field.placeholder=t('Search insights…','Cari insight…');field.setAttribute('aria-label',t('Search insights','Cari insight'));void updateCategories();refresh();syncLang()}));
 void updateCategories();refresh();
}

const strongText=x=>esc(x).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
function linkHref(raw){
 try{
  const url=new URL(raw,'https://kapitech.id');
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password)return null;
  if(['kapitech.id','www.kapitech.id'].includes(url.hostname)){
   const path=url.pathname.replace(/\/$/,'');
   if(path==='/contact')return '/contact/';
   if(path.startsWith('/solutions/'))return '/services/';
   if(path==='/about'||path==='/studio')return '/agency/';
   if(['','/work','/services','/agency','/careers','/insights'].includes(path)||(path.startsWith('/insights/')&&validInsightSlug(path.slice('/insights/'.length))))return (path||'')+'/'+url.search+url.hash;
  }
  return url.href;
 }catch{return null}
}
function rich(x){
 const source=String(x??''), pattern=/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g;let out='',last=0;
 for(const m of source.matchAll(pattern)){
  out+=strongText(source.slice(last,m.index));const href=linkHref(m[2]);
  out+=href?'<a class="ci-reading-link" href="'+esc(href)+'"'+(href.startsWith('/')?'':' target="_blank" rel="noopener noreferrer"')+'>'+strongText(m[1])+'</a>':strongText(m[1]);last=m.index+m[0].length;
 }
 return out+strongText(source.slice(last));
}
const copyIcon='<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a4 4 0 0 0 5.7 0l4-4a4 4 0 0 0-5.7-5.7l-2.3 2.3"/><path d="M14 11a4 4 0 0 0-5.7 0l-4 4a4 4 0 0 0 5.7 5.7l2.3-2.3"/></svg>';
const canonical=a=>'https://kapitech.id/insights/'+a.slug;
function shareCard(a){
 const url=encodeURIComponent(canonical(a));
 return '<section class="ci-share" aria-label="'+esc(t('Share article','Bagikan artikel'))+'" data-share-url="'+esc(canonical(a))+'" data-share-title="'+esc(a.title)+'"><span class="ci-kicker">'+tr('SHARE THIS ARTICLE','BAGIKAN ARTIKEL INI')+'</span><div class="ci-share-actions"><a class="ci-share-button" href="https://www.facebook.com/sharer/sharer.php?u='+url+'" target="_blank" rel="noopener noreferrer" title="Facebook" aria-label="Facebook">'+socialIcons.Facebook+'</a><button class="ci-share-button" type="button" data-share-instagram title="Instagram · copy link" aria-label="Share to Instagram using device sharing or copy link">'+socialIcons.Instagram+'</button><a class="ci-share-button" href="https://www.linkedin.com/sharing/share-offsite/?url='+url+'" target="_blank" rel="noopener noreferrer" title="LinkedIn" aria-label="LinkedIn">'+socialIcons.LinkedIn+'</a><button class="ci-share-button" type="button" data-share-copy title="Copy article link" aria-label="'+esc(t('Copy article link','Salin tautan artikel'))+'">'+copyIcon+'</button></div><p class="ci-share-hint">'+tr('Share the published article. Instagram uses your device’s share menu or a copied link.','Bagikan artikel yang sudah terbit. Instagram menggunakan menu berbagi perangkat atau tautan yang disalin.')+'</p><p class="ci-share-status" role="status" aria-live="polite"></p><input class="ci-share-fallback" type="text" readonly hidden aria-label="'+esc(t('Published article link','Tautan artikel terbit'))+'" value="'+esc(canonical(a))+'"></section>';
}
const graphicExpandIcon='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4H4v4m12-4h4v4m0 8v4h-4M4 16v4h4"/></svg>';
const graphicCloseIcon='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>';
function graphicDialog(){
 return '<dialog class="ci-graphic-dialog" id="ci-graphic-dialog" aria-labelledby="ci-graphic-title" aria-describedby="ci-graphic-caption"><div class="ci-graphic-shell"><header class="ci-graphic-header"><div class="ci-graphic-heading"><span id="ci-graphic-counter" class="ci-kicker"></span><h2 id="ci-graphic-title">'+tr('Article graphic','Grafik artikel')+'</h2></div><div class="ci-graphic-controls"><div class="ci-graphic-view-switch" role="group" aria-label="'+esc(t('Graphic display size','Ukuran tampilan grafik'))+'"><button type="button" data-graphic-fit aria-pressed="true" title="'+esc(t('Fit graphic in window','Sesuaikan grafik dengan jendela'))+'">'+tr('Fit','Pas')+'</button><button type="button" data-graphic-actual aria-pressed="false" title="'+esc(t('Show graphic at actual size','Tampilkan ukuran asli grafik'))+'">100%</button></div><button type="button" class="ci-graphic-close" data-graphic-close aria-label="'+esc(t('Close graphic','Tutup grafik'))+'" autofocus>'+graphicCloseIcon+'</button></div></header><div class="ci-graphic-stage" tabindex="0" aria-label="'+esc(t('Graphic viewer; scroll to pan at actual size','Penampil grafik; geser saat ukuran asli'))+'"><img id="ci-graphic-image" alt="" decoding="async"><p id="ci-graphic-error" role="status" hidden></p></div><footer class="ci-graphic-foot"><p id="ci-graphic-caption"></p><span class="ci-graphic-hint" hidden>'+tr('Scroll to pan · Fit to return','Geser untuk melihat · Pas untuk kembali')+'</span></footer></div></dialog>';
}
function initGraphicDialog(root){
 const dialog=$('#ci-graphic-dialog',root);if(!dialog)return;
 const stage=$('.ci-graphic-stage',dialog), pic=$('#ci-graphic-image',dialog),error=$('#ci-graphic-error',dialog),caption=$('#ci-graphic-caption',dialog),counter=$('#ci-graphic-counter',dialog),fit=$('[data-graphic-fit]',dialog),actual=$('[data-graphic-actual]',dialog),close=$('[data-graphic-close]',dialog),hint=$('.ci-graphic-hint',dialog);
 const triggers=$$('[data-open-graphic]',root);
 $$('[data-lang]').forEach(button=>button.addEventListener('click',()=>{
  close.setAttribute('aria-label',t('Close graphic','Tutup grafik'));
  stage.setAttribute('aria-label',t('Graphic viewer; scroll to pan at actual size','Penampil grafik; geser saat ukuran asli'));
  fit.title=t('Fit graphic in window','Sesuaikan grafik dengan jendela');
  actual.title=t('Show graphic at actual size','Tampilkan ukuran asli grafik');
  $('.ci-graphic-view-switch',dialog).setAttribute('aria-label',t('Graphic display size','Ukuran tampilan grafik'));
 }));
 let origin=null, position={x:0,y:0}, pointerOnBackdrop=false;
 function setSize(full=false){
  stage.classList.toggle('is-actual',full);fit.setAttribute('aria-pressed',String(!full));actual.setAttribute('aria-pressed',String(full));hint.hidden=!full;stage.scrollTop=0;stage.scrollLeft=0;
 }
 function show(button){
  const figure=button.closest('.ci-reading-figure'),source=$('img',figure);if(!source)return;
  origin=button;position={x:window.scrollX,y:window.scrollY};setSize(false);
  pic.hidden=false;error.hidden=true;error.textContent='';
  caption.textContent=$('figcaption>span',figure)?.textContent||source.alt;
  counter.textContent=t('GRAPHIC','GRAFIK')+' '+pad(triggers.indexOf(button)+1)+' / '+pad(triggers.length);
  pic.alt=source.alt||t('Article graphic','Grafik artikel');
  pic.style.setProperty('--ci-graphic-native-width',Math.max(source.naturalWidth||0,Number(source.getAttribute('width'))||1600)+'px');
  pic.src=source.getAttribute('src');
  document.documentElement.classList.add('ci-graphic-open');dialog.showModal();close.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{const button=e.target.closest('[data-open-graphic]');if(button){show(button);return}if(e.target.closest('[data-graphic-close]'))dialog.close();else if(e.target.closest('[data-graphic-fit]'))setSize(false);else if(e.target.closest('[data-graphic-actual]'))setSize(true)});
 pic.addEventListener('load',()=>{pic.style.setProperty('--ci-graphic-native-width',Math.max(pic.naturalWidth||0,parseInt(pic.style.getPropertyValue('--ci-graphic-native-width'),10)||1600)+'px')});
 pic.addEventListener('error',()=>{if(!dialog.open)return;pic.hidden=true;error.hidden=false;error.textContent=t('This graphic could not be loaded. Close the viewer and try again.','Grafik tidak dapat dimuat. Tutup penampil dan coba lagi.')});
 dialog.addEventListener('pointerdown',e=>{pointerOnBackdrop=e.target===dialog});
 dialog.addEventListener('click',e=>{if(pointerOnBackdrop&&e.target===dialog)dialog.close();pointerOnBackdrop=false});
 dialog.addEventListener('close',()=>{document.documentElement.classList.remove('ci-graphic-open');setSize(false);pic.removeAttribute('src');pic.alt='';caption.textContent='';origin?.focus({preventScroll:true});if(window.scrollY!==position.y||window.scrollX!==position.x)window.scrollTo({left:position.x,top:position.y,behavior:'instant'});origin=null});
}
export function initInsightDetail(){
 const root=$('.ci-insight-detail');if(!root)return;
 initGraphicDialog(root);
 const toc=$('.ci-toc',root), tocNav=toc&&$('nav',toc);
 if(tocNav){
  const toggle=document.createElement('button');toggle.type='button';toggle.className='ci-toc-toggle';
  tocNav.id='ci-article-contents';toggle.setAttribute('aria-controls',tocNav.id);toggle.setAttribute('aria-expanded','false');
  toggle.innerHTML=tr('In this article','Dalam artikel ini')+chevron;toc.insertBefore(toggle,tocNav);
  toggle.addEventListener('click',()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true')));
 }
 if(isProductionRelease)$$('[data-lang]').forEach(button=>button.addEventListener('click',()=>{const a=root.dataset.articleAlternateSlug;if(a&&button.dataset.lang===root.dataset.articleAlternateLanguage&&validInsightSlug(a))location.assign('/insights/'+a+'/')}));
 const share=$('.ci-share',root);
 if(share){
  const url=share.dataset.shareUrl, article=share.dataset.shareTitle, status=$('.ci-share-status',share),fallback=$('.ci-share-fallback',share),copy=$('[data-share-copy]',share),instagram=$('[data-share-instagram]',share);
  const translateShare=()=>{copy.title=t('Copy article link','Salin tautan artikel');copy.setAttribute('aria-label',copy.title);instagram.title=t('Instagram · share or copy link','Instagram · bagikan atau salin tautan');instagram.setAttribute('aria-label',t('Share to Instagram using device sharing or copy link','Bagikan ke Instagram melalui menu perangkat atau salin tautan'));fallback.setAttribute('aria-label',t('Published article link','Tautan artikel terbit'));share.setAttribute('aria-label',t('Share article','Bagikan artikel'));};
  async function copyLink(instagram=false){
   try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(url);fallback.hidden=true;status.textContent=instagram?t('Link copied. Paste it into an Instagram message.','Tautan disalin. Tempelkan ke pesan Instagram.'):t('Article link copied.','Tautan artikel disalin.');}
   catch{fallback.hidden=false;fallback.focus();fallback.select();status.textContent=t('Select and copy the published link.','Pilih dan salin tautan artikel terbit.');}
  }
  copy.addEventListener('click',()=>copyLink());
  instagram.addEventListener('click',async()=>{if(navigator.share){try{await navigator.share({title:article,url});return}catch(e){if(e.name==='AbortError')return;}}await copyLink(true)});
  $$('[data-lang]').forEach(b=>b.addEventListener('click',()=>{translateShare();status.textContent='';syncLang()}));
  translateShare();
 }
 syncLang();
}
const listBlock=(arr,ordered=false)=>'<'+(ordered?'ol':'ul')+'>'+arr.map(x=>'<li>'+rich(x)+'</li>').join('')+'</'+(ordered?'ol':'ul')+'>';
function blockHTML(b,i,language){
 const txt=b.text||'';
 switch(b.type){
 case 'heading':{const tag=b.level===2?'h2':'h3';return '<'+tag+' id="ci-heading-'+i+'">'+rich(txt)+'</'+tag+'>';}
 case 'paragraph':return '<p>'+rich(txt)+'</p>';
 case 'list':return listBlock(b.items||[],b.ordered);
 case 'quote':return '<blockquote>'+rich(txt)+(b.attribution?'<cite>'+esc(b.attribution)+'</cite>':'')+'</blockquote>';
 case 'callout':return '<aside class="ci-reading-callout"><strong>'+rich(b.title||'')+'</strong><p>'+rich(txt)+'</p></aside>';
 case 'checklist':return '<aside class="ci-reading-callout"><strong>'+rich(b.title||'')+'</strong>'+listBlock(b.items||[])+'</aside>';
 case 'table':return '<div class="ci-table-scroll" tabindex="0"><table>'+(b.caption?'<caption>'+esc(b.caption)+'</caption>':'')+'<thead><tr>'+(b.headers||[]).map(x=>'<th scope="col">'+rich(x)+'</th>').join('')+'</tr></thead><tbody>'+(b.rows||[]).map(row=>'<tr>'+row.map(x=>'<td>'+rich(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 case 'image':return '<figure class="ci-reading-figure"><div class="ci-figure-viewport">'+image(b.url,b.alt||'',false,b.width??0,b.height??0)+'</div><figcaption><span>'+esc(b.caption||b.alt||'')+'</span><button type="button" class="ci-figure-expand" data-open-graphic aria-haspopup="dialog" aria-controls="ci-graphic-dialog">'+tr('View full graphic','Buka grafik penuh')+graphicExpandIcon+'</button></figcaption></figure>';
 case 'code':return '<pre class="ci-reading-code"><code>'+esc(b.code)+'</code></pre>';
 case 'link':{const url=linkHref(b.url);return url?'<p><a class="ci-reading-link" href="'+esc(url)+'"'+(url.startsWith('/')?'':' target="_blank" rel="noopener noreferrer"')+'>'+esc(b.label)+'</a></p>':''}
 case 'divider':return '<hr class="ci-reading-divider">';
 case 'promo':{const url=b.ctaUrl?linkHref(b.ctaUrl):null;return '<aside class="ci-reading-promo"><span class="ci-kicker">'+esc(b.eyebrow||'')+'</span><h3>'+rich(b.title||'')+'</h3><p>'+rich(b.description||'')+'</p>'+(url?pill(b.ctaLabel||(language==='id'?'Lihat layanan':'Explore services'),url,b.ctaLabel||'Lihat layanan'):'')+'</aside>';}

 default:return '';
 }
}
export function insightDetailPage(slug,source=null,relatedSource=null){
 const a=source||(!isProductionRelease?articleData.find(x=>x.slug===slug):null);if(!a)return '<section class="ci-root ci-contact-cta"><div class="wrap"><h1>Insight not found.</h1>'+pill('All insights','/insights/','Semua insight')+'</div></section>';
 const isID=a.language==='id';
 const l=(en,id)=>isID?id:en;
 const other=source?(a.alternateLanguages||[]).find(x=>x.language!==a.language):articleData.find(x=>x.isFeatured&&a.isFeatured&&x.language!==a.language);
 const related=relatedSource||(!isProductionRelease?articleData.filter(x=>x.slug!==a.slug&&x.language===a.language).slice(0,3):[]);
 return '<div class="ci-root ci-insight-detail" data-article-language="'+esc(a.language)+'"'+(other?' data-article-alternate-language="'+esc(other.language)+'" data-article-alternate-slug="'+esc(other.slug)+'"':'')+'><section class="ci-detail-hero"><div class="wrap">'+sectionLabel('<a href="/insights/" class="ci-back">'+tr('← ALL INSIGHTS','← SEMUA INSIGHT')+'</a>','INSIGHT / '+a.language.toUpperCase())+'<div class="ci-article-meta">'+articleMeta(a)+'</div><h1>'+esc(a.title)+'</h1><p class="ci-detail-excerpt">'+esc(a.excerpt)+'</p><div class="ci-detail-author"><div><span class="ci-kicker">'+tr('AUTHOR','PENULIS')+'</span><p>'+esc(a.authorName||(!isProductionRelease?'Kapitech Editorial Team':'Kapitech'))+'</p></div>'+(other?'<a class="ci-button" href="'+articlePath(other)+'">'+l('Baca Bahasa Indonesia','Read in English')+iconArrow+'</a>':'<span class="ci-content-language">'+(isID?tr('Indonesian article','Artikel Bahasa Indonesia'):tr('English article','Artikel Bahasa Inggris'))+'</span>')+'</div><div class="ci-detail-cover">'+coverImage(a,true)+'</div></div></section><section class="ci-reading"><div class="wrap ci-reading-grid"><div class="ci-sidebar"><aside class="ci-toc"><span class="ci-kicker">'+tr('IN THIS ARTICLE','DALAM ARTIKEL INI')+'</span><nav aria-label="'+l('Article contents','Isi artikel')+'">'+a.content.map((b,i)=>b.type==='heading'&&b.level===2?'<a href="#ci-heading-'+i+'">'+esc(b.text)+'</a>':'').join('')+'</nav></aside>'+shareCard(a)+'</div><article class="ci-reading-main" lang="'+a.language+'">'+(a.keyTakeaways?.length?'<aside class="ci-reading-callout ci-takeaways"><strong>'+tr('Key takeaways','Poin utama')+'</strong>'+listBlock(a.keyTakeaways)+'</aside>':'')+a.content.map((b,i)=>blockHTML(b,i,a.language)).join('')+(a.faq?.length?'<div class="ci-reading-faq"><h2>'+tr('Frequently asked questions','Pertanyaan umum')+'</h2>'+a.faq.map(x=>'<details name="ci-article-faq"><summary><span>'+rich(x[0])+'</span><span class="ci-faq-chevron">'+chevron+'</span></summary><div class="ci-faq-answer"><p>'+rich(x[1])+'</p></div></details>').join('')+'</div>':'')+'</article></div></section>'+(related.length?'<section class="ci-related"><div class="wrap"><div class="ci-results-head"><h2>'+tr('More insights','Insight lainnya')+'</h2>'+pill('All insights','/insights/','Semua insight','outline')+'</div><div class="ci-article-grid">'+related.map(articleCard).join('')+'</div></div></section>':'')+graphicDialog()+'</div>';
}

// For a production deep link, resolve from the live publication endpoint before
// exposing any article. A missing, unpublished or invalid record never falls back.
export async function resolveInsightDetail(slug){
 if(!validInsightSlug(slug))return {content:insightUnavailable('not-found'),name:'Insight not found',found:false};
 if(!isProductionRelease){const a=articleData.find(x=>x.slug===slug);return a?{content:insightDetailPage(slug),name:a.title,found:true}:{content:insightUnavailable('not-found'),name:'Insight not found',found:false}}
 const r=await getPublishedInsight(slug);
 if(!r.success)return {content:insightUnavailable(r.error),name:r.error==='not-found'?'Insight not found':'Insight unavailable',found:false};
 const a=r.article;let related=a.relatedInsights||[];
 if(!related.length){const relatedRes=await getPublishedInsights({language:a.language,categoryId:a.categoryId,page:1,pageSize:9});if(relatedRes.success)related=relatedRes.items.filter(x=>x.slug!==a.slug).slice(0,3)}
 return {content:insightDetailPage(slug,a,related),name:a.title,found:true,article:a,meta:{title:a.seoTitle||a.title,description:a.seoDescription||a.excerpt,canonical:a.canonicalUrl,language:a.language,ogImage:a.coverImage,alternateLanguages:a.alternateLanguages,publishedAt:a.publishedAt,updatedAt:a.updatedAt}};
}
function insightUnavailable(error){
 const missing=error==='not-found';
 return '<section class="ci-root ci-contact-cta ci-detail-unavailable"><div class="wrap">'+sectionLabel(missing?'404':'INSIGHTS',tr('EDITORIAL LIBRARY','PUSTAKA EDITORIAL'))+'<div class="ci-section-head"><h1 class="ci-unavailable-title">'+ (missing?tr('Insight not found.','Insight tidak ditemukan.'):tr('Insight unavailable.','Insight belum tersedia.'))+'</h1><p>'+(missing?tr('This article is no longer available or has not been published.','Artikel ini tidak lagi tersedia atau belum diterbitkan.'):tr('The published article could not be verified. Please try again later.','Artikel terbit belum dapat diverifikasi. Silakan coba lagi nanti.'))+'</p></div>'+(missing?'':'<button class="primary" type="button" data-cms-retry>'+tr('Try again','Coba lagi')+'<span class="arrow" aria-hidden="true">→</span></button> ')+pill('All insights','/insights/','Semua insight','outline')+'</div></section>';
}
