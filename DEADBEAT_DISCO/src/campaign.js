import {GameState} from './game.js';
import {Circle, circleCircle, circleRect, Rect} from './geometry.js';
import {generateDungeon,auditDungeon} from './dungeon.js';
import {sourceGeometry} from './source-geometry.js';
import {sourceBaseEnemy,pickSourceType,updateSprinter} from './enemy-ai.js';

// Graph, room descriptors and prop dimensions are taken from the supplied build.
// Geometry dimensions follow ng/v8.6 when optional PW77 overrides are off.
// RoomBoundary uses the source profile and a port of its door-anchor selection.
const sides={top:'north',bottom:'south',left:'west',right:'east'};
const types=['crate','barrel','pillar','machine','planter','console'];
const colors=['#ff327c','#ff3c9a','#f59e0b','#facc15','#ef4444','#a855f7','#dc2626','#22d3ee','#7dd3fc','#fde047'];
const floors=['floor_00_limbo_marble','floor_01_lust_dancefloor','floor_02_gula_terracotta','floor_03_greed_slate_gold','floor_04_wrath_burgundy','floor_05_pride_obsidian_gold','floor_06_violence_ash_slabs','floor_07_envy_travertine','floor_08_ice_abyssal','floor_09_core_cosmic_vein'];
const floorTiles=[[816,278],[920,278],[2,420],[314,420],[106,420],[516,420],[620,420],[724,420],[822,420],[926,420]];
export function buildCampaignFloor(catalog,seed,floor){
 if(!catalog?.rooms||catalog.rooms.length!==100)throw Error('Catálogo de 100 salas requerido');
 const graph=generateDungeon(seed,floor),audit=auditDungeon(graph);if(!audit.ok)throw Error('Grafo inválido: '+audit.errors.join(', '));
 const rooms=graph.nodes.map(node=>{
  const geometry=sourceGeometry(catalog,seed,node),width=geometry.w,height=geometry.h;
  const source=catalog.rooms[node.shop?floor*11:node.index];if(!source)throw Error(`Descriptor ausente ${node.index}`);
  const props=(node.shop?[]:source.p).map(([x,y,index],i)=>{const type=types[index],def=catalog.props[type];if(!def)throw Error(`Prop desconocido ${index}`);const px=x/910*width,py=y/630*height;const solid=def.kind==='circle'?{r:def.r}:{w:def.w,h:def.h};return {id:`${node.key}-prop-${i}`,kind:type,x:px,y:py,solid,sourceIndex:index}}).filter(p=>[[width/2,0],[width/2,height],[0,height/2],[width,height/2]].every(([x,y])=>Math.hypot(p.x-x,p.y-y)>=190));
  return {id:node.key,name:node.shop?'LA CABINA · TIENDA':source.n,type:node.kind,width,height,accent:colors[Math.min(floor,9)],floor:floors[Math.min(floor,9)],wall:floor===1?'wall_panel_neon_crown':'wall_panel_gothic_niche',atlasFloor:[...floorTiles[Math.min(floor,9)],48,48],sourceRoom:node.shop?null:node.index+1,sourceDescriptor:source,sourceGeometry:geometry,spawn:{x:width/2,y:height/2},props,doors:node.links.map(link=>{const side=sides[link.side];return {id:link.side,side,offset:(side==='north'||side==='south'?width:height)/2,width:180,to:link.to,target:({top:'bottom',bottom:'top',left:'right',right:'left'})[link.side]}})};
 });return {start:graph.nodes.find(n=>n.kind==='start'||n.kind==='core').key,rooms,graph};
}

// Simple playable combat adaptation; stats originate in ja, AI and encounter rules do not.
export class CampaignState extends GameState {
 constructor(catalog,{seed=1,floor=0}={}){
  super(buildCampaignFloor(catalog,seed,floor));this.catalog=catalog;this.seed=seed;this.floor=floor;this.health=3;this.maxHealth=3;this.invulnerable=0;this.credits=0;this.defeated=0;this.weaponIds=['m1911','mp40','olympia'];this.weaponIndex=0;this.fireCooldown=0;this.projectiles=[];this.roomStates=new Map();this.enemies=[];this.aim=0;this.message='Explora · dispara con ratón o espacio';this.finished=false;this.dead=false;this.enterRoom();
 }
 serialize(){return {version:1,seed:this.seed,floor:this.floor,roomId:this.world.room.id,player:{x:this.player.x,y:this.player.y},health:this.health,credits:this.credits,defeated:this.defeated,weaponIndex:this.weaponIndex,dead:this.dead,finished:this.finished,roomStates:[...this.roomStates].map(([key,state])=>({key,paid:state.paid,enemies:state.enemies.map(e=>({...e}))}))}}
 static restore(catalog,save){
  if(!save||save.version!==1||!Number.isInteger(save.floor)||save.floor<0||save.floor>9||!Number.isInteger(save.seed)||!Number.isFinite(save.player?.x)||!Number.isFinite(save.player?.y)||!Array.isArray(save.roomStates)||save.roomStates.length>120)throw Error('Guardado modular inválido');
  const game=new CampaignState(catalog,{seed:save.seed,floor:save.floor}),room=game.world.rooms.get(save.roomId);if(!room)throw Error('Sala de guardado inválida');
  const states=new Map();for(const state of save.roomStates){if(typeof state.key!=='string'||!/^\d:[rs]\d+$/.test(state.key)||!Array.isArray(state.enemies)||state.enemies.length>20)throw Error('Estado de sala inválido');const enemies=state.enemies.map(e=>{if(typeof e.id!=='string'||![e.x,e.y,e.r,e.hp,e.maxHp,e.speed,e.attackCooldown].every(Number.isFinite)||e.r<=0||e.maxHp<=0||e.speed<0)throw Error('Enemigo inválido');return {...e}});states.set(state.key,{paid:state.paid===true,enemies})}
  game.roomStates=states;game.world.room=room;game.player.x=Math.max(game.player.r,Math.min(room.width-game.player.r,save.player.x));game.player.y=Math.max(game.player.r,Math.min(room.height-game.player.r,save.player.y));room.resolve(game.player);
  game.health=Math.max(0,Math.min(game.maxHealth,Number(save.health)||0));game.credits=Math.max(0,Number(save.credits)||0);game.defeated=Math.max(0,Number(save.defeated)||0);game.weaponIndex=Number.isInteger(save.weaponIndex)&&save.weaponIndex>=0&&save.weaponIndex<game.weaponIds.length?save.weaponIndex:0;game.dead=save.dead===true;game.finished=save.finished===true;game.camera.snap(game.player,room);game.enterRoom();if(game.dead)game.message='Has caído · pulsa R para reiniciar';else if(game.finished)game.message='Núcleo superado · fin de la adaptación';return game;
 }
 get weapon(){return this.catalog.weapons[this.weaponIds[this.weaponIndex]]}
 nextWeapon(){this.weaponIndex=(this.weaponIndex+1)%this.weaponIds.length}
 canTransition(){if(this.enemies.length){this.message='Despeja la sala para abrir las puertas';return false}return true}
 onTransition(){this.projectiles=[];this.enterRoom()}
 enterRoom(){const room=this.world.room,key=`${this.floor}:${room.id}`;if(!this.roomStates.has(key)){
  const peaceful=['start','shop','treasure'].includes(room.config.type);const count=peaceful?0:room.config.type==='boss'||room.config.type==='core'?1:3;
  const positions=[[.28,.28],[.72,.28],[.72,.72]];const enemies=positions.slice(0,count).map(([x,y],i)=>{const boss=['boss','core'].includes(room.config.type),round=room.config.sourceRoom||1;let hash=(this.seed^Math.imul(round,2654435761)^Math.imul(i+1,40503))|0;hash=Math.imul(hash^(hash>>>16),0x7feb352d);hash=Math.imul(hash^(hash>>>15),0x846ca68b);const selected=pickSourceType(round,((hash^(hash>>>16))>>>0)/4294967296);const sprinter=!boss&&selected==='sprinter';const base=sprinter?sourceBaseEnemy('sprinter',round):{r:18,speed:75,hp:boss?250/23:90/23};return {id:`${key}:${i}`,x:room.width*x,y:room.height*y,r:base.r,hp:base.hp*23,maxHp:base.hp*23,speed:base.speed,kind:'enemy',type:sprinter?'sprinter':'adapted',attackCooldown:0,...(sprinter?{st:'stalk',stT:0,aimX:0,aimY:1,aimLocked:false,dashing:false}:{})}});for(const e of enemies)room.resolve(e);this.roomStates.set(key,{enemies,paid:false})
 }this.enemies=this.roomStates.get(key).enemies;this.message=this.enemies.length?'Despeja la sala para abrir las puertas':'Sala despejada';}
 fire(angle){if(this.dead||this.finished||this.fireCooldown>0)return false;const w=this.weapon;this.fireCooldown=1/w.fireRate;this.aim=angle;const pellets=Math.max(1,w.pellets||1);for(let i=0;i<pellets;i++){const a=angle+(pellets===1?0:(i/(pellets-1)-.5)*w.spread);this.projectiles.push({x:this.player.x,y:this.player.y,vx:Math.cos(a)*w.speed,vy:Math.sin(a)*w.speed,r:w.radius||3,damage:w.damage,life:1.4,pierce:w.pierce||0,hit:new Set()})}return true}
 interact(){if(this.dead||this.finished)return false;if(this.enemies.length){this.message='Despeja la sala primero';return false}const type=this.world.room.config.type;if(type==='boss'||type==='core'){if(this.floor===9){this.finished=true;this.message='Núcleo superado · fin de la adaptación';return true}this.floor++;const next=buildCampaignFloor(this.catalog,this.seed,this.floor);this.world=new this.world.constructor(next);this.player.x=this.world.room.width/2;this.player.y=this.world.room.height/2;this.world.room.resolve(this.player);this.camera.snap(this.player,this.world.room);this.projectiles=[];this.enterRoom();return true}this.message=type==='shop'?'Tienda original aún no portada':'Encuentra y despeja la sala del residente';return false}
 update(dt,input={}){if(this.dead||this.finished)return;dt=Math.min(Math.max(dt,0),.1);super.update(dt,input);this.invulnerable=Math.max(0,this.invulnerable-dt);this.fireCooldown=Math.max(0,this.fireCooldown-dt);
  if(input.fire){const target=this.enemies.reduce((best,e)=>!best||Math.hypot(e.x-this.player.x,e.y-this.player.y)<Math.hypot(best.x-this.player.x,best.y-this.player.y)?e:best,null);const angle=input.aim?Math.atan2(input.aim.y-this.player.y,input.aim.x-this.player.x):target?Math.atan2(target.y-this.player.y,target.x-this.player.x):this.aim;this.fire(angle)}
  const room=this.world.room;for(const e of this.enemies){const dx=this.player.x-e.x,dy=this.player.y-e.y,d=Math.hypot(dx,dy)||1;e.attackCooldown=Math.max(0,e.attackCooldown-dt);if(e.type==='sprinter'){
   const clearPath=(actor,ax,ay,length)=>{const steps=Math.ceil(length/8);for(let i=1;i<=steps;i++){const x=actor.x+ax*length*i/steps,y=actor.y+ay*length*i/steps,r=actor.r*.78;if(x<r||y<r||x>room.width-r||y>room.height-r||(room.boundary&&!room.boundary.contains(x,y,r))||room.hash.query(new Rect(x-r,y-r,2*r,2*r)).some(p=>p instanceof Circle?circleCircle({x,y,r},p):circleRect({x,y,r},p)))return false}return true};
   const mv=updateSprinter(e,this.player,dt,clearPath);const steps=Math.max(1,Math.ceil(Math.hypot(mv.x,mv.y)/8));for(let i=0;i<steps;i++){e.x+=mv.x/steps;e.y+=mv.y/steps;room.resolve(e)}
  }else if(d>e.r+this.player.r){e.x+=dx/d*e.speed*dt;e.y+=dy/d*e.speed*dt;room.resolve(e);e.x=Math.max(e.r,Math.min(room.width-e.r,e.x));e.y=Math.max(e.r,Math.min(room.height-e.r,e.y))}if(Math.hypot(e.x-this.player.x,e.y-this.player.y)<=e.r+this.player.r&&!this.invulnerable&&e.attackCooldown<=0){this.health--;this.invulnerable=1;e.attackCooldown=1;if(this.health<=0){this.dead=true;this.message='Has caído · recarga la página para reiniciar'}}}
  for(const p of this.projectiles){const steps=Math.max(1,Math.ceil(Math.hypot(p.vx,p.vy)*dt/8));for(let i=0;i<steps&&p.life>0;i++){p.x+=p.vx*dt/steps;p.y+=p.vy*dt/steps;if(p.x<0||p.y<0||p.x>room.width||p.y>room.height||(room.boundary&&!room.boundary.contains(p.x,p.y))){p.life=0;break}const obstacle=room.hash.query(new Rect(p.x-p.r,p.y-p.r,p.r*2,p.r*2)).some(r=>r instanceof Circle?circleCircle(p,r):circleRect(p,r));if(obstacle){p.life=0;break}for(const e of this.enemies){if(p.hit.has(e.id)||!circleCircle(p,e))continue;e.hp-=p.damage;p.hit.add(e.id);if(p.pierce>0)p.pierce--;else p.life=0;if(p.life<=0)break}}p.life-=dt}
  this.projectiles=this.projectiles.filter(p=>p.life>0);for(let i=this.enemies.length-1;i>=0;i--)if(this.enemies[i].hp<=0){this.enemies.splice(i,1);this.defeated++}const state=this.roomStates.get(`${this.floor}:${room.id}`);if(!this.enemies.length&&!state.paid&&room.config.type!=='start'){state.paid=true;this.credits+=10;this.message=['boss','core'].includes(room.config.type)?'Residente derrotado · pulsa E para continuar':'Sala despejada · puertas abiertas'}
 }
}
