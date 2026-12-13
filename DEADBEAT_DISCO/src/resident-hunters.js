import {createAnden,updateAnden} from './anden.js';
import {queueResidentMinion} from './resident-minions.js';
import {sourceBaseEnemy} from './enemy-ai.js';
import {Circle,Rect,circleCircle,circleRect} from './geometry.js';

// MAGNETA and EL CAJERO share hunter movement, phases and Th attacks in sr.
// Their Ye data controls different sequences, allies, speed and reward. This is
// a partial port: director modifiers, enemy variants, effects and source ic/rc
// are still approximated by modular collision handling.
export function createHunter(resident,round,id,x,y){
 if(!['magneta','cajero'].includes(resident.id))throw Error('Residente hunter no implementado: '+resident.id);
 const b=createAnden(resident,round,id,x,y);
 Object.assign(b,{addsMax:resident.addCount,addsSpawned:0,addsAlive:0,addInterval:resident.addInterval,addTimer:resident.addInterval,noAdds:false,addSpeedMul:resident.addSpeed||1,addsDropCredits:resident.addsDropCredits||0,pendingAdds:[],round});return b;
}
function freePoint(room,x,y,r){
 const p={x:Math.max(r,Math.min(room.width-r,x)),y:Math.max(r,Math.min(room.height-r,y)),r};room.resolve(p);
 if(p.x<r||p.y<r||p.x>room.width-r||p.y>room.height-r||room.boundary&&!room.boundary.contains(p.x,p.y,r))return null;
 if(room.hash.query(new Rect(p.x-r,p.y-r,r*2,r*2)).some(shape=>shape instanceof Circle?circleCircle(p,shape):circleRect(p,shape)))return null;
 return {x:p.x,y:p.y};
}
function makeAdd(b,p){const base=sourceBaseEnemy(p.type,b.round);return {id:`${b.id}:add:${p.serial}`,kind:'enemy',type:p.type,x:p.x,y:p.y,r:base.r,hp:base.hp*23,maxHp:base.hp*23,speed:base.speed*p.bossMul72.speed,attackCooldown:0,bossAdd:true,bossId:b.id,credit72:p.bossMul72.credit,st:p.type==='speaker'?'kite':'dance',stT:0,aimX:0,aimY:1,aimLocked:false,strafeDir:p.serial%2?1:-1,shotCd:1.9,feintCd:.85,slotT:0}}
export function updateHunter(boss,player,dt,room,definitions,projectiles,enemies){
 const entering=boss.entrance>0;
 // Kr warnings disappear if the boss dies; pending state belongs to the boss.
 for(let i=boss.pendingAdds.length-1;i>=0;i--){const p=boss.pendingAdds[i];p.t-=dt;if(p.t<=0){boss.pendingAdds.splice(i,1);enemies.push(makeAdd(boss,p));boss.addsAlive++}}
 updateAnden(boss,player,dt,room,definitions,p=>projectiles.push(p),projectiles.length);
 if(entering)return;
 boss.addTimer-=dt;if(boss.addsSpawned<boss.addsMax&&boss.addTimer<=0){boss.addTimer=boss.addInterval;const ok=queueResidentMinion(boss,boss.addsSpawned,player,{pending:boss.pendingAdds,enemyCount:enemies.length-1,enemyLimit:36,findOpen:(x,y,r)=>freePoint(room,x,y,r)});if(ok)boss.pendingAdds.at(-1).serial=boss.addsSpawned;}
}
