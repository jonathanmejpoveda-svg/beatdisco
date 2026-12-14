// Partial adaptation of the sprinter branch of eu/iu in dd-engine-v88.
// Source omits the director modifiers in this adapter. Enemy hp is scaled by 23
// because the modular weapon currently uses ja.damage instead of damage/23.
export function sourceBaseEnemy(type,round){
 const n=Math.max(1,round),log=Math.log1p(n-1),sqrt=Math.sqrt(n-1);
 if(type==='sprinter')return {r:10,speed:122+26*log,hp:1+Math.min(3,Math.floor(sqrt/4)),color:'#fb7185'};
 if(type==='dancer')return {r:12,speed:68+16*log,hp:1+Math.min(4,Math.floor(sqrt/3.1)),color:'#f97316'};
 if(type==='speaker')return {r:12,speed:58+14*log,hp:1+Math.min(2,Math.floor(sqrt/4)),color:'#2dd4bf'};
 if(type==='tank')return {r:16,speed:40+12*log,hp:3+Math.min(7,Math.floor(.7*Math.sqrt(n))),color:'#a855f7'};
 throw Error(`Tipo desconocido: ${type}`);
}
export function pickSourceType(round,random){const sprinter=Math.min(.36,.12+.01*round),tank=Math.min(.29,.07+.007*round),speaker=round>=4?Math.min(.12,.04+.004*round):0;return random<Math.min(.52,sprinter)?'sprinter':random<Math.min(.88,sprinter+tank)?'tank':random<Math.min(.88,sprinter+tank)+speaker?'speaker':'dancer'}
// Ports sprinter stalk/windup/dash/recover timings, with simplified navigation:
// no source attack slots, predictive player velocity, sector allocation or director.
export function updateSprinter(e,player,dt,clearPath){
 let dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
 let vx=0,vy=0,speed=0;
 const aim=()=>{e.aimX=dx;e.aimY=dy};
 const path=()=>clearPath(e,e.aimX,e.aimY,Math.min(250,2.8*e.speed*.4+e.r+10));
 if(!e.st)e.st='stalk';
 if(e.st==='stalk'){
  vx=dx;vy=dy;speed=.92*e.speed;
  if(d<270){aim();if(path()){e.st='windup';e.stT=.44;e.aimLocked=false}}
 }else if(e.st==='windup'){
  e.stT-=dt;if(!e.aimLocked)aim();if(e.stT<=.16)e.aimLocked=true;
  if(e.stT<=0){if(path()){e.st='dash';e.stT=.4;e.dashing=true}else{e.st='recover';e.stT=.35;e.dashing=false;e.aimLocked=false}}
 }else if(e.st==='dash'){
  vx=e.aimX;vy=e.aimY;speed=2.8*e.speed;e.stT-=dt;
  if(e.stT<=0){e.st='recover';e.stT=.7;e.dashing=false;e.aimLocked=false}
 }else if(e.st==='recover'){
  vx=-e.aimX;vy=-e.aimY;speed=.5*e.speed;e.stT-=dt;
  if(e.stT<=0){e.st='stalk';e.aimLocked=false}
 }
 return {x:vx*speed*dt,y:vy*speed*dt};
}

// Partial port of the tank advance/windup/charge/recover branch of eu.
// The original's sectors, velocity prediction and attack slot scheduler remain absent.
export function updateTank(e,player,dt,clearPath){
 let dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
 let vx=0,vy=0,speed=0;
 const aim=()=>{e.aimX=dx;e.aimY=dy};
 const path=()=>clearPath(e,e.aimX,e.aimY,2.5*e.speed*.5+e.r+8);
 if(!e.st)e.st='advance';
 if(e.st==='advance'){
  vx=dx;vy=dy;speed=.55*e.speed;
  if(d<165){aim();if(path()){e.st='windup';e.stT=.88;e.aimLocked=false}}
 }else if(e.st==='windup'){
  e.stT-=dt;if(!e.aimLocked)aim();if(e.stT<=.28)e.aimLocked=true;
  if(e.stT<=0){if(path()){e.st='charge';e.stT=.5;e.charging=true}else{e.st='recover';e.stT=.5;e.charging=false;e.aimLocked=false}}
 }else if(e.st==='charge'){
  vx=e.aimX;vy=e.aimY;speed=2.5*e.speed;e.stT-=dt;
  if(e.stT<=0){e.st='recover';e.stT=.9;e.charging=false;e.aimLocked=false}
 }else if(e.st==='recover'){
  vx=-e.aimX;vy=-e.aimY;speed=.4*e.speed;e.stT-=dt;
  if(e.stT<=0){e.st='advance';e.aimLocked=false}
 }
 return {x:vx*speed*dt,y:vy*speed*dt};
}

// Partial adaptation of the dancer branch of eu. Source sectors, target
// prediction, random feint cooldowns and the slot scheduler remain absent.
export function updateDancer(e,player,dt,pursue){
 const dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,dir=e.strafeDir||1;
 e.feintCd=Math.max(0,(e.feintCd||0)-dt);e.slotT=(e.slotT||0)+dt;
 if((e.feintT||0)>0){e.feintT=Math.max(0,e.feintT-dt);e.feinting=e.feintT>0;if(!e.feinting)e.feintCd=2.1+1.2*Math.random();return {x:(-uy*(e.feintDir||-dir)-.28*ux)*1.08*e.speed*dt,y:(ux*(e.feintDir||-dir)-.28*uy)*1.08*e.speed*dt}}
 const mv=pursue(e,player,dt,e.speed);if(d>135){mv.x+=(-uy*dir)*.28*e.speed*dt;mv.y+=(ux*dir)*.28*e.speed*dt}
 if(d>155&&d<235&&e.feintCd<=0&&e.slotT>.45){e.feintT=.32;e.feintDir=-dir;e.feinting=true}return mv;
}
// Ud / Wd in dd-engine-v88: prediction uses smoothed player velocity,
// capped at 220 units/s and a displacement of min(92, .36*distance+18).
export function predictedEnemyAim(enemy,player,projectileSpeed,maxLead){
 const dx=player.x-enemy.x,dy=player.y-enemy.y,d=Math.hypot(dx,dy);
 const time=Math.min(maxLead,d/Math.max(1,projectileSpeed));
 const vx=player.vx||0,vy=player.vy||0,v=Math.hypot(vx,vy),scale=v>220?220/v:1;
 let px=vx*scale*time,py=vy*scale*time;const shift=Math.hypot(px,py),maxShift=Math.min(92,.36*d+18);
 if(shift>maxShift){px*=maxShift/shift;py*=maxShift/shift}
 const ax=dx+px,ay=dy+py,length=Math.hypot(ax,ay)||1;return {x:ax/length,y:ay/length};
}
// Partial kite/windup/recover speaker branch of eu; no source sector/slot
// scheduler or predictive aiming, and obstructed lanes use modular pursuit.
export function updateSpeaker(e,player,dt,pursue,clearPath,emit,{projectileCount=()=>0,directorBudget=24,projectileLimit=160}={}){
 const dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;let mv={x:0,y:0};
 const aim=()=>{const target=predictedEnemyAim(e,player,190,.42);e.aimX=target.x;e.aimY=target.y};if(!e.st)e.st='kite';
 if(e.st==='kite'){e.shotCd-=dt;const clear=clearPath(e,ux,uy,d);if(!clear)mv=pursue(e,player,dt,1.06*e.speed);else if(d<215)mv={x:-ux*.9*e.speed*dt,y:-uy*.9*e.speed*dt};else if(d>325)mv=pursue(e,player,dt,.72*e.speed);else mv={x:-uy*(e.strafeDir||1)*.48*e.speed*dt,y:ux*(e.strafeDir||1)*.48*e.speed*dt};if(clear&&e.shotCd<=0&&d<440){e.st='windup';e.stT=.82;e.aimLocked=false;aim();e.shotCd=2.6}}
 else if(e.st==='windup'){e.stT-=dt;if(!e.aimLocked)aim();if(e.stT<=.24)e.aimLocked=true;if(e.stT<=0){if(projectileCount()>=directorBudget){e.stT=.12;return mv}if(!clearPath(e,ux,uy,d)){e.st='kite';e.laneT=0;e.aimLocked=false;return mv}const a=Math.atan2(e.aimY,e.aimX);for(let i=-1;i<=1&&projectileCount()<projectileLimit;i++){const angle=a+.22*i;emit({x:e.x+Math.cos(angle)*(e.r+6),y:e.y+Math.sin(angle)*(e.r+6),vx:190*Math.cos(angle),vy:190*Math.sin(angle),r:6,life:0,maxLife:3.6,color:'#2dd4bf',pattern:'speaker'})}e.st='recover';e.stT=.35;e.aimLocked=false}}
 else{mv={x:-e.aimX*.3*e.speed*dt,y:-e.aimY*.3*e.speed*dt};e.stT-=dt;if(e.stT<=0)e.st='kite'}return mv;
}

// Source dd-engine-v88, projectile collision branch: tank braces toward its
// locked aim during windup/charge and takes 45% damage from the front.
export function enemyHitMultiplier(enemy,projectile){if(enemy.type!=='tank'||!['windup','charge'].includes(enemy.st))return 1;const incoming=Math.atan2(-projectile.vy,-projectile.vx),facing=Math.atan2(enemy.aimY,enemy.aimX);let delta=Math.abs(incoming-facing)%(2*Math.PI);if(delta>Math.PI)delta=2*Math.PI-delta;return delta<1.22?.45:1}
