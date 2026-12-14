// Adapt the *current modular room* to the original ic/js/nc representation.
// The source collision formulas are used, but the room and prop geometry are
// the modular reconstruction, not a claim that source world geometry matches.
import {RoomBoundary} from './boundary.js';
import {createSourceSafePoint} from './source-safe-point-original.js';
export function sourceRoomSafePoint(room){
 if(!room)throw Error('Room required');
 const boundary=room.boundary||new RoomBoundary([{x:0,y:0},{x:room.width,y:0},{x:room.width,y:room.height},{x:0,y:room.height}]);
 let sign=0,convex72=true;for(let i=0;i<boundary.edges.length;i++){const a=boundary.edges[i],b=boundary.edges[(i+1)%boundary.edges.length],cross=a.dx*b.dy-a.dy*b.dx;if(Math.abs(cross)>1e-8){const next=Math.sign(cross);if(sign&&sign!==next)convex72=false;sign=next}}
 const Rs={poly:boundary.points,edges:boundary.edges,convex72,cx:boundary.center.x,cy:boundary.center.y};
 const tc=room.props.filter(p=>p.solid).map(p=>{const solid=p.solid;if(Number.isFinite(solid.r))return {kind:'circle',x:p.x,y:p.y,r:solid.r,br:solid.r,solid:true};const hw=solid.w/2,hh=solid.h/2;return {kind:'rect',x:p.x,y:p.y,hw,hh,br:Math.hypot(hw,hh),rot:0,cos:1,sin:0,solid:true}});
 const geometry=createSourceSafePoint(Rs,tc);
 return {...geometry,find(x,y,r){const point=geometry.ic(x,y,r);if(!geometry.js(point.x,point.y,r)||geometry.nc(point.x,point.y,r)||room.inGap(point.x,point.y,r))return null;return point}};
}
