import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {CampaignState} from '../src/campaign.js';import {sourceBaseEnemy} from '../src/enemy-ai.js';
const c=JSON.parse(readFileSync(new URL('../data/source-catalog.json',import.meta.url)));
for(const [id,floor,roomId] of [['magneta',1,'r21'],['cajero',3,'r43']]){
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
