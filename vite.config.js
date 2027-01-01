import {defineConfig} from 'vite';
export default defineConfig({
 server:{proxy:{'/__cms-read':{
  target:'https://ams.kapitech.id',changeOrigin:true,
  rewrite:path=>path.replace(/^\/__cms-read/,'/api'),
  bypass:(req,res)=>{
   if(req.method!=='GET'&&req.method!=='HEAD'){res.statusCode=405;res.end('Method Not Allowed');return false}
   if(!/^\/__cms-read\/cms\/(public-settings|projects|services|testimonials|careers|insights(?:\/[a-z0-9-]{1,160})?|insight-categories)(?:\?[^#]*)?$/i.test(req.url||'')){res.statusCode=404;res.end('Not found');return false}
  }
 }}}
});
