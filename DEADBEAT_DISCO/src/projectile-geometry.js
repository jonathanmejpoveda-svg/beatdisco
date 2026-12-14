import {segmentBlocked} from './boss-corridor.js';

// Source bh/sg sweep against solid props and the arena boundary, not jc gaps.
// Modular props have simpler shapes; the first collision is bracketed by
// monotonic segment queries and refined to avoid tunnelling through thin solids.
export function traceProjectileSolid(room,ax,ay,bx,by,radius){
 if(!segmentBlocked(room,ax,ay,bx,by,radius))return {x:bx,y:by,blocked:false,t:1};
 let lo=0,hi=1;
 for(let i=0;i<18;i++){
  const mid=(lo+hi)/2,x=ax+(bx-ax)*mid,y=ay+(by-ay)*mid;
  if(segmentBlocked(room,ax,ay,x,y,radius))hi=mid;else lo=mid;
 }
 return {x:ax+(bx-ax)*hi,y:ay+(by-ay)*hi,blocked:true,t:hi};
}
