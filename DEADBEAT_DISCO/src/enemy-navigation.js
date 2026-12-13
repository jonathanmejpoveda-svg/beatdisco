import {Circle,Rect,circleCircle,circleRect} from './geometry.js';
// Adaptation of qd/Gd in dd-engine-v88. The source uses rc/nc, arena Fd and
// source prop geometry; here collision queries use the modular room geometry.
function blocking(room,a,b,radius){
 const length=Math.hypot(b.x-a.x,b.y-a.y),steps=Math.max(1,Math.ceil(length/16));
 for(let i=1;i<=steps;i++){
  const x=a.x+(b.x-a.x)*i/steps,y=a.y+(b.y-a.y)*i/steps,body={x,y,r:radius};
  if(x<radius||y<radius||x>room.width-radius||y>room.height-radius||(room.boundary&&!room.boundary.contains(x,y,radius)))return {boundary:true};
  for(const shape of room.hash.query(new Rect(x-radius,y-radius,2*radius,2*radius))){const hit=shape instanceof Circle?circleCircle(body,shape):circleRect(body,shape);if(hit)return shape}
 }return null;
}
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
