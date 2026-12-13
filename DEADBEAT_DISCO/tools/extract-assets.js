// Extract the explicitly indexed image references, without executing the source HTML.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const source=readFileSync(resolve(root,'../index.html'),'utf8');
const images=new Map();
for(const m of source.matchAll(/window\.__DD_IMAGES_R1\[(\d+)\]\s*=\s*\[\s*"(data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+)"/g)) images.set(+m[1],m[2]);
const portable=new Map();
const block=source.match(/window\.__DD_PORTABLE_MAP=\{([\s\S]*?)\};/);
if(!block) throw Error('Mapa de recursos portable no encontrado');
for(const m of block[1].matchAll(/"([^"]+)":window\.__DD_IMAGES_R1\[(\d+)\]/g)) portable.set(m[1],+m[2]);
const ids=['floor_00_limbo_marble','floor_01_lust_dancefloor','wall_panel_gothic_niche','wall_panel_neon_crown','wall_pillar_obsidian','player_idle_00','player_walk_00','player_walk_01','npc_bartender_hub'];
const manifest={source:'../index.html',assets:{}}; mkdirSync(resolve(root,'assets/extracted'),{recursive:true});
for(const id of ids){
 const escaped=id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const m=source.match(new RegExp('"'+escaped+'":\\{"id":"'+escaped+'"[\\s\\S]*?"src":(window\\.__DD_IMAGES_R1\\[(\\d+)\\]|window\\.__DD_PORTABLE_MAP\\["([^"]+)"\\])'));
 if(!m){console.warn('Sin entrada de manifiesto:',id);continue}
 const index=m[2]!==undefined?+m[2]:portable.get(m[3]); const uri=images.get(index);
 if(!uri){console.warn('Sin imagen para:',id,index);continue}
 const [,type,data]=uri.match(/^data:image\/(png|jpeg|webp);base64,(.*)$/); const path=`assets/extracted/${id}.${type}`;
 writeFileSync(resolve(root,path),Buffer.from(data,'base64')); manifest.assets[id]={path,index,sourceReference:m[1],availability:id.startsWith('floor_')?'transparent-placeholder':'embedded-image'};
}
// d.atlas.src in dd-engine-v88 references indexed image 550. It includes the
// reconstructed pixel atlas used by that build, including non-transparent floor tiles.
{
 const index=550, uri=images.get(index); if(!uri)throw Error('Atlas pixel 550 ausente');
 const [,type,data]=uri.match(/^data:image\/(png|jpeg|webp);base64,(.*)$/);const path=`assets/extracted/atlas_pixel_v5.${type}`;
 writeFileSync(resolve(root,path),Buffer.from(data,'base64'));manifest.assets.atlas_pixel_v5={path,index,sourceReference:'dd-engine-v88: d.atlas.src = window.__DD_IMAGES_R1[550]',availability:'embedded-image'};
}
writeFileSync(resolve(root,'data/assets.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(`Extraídos ${Object.keys(manifest.assets).length}/${ids.length+1} recursos identificados; ${images.size} entradas indexadas disponibles.`);
if(process.argv.includes('--all')){
 const out=resolve(root,'assets/extracted/all');mkdirSync(out,{recursive:true});const index={};
 for(const [i,uri] of images){const [,type,bytes]=uri.match(/^data:image\/(png|jpeg|webp);base64,(.*)$/);const filename=`${i}.${type}`;writeFileSync(resolve(out,filename),Buffer.from(bytes,'base64'));index[i]={file:filename,portableAliases:[...portable].filter(([,v])=>v===i).map(([k])=>k)}}
 writeFileSync(resolve(out,'index.json'),JSON.stringify(index,null,2));console.log(`Escritos ${images.size} recursos indexados y sus alias portables.`);
}
