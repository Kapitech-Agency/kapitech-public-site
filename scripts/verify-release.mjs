import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
for(const dir of ['src','scripts'])for(const e of fs.readdirSync(dir))if(/\.(?:m?js)$/.test(e))assert.equal(spawnSync(process.execPath,['--check',path.join(dir,e)],{stdio:'inherit'}).status,0,e);
if(process.argv.includes('--source')){console.log('Source syntax OK');process.exit(0)}
await import('./test-public-contracts.mjs');
const m=JSON.parse(fs.readFileSync('dist/.kapitech-route-manifest.json','utf8'));assert.equal(m.production,true);assert.equal(m.canonicalOrigin,'https://kapitech.id');
for(const [route,meta] of Object.entries(m.routes)){
 const html=fs.readFileSync(path.join('dist',meta.entry),'utf8');assert(html.includes('<title>'),route);
 assert.equal([...html.matchAll(/<h1(?:\s[^>]*)?>/gi)].length,1,route+' must have one server-readable H1');
 assert(html.includes('data-kapitech-html-fallback'),route+' missing semantic fallback');
 for(const target of ['/about','/contact','/terms'])assert(html.includes('href="'+target+'"'),route+' missing public navigation '+target);
 if(meta.markdown){
  assert(meta.indexable,route+' Markdown must be published/indexable');
  const markdown=fs.readFileSync(path.join('dist',meta.markdown),'utf8');
  assert(/^# .+/m.test(markdown),route+' Markdown missing heading');
  assert(html.includes('type="text/markdown"'),route+' alternate missing');
 }else assert(!html.includes('type="text/markdown"'),route+' nonpublic variant unexpectedly advertised');
 if(meta.indexable){assert(html.includes('rel="canonical"'),route);assert(!/name="robots" content="noindex/.test(html),route)}
 for(const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g))assert(fs.existsSync('dist'+match[1]),match[1]);
}
const apache=fs.readFileSync('dist/.htaccess','utf8');
const policy=apache.match(/Header always set Content-Security-Policy "([^"]+)"/)?.[1];
assert(policy&&policy.includes("object-src 'none'")&&policy.includes("connect-src 'self' https://ams.kapitech.id"));
assert(!/script-src[^;]*unsafe-inline/.test(policy),'unsafe inline scripts are not permitted');
assert(apache.includes('RewriteCond %{HTTP_HOST} ^www\\.kapitech\\.id$ [NC]'));
for(const entry of [...Object.values(m.routes).map(x=>x.entry),'404.html',m.dynamicFallback]){
 const markup=fs.readFileSync(path.join('dist',entry),'utf8');
 for(const [,attrs,body] of markup.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  if(/\bsrc\s*=/.test(attrs)||!body.trim())continue;
  const type=attrs.match(/\btype\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
  if(type&&!['module','text/javascript','application/javascript'].includes(type))continue;
  assert(policy.includes("'sha256-"+createHash('sha256').update(body).digest('base64')+"'"),entry+' CSP hash');
 }
}
assert(!fs.readFileSync('dist/robots.txt','utf8').includes('Disallow: /\n'));assert(fs.existsSync('dist/.htaccess'));assert(fs.existsSync('dist/kapitech-deployment-health.txt'));assert(fs.existsSync('dist/.well-known/security.txt'));
const llms=fs.readFileSync('dist/llms.txt','utf8');assert(llms.startsWith('# Kapitech Agency'));assert(llms.includes('https://kapitech.id/services'));assert(llms.includes('https://kapitech.id/ai-instructions'));assert(fs.readFileSync('dist/robots.txt','utf8').includes('Content-Signal: search=yes, ai-train=no'));
console.log('Release verified:',Object.keys(m.routes).length,'routes;',Object.keys(m.redirects).length,'redirects');
