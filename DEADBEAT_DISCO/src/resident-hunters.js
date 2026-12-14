import {createAnden,updateAnden,updateBossPhase} from './anden.js';
import {queueResidentMinion} from './resident-minions.js';
import {sourceBaseEnemy} from './enemy-ai.js';
import {Circle,Rect,circleCircle,circleRect} from './geometry.js';

// Hunter and pulse residents share the sr phases, Th attacks and Sh adds.
// Their Ye data controls different sequences, allies, speed and reward. This is
// a partial port: director modifiers, enemy variants, effects and source ic/rc
// are still approximated by modular collision handling.
export function createHunter(resident,round,id,x,y){
 if(!['magneta','cajero','bufe','oficiante','pogo','matarife','imitador','traidor','nucleo'].includes(resident.id))throw Error('Residente no implementado: '+resident.id);
 const b=createAnden(resident,round,id,x,y);
 Object.assign(b,{addsMax:resident.addCount,addsSpawned:0,addsAlive:0,addInterval:resident.addInterval,addTimer:resident.addInterval,noAdds:false,addSpeedMul:resident.addSpeed||1,addsDropCredits:resident.addsDropCredits||0,pendingAdds:[],round,zones:[],zonePattern:resident.zones||null,zoneNext72:0,finalPatternIndex:0});if(resident.variant==='pulse')b.phase='ranged';if(resident.final){b.final=true;b.finalStage=1;b.finalAttackMult=1;b.finalPatternTimer=4}return b;
}
function freePoint(room,x,y,r){
 const p={x:Math.max(r,Math.min(room.width-r,x)),y:Math.max(r,Math.min(room.height-r,y)),r};room.resolve(p);
 if(p.x<r||p.y<r||p.x>room.width-r||p.y>room.height-r||room.boundary&&!room.boundary.contains(p.x,p.y,r))return null;
 if(room.hash.query(new Rect(p.x-r,p.y-r,r*2,r*2)).some(shape=>shape instanceof Circle?circleCircle(p,shape):circleRect(p,shape)))return null;
 return {x:p.x,y:p.y};
}
function makeAdd(b,p){const base=sourceBaseEnemy(p.type,b.round);return {id:`${b.id}:add:${p.serial}`,kind:'enemy',type:p.type,x:p.x,y:p.y,r:base.r,hp:base.hp*23,maxHp:base.hp*23,speed:base.speed*p.bossMul72.speed,attackCooldown:0,bossAdd:true,bossId:b.id,credit72:p.bossMul72.credit,st:p.type==='speaker'?'kite':'dance',stT:0,aimX:0,aimY:1,aimLocked:false,strafeDir:p.serial%2?1:-1,shotCd:1.9,feintCd:.85,slotT:0}}
export function updateHunter(boss,player,dt,room,definitions,projectiles,enemies,onHazard=()=>{},onEvent=()=>{},limits={}){
 // Kr warnings disappear if the boss dies; pending state belongs to the boss.
 for(let i=boss.pendingAdds.length-1;i>=0;i--){const p=boss.pendingAdds[i];p.t-=dt;if(p.t<=0){boss.pendingAdds.splice(i,1);enemies.push(makeAdd(boss,p));boss.addsAlive++}}
 const summon=(_boss,index)=>{const ok=queueResidentMinion(boss,index,player,{pending:boss.pendingAdds,enemyCount:enemies.length-1,enemyLimit:limits.enemyLimit??36,inGap:(x,y,r)=>room.inGap(x,y,r),findOpen:(x,y,r)=>freePoint(room,x,y,r)});if(ok)boss.pendingAdds.at(-1).serial=boss.addsSpawned;return ok};
 updateBossPhase(boss,onEvent);
 if(boss.final&&boss.finalStage>=2){boss.finalPatternTimer-=dt;if(boss.finalPatternTimer<=0){boss.zonePattern={type:boss.finalStage===2?'elec':'fire'};const placed=placeResidentZones(boss,player,room);boss.finalPatternTimer=placed?(boss.finalStage===2?6.6:5.35):.55}}else if(!boss.final&&boss.zonePattern&&boss.waveT>boss.zoneNext72){const placed=placeResidentZones(boss,player,room);boss.zoneNext72=boss.waveT+(placed?boss.zonePattern.every:.9)}
 updateResidentZones(boss.zones,player,dt,onHazard,enemies,enemy=>{if(enemy.bossAdd&&enemy.bossId===boss.id&&!enemy._bossCounted){boss.addsAlive=Math.max(0,boss.addsAlive-1);enemy._bossCounted=true}});
 updateAnden(boss,player,dt,room,definitions,p=>projectiles.push(p),projectiles.length,{...limits,summon,onSweep:()=>onHazard({type:'sweep'}),onEvent,beforeAction:()=>{boss.addTimer-=dt;if(boss.addsSpawned<boss.addsMax&&boss.addTimer<=0){boss.addTimer=boss.addInterval;summon(boss,boss.addsSpawned)}}});
}

// du / jc zone timings and damage cadence. Safe positions are approximated
// by the modular room's boundary resolver; no source director/gap system.
export function placeResidentZones(boss,player,room){
 const type=boss.zonePattern.type,r=type==='elec'?126:122,limit=type==='elec'?2:3,remaining=Math.max(0,limit-boss.zones.length),chosen=[];
 const accept=p=>{if(Math.hypot(p.x-player.x,p.y-player.y)<r+72||boss.zones.some(z=>Math.hypot(p.x-z.x,p.y-z.y)<r+z.r+35)||chosen.some(z=>Math.hypot(p.x-z.x,p.y-z.y)<2*r+45))return;chosen.push(p)};
 // Qs constrains to the arena boundary only; it does not resolve props.
 for(let i=0;i<12;i++){const a=.73*(boss.finalPatternIndex||0)+(boss.finalStage===3?.38:0)+i*Math.PI/6,d=250+i%3*42,x=player.x+Math.cos(a)*d,y=player.y+Math.sin(a)*d,p=room.boundary?room.boundary.project({x,y},r+55):{x:Math.max(r+55,Math.min(room.width-r-55,x)),y:Math.max(r+55,Math.min(room.height-r-55,y))};accept(p)}
 // du fallback uses the source arena's rectangular coordinates without Qs.
 for(const [x,y] of [[.18,.22],[.82,.22],[.82,.78],[.18,.78],[.5,.18],[.5,.82]]){if(chosen.length>=remaining)break;accept({x:room.width*x,y:room.height*y})}
 for(const p of chosen.slice(0,remaining))boss.zones.push({type,x:p.x,y:p.y,r,life:type==='elec'?3.35:3.55,warn:type==='elec'?1.7:1.45,t:0,state:'warn',outT:0,dmgT:0,pulseT:0,zapHit:false,enT:0});
 if(chosen.length)boss.finalPatternIndex++;return chosen.length>0;
}
// jc/ae2 damages Ta, not sr. Base enemy HP uses the modular x23 scale.
// Only the elemental defenses of unmodified ordinary enemies are present;
// variant86 and the full status/guardian systems are not yet ported.
export function zoneEnemyMultiplier(enemy,type,enemies){
 const machine=!enemy.bossAdd&&!enemy.guardian&&!enemy.mini&&enemy.type==='speaker';
 const guarded=!enemy.mini&&!enemy.guardian&&enemies.some(g=>g!==enemy&&g.guardian&&Math.hypot(g.x-enemy.x,g.y-enemy.y)<=(g.guardRadius||180));
 return (type==='elec'&&machine?.6:1)*(guarded?.62:1);
}
export function updateResidentZones(zones,player,dt,onHazard,enemies=[],onEnemyDefeat=()=>{}){
 for(let i=zones.length-1;i>=0;i--){const z=zones[i];z.t+=dt;if(z.state==='warn'){if(z.t>=z.warn){z.state='on';z.t=0;z.enT=0;z.dmgT=0;z.pulseT=0;z.zapHit=false}continue}if(z.state==='out'){z.outT-=dt;if(z.outT<=0)zones.splice(i,1);continue}if(z.t>=z.life){z.state='out';z.outT=.4;continue}const inside=Math.hypot(player.x-z.x,player.y-z.y)<=z.r;if(z.type==='elec'){z.pulseT+=dt;if(z.pulseT>=1.6){z.pulseT-=1.6;z.zapHit=false}if(inside&&z.pulseT>=.9&&!z.zapHit){z.zapHit=true;onHazard(z)}}else if(inside){z.dmgT+=dt;if(z.dmgT>=.8){z.dmgT=0;onHazard(z)}}else z.dmgT=Math.max(0,z.dmgT-dt);
  if(z.type==='fire'||z.type==='elec'&&z.pulseT>=.9){z.enT=(z.enT||0)+dt;const cadence=z.type==='elec'?1.6:.5;if(z.enT>=cadence){z.enT=0;for(const enemy of enemies){if(enemy.type==='resident'||enemy.hp<=0||Math.hypot(enemy.x-z.x,enemy.y-z.y)>z.r+enemy.r)continue;enemy.hp-=(z.type==='elec'?2:1)*23*zoneEnemyMultiplier(enemy,z.type,enemies);if(enemy.hp<=0)onEnemyDefeat(enemy)}}}
 }
}
