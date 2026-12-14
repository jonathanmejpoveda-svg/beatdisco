// Extract the explicitly indexed image references, without executing the source HTML.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import {createHash} from 'node:crypto';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const source=readFileSync(resolve(root,'../index.html'),'utf8');
// The indexed values are arrays of literal chunks joined in source order.
import {parseIndexedImages,decodeImageUri} from './image-integrity.js';
const records=parseIndexedImages(source),images=new Map([...records].map(([i,v])=>[i,v.uri]));
const assignment=/window\.__DD_IMAGES_R1\[(\d+)\]\s*=\s*\[([\s\S]*?)\]\.join\(\s*['"]{2}\s*\)/g;
const decode=decodeImageUri;
const portable=new Map();
const lookupSource=source.replace(/\\\r?\n/g,'');
const block=lookupSource.match(/window\.__DD_PORTABLE_MAP=\{([\s\S]*?)\};/);
if(!block) throw Error('Mapa de recursos portable no encontrado');
for(const m of block[1].matchAll(/"([^"]+)":window\.__DD_IMAGES_R1\[(\d+)\]/g)){if(portable.has(m[1]))throw Error(`Alias duplicado ${m[1]}`);if(!images.has(+m[2]))throw Error(`Alias sin imagen ${m[1]}`);portable.set(m[1],+m[2])}
const ids=['floor_00_limbo_marble','floor_01_lust_dancefloor','floor_02_gula_terracotta','floor_03_greed_slate_gold','floor_04_wrath_burgundy','floor_05_pride_obsidian_gold','floor_06_violence_ash_slabs','floor_07_envy_travertine','floor_08_ice_abyssal','floor_09_core_cosmic_vein','floor_11_vip_velvet','wall_panel_gothic_niche','wall_panel_neon_crown','wall_panel_heavy_base','wall_panel_vip_window','wall_gula_banquet','wall_ice_glacier','wall_wrath_furnace','wall_core_monolith','wall_pillar_obsidian','player_idle_00','player_walk_00','player_walk_01','player_walk_02','player_walk_03','prop_potted_plant','prop_neon_palm','prop_bench_neon','prop_speaker_tower','prop_cooler_neon','prop_vending_machine','enemy_dancer_windup','npc_bartender_hub','menu_main_backdrop','logo_deadbeat_graffiti','enemy_dancer_walk','enemy_dancer_attack','enemy_dancer_death','enemy_fanatic_walk','enemy_fanatic_windup','enemy_fanatic_attack','floor_10_hub_checker','npc_dj_booth_world','hub_portal_frame','enemy_chef_walk','enemy_chef_windup','enemy_chef_attack','enemy_drone_walk','enemy_drone_windup','enemy_drone_attack','pickup_credits_00','pickup_heart_00','proj_slug','proj_pellet','vfx_impact_spark','vfx_impact_plasma','vfx_explosion_inferno'];
// dd-world-24: all 40 resident records, including legacy states that its
// resolveBossFrame intentionally rejects when anchors/revisions do not match.
const bossSlugs=['boss_00_anden','boss_01_magneta','boss_02_bufe','boss_03_cajero','boss_04_pogo','boss_05_oficiante','boss_06_matarife','boss_07_imitador','boss_08_traidor','boss_09_nucleo'];
for(const slug of bossSlugs)for(const state of ['idle','attack','hit','death'])ids.push(`${slug}_${state}`);
const manifest={source:'../index.html',assets:{}}; mkdirSync(resolve(root,'assets/extracted'),{recursive:true});
// Original outfit frames for the read-only visual wardrobe; never replace game sprites.
for(const outfit of ['apocalypse','fightclub','gunslinger','kitchenriot','original','rapture','shadow','streetart']){
 const dir=`assets/extracted/outfits/${outfit}`;mkdirSync(resolve(root,dir),{recursive:true});
 for(const pose of ['aim','death','hurt','idle','roll','showcase','walk_a']){
  const alias=`assets/characters/outfits/${outfit}/${pose}.png`,index=portable.get(alias);if(index===undefined)throw Error(`Falta recurso de atuendo ${alias}`);
  const {type,bytes}=decode(images.get(index));if(type!=='webp')throw Error(`Formato inesperado ${alias}: ${type}`);writeFileSync(resolve(root,dir,`${pose}.webp`),bytes);
 }
}

for(const id of ids){
 const escaped=id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const m=lookupSource.match(new RegExp('"'+escaped+'":\\{"id":"'+escaped+'"[\\s\\S]*?"src":(window\\.__DD_IMAGES_R1\\[(\\d+)\\]|window\\.__DD_PORTABLE_MAP\\["([^"]+)"\\])'));
 if(!m)throw Error(`Sin entrada de manifiesto: ${id}`);
 const index=m[2]!==undefined?+m[2]:portable.get(m[3]); const uri=images.get(index);
 if(!uri)throw Error(`Sin imagen para ${id} (${index})`);
 const {type,bytes,sha256}=decode(uri); const path=`assets/extracted/${id}.${type}`;
 writeFileSync(resolve(root,path),bytes); manifest.assets[id]={path,index,sourceReference:m[1],availability:'embedded-image',sha256};
 if(id.startsWith('boss_')){const start=lookupSource.indexOf(`"${id}":{"id":"${id}"`),end=lookupSource.indexOf('},"boss_',start);if(start<0||end<0)throw Error(`Ficha visual ausente: ${id}`);const entry=lookupSource.slice(start,end+1);const rev=entry.match(/"rev":"([^"]+)"/),foot=entry.match(/"foot":\[([.\d]+),([.\d]+)\]/),unit=entry.match(/"unit":([.\d]+)/);manifest.assets[id].rev=rev?.[1]||null;if(foot&&unit)manifest.assets[id].anchors={foot:[Number(foot[1]),Number(foot[2])],unit:Number(unit[1])}}

}
// Final resident artwork selected by resolveBossHdPrefix in the source.
for(const [id,ref,index] of [['boss_nucleo_attack_0','bosses/boss_09_nucleofinal_attack_00.png',277],['boss_nucleo_attack_1','bosses/boss_09_nucleofinal_attack_01.png',278]]){
 if(!lookupSource.includes(`"${ref}":window.__DD_IMAGES_R1[${index}]`))throw Error(`Referencia original ausente: ${ref}`);const uri=images.get(index);if(!uri)throw Error(`Recurso final ausente: ${ref}`);
 const {type,bytes,sha256}=decode(uri),path=`assets/extracted/${id}.${type}`;writeFileSync(resolve(root,path),bytes);manifest.assets[id]={path,index,sourceReference:ref,availability:'embedded-image',sha256};
}
// The final menu wrapper selects this image directly, not menu_main_backdrop.
{
 const index=636,id='menu_final_backdrop';
 if(!lookupSource.includes('function menuBackdropSrc(){return window.__DD_IMAGES_R1[636]}'))throw Error('Selector final de menú ausente');
 const {type,bytes,sha256}=decode(images.get(index)),path=`assets/extracted/${id}.${type}`;
 writeFileSync(resolve(root,path),bytes);manifest.assets[id]={path,index,sourceReference:'dd-ui-24: menuBackdropSrc()',availability:'embedded-image',sha256};
}
// Hub decorations referenced by __DDM_GET_V5 and drawn by buildHubSpace/drawHubFloorLayer.
for(const [id,index] of [['hub_fox_crest_emblem',557],['hub_dj_shrine',593],['hub_pista_medallion',596],['hub_arcade_shrine',588],['hub_arsenal_shrine',589],['hub_bar_shrine',590],['hub_disco_chandelier',592],['hub_abyss_stair_crack',594],['hub_seals_shrine',597],['hub_vip_booth_ne',599],['hub_vip_booth_nw',600]]){
 if(!lookupSource.includes(`"${id}":window.__DD_IMAGES_R1[${index}]`))throw Error(`Referencia HUB ausente: ${id}`);
 const {type,bytes,sha256}=decode(images.get(index)),path=`assets/extracted/${id}.${type}`;writeFileSync(resolve(root,path),bytes);manifest.assets[id]={path,index,sourceReference:`dd-ui-24: __DDM_GET_V5.${id}`,availability:'embedded-image',sha256};
}
// dd-engine-v88 CIRCLE_FLOOR_MEDALLIONS -> drawCircleFloorComposition.
// Lujuria uses a separate crop, recovered below.
for(const [id,index] of [['limbo_floor_medallion',605],['gula_floor_medallion',583],['avaricia_floor_medallion',562],['ira_floor_medallion',602],['herejia_floor_medallion',585],['violencia_floor_medallion',627],['fraude_floor_medallion',579],['traicion_floor_medallion',623],['nucleo_floor_mandala',611]]){
 if(!lookupSource.includes(`"${id}":window.__DD_IMAGES_R1[${index}]`)||!lookupSource.includes(`"${id}"`))throw Error(`Referencia de medallón ausente: ${id}`);
 const {type,bytes,sha256}=decode(images.get(index)),path=`assets/extracted/${id}.${type}`;writeFileSync(resolve(root,path),bytes);manifest.assets[id]={path,index,sourceReference:`dd-engine-v88: CIRCLE_FLOOR_MEDALLIONS / drawCircleFloorComposition.${id}`,availability:'embedded-image',sha256};
}
// DDM_LUJURIA_ASSET_DATA.floor is distinct from the portable floor texture.
{
 const id='lujuria_reference_floor',index=554;
 if(!lookupSource.includes('floor:window.__DD_IMAGES_R1[554]'))throw Error('Pista de Lujuria ausente');
 const {type,bytes,sha256}=decode(images.get(index)),path=`assets/extracted/${id}.${type}`;writeFileSync(resolve(root,path),bytes);manifest.assets[id]={path,index,sourceReference:'dd-engine-v88: DDM_LUJURIA_ASSET_DATA.floor / LUJURIA_CROPS.floor',availability:'embedded-image',sha256};
}
// dd-engine-v88 CIRCLE_THEMES stageAsset, used by drawCircleNorthWallStage.
for(const [id,index] of [['limbo_gate_stage',606],['lujuria_boudoir_stage',631],['gula_banquet_stage',581],['avaricia_vault_stage',565],['ira_furnace_stage',603],['herejia_altar_stage',584],['violencia_biolab_stage',625],['fraude_mirror_stage',580],['traicion_abyss_stage',621],['nucleo_cathedral_stage',609]]){
 if(!lookupSource.includes(`"${id}":window.__DD_IMAGES_R1[${index}]`))throw Error(`Escenario ausente: ${id}`);
 const {type,bytes,sha256}=decode(images.get(index)),path=`assets/extracted/${id}.${type}`;writeFileSync(resolve(root,path),bytes);manifest.assets[id]={path,index,sourceReference:`dd-engine-v88: CIRCLE_THEMES / drawCircleNorthWallStage.${id}`,availability:'embedded-image',sha256};
}
// Decorative V5 resources, with the palm resolved from the source manifest.
for(const [id,index] of [['decor_neon_rug',558],['decor_neon_painting',559],['decor_chrome_railing',560],['decor_potted_palm',manifest.assets.prop_neon_palm.index]]){
 if(id!=='decor_potted_palm'&&!lookupSource.includes(`"${id}":window.__DD_IMAGES_R1[${index}]`))throw Error(`Decoración ausente: ${id}`);
 const {type,bytes,sha256}=decode(images.get(index)),path=`assets/extracted/${id}.${type}`;writeFileSync(resolve(root,path),bytes);manifest.assets[id]={path,index,sourceReference:`dd-engine-v88: DDM_V5_ASSET_DATA.${id}`,availability:'embedded-image',sha256};
}
// V5 resources used by original CINE and floorDropAnim2.drawLiftShaft.
for(const [id,index] of [['descent_abyssal_lift_pad',577],['cine_pa_horn_speaker',629],['hub_bouncer_npc',630]]){
 if(!lookupSource.includes(`"${id}":window.__DD_IMAGES_R1[${index}]`))throw Error(`Referencia cinematográfica ausente: ${id}`);
 const {type,bytes,sha256}=decode(images.get(index)),path=`assets/extracted/${id}.${type}`;writeFileSync(resolve(root,path),bytes);manifest.assets[id]={path,index,sourceReference:`dd-engine-v88: DDM_V5_ASSET_DATA.${id}`,availability:'embedded-image',sha256};
}
// dd-ui-24 __DDM_GET_V5 maps the source stage pit to image 619.
{
 const id='stage_abyssal_pit_trap',index=619;
 if(!lookupSource.includes(`"${id}":window.__DD_IMAGES_R1[${index}]`))throw Error('Referencia de hueco ausente');
 const {type,bytes,sha256}=decode(images.get(index));const path=`assets/extracted/${id}.${type}`;writeFileSync(resolve(root,path),bytes);
 manifest.assets[id]={path,index,sourceReference:`dd-ui-24: __DDM_GET_V5.${id}`,availability:'embedded-image',sha256};
}
// d.atlas.src in dd-engine-v88 references indexed image 550. It includes the
// reconstructed pixel atlas used by that build.
{
 const index=550, uri=images.get(index); if(!uri)throw Error('Atlas pixel 550 ausente');
 const {type,bytes,sha256}=decode(uri);const path=`assets/extracted/atlas_pixel_v5.${type}`;
 writeFileSync(resolve(root,path),bytes);manifest.assets.atlas_pixel_v5={path,index,sourceReference:'dd-engine-v88: d.atlas.src = window.__DD_IMAGES_R1[550]',availability:'embedded-image',sha256};
}
// Font used by the final original menu. Keep its bytes intact and avoid network fonts.
{
 const font=source.match(/data:font\/woff2;base64,([A-Za-z0-9+/]+={0,2})/);
 if(!font)throw Error('Fuente Barlow Condensed ausente');const bytes=Buffer.from(font[1],'base64');
 if(bytes.toString('ascii',0,4)!=='wOF2')throw Error('Fuente Barlow Condensed inválida');
 writeFileSync(resolve(root,'assets/extracted/menu-barlow-condensed.woff2'),bytes);
}
// URLs referenced by dd-opening-24; resolve their portable indices without executing it.
const openingPaths=['assets/cinematics/restart/opening/mc_01_station.jpg','assets/cinematics/restart/opening/op_03_dancefloor.jpg','assets/cinematics/restart/opening/mc_03_nine.jpg','assets/cinematics/restart/opening/mc_04_doors.jpg','assets/cinematics/restart/opening/op_01_vinyl.jpg','assets/cinematics/restart/opening/op_04b_smiles.jpg','assets/cinematics/restart/opening/op_04a_tempo_hand.jpg','assets/cinematics/restart/opening/op_05a_boots.jpg','assets/cinematics/restart/opening/mc_07_pit.jpg','assets/cinematics/restart/opening/op_hat.png','assets/cinematics/restart/character_master/protagonist_master_crop_hero.png','assets/cinematics/restart/character_master/protagonist_master_crop_arm_tattoos.png','assets/cinematics/restart/character_master/protagonist_master_crop_face.png','assets/characters/protagonist_master/fidelidad/pm_idle_fid_00.png','assets/characters/protagonist_master/descent/pm_descent_back.png','assets/logos/logo_deadbeat_graffiti.png'];
const opening={};mkdirSync(resolve(root,'assets/extracted/opening'),{recursive:true});for(const original of openingPaths){const index=portable.get(original);if(index===undefined||!images.has(index))throw Error(`Recurso de apertura ausente: ${original}`);const {type,bytes,sha256}=decode(images.get(index)),path=`assets/extracted/opening/${index}.${type}`;writeFileSync(resolve(root,path),bytes);opening[original]={index,path,sha256}}
writeFileSync(resolve(root,'data/opening-assets.json'),JSON.stringify(opening,null,2)+'\n');
writeFileSync(resolve(root,'data/assets.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(`Extraídos ${Object.keys(manifest.assets).length}/${ids.length+36} recursos identificados; ${images.size} entradas indexadas disponibles.`);
if(process.argv.includes('--all')){
 const out=resolve(root,'assets/extracted/all');mkdirSync(out,{recursive:true});const index={};
 for(const [i,uri] of images){const {type,bytes,sha256}=decode(uri);const filename=`${i}.${type}`;writeFileSync(resolve(out,filename),bytes);index[i]={file:filename,sha256,portableAliases:[...portable].filter(([,v])=>v===i).map(([k])=>k)}}
 const ranges=[...source.matchAll(assignment)].map(m=>[m.index,m.index+m[0].length]);
 const standalone=[];for(const m of source.matchAll(/data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}/g)){if(ranges.some(([a,b])=>m.index>=a&&m.index<b))continue;const {type,bytes,sha256}=decode(m[0]);const filename=`standalone-${standalone.length}.${type}`;writeFileSync(resolve(out,filename),bytes);standalone.push({file:filename,sha256,sourceOffset:m.index})}
 const fonts=[];for(const m of source.matchAll(/data:font\/woff2;base64,([A-Za-z0-9+/]+={0,2})/g)){const bytes=Buffer.from(m[1],'base64');if(bytes.toString('ascii',0,4)!=='wOF2')throw Error('Fuente WOFF2 inválida');const filename=`font-${fonts.length}.woff2`;writeFileSync(resolve(out,filename),bytes);fonts.push({file:filename,sha256:createHash('sha256').update(bytes).digest('hex'),sourceOffset:m.index})}
 const additional=[];for(const [mime,extension,signature] of [['image/svg+xml','svg',null],['font/ttf','ttf','00010000']]){const pattern=new RegExp('data:'+mime.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+';base64,([A-Za-z0-9+/]+={0,2})','g');for(const m of source.matchAll(pattern)){const bytes=Buffer.from(m[1],'base64');if(!bytes.length||bytes.toString('base64')!==m[1]||(signature&&bytes.subarray(0,4).toString('hex')!==signature)||(extension==='svg'&&!/^<svg\b/.test(bytes.toString('utf8'))))throw Error(`Recurso ${mime} inválido`);const filename=`additional-${additional.length}.${extension}`;writeFileSync(resolve(out,filename),bytes);additional.push({file:filename,mime,sha256:createHash('sha256').update(bytes).digest('hex'),sourceOffset:m.index})}}
 for(const m of source.matchAll(/data:image\/svg\+xml,([^"\r\n)]*)/g)){const text=decodeURIComponent(m[1]);if(!/^<svg\b/.test(text)||!/<\/svg>\s*$/.test(text))throw Error('SVG URL inválido');const bytes=Buffer.from(text,'utf8'),filename=`additional-${additional.length}.svg`;writeFileSync(resolve(out,filename),bytes);additional.push({file:filename,mime:'image/svg+xml',encoding:'url',sha256:createHash('sha256').update(bytes).digest('hex'),sourceOffset:m.index})}
 writeFileSync(resolve(out,'index.json'),JSON.stringify({indexed:index,standalone,fonts,additional},null,2));console.log(`Escritos ${images.size} recursos indexados, ${standalone.length} imágenes independientes, ${fonts.length} fuentes WOFF2 y ${additional.length} recursos SVG/TTF.`);
}
