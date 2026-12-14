// dd-engine-v88: Lp's round-dependent projectile budget, Th's defer
// threshold, Qt/Mh limits and Os's room-area enemy cap. This is only the
// encounter-budget portion of Gr. The partial intent/response adapter below
// omits unavailable wave systems. During resident encounters Up forces BUILD and
// suppresses its ordinary reactive response scheduler.
export function sourceTouchMode(env=globalThis){const w=env.window;if(!w)return false;return !!(w.matchMedia?.('(pointer: coarse)').matches||(env.navigator?.maxTouchPoints||0)>0||('ontouchstart' in w))}
export function sourceProjectileBudget(round){return round>=6?30:22}
export function sourcePatternThreshold(budget,touch=false){return Math.max(18,Math.min(touch?42:60,budget+24))*.55}
export function sourceEncounterLimits(room,round,touch=false){let area=room.width*room.height;if(room.boundary){area=0;const p=room.boundary.points;for(let i=0;i<p.length;i++)area+=p[i].x*p[(i+1)%p.length].y-p[(i+1)%p.length].x*p[i].y;area=Math.abs(area)*.5}const base=touch?24:36;return {directorBudget:sourceProjectileBudget(round),projectileLimit:touch?56:80,enemyLimit:Math.max(14,Math.min(base,Math.round(base*Math.sqrt(area/1183948)))),touch}}

// Partial Gr/Lp/Gp/Up adapter. The room game lacks the source wave counters,
// combo, laser, elite/challenge and spawn systems; its room clock and living
// enemies stand in for an active wave, and missing inputs are not fabricated.
const INTENT_DURATION={BREATHER:4.5,BUILD:5,PRESSURE:7,FLANK:7,TRAP:7,CROWD:7,HUNT:8,RECOVERY:5,TEMPTATION:6,CHAOS:9,CLIMAX:10,INTERCEPT:6};
const INTENT_SLOTS={BREATHER:-2,PRESSURE:1,RECOVERY:-1,CHAOS:1,CLIMAX:1};
const INTENT_PRESSURE={BREATHER:0,BUILD:.25,RECOVERY:.2,TEMPTATION:.4,PRESSURE:.7,FLANK:.7,TRAP:.75,CROWD:.8,HUNT:.85,INTERCEPT:.75,CHAOS:.9,CLIMAX:1};
export function createReactiveDirector(){return {time:0,intent:'BUILD',intentT:0,intentDur:4,intentHist:[],profile:[],moveAvg:0,stationary:0,killAcc:0,dmgT:-99,dmgRecent:0,lastPressureT:-99,lastRecoveryT:-99,lastTemptT:-99,near:0,slots:2,pressure:0}}
export function reactiveIntentWeights(d,round,phase='BUILD'){
 const has=p=>d.profile.includes(p),w={PRESSURE:3,FLANK:2,CROWD:2,TRAP:round>=3?2:0,HUNT:round>=3?1.5:0,CHAOS:round>=4?1.2:0,TEMPTATION:d.time-d.lastTemptT>30?1:0,BUILD:1,INTERCEPT:0};
 if(has('CAMPING')){w.FLANK*=3;w.CHAOS=1.6*(w.CHAOS||0)+.8;w.TRAP=1.5*(w.TRAP||0)+.5}if(has('MOBILE')){w.TRAP*=2.5;w.FLANK*=1.5;w.INTERCEPT=2.5*(w.INTERCEPT||0)+1}if(has('AGGRESSIVE'))w.FLANK*=1.4;if(has('HIGH_COMBO')){w.TEMPTATION*=2;w.CHAOS=1.5*(w.CHAOS||0)}if(has('CROWD_CLEARER'))w.CROWD*=2.5;if(has('FAST_KILLER'))w.HUNT*=1.6;if(has('DEFENSIVE')){w.PRESSURE*=.5;w.BUILD*=1.5}if(d.time-d.lastPressureT>12){w.PRESSURE*=1.3;w.FLANK*=1.2;w.CROWD*=1.2}if(phase==='BUILD'){w.BUILD*=1.6;w.PRESSURE*=.8}else if(phase==='COMPLICATION'){w.TRAP=1.5*(w.TRAP||0)+.5;w.CROWD*=1.4}else if(phase==='CHAOS'){w.CHAOS=2*(w.CHAOS||0)+1;w.CROWD*=1.3}else if(phase==='CLIMAX'){w.CLIMAX=2.6;w.HUNT=1.4*(w.HUNT||0)}
 for(const k in w)w[k]*=Math.pow(.45,d.intentHist.slice(-4).filter(v=>v===k).length);if(d.intent)w[d.intent]=0;return w;
}
function setIntent(d,intent){d.intent=intent;d.intentT=0;d.intentDur=INTENT_DURATION[intent]||6;d.intentHist.push(intent);if(d.intentHist.length>8)d.intentHist.shift();if((INTENT_PRESSURE[intent]||0)>=.7)d.lastPressureT=d.time;if(intent==='RECOVERY')d.lastRecoveryT=d.time;if(intent==='TEMPTATION')d.lastTemptT=d.time}
export function updateReactiveDirector(d,{dt,player,enemies,health,maxHealth,round,boss=false,active=true,phase='BUILD',random=Math.random}){
 d.time+=dt;d.boss=boss;d.reactCd=Math.max(0,(d.reactCd||0)-dt);const velocity=Math.hypot(player.vx||0,player.vy||0);d.moveAvg+=((velocity>40?1:0)-d.moveAvg)*Math.min(1,dt/2.5);d.stationary=velocity<40?d.stationary+dt:0;d.killAcc*=Math.exp(-dt/4);d.dmgRecent*=Math.exp(-dt/8);d.near=enemies.filter(e=>e.type!=='resident'&&Math.hypot(e.x-player.x,e.y-player.y)<240).length;
 const p=[];if(health<=Math.max(1,Math.ceil(.34*maxHealth)))p.push('LOW_HEALTH');if(d.stationary>5&&d.moveAvg<.4)p.push('CAMPING');if(d.moveAvg>.6)p.push('MOBILE');if(d.killAcc/4>.7)p.push('FAST_KILLER');if(d.near>=7&&d.killAcc/4>.45)p.push('CROWD_CLEARER');if(d.time-d.dmgT<12)p.push('DEFENSIVE');else if(d.killAcc/4>.45&&d.moveAvg<.45)p.push('AGGRESSIVE');if(d.dmgRecent>2.5||health<=1&&round>=3)p.push('STRUGGLING');if(d.killAcc/4>1.1&&round>=4)p.push('DOMINATION');d.profile=p;
 if(boss){if(d.intent!=='BUILD')setIntent(d,'BUILD')}else if(active){d.intentT+=dt;if(d.intentT>=d.intentDur){let next=null;if(p.includes('LOW_HEALTH')&&d.time-d.lastRecoveryT>22)next='RECOVERY';else if(d.intentHist.length>=3&&!d.intentHist.slice(-3).includes('BREATHER')&&random()<.8)next='BREATHER';else if(p.includes('STRUGGLING')&&d.time-d.lastRecoveryT>18)next='RECOVERY';else if(p.includes('CAMPING')&&d.time-d.lastPressureT>7)next=['FLANK','TRAP','PRESSURE'][Math.floor(random()*3)%3];else if(p.includes('MOBILE')&&d.moveAvg>.65&&d.time-d.lastPressureT>9)next='INTERCEPT';if(!next){const weights=reactiveIntentWeights(d,round,phase),total=Object.values(weights).reduce((a,b)=>a+b,0);let r=random()*total;next='BUILD';for(const [k,v] of Object.entries(weights)){if(r<v){next=k;break}r-=v}}setIntent(d,next)}}
 d.slots=Math.max(1,Math.min(8,2+Math.floor(round/3)+Math.floor(d.stationary/8)+(INTENT_SLOTS[d.intent]||0)+(phase==='CHAOS'||phase==='CLIMAX'?1:0)));d.pressure=Math.min(1,.45*(INTENT_PRESSURE[d.intent]||.3)+.25*Math.min(1,d.slots/8)+.2*Math.min(1,d.near/8)+(p.includes('LOW_HEALTH')?.1:0));return d;
}
export function directorDamage(d){d.dmgT=d.time;d.dmgRecent++}
export function directorKill(d){d.killAcc++}

const SLOT_RADIUS={dancer:360,sprinter:380,tank:330,speaker:430};
const SLOT_INITIAL={dancer:'dance',sprinter:'stalk',tank:'advance',speaker:'kite'};
const SLOT_RELEASE={sprinter:.7,tank:2,speaker:1.4};
export function releaseAttackSlot(e,delay){e.attackSlot=false;e.attackSlotCd=delay;e.attackSlotT=0;e.attackWaitT=0;e.st=null;e.dashing=false;e.charging=false;e.feinting=false;e.feintT=0}
// Source scheduler at dd-engine-v88 ~23504k: wait, priority, type limits,
// far/over-budget release and clear-wave exemption. Line of sight uses room
// collision as supplied by the caller; sector/orbit steering remains adapted.
export function updateAttackSlots(d,enemies,player,dt,{round,clearing=false,hasLine=()=>true}={}){
 const actors=enemies.filter(e=>e.hp>0&&SLOT_RADIUS[e.type]);const count={dancer:0,sprinter:0,tank:0,speaker:0};let occupied=0,longest=0;
 for(const e of actors){e.attackSlotCd=Math.max(0,(e.attackSlotCd||0)-dt);if(e.attackSlot){count[e.type]++;occupied++}else{e.attackWaitT=Math.min(18,(e.attackWaitT||0)+dt);if(!e.attackSlotCd&&Math.hypot(e.x-player.x,e.y-player.y)<SLOT_RADIUS[e.type])longest=Math.max(longest,e.attackWaitT)}}
 for(const e of actors){if(!e.attackSlot)continue;e.attackSlotT=(e.attackSlotT||0)+dt;const distance=Math.hypot(e.x-player.x,e.y-player.y),idle=e.st===SLOT_INITIAL[e.type],far=distance>560,rotate=longest>1.4&&e.attackSlotT>5.4&&idle,over=!clearing&&occupied>d.slots&&idle&&e.attackSlotT>.65;if(far||rotate||over){releaseAttackSlot(e,far||over?.25:.9);count[e.type]--;occupied--}}
 const candidates=actors.filter(e=>!e.attackSlot&&!e.attackSlotCd).map(e=>{const distance=Math.hypot(e.x-player.x,e.y-player.y);return {e,distance,score:64*(e.attackWaitT||0)+(hasLine(e,player)?52:0)-.18*distance+(e.elite?7:0)+(e.guardian?5:0)}}).filter(c=>c.distance<SLOT_RADIUS[c.e.type]).sort((a,b)=>b.score-a.score||a.distance-b.distance);
 for(const {e} of candidates){if(!clearing&&occupied>=d.slots)break;const limit=e.type==='sprinter'?(round>=6?2:1):e.type==='tank'?(round>=4?2:1):e.type==='speaker'?(round>=4?1:0):99;if(!clearing&&count[e.type]>=limit)continue;e.attackSlot=true;e.attackSlotT=0;e.attackWaitT=0;e.st=SLOT_INITIAL[e.type];e.stT=0;e.aimLocked=false;count[e.type]++;occupied++}return occupied;
}
export function finishAttackSlot(e,previousState){if(e.attackSlot&&previousState==='recover'&&e.st===SLOT_INITIAL[e.type]&&SLOT_RELEASE[e.type])releaseAttackSlot(e,SLOT_RELEASE[e.type])}

// Up's HIGH_MOVEMENT response list/weights. The modular room has no source
// Ko/Jo wave-spawn counters: living enemies approximate an active encounter.
// Unsupported responses remain explicit no-ops, rather than being replaced by
// a guaranteed gap or an invented attack.
export function selectMovementResponse(d,{random=Math.random,canGap=false}={}){
 if(d.intent==='BUILD'&&d.boss)return null;if(d.reactCd>0||!d.profile.includes('MOBILE')||d.moveAvg<=.65||d.time-d.lastPressureT<=8)return null;
 const options=[['STANCE_INTERCEPT',3,8],['SPAWN_LEAD',2.5,8],['LASER_INTERCEPT',1.5+(d.moveAvg>.85?.75:0),16],['STANCE_PRESSURE',1.5,6],['STAGE_BARRIER',2.5,30],['STAGE_GAP',2,34]].filter(([key,,cd])=>(key!=='STAGE_GAP'||canGap)&&d.time-((d.responseTimes||{})[key]??-99)>=cd);
 const history=d.responseHistory||[],last=history.at(-1);let list=options.map(([key,weight])=>({key,weight:weight*Math.pow(.35,history.slice(-3).filter(x=>x===key).length)}));if(list.length>1)list=list.filter(v=>v.key!==last);if(!list.length)return null;let n=random()*list.reduce((a,b)=>a+b.weight,0),selected=list[0].key;for(const item of list){if(n<item.weight){selected=item.key;break}n-=item.weight}d.responseTimes||={};d.responseTimes[selected]=d.time;d.responseHistory=[...history,selected].slice(-6);d.reactCd=8;d.lastPressureT=d.time;if(selected==='STANCE_INTERCEPT')setIntent(d,'INTERCEPT');if(selected==='STANCE_PRESSURE')setIntent(d,'PRESSURE');return selected;
}
