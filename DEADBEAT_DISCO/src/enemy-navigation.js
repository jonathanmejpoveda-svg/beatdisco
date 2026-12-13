import {Circle} from './geometry.js';
import {findSegmentBlocker} from './boss-corridor.js';
// qd/Gd use rc/nc solid geometry, not jc.inGap: ordinary enemies can
// navigate over active gaps. Shape details remain the modular adaptation.
function blocking(room,a,b,radius){return findSegmentBlocker(room,a.x,a.y,b.x,b.y,radius)}
export function pursuitWaypoint(enemy,target,room,dt){
 const block=blocking(room,enemy,target,.72*enemy.r);if(!block){enemy.wpT=0;return target}
 enemy.wpT=Math.max(0,(enemy.wpT||0)-dt);
 if(enemy.wpT>0&&Number.isFinite(enemy.wpX)&&Number.isFinite(enemy.wpY)){
  const prior={x:enemy.wpX,y:enemy.wpY};if(!blocking(room,prior,prior,enemy.r+4)&&!blocking(room,enemy,prior,.62*enemy.r))return prior;
 }
 if(block.boundary)return target;
 const bx=block instanceof Circle?block.x:block.x+block.w/2,by=block instanceof Circle?block.y:block.y+block.h/2;
 const br=block instanceof Circle?block.r:Math.hypot(block.w,block.h)/2;
 const radius=br+enemy.r+24,angle=Math.atan2(enemy.y-by,enemy.x-bx);let best=null,score=Infinity;
 for(let i=0;i<16;i++){
  const a=angle+(i%2?1:-1)*(Math.floor(i/2)+1)*Math.PI/12,p={x:bx+Math.cos(a)*radius,y:by+Math.sin(a)*radius};
  if(blocking(room,p,p,enemy.r+6)||blocking(room,enemy,p,.62*enemy.r))continue;
  const obstructed=blocking(room,p,target,.5*enemy.r),side=Math.sign(Math.sin(a-angle))||1;
  const cost=Math.hypot(p.x-enemy.x,p.y-enemy.y)+Math.hypot(target.x-p.x,target.y-p.y)+(obstructed?190:0)+(enemy.wpSide&&side!==enemy.wpSide?32:0);
  if(cost<score){score=cost;best={...p,side}}
 }
 if(!best){enemy.wpT=0;return target}enemy.wpX=best.x;enemy.wpY=best.y;enemy.wpT=.62;enemy.wpSide=best.side;return best;
}
export function pursuitVector(enemy,target,room,dt,speed){const p=pursuitWaypoint(enemy,target,room,dt),dx=p.x-enemy.x,dy=p.y-enemy.y,d=Math.hypot(dx,dy)||1;return {x:dx/d*speed*dt,y:dy/d*speed*dt}}
