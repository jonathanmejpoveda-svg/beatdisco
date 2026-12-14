import {Circle,Rect,circleCircle,circleRect} from './geometry.js';
import {tickBossPattern} from './boss-patterns.js';
import {isBossGapSafe,chooseBossGap} from './boss-corridor.js';
import {sourcePatternThreshold} from './encounter-director.js';
// ANDÉN: partial port of su, Th/wh/vh and sr update in dd-engine-v88.
// The modular damage scale is x23, corresponding to ja.damage/23 in the source.
export function createAnden(resident,round,id,x,y){const hp=Math.round((100+22*Math.log1p(round))*resident.hp);return {id,kind:'enemy',type:'resident',resident:resident.id,name:resident.name,x,y,r:34,hp:hp*23,maxHp:hp*23,speed:(48+12*Math.log1p(Math.max(0,round-1)))*resident.speed,variant:resident.variant,variantAttack:resident.attack,patterns72:[...resident.patterns],residentColor72:resident.color,color:resident.color,attackCooldown:0,entrance:1.3,phase:'chase',phaseTimer:3.2,attackTimer:2.05,pattern71:'',patternIndex71:0,exposedT:0,waveT:0,addsSpawned:0,addsMax:0,final:false,enteredVolley:false,berserk:false,escalate:{...resident.escalate}}}
function blocked(room,x,y,r){if(x<r||y<r||x>room.width-r||y>room.height-r||room.boundary&&!room.boundary.contains(x,y,r))return true;return room.hash.query(new Rect(x-r,y-r,2*r,2*r)).some(shape=>shape instanceof Circle?circleCircle({x,y,r},shape):circleRect({x,y,r},shape))}
export function updateBossPhase(boss,onEvent=()=>{}){
 if(boss.hp/boss.maxHp<.35&&!boss.berserk){if(boss.final){boss.finalStage=3;boss.finalPatternTimer=1.25;boss.finalPatternIndex=4;boss.finalAttackMult=1.28;boss.sweep=null}boss.berserk=true;boss.phase='berserk';boss.phaseTimer=0;boss.pattern71='';boss.patternWarn71=0;boss.attackTimer=1;onEvent('bossPhase',{musicOnly:!!boss.final})}
 else if(boss.hp/boss.maxHp<(boss.final?.7:.68)&&!boss.enteredVolley&&!boss.berserk){if(boss.final){boss.finalStage=2;boss.finalPatternTimer=1.25;boss.finalPatternIndex=0;boss.finalAttackMult=1.12;boss.sweep=null}boss.enteredVolley=true;boss.phase='volley';boss.phaseTimer=2.4;boss.pattern71='';boss.patternWarn71=0;boss.attackTimer=1;onEvent('bossPhase',{musicOnly:!!boss.final})}
}
export function updateAnden(boss,player,dt,room,definitions,emit,projectileCount=0,{directorBudget=24,projectileLimit=80,touch=false,random=Math.random,summon=()=>false,onSweep=()=>{},onEvent=()=>{},beforeAction=()=>{}}={}){
 let currentProjectileCount=projectileCount;updateBossPhase(boss,onEvent);
 if(boss.entrance>0){boss.entrance=Math.max(0,boss.entrance-dt);return}
 if(boss.freezeTimer>0){boss.freezeTimer-=dt;return}
 let dx=player.x-boss.x,dy=player.y-boss.y,d=Math.hypot(dx,dy)||.001;
 if(boss.phase!=='berserk'&&boss.phase!=='sweep'){boss.phaseTimer-=dt;if(boss.phaseTimer<=0&&!boss.pattern71){if(boss.variant==='sweeper'&&boss.phase==='ranged'){boss.phase='sweep';boss.sweep={a0:Math.atan2(dy,dx)+Math.PI,dir:random()<.5?1:-1,arc:2.4,t:0,warn:.9,fire:1.4,hitP:false};onEvent('bossPhase')}else boss.phase=boss.phase==='volley'?'ranged':boss.phase==='chase'?'ranged':'chase';boss.phaseTimer=boss.phase==='chase'?3.4+1.6*random():2.8+1.4*random()}}
 beforeAction();
 if(boss.phase==='sweep'&&boss.sweep){const sw=boss.sweep;sw.t+=dt;if(sw.t>=sw.warn+sw.fire+.3){boss.phase='chase';boss.phaseTimer=3+1.4*random();boss.sweep=null}else if(sw.t>=sw.warn&&!sw.hitP){const angle=sw.a0+sw.dir*Math.min(1,(sw.t-sw.warn)/sw.fire)*sw.arc,ax=720*Math.cos(angle),ay=720*Math.sin(angle),t=Math.max(0,Math.min(1,((player.x-boss.x)*ax+(player.y-boss.y)*ay)/(720*720))),x=boss.x+ax*t,y=boss.y+ay*t;if(Math.hypot(player.x-x,player.y-y)<player.r+22){sw.hitP=true;onSweep(boss,x,y)}}}
 const speed=boss.speed*(boss.escalate?.cap?Math.min(boss.escalate.cap,1+boss.waveT*boss.escalate.per):1)*(boss.phase==='berserk'?1.55:1);
 if(boss.exposedT>0)boss.exposedT=Math.max(0,boss.exposedT-dt);
 else if(!boss.pattern71&&boss.phase!=='sweep'){const range=boss.variant==='pulse'?310:260;const factor=boss.phase==='chase'||boss.phase==='berserk'?1:.6*(d<range?-1:d>range+60?1:0);boss.x+=dx/d*speed*factor*dt;boss.y+=dy/d*speed*factor*dt;room.resolve(boss)}
 boss.waveT+=dt;
 tickBossPattern(boss,player,dt,definitions,{summon,chooseGap:(b,p)=>chooseBossGap(room,b,p),gapSafe:(b,a)=>isBossGapSafe(room,b,a,player),blocked:()=>currentProjectileCount>sourcePatternThreshold(directorBudget,touch),fire:(b,angle,velocity,color,pattern)=>{if(currentProjectileCount>=projectileLimit)return;const x=b.x+Math.cos(angle)*(b.r+9),y=b.y+Math.sin(angle)*(b.r+9);if(!blocked(room,x,y,5)){emit({x,y,vx:Math.cos(angle)*velocity,vy:Math.sin(angle)*velocity,r:5,life:0,maxLife:3.6,color,pattern});currentProjectileCount++}}});
}
