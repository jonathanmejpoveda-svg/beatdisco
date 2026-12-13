// dd-engine-v88: Eh / kh / dc / rc. Room gaps are checked if present;
// their source stage director and lifecycle are not yet implemented.
import {Circle,Rect} from './geometry.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function pointSegmentDistance(x,y,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,d=dx*dx+dy*dy,t=d?clamp(((x-ax)*dx+(y-ay)*dy)/d,0,1):0;return Math.hypot(x-ax-t*dx,y-ay-t*dy)}
function segmentIntersects(ax,ay,bx,by,cx,cy,dx,dy){const cross=(x,y,u,v)=>x*v-y*u,rx=bx-ax,ry=by-ay,sx=dx-cx,sy=dy-cy,qx=cx-ax,qy=cy-ay,den=cross(rx,ry,sx,sy);if(Math.abs(den)<1e-9){if(Math.abs(cross(qx,qy,rx,ry))>1e-9)return false;const rr=rx*rx+ry*ry;if(rr<1e-9)return pointSegmentDistance(ax,ay,cx,cy,dx,dy)<1e-9;const t0=(qx*rx+qy*ry)/rr,t1=t0+(sx*rx+sy*ry)/rr;return Math.max(Math.min(t0,t1),0)<=Math.min(Math.max(t0,t1),1)}const t=cross(qx,qy,sx,sy)/den,u=cross(qx,qy,rx,ry)/den;return t>=0&&t<=1&&u>=0&&u<=1}
function segmentDistance(ax,ay,bx,by,cx,cy,dx,dy){if(segmentIntersects(ax,ay,bx,by,cx,cy,dx,dy))return 0;return Math.min(pointSegmentDistance(ax,ay,cx,cy,dx,dy),pointSegmentDistance(bx,by,cx,cy,dx,dy),pointSegmentDistance(cx,cy,ax,ay,bx,by),pointSegmentDistance(dx,dy,ax,ay,bx,by))}
function hitRect(ax,ay,bx,by,r,rect){const {x,y,w,h}=rect;if((ax>=x-r&&ax<=x+w+r&&ay>=y&&ay<=y+h)||(ax>=x&&ax<=x+w&&ay>=y-r&&ay<=y+h+r))return true;const edges=[[x,y,x+w,y],[x+w,y,x+w,y+h],[x+w,y+h,x,y+h],[x,y+h,x,y]];return edges.some(e=>segmentDistance(ax,ay,bx,by,...e)<=r)}
export function findSegmentBlocker(room,ax,ay,bx,by,r=0){
 const points=room.boundary?.points||[{x:0,y:0},{x:room.width,y:0},{x:room.width,y:room.height},{x:0,y:room.height}];
 const within=(x,y)=>room.boundary?room.boundary.contains(x,y,r):x>=r&&x<=room.width-r&&y>=r&&y<=room.height-r;
 if(!within(ax,ay)||!within(bx,by))return {boundary:true};
 for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];if(segmentDistance(ax,ay,bx,by,a.x,a.y,b.x,b.y)<Math.max(r-1e-6,1e-7))return {boundary:true}}
 const rect=new Rect(Math.min(ax,bx)-r,Math.min(ay,by)-r,Math.abs(bx-ax)+2*r,Math.abs(by-ay)+2*r);
 return room.hash.query(rect).find(s=>s instanceof Circle?pointSegmentDistance(s.x,s.y,ax,ay,bx,by)<=s.r+r:hitRect(ax,ay,bx,by,r,s))||null;
}
export function segmentBlocked(room,ax,ay,bx,by,r=0){return !!findSegmentBlocker(room,ax,ay,bx,by,r)}
export function isBossGapSafe(room,boss,angle,player,inGap=(x,y,r)=>room.inGap?.(x,y,r)){
 const x=boss.x+220*Math.cos(angle),y=boss.y+220*Math.sin(angle),radius=player.r;
 if(room.boundary?!room.boundary.contains(x,y,radius+10):x<radius+10||y<radius+10||x>room.width-radius-10||y>room.height-radius-10)return false;
 if(segmentBlocked(room,boss.x,boss.y,x,y,radius+4))return false;
 const active=(boss.zones||[]).filter(z=>z.state==='on'&&['fire','elec','pressure'].includes(z.type));
 for(let i=1;i<=16;i++){const px=boss.x+(x-boss.x)*i/16,py=boss.y+(y-boss.y)*i/16;if(inGap(px,py,radius+4)||active.some(z=>Math.hypot(px-z.x,py-z.y)<z.r+radius+6))return false}return true;
}
export function chooseBossGap(room,boss,player,inGap=(x,y,r)=>room.inGap?.(x,y,r)){let best=null,score=-Infinity;for(let i=0;i<32;i++){const a=i*Math.PI/16;if(!isBossGapSafe(room,boss,a,player,inGap))continue;const x=boss.x+220*Math.cos(a),y=boss.y+220*Math.sin(a);let free=0;for(let n=0;n<24;n++){const t=n*Math.PI/12+.13;if(!segmentBlocked(room,x,y,x+130*Math.cos(t),y+130*Math.sin(t)))free++}const value=15*free-.08*Math.hypot(x-player.x,y-player.y);if(value>score){score=value;best=a}}return best}
