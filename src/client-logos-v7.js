import {tr,esc} from './shared.js';
import './client-logos-v7.css';

// All eight original marks were extracted from page 31 ("Our Clients") of the
// Kapitech-owned Company Portfolio PDF supplied for this redesign. The source
// lists these organizations as clients. Marks are not re-created or typeset.
const clients=[
 ['Pertamina','pertamina',340,93],
 ['Bank BTN','bank-btn',353,92],
 ['Navees Gold','navees',244,86],
 ['BKKBN','bkkbn',201,90],
 ['Kompas.com','kompas',305,65],
 ['MarkPlus Institute','markplus-institute',237,80],
 ['Infinix','infinix',224,88],
 ['Smart Change','smart-change',205,70]
];
export function clientLogosSection(){
 return '<section class="client-logos-v7" id="clients" aria-labelledby="client-logos-title"><div class="wrap"><div class="section-kicker"><span>'+tr('COLLABORATIONS','KOLABORASI')+'</span><span>'+tr('OUR CLIENTS','KLIEN KAMI')+'</span></div><div class="client-logos-intro"><h2 id="client-logos-title">'+tr('Good work,','Karya yang baik,')+'<br>'+tr('built together.','dibangun bersama.')+'</h2><p>'+tr('A selection of brands and organizations we’ve worked with, across creative and technology.','Beberapa merek dan organisasi yang pernah bekerja bersama kami, di bidang kreatif dan teknologi.')+'</p></div><ul class="client-logo-grid" aria-label="Kapitech clients">'+clients.map(([name,file,w,h])=>'<li class="client-logo-cell"><img src="/brand/clients/'+file+'.webp" alt="'+esc(name)+'" width="'+w+'" height="'+h+'" loading="lazy" decoding="async"></li>').join('')+'</ul><div class="client-logo-note section-code">'+tr('SELECTED CLIENTS FROM THE KAPITECH PORTFOLIO','KLIEN PILIHAN DARI PORTOFOLIO KAPITECH')+'</div></div></section>';
}
