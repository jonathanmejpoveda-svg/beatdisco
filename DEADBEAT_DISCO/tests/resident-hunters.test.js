import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {CampaignState} from '../src/campaign.js';import {sourceBaseEnemy} from '../src/enemy-ai.js';
const c=JSON.parse(readFileSync(new URL('../data/source-catalog.json',import.meta.url)));
for(const [id,floor,roomId] of [['magneta',1,'r21'],['cajero',3,'r43'],['imitador',7,'r87']]){
 test(`${id}: aparición, fases, aviso y ataques en cámara (simulación controlada)`,()=>{
  const g=new CampaignState(c,{floor});g.world.room=g.world.rooms.get(roomId);g.enterRoom();const b=g.enemies[0],src=c.bosses.find(x=>x.id===id);assert.equal(b.resident,id);assert.equal(b.type,'resident');assert.deepEqual(b.patterns72,src.patterns);assert.equal(b.addsMax,src.addCount);assert.equal(b.entrance,1.3);
  b.entrance=0;b.addTimer=99;b.attackTimer=0;b.phaseTimer=99;g.player.x=b.x+300;g.player.y=b.y;let sawWarn=false,sawShot=false;for(let i=0;i<60;i++){g.update(.1,{});if(b.pattern71===src.patterns[0]&&b.patternWarn71>0)sawWarn=true;if(g.enemyProjectiles.length){sawShot=true;break}}assert.ok(sawWarn,'aviso');assert.ok(sawShot,'proyectiles');b.hp=b.maxHp*.67;g.update(.01,{});assert.equal(b.phase,'volley');b.hp=b.maxHp*.34;g.update(.01,{});assert.equal(b.phase,'berserk');
 });
 test(`${id}: esbirro anunciado, protección, recompensa y guardado (simulación controlada)`,()=>{
  const g=new CampaignState(c,{floor});g.world.room=g.world.rooms.get(roomId);g.enterRoom();const b=g.enemies[0],src=c.bosses.find(x=>x.id===id);b.entrance=0;b.exposedT=100;b.attackTimer=999;b.phaseTimer=999;b.addTimer=.01;g.player.x=100;g.player.y=100;g.world.room.resolve(g.player);g.update(.01,{});assert.equal(b.pendingAdds.length,1);assert.equal(b.addsAlive,0);const restored=CampaignState.restore(c,JSON.parse(JSON.stringify(g.serialize())));assert.equal(restored.enemies[0].pendingAdds.length,1);for(let i=0;i<10;i++)g.update(.1,{});const add=g.enemies.find(e=>e.bossAdd);assert.ok(add);assert.equal(b.addsAlive,1);assert.equal(add.type,'dancer');assert.equal(add.speed,sourceBaseEnemy('dancer',floor*11+11).speed*(src.addSpeed||1));assert.equal(add.credit72,src.addsDropCredits||0);
  const before=g.credits;add.hp=0;g.update(.01,{});assert.equal(b.addsAlive,0);assert.equal(g.credits-before,18+(src.addsDropCredits||0));
  b.hp=0;g.update(.01,{});assert.equal(g.enemies.length,0);assert.equal(g.credits-before,18+(src.addsDropCredits||0)+130+110+35*floor);assert.equal(g.pickups.length,2);
 });
}
for(const [id,floor,roomId,zoneType] of [['bufe',2,'r32','fire'],['oficiante',5,'r65','elec']]){
 test(`${id}: fase pulse, patrón, zona y esbirros integrados (simulación controlada)`,()=>{
  const g=new CampaignState(c,{floor});g.world.room=g.world.rooms.get(roomId);g.enterRoom();const b=g.enemies[0],src=c.bosses.find(x=>x.id===id);assert.equal(b.type,'resident');assert.equal(b.resident,id);assert.equal(b.phase,'ranged');assert.deepEqual(b.patterns72,src.patterns);assert.equal(b.zonePattern.type,zoneType);b.entrance=0;b.attackTimer=0;b.phaseTimer=99;b.addTimer=99;g.player.x=100;g.player.y=100;g.world.room.resolve(g.player);g.update(.01,{});assert.equal(b.pattern71,src.patterns[0]);assert.ok(b.zones.length>0);assert.equal(b.zones[0].state,'warn');const restored=CampaignState.restore(c,JSON.parse(JSON.stringify(g.serialize())));assert.equal(restored.enemies[0].zones[0].type,zoneType);b.hp=b.maxHp*.67;g.update(.01,{});assert.equal(b.phase,'volley');b.hp=b.maxHp*.34;g.update(.01,{});assert.equal(b.phase,'berserk');
 });
 test(`${id}: zona ${zoneType} daña tras aviso y conserva recompensa (simulación controlada)`,()=>{
  const g=new CampaignState(c,{floor});g.world.room=g.world.rooms.get(roomId);g.enterRoom();const b=g.enemies[0];b.entrance=0;b.attackTimer=999;b.addTimer=999;b.zoneNext72=999;b.exposedT=999;g.player.x=100;g.player.y=100;g.world.room.resolve(g.player);b.zones.push({type:zoneType,x:g.player.x,y:g.player.y,r:122,life:3.5,warn:0,t:0,state:'on',outT:0,dmgT:0,pulseT:0,zapHit:false});for(let i=0;i<12&&g.health===3;i++)g.update(.1,{});assert.equal(g.health,2);b.hp=0;g.update(.01,{});assert.equal(g.enemies.length,0);assert.equal(g.credits,130+110+35*floor);assert.equal(g.pickups.length,2);
 });
}
for(const [id,floor,roomId] of [['pogo',4,'r54'],['matarife',6,'r76'],['traidor',8,'r98']]){
 test(`${id}: barrido anunciado, impacto, fases y derrota (simulación controlada)`,()=>{
  const g=new CampaignState(c,{floor});g.world.room=g.world.rooms.get(roomId);g.enterRoom();const b=g.enemies[0],src=c.bosses.find(x=>x.id===id);assert.equal(b.resident,id);assert.equal(b.variant,'sweeper');assert.deepEqual(b.patterns72,src.patterns);b.entrance=0;b.phase='ranged';b.phaseTimer=0;b.attackTimer=99;b.addTimer=99;b.zoneNext72=999;g.player.x=b.x+200;g.player.y=b.y;g.update(.01,{});assert.equal(b.phase,'sweep');assert.ok(b.sweep);assert.ok(b.sweep.t<b.sweep.warn);const angle=b.sweep.a0;g.player.x=b.x+150*Math.cos(angle);g.player.y=b.y+150*Math.sin(angle);for(let i=0;i<11&&g.health===3;i++)g.update(.1,{});assert.equal(g.health,2);assert.equal(b.sweep.hitP,true);b.hp=b.maxHp*.34;g.update(.01,{});assert.equal(b.phase,'berserk');b.hp=0;g.update(.01,{});assert.equal(g.enemies.length,0);assert.equal(g.credits,130+110+35*floor);
 });
}
