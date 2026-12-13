// dd-engine-v88: Lp's round-dependent projectile budget, Th's defer
// threshold, Qt/Mh limits and Os's room-area enemy cap. This is only the
// encounter-budget portion of Gr; its general intent/response system is not
// implemented. During resident encounters Up explicitly forces BUILD and
// suppresses its ordinary reactive response scheduler.
export function sourceTouchMode(env=globalThis){const w=env.window;if(!w)return false;return !!(w.matchMedia?.('(pointer: coarse)').matches||(env.navigator?.maxTouchPoints||0)>0||('ontouchstart' in w))}
export function sourceProjectileBudget(round){return round>=6?30:22}
export function sourcePatternThreshold(budget,touch=false){return Math.max(18,Math.min(touch?42:60,budget+24))*.55}
export function sourceEncounterLimits(room,round,touch=false){let area=room.width*room.height;if(room.boundary){area=0;const p=room.boundary.points;for(let i=0;i<p.length;i++)area+=p[i].x*p[(i+1)%p.length].y-p[(i+1)%p.length].x*p[i].y;area=Math.abs(area)*.5}const base=touch?24:36;return {directorBudget:sourceProjectileBudget(round),projectileLimit:touch?56:80,enemyLimit:Math.max(14,Math.min(base,Math.round(base*Math.sqrt(area/1183948)))),touch}}
