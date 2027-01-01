import {spawnSync} from 'node:child_process';
const env={...process.env,VITE_KAPITECH_RELEASE_MODE:'production',VITE_KAPITECH_MOCK_WRITES:'false',VITE_KAPITECH_CMS_BASE_URL:''};
for(const [bin,args] of [[process.execPath,['node_modules/vite/bin/vite.js','build']],[process.execPath,['scripts/build-pages.mjs']],[process.execPath,['scripts/verify-release.mjs']]]){
 const r=spawnSync(bin,args,{stdio:'inherit',env});if(r.status!==0)process.exit(r.status||1);
}
