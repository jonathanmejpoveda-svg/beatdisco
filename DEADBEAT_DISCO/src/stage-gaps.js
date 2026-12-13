// K2 / jc.inGap from dd-engine-v88. Gap creation, scheduling, rendering,
// expiry and player ejection remain part of the unported stage director.
export function activeStageGap(gaps,x,y,r){for(const gap of gaps){if(gap.state!=='on')continue;const px=Math.max(gap.x-gap.hw,Math.min(x,gap.x+gap.hw)),py=Math.max(gap.y-gap.hh,Math.min(y,gap.y+gap.hh));if(Math.hypot(x-px,y-py)<r)return gap}return null}

// jc.update: warn -> on -> out -> removal. Time is reset on activation;
// source handles one transition per update, even for a large dt.
export function updateStageGaps(gaps,dt,onEvent=()=>{}){for(let i=gaps.length-1;i>=0;i--){const g=gaps[i];g.t+=dt;if(g.state==='warn'){if(g.t>=g.warn){g.state='on';g.t=0;onEvent('gapOn',g)}}else if(g.state==='out'){g.outT-=dt;if(g.outT<=0){gaps.splice(i,1);onEvent('gapRemoved',g)}}else if(g.t>=g.life){g.state='out';g.outT=.5;onEvent('gapOut',g)}}}
// jc.ejectFromGaps, followed by the modular room's solid/boundary resolver.
export function ejectFromStageGaps(gaps,entity,radius){for(const g of gaps){if(g.state!=='on')continue;const x=Math.max(g.x-g.hw,Math.min(entity.x,g.x+g.hw)),y=Math.max(g.y-g.hh,Math.min(entity.y,g.y+g.hh)),dx=entity.x-x,dy=entity.y-y,d=Math.hypot(dx,dy);if(d>=radius)continue;if(d<.001){const l=Math.abs(entity.x-(g.x-g.hw)),r=Math.abs(g.x+g.hw-entity.x),t=Math.abs(entity.y-(g.y-g.hh)),b=Math.abs(g.y+g.hh-entity.y);if(Math.min(l,r)<Math.min(t,b))entity.x=l<r?g.x-g.hw-radius:g.x+g.hw+radius;else entity.y=t<b?g.y-g.hh-radius:g.y+g.hh+radius}else{entity.x=x+dx/d*(radius+.5);entity.y=y+dy/d*(radius+.5)}}}
// Source fallback after ejection if solids reinsert the player into a gap.
// The source ic/lc/Fc routines are represented here by Room.resolve.
export function resolvePlayerStageGaps(room,player){if(!room.inGap(player.x,player.y,player.r+1))return false;ejectFromStageGaps(room.gaps,player,player.r+3);room.resolve(player);if(room.inGap(player.x,player.y,player.r+1)){const origin={x:player.x,y:player.y};for(let i=0;i<64;i++){const angle=i*Math.PI/8,distance=24+20*Math.floor(i/16),p={x:origin.x+Math.cos(angle)*distance,y:origin.y+Math.sin(angle)*distance,r:player.r+5};room.resolve(p);if(!room.inGap(p.x,p.y,player.r+1)&&(!room.boundary||room.boundary.contains(p.x,p.y,p.r))){player.x=p.x;player.y=p.y;break}}}return true}
