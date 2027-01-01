import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
for(const dir of ['src','scripts'])for(const e of fs.readdirSync(dir))if(/\.(?:m?js)$/.test(e))assert.equal(spawnSync(process.execPath,['--check',path.join(dir,e)],{stdio:'inherit'}).status,0,e);
if(process.argv.includes('--source')){console.log('Source syntax OK');process.exit(0)}
const m=JSON.parse(fs.readFileSync('dist/.kapitech-route-manifest.json','utf8'));assert.equal(m.production,true);assert.equal(m.canonicalOrigin,'https://kapitech.id');
for(const [route,meta] of Object.entries(m.routes)){
 const html=fs.readFileSync(path.join('dist',meta.entry),'utf8');assert(html.includes('<title>'),route);
 if(meta.indexable){assert(html.includes('rel="canonical"'),route);assert(!/name="robots" content="noindex/.test(html),route)}
 for(const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g))assert(fs.existsSync('dist'+match[1]),match[1]);
}
assert(!fs.readFileSync('dist/robots.txt','utf8').includes('Disallow: /\n'));assert(fs.existsSync('dist/.htaccess'));assert(fs.existsSync('dist/kapitech-deployment-health.txt'));assert(fs.existsSync('dist/.well-known/security.txt'));
console.log('Release verified:',Object.keys(m.routes).length,'routes;',Object.keys(m.redirects).length,'redirects');
