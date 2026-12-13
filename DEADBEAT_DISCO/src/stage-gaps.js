// K2 / jc.inGap from dd-engine-v88. Gap creation, scheduling, rendering,
// expiry and player ejection remain part of the unported stage director.
export function activeStageGap(gaps,x,y,r){for(const gap of gaps){if(gap.state!=='on')continue;const px=Math.max(gap.x-gap.hw,Math.min(x,gap.x+gap.hw)),py=Math.max(gap.y-gap.hh,Math.min(y,gap.y+gap.hh));if(Math.hypot(x-px,y-py)<r)return gap}return null}
