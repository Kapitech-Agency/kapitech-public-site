import {spawn} from 'node:child_process';
const child=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','0.0.0.0','--port',process.env.PORT||'4173'],{stdio:'inherit'});
child.on('exit',code=>process.exit(code||0));
