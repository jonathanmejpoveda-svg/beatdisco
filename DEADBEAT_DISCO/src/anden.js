import {Circle,Rect,circleCircle,circleRect} from './geometry.js';
import {tickBossPattern} from './boss-patterns.js';
// ANDÉN: partial port of su, Th/wh/vh and sr update in dd-engine-v88.
// The modular damage scale is x23, corresponding to ja.damage/23 in the source.
export function createAnden(resident,round,id,x,y){const hp=Math.round((100+22*Math.log1p(round))*resident.hp);return {id,kind:'enemy',type:'resident',resident:resident.id,name:resident.name,x,y,r:34,hp:hp*23,maxHp:hp*23,speed:(48+12*Math.log1p(Math.max(0,round-1)))*resident.speed,variant:resident.variant,variantAttack:resident.attack,patterns72:[...resident.patterns],residentColor72:resident.color,attackCooldown:0,entrance:1.3,phase:'chase',phaseTimer:3.2,attackTimer:2.05,pattern71:'',patternIndex71:0,exposedT:0,waveT:0,addsSpawned:0,addsMax:0,final:false,enteredVolley:false,berserk:false,escalate:{...resident.escalate}}}
function blocked(room,x,y,r){if(x<r||y<r||x>room.width-r||y>room.height-r||room.boundary&&!room.boundary.contains(x,y,r))return true;return room.hash.query(new Rect(x-r,y-r,2*r,2*r)).some(shape=>shape instanceof Circle?circleCircle({x,y,r},shape):circleRect({x,y,r},shape))}
function gapSafe(room,boss,angle,player){for(let i=1;i<=16;i++)if(blocked(room,boss.x+220*Math.cos(angle)*i/16,boss.y+220*Math.sin(angle)*i/16,player.r+4))return false;return true}
function chooseGap(room,boss,player){let best=null,score=-Infinity;for(let i=0;i<32;i++){const a=i*Math.PI/16;if(!gapSafe(room,boss,a,player))continue;const x=boss.x+220*Math.cos(a),y=boss.y+220*Math.sin(a);const clearance=Math.min(x,y,room.width-x,room.height-y);const s=clearance-.08*Math.hypot(x-player.x,y-player.y);if(s>score){score=s;best=a}}return best}
export function updateAnden(boss,player,dt,room,definitions,emit,projectileCount=0,{directorBudget=24,projectileLimit=80,touch=false,random=Math.random,summon=()=>false}={}){
 let currentProjectileCount=projectileCount;
 if(boss.hp/boss.maxHp<.35&&!boss.berserk){boss.berserk=true;boss.phase='berserk';boss.phaseTimer=0;boss.pattern71='';boss.patternWarn71=0;boss.attackTimer=1}
 else if(boss.hp/boss.maxHp<.68&&!boss.enteredVolley&&!boss.berserk){boss.enteredVolley=true;boss.phase='volley';boss.phaseTimer=2.4;boss.pattern71='';boss.patternWarn71=0;boss.attackTimer=1}
 if(boss.entrance>0){boss.entrance=Math.max(0,boss.entrance-dt);return}
 let dx=player.x-boss.x,dy=player.y-boss.y,d=Math.hypot(dx,dy)||.001;
 if(boss.phase!=='berserk'){boss.phaseTimer-=dt;if(boss.phaseTimer<=0&&!boss.pattern71){boss.phase=boss.phase==='volley'?'ranged':boss.phase==='chase'?'ranged':'chase';boss.phaseTimer=boss.phase==='chase'?3.4+1.6*random():2.8+1.4*random()}}
 const speed=boss.speed*(boss.escalate?.cap?Math.min(boss.escalate.cap,1+boss.waveT*boss.escalate.per):1)*(boss.phase==='berserk'?1.55:1);
 if(boss.exposedT>0)boss.exposedT=Math.max(0,boss.exposedT-dt);
 else if(!boss.pattern71){const range=boss.variant==='pulse'?310:260;const factor=boss.phase==='chase'||boss.phase==='berserk'?1:.6*(d<range?-1:d>range+60?1:0);boss.x+=dx/d*speed*factor*dt;boss.y+=dy/d*speed*factor*dt;room.resolve(boss)}
 boss.waveT+=dt;
 tickBossPattern(boss,player,dt,definitions,{summon,chooseGap:(b,p)=>chooseGap(room,b,p),gapSafe:(b,a)=>gapSafe(room,b,a,player),blocked:()=>currentProjectileCount>.55*Math.max(18,Math.min(touch?42:60,directorBudget+24)),fire:(b,angle,velocity,color,pattern)=>{if(currentProjectileCount>=projectileLimit)return;const x=b.x+Math.cos(angle)*(b.r+9),y=b.y+Math.sin(angle)*(b.r+9);if(!blocked(room,x,y,5)){emit({x,y,vx:Math.cos(angle)*velocity,vy:Math.sin(angle)*velocity,r:5,life:0,maxLife:3.6,color,pattern});currentProjectileCount++}}});
}
