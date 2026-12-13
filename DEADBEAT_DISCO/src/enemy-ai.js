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
