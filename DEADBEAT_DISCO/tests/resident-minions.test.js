import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {queueResidentMinion,residentDamageMultiplier} from '../src/resident-minions.js';
const catalog=JSON.parse(readFileSync(new URL('../data/source-catalog.json',import.meta.url)));
const makeBoss=r=>({x:800,y:600,patternGap71:0,noAdds:!!r.noAdds,addsMax:r.noAdds?0:r.addCount||0,addsSpawned:0,addsAlive:0,addSpeedMul:r.addSpeed||1,addsDropCredits:r.addsDropCredits||0});
const player={x:1200,y:800};
const environment=pending=>({pending,enemyCount:0,enemyLimit:36,findOpen:(x,y)=>({x,y})});
for(const resident of catalog.bosses)test(`${resident.name}: límites y propiedades de esbirros del HTML (Sh aislado, no integrado)`,()=>{
 const boss=makeBoss(resident),pending=[],env=environment(pending);
 if(resident.noAdds){assert.equal(queueResidentMinion(boss,0,player,env),false);assert.equal(pending.length,0);return}
 assert.equal(queueResidentMinion(boss,0,player,env),true);assert.equal(pending[0].type,'dancer');assert.equal(pending[0].t,.9);assert.equal(pending[0].bossMul72.speed,resident.addSpeed||1);assert.equal(pending[0].bossMul72.credit,resident.addsDropCredits||0);
 assert.equal(queueResidentMinion(boss,1,player,env),true);assert.equal(pending[1].type,'speaker');
 while(boss.addsSpawned<boss.addsMax)assert.equal(queueResidentMinion(boss,boss.addsSpawned,player,env),true);
 assert.equal(queueResidentMinion(boss,0,player,env),false);assert.equal(pending.length,resident.addCount);
});
test('Sh aplaza por capacidad, aparición próxima, hueco o bloqueo; no consume cupo',()=>{
 const boss=makeBoss(catalog.bosses[1]),pending=[];let env=environment(pending);
 assert.equal(queueResidentMinion(boss,0,player,{...env,enemyCount:35}),false);
 assert.equal(queueResidentMinion(boss,0,player,{...env,findOpen:()=>({x:player.x,y:player.y})}),false);
 assert.equal(queueResidentMinion(boss,0,player,{...env,inGap:()=>true}),false);
 assert.equal(queueResidentMinion(boss,0,player,{...env,blocked:()=>true}),false);
 assert.equal(boss.addsSpawned,0);assert.equal(pending.length,0);
});
test('daño de residente combina exposición y esbirros vivos sin confundir protección con invulnerabilidad',()=>{
 assert.equal(residentDamageMultiplier({exposedT:0,addsAlive:0}),1);
 assert.equal(residentDamageMultiplier({exposedT:1,addsAlive:0}),1.5);
 assert.equal(residentDamageMultiplier({exposedT:0,addsAlive:1}),.65);
 assert.equal(residentDamageMultiplier({exposedT:1,addsAlive:1}),.9750000000000001);
});
