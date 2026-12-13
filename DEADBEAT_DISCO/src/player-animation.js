// Timing and backwards frame order from the original pA.update. The modular
// renderer still draws complete walk images, not the original armed waist split.
export function advanceWalk(phase,dt,vx,vy,aim=0){
 const speed=Math.hypot(vx,vy);if(speed<=6)return {phase,frame:null};
 const next=(phase+Math.max(0,dt)*Math.max(4.5,Math.min(14.5,speed*.062)))%4;
 const backward=Math.cos(Math.atan2(vy,vx)-aim)<-.25;
 return {phase:next,frame:backward?3-Math.floor(next):Math.floor(next)};
}
export function walkSprite(frame){return Number.isInteger(frame)&&frame>=0&&frame<4?`player_walk_0${frame}`:'player_idle_00'}
