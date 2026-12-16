import {drawExperimentalIdle} from './experimental-idle.js';
import {createArrivalDrawing} from './source-arrival-drawing.js';
import {flashOpacity} from './visual-effects.js';
import {drawCircleRoomDecor} from './source-decor.js';
import {adaptiveCameraZoom} from './camera.js';
import {drawStageFloor,drawFloorJunction,drawStageWalls,drawNorthWallStage} from './source-stage24.js';
import {defeatFlashOpacity} from './visual-effects.js';
import {drawCircleFloor} from './circle-floor.js';
import {paintSourceMaterial} from './source-material82.js';
import {walkSprite} from './player-animation.js';
import {drawBossTelegraph,drawBossSweep} from './boss-telegraph.js';
import {nearestHubStation,hubBasePoint,HUB_LAYOUT,HUB_SPAWN} from './hub.js';
import {materialTile} from './materials.js';
import {BOSS_ART,drawBossArt} from './boss-art.js';
import {drawSourcePickup,drawSourceProjectiles,drawSourceParticles} from './source-sprites.js';
import {drawHubFloor,drawHubLights,drawHubStructure,drawHubZoneAccents,drawHubOverlay,drawHubProp} from './hub-renderer.js';

export function sortByDepth(items){return items.map((item,index)=>({item,index})).sort((a,b)=>(actorDepth(a.item)-actorDepth(b.item))||(a.index-b.index)).map(x=>x.item)}
// DD_STAGE24.ground: sort sprites by their world-space foot, not their center.
export function actorDepth(actor){if(actor.sortY!=null)return actor.sortY;if(actor.type==='resident')return actor.y+.8*(actor.r||34);if(actor.kind==='enemy')return actor.y+.65*(actor.r||12);if(actor.kind==='player')return actor.y+14;return actor.y}
export function needsOrdinaryHealth(actor,drawnResident){return actor.kind==='enemy'&&!drawnResident}
export function visible(item,camera,margin=140){return item.x>=camera.x-margin&&item.x<=camera.x+camera.width+margin&&item.y>=camera.y-margin&&item.y<=camera.y+camera.height+margin}
const atlasRects={crate:[492,119,60,38],barrel:[148,119,48,58],pillar:null,machine:[368,119,40,64],planter:[264,119,48,68],console:[412,119,40,60],enemy:[510,2,64,60]};

function drawCentered(ctx,img,cx,cy,width){
  if(!img)return;
  const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
  if(!iw||!ih)return;
  const h=width*ih/iw;
  ctx.drawImage(img,cx-width/2,cy-h/2,width,h);
}

export class Renderer {
 constructor(canvas,assets){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.assets=assets;this.drawArrival=createArrivalDrawing(this.ctx)}
 resize(camera,game){const rect=this.canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}const zoom=camera.sourceMode?adaptiveCameraZoom(rect.width,rect.height,game.world.room,game.location==='hub',!!camera.hubOverview):null,width=zoom?rect.width/zoom:game.location==='hub'?2100:1800,height=width*h/w;if(camera.width!==width||camera.height!==height){camera.x+=(camera.width-width)/2;camera.y+=(camera.height-height)/2;camera.width=width;camera.height=height}}
 render(game){const {ctx,canvas,assets}=this;const room=game.world.room,camera=game.camera;this.resize(camera,game);camera.clamp(room);const reduced=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;const fx=game.visualEffects||{},kick=reduced?0:(fx.zoomKick||0),baseZoom=canvas.clientHeight/camera.height||1,scale=(reduced?1:(camera.arrivalZoom||1))+kick/baseZoom,width=camera.width/scale,height=camera.height/scale,shake=reduced?0:(fx.shake||0),offsetX=shake?(Math.random()*2-1)*shake:0,offsetY=shake?(Math.random()*2-1)*shake:0;const view={x:camera.x+(camera.width-width)/2-offsetX,y:camera.y+(camera.height-height)/2-offsetY,width,height};camera.renderView=view;const sx=canvas.width/width,sy=canvas.height/height;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#090713';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.setTransform(sx,0,0,sy,-view.x*sx,-view.y*sy);ctx.imageSmoothingEnabled=false;
  if(game.location!=='hub'){drawStageWalls(ctx,room,game.floor??0,assets);drawNorthWallStage(ctx,room,game.floor??0,assets)}
  ctx.save();ctx.beginPath();if(room.boundary){room.boundary.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath()}else ctx.rect(0,0,room.width,room.height);ctx.clip();
  const atlas=assets.get('atlas_pixel_v5');
  const floorIndex=game.floor??(room.config.floor==='floor_01_lust_dancefloor'?1:0);
  if(game.location==='hub'){
    // Base material + industrial/disco hub floor
    ctx.save();ctx.translate(HUB_LAYOUT.offsetX,HUB_LAYOUT.offsetY);ctx.scale(HUB_LAYOUT.scaleX,HUB_LAYOUT.scaleY);paintSourceMaterial(ctx,1,290,265,1920,1320);ctx.restore();
    drawHubFloor(ctx,room,assets,game.time||0);
    drawHubStructure(ctx,room,game.time||0);
  } else if(!drawStageFloor(ctx,room,floorIndex,assets)){const material=typeof document!=='undefined'?materialTile(floorIndex):null;ctx.fillStyle=material?ctx.createPattern(material,'repeat'):'#241b2c';ctx.fillRect(0,0,room.width,room.height)}
  if(game.location!=='hub')drawFloorJunction(ctx,room,floorIndex);
  if(game.location==='hub'){ctx.restore();room.decorPlacement=null;ctx.save();ctx.beginPath();if(room.boundary){room.boundary.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath()}else ctx.rect(0,0,room.width,room.height);ctx.clip()}
  if(room.boundary){ctx.lineWidth=32;ctx.strokeStyle='#120b18';ctx.beginPath();room.boundary.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle=room.config.accent;ctx.globalAlpha=.6;ctx.stroke();ctx.globalAlpha=1;
   for(const d of room.doors){ctx.strokeStyle=room.config.accent;ctx.shadowColor=room.config.accent;ctx.shadowBlur=18;ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(d.wallX-d.tx*55,d.wallY-d.ty*55);ctx.lineTo(d.wallX+d.tx*55,d.wallY+d.ty*55);ctx.stroke();ctx.shadowBlur=0}
  }else{ctx.strokeStyle=room.config.accent;ctx.globalAlpha=.55;ctx.lineWidth=3;ctx.strokeRect(25,25,room.width-50,room.height-50);ctx.globalAlpha=1;
   for(const d of room.doors){ctx.fillStyle=room.config.accent;ctx.shadowColor=room.config.accent;ctx.shadowBlur=18;if(d.side==='west'||d.side==='east')ctx.fillRect(d.side==='west'?0:room.width-9,d.offset-d.width/2,9,d.width);else ctx.fillRect(d.offset-d.width/2,d.side==='north'?0:room.height-9,d.width,9);ctx.shadowBlur=0}
   const wall=assets.get(room.config.wall);if(wall){for(let x=0;x<room.width;x+=96)ctx.drawImage(wall,x,-38,96,144)}else{ctx.fillStyle='#1a1023';ctx.fillRect(0,0,room.width,80)}
  }
  if(game.location==='hub'){
   // Central medallion / crest (identity) over the industrial floor.
   const med=assets.get('hub_pista_medallion'),crest=assets.get('hub_fox_crest_emblem');
   // Original removes the magenta skull from the center of the medallion.
   if(med&&!this.hubRing){try{const c=document.createElement('canvas');c.width=med.naturalWidth;c.height=med.naturalHeight;const c2=c.getContext('2d');c2.drawImage(med,0,0);const d=c2.getImageData(0,0,c.width,c.height),p=d.data;for(let y=Math.round(c.height*.24);y<Math.round(c.height*.7);y++)for(let x=Math.round(c.width*.345);x<Math.round(c.width*.655);x++){const o=(y*c.width+x)*4;if(p[o]>90&&p[o]+p[o+2]>2.6*p[o+1]+60)p[o+3]=0}c2.putImageData(d,0,0);this.hubRing=c}catch{this.hubRing=med}}
   ctx.save();ctx.imageSmoothingEnabled=true;ctx.globalAlpha=0.92;const center=hubBasePoint(1250,935);drawCentered(ctx,this.hubRing||med,center.x,center.y,560);ctx.globalAlpha=0.95;drawCentered(ctx,crest,center.x,center.y,320);ctx.restore();
   drawHubZoneAccents(ctx,game.time||0);
   drawHubLights(ctx,game.time||0);
  }
  // Partial jc/R2 preview before the actual warning-state image is committed.
  if(game.stageDirector?.pending){const gap=game.stageDirector.pending.gap;ctx.save();ctx.globalAlpha=.75;ctx.strokeStyle='#22d3ee';ctx.lineWidth=3;ctx.setLineDash([12,8]);ctx.strokeRect(gap.x-gap.hw,gap.y-gap.hh,2*gap.hw,2*gap.hh);ctx.restore()}
  // Source floorDropAnim2 world drawing, mapped to the existing modular arrival.
  this.drawArrival(game,reduced);
  // dd-engine-v88 jc.drawZones: original pit image and telegraph.
  for(const gap of room.gaps||[]){const fade=gap.state==='out'?Math.max(0,gap.outT/.5):1,warning=gap.state==='warn',image=assets.get('stage_abyssal_pit_trap');ctx.save();ctx.globalAlpha=(warning?.44:.98)*fade;if(image)ctx.drawImage(image,Math.round(gap.x-gap.hw-8),Math.round(gap.y-gap.hh-8),Math.round(2*gap.hw+16),Math.round(2*gap.hh+16));else{ctx.fillStyle='#070b16';ctx.fillRect(gap.x-gap.hw,gap.y-gap.hh,2*gap.hw,2*gap.hh)}if(warning){ctx.globalAlpha=(.48+.4*Math.abs(Math.sin(8*game.time)))*fade;ctx.strokeStyle='#22d3ee';ctx.lineWidth=3;ctx.setLineDash([10,8]);ctx.strokeRect(gap.x-gap.hw,gap.y-gap.hh,2*gap.hw,2*gap.hh);ctx.setLineDash([]);ctx.globalAlpha=.9*fade;ctx.beginPath();ctx.arc(gap.x,gap.y,Math.max(gap.hw,gap.hh)+12,-Math.PI/2,-Math.PI/2+2*Math.PI*(1-Math.max(0,gap.t)/gap.warn));ctx.stroke()}ctx.restore()}
  for(const p of game.pickups||[]){if(!drawSourcePickup(ctx,assets,p,game.time)){ctx.fillStyle=p.type==='heart'?'#ef4444':'#fde68a';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();ctx.fillStyle='#160d1c';ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillText(p.type==='heart'?'♥':'C',p.x,p.y+5)}}
  // Simplified telegraph from Ch: the pattern and cyan escape sector remain visible.
  for(const b of game.enemies||[])if(b.type==='resident'&&b.entrance>0){const progress=1-b.entrance/1.3;ctx.save();ctx.strokeStyle='#fca5a5';ctx.lineWidth=3;for(let i=0;i<3;i++){const v=(progress+i/3)%1;ctx.globalAlpha=.55*(1-v);ctx.beginPath();ctx.arc(b.x,b.y,b.r*(.7+2.4*v),0,2*Math.PI);ctx.stroke()}ctx.restore()}
  for(const b of game.enemies||[])if(b.type==='resident'&&b.sweep)drawBossSweep(ctx,b,game.time)
  for(const b of game.enemies||[])for(const z of b.zones||[]){ctx.save();ctx.globalAlpha=z.state==='warn'?.2:.35;ctx.fillStyle=z.type==='fire'?'#f97316':'#facc15';ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.85;ctx.lineWidth=3;ctx.strokeStyle=z.type==='fire'?'#fb923c':'#fde68a';if(z.state==='warn')ctx.setLineDash([10,8]);ctx.stroke();ctx.restore()}
  for(const b of game.enemies||[])for(const p of b.pendingAdds||[]){ctx.save();ctx.strokeStyle='#fbbf24';ctx.setLineDash([8,6]);ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,24,0,Math.PI*2);ctx.stroke();ctx.restore()}
  for(const b of game.enemies||[])if(b.type==='resident'&&b.pattern71)drawBossTelegraph(ctx,b,game.catalog.bossPatterns[b.pattern71]);
  // Ceiling disco ball is scenery behind actors, so neither players nor station prompts get occluded.
  if(game.location==='hub'){const chandelier=assets.get('hub_disco_chandelier');if(chandelier){ctx.save();ctx.globalAlpha=.82+.18*(.5+.5*Math.sin((game.time||0)*6.4));ctx.imageSmoothingEnabled=true;const cp=hubBasePoint(1250,760);ctx.drawImage(chandelier,cp.x-33,cp.y-75,66,150);ctx.restore()}}
  const actors=sortByDepth([...room.props,...(game.enemies||[]),...(game.visualEffects?.deaths||[]),{id:'player',kind:'player',x:game.player.x,y:game.player.y}]);for(const a of actors){if(!visible(a,camera,260))continue;if(a._ddaDead){drawBossArt(ctx,assets,a,game.player,game.time);continue}if(a.kind==='hub-art'){const img=assets.get(a.sprite);if(img&&img.naturalWidth&&img.naturalHeight){const h=a.height||a.width*img.naturalHeight/img.naturalWidth,w=a.width||h*img.naturalWidth/img.naturalHeight,bob=a.ambient?Math.abs(Math.sin(game.time*6.8+a.phase))*2.5:0;ctx.save();ctx.imageSmoothingEnabled=true;if(a.flip){ctx.translate(a.x+w/2,a.y+a.bottom-h-bob);ctx.scale(-1,1);ctx.drawImage(img,0,0,w,h)}else ctx.drawImage(img,a.x-w/2,a.y+a.bottom-h-bob,w,h);ctx.restore()}continue}if(a.kind==='hub-arch'){drawHubProp(ctx,a,assets,game.time||0);continue}if(a.type!=='resident'||!assets.get((BOSS_ART[a.resident]?.[0]||'')+'_idle')){ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(a.x,a.y+1,a.kind==='column'?36:24,10,0,0,Math.PI*2);ctx.fill()}const key=a.kind==='player'?walkSprite(game.player.walkFrame):a.sprite;const image=a.type==='resident'?(a.resident==='nucleo'?assets.get(Math.floor(game.time*6)%2?'boss_nucleo_attack_1':'boss_nucleo_attack_0'):null):assets.get(a.kind==='enemy'?(a.type==='sprinter'?(a.st==='windup'?'enemy_fanatic_windup':a.st==='dash'?'enemy_fanatic_attack':'enemy_fanatic_walk'):a.type==='tank'?(a.st==='windup'?'enemy_chef_windup':a.st==='charge'?'enemy_chef_attack':'enemy_chef_walk'):a.type==='speaker'?(a.st==='windup'?'enemy_drone_windup':'enemy_drone_walk'):'enemy_dancer_walk'):key);let w=a.kind==='column'?90:a.kind==='player'?62:70,h=a.kind==='column'?140:a.kind==='player'&&game.location==='hub'?153:110;if(a.kind==='player'&&game.location==='hub')w=86;const atlasRect=a.type==='resident'?[(['magneta','cajero','oficiante','imitador'].includes(a.resident)?502:2)+100*(Math.floor(game.time*6)%4),a.resident==='cajero'||a.resident==='bufe'?769:a.resident==='oficiante'||a.resident==='pogo'?869:a.resident==='matarife'||a.resident==='imitador'?969:a.resident==='traidor'?1069:669,96,96]:atlasRects[a.kind];const drawnResident=a.type==='resident'&&drawBossArt(ctx,assets,a,game.player,game.time);if(drawnResident){}else if(a.kind==='pillar'&&assets.get('wall_pillar_obsidian')){ctx.drawImage(assets.get('wall_pillar_obsidian'),a.x-45,a.y-140,90,140)}else if(a.kind==='player'&&this.idlePreview&&!game.floorArrival?.active&&!game.dead&&!game.finished&&game.player.walkFrame==null&&drawExperimentalIdle(ctx,this.idlePreview,a.x,a.y,h,game.time,reduced)){}else if(image)ctx.drawImage(image,a.x-w/2,a.y-h,w,h);else if(atlas&&atlasRect)ctx.drawImage(atlas,...atlasRect,a.x-w/2,a.y-h,w,h);else{ctx.fillStyle=a.kind==='player'?'#ff4084':'#a0e6ea';ctx.fillRect(a.x-w/4,a.y-h/2,w/2,h/2)}if(needsOrdinaryHealth(a,drawnResident)){ctx.fillStyle='#260b19';ctx.fillRect(a.x-24,a.y-h-9,48,5);ctx.fillStyle='#ff447a';ctx.fillRect(a.x-24,a.y-h-9,48*Math.max(0,a.hp/a.maxHp),5)}}
  for(const p of game.enemyProjectiles||[]){ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}
  if(!drawSourceProjectiles(ctx,assets,game.projectiles||[]))for(const p of game.projectiles||[]){ctx.fillStyle=p.color||'#ffe7a8';ctx.beginPath();ctx.arc(p.x,p.y,(p.r||3)+2,0,Math.PI*2);ctx.fill()}
  if(game.visualEffects?.particles.length&&!drawSourceParticles(ctx,assets,game.visualEffects.particles)){ctx.save();ctx.globalCompositeOperation='lighter';for(const p of game.visualEffects.particles){ctx.globalAlpha=Math.max(0,1-p.life/p.maxLife);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}ctx.restore()}
  if(game.location==='hub'){
    drawHubOverlay(ctx,room,game,game.time||0,assets);
  }
  ctx.restore();
  // Simplified full-graph map; this is not the source game's discovery UI.
  const graph=game.world.graph;if(graph?.nodes.length){ctx.setTransform(sx,0,0,sy,0,0);const x=camera.width-178,y=16,w=162,h=112,b=graph.bounds;ctx.fillStyle='rgba(8,6,16,.88)';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#725066';ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);const spanX=Math.max(1,b.maxX-b.minX),spanY=Math.max(1,b.maxY-b.minY),scale=Math.min((w-28)/spanX,(h-28)/spanY,30),centerX=(b.minX+b.maxX)/2,centerY=(b.minY+b.maxY)/2;const pt=n=>({x:x+w/2+(n.x-centerX)*scale,y:y+h/2+(n.y-centerY)*scale});const nodes=new Map(graph.nodes.map(n=>[n.key,n]));ctx.strokeStyle='#684b60';for(const n of graph.nodes){const a=pt(n);for(const l of n.links){const to=nodes.get(l.to);if(!to)continue;const q=pt(to);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}for(const n of graph.nodes){const p=pt(n);ctx.fillStyle=n.key===game.world.room.id?'#ffffff':n.kind==='boss'||n.kind==='core'?'#ff456c':n.kind==='shop'?'#f7d870':n.kind==='treasure'?'#b96aff':'#7e8298';ctx.fillRect(p.x-4,p.y-4,8,8)}}
  const flash=game.visualEffects?.flash?flashOpacity(game.visualEffects.flash,reduced):defeatFlashOpacity(game.visualEffects?.flashAge,reduced);if(flash>0){ctx.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=flash;ctx.fillStyle='#ef4444';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore()}
 }
}
