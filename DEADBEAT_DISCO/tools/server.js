import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const result=spawnSync(process.execPath,[resolve(root,'tools/extract-assets.js')],{stdio:'inherit'}); if(result.status!==0) process.exit(result.status||1);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.jpeg':'image/jpeg'};
createServer(async(req,res)=>{try{let path=decodeURIComponent(new URL(req.url,'http://local').pathname); if(path==='/') path='/index.html'; const file=path==='/legacy'?resolve(root,'../index.html'):resolve(root,'.'+path); if(path!=='/legacy'&&file!==root&&!file.startsWith(root+sep)) throw Error('outside root'); if(!(await stat(file)).isFile()) throw Error('not file'); res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});res.end(await readFile(file))}catch{res.writeHead(404);res.end('Not found')}}).listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log(`DEADBEAT DISCO: http://localhost:${process.env.PORT||3000}`));
