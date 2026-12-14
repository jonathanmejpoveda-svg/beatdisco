// Partial port of wh/Th/vh from dd-engine-v88. Source handles projectile
// budgets, zones and gap safety through engine-global state; those are passed
// as callbacks by the caller. It is not the complete resident AI.
const angularDistance=(a,b)=>{let d=Math.abs(a-b)%(2*Math.PI);return d>Math.PI?2*Math.PI-d:d};
export function tickBossPattern(boss,player,dt,definitions,{chooseGap=()=>null,gapSafe=()=>true,fire=()=>{},summon=()=>false,blocked=()=>false}={}){
 if(boss.phase==='sweep'||boss.entrance>0)return;
 if(!boss.pattern71){
  boss.attackTimer-=dt;if(boss.attackTimer>0)return;
  if(blocked()){boss.attackTimer=.3;return}
  const patterns=boss.patterns72,index=boss.patternIndex71||0;
  let pattern=patterns[index%patterns.length];boss.patternIndex71=index+1;
  if(boss.final&&boss.finalStage>=2&&index%5===4&&boss.addsSpawned<boss.addsMax)pattern='summon';
  else if(boss.phase==='berserk')pattern=index%2?'spiral':'burst';
  const spec=definitions[pattern],gap=chooseGap(boss,player);
  if(!spec)throw Error(`Patrón desconocido ${pattern}`);
  if((pattern==='ring'||pattern==='spiral')&&gap===null){boss.attackTimer=.6;return}
  boss.pattern71=pattern;boss.patternAim71=Math.atan2(player.y-boss.y,player.x-boss.x);boss.patternGap71=gap===null?boss.patternAim71:gap;
  boss.patternWarn71=spec.warn;boss.patternExec71=0;boss.patternShot71=0;boss.patternStep71=0;boss.patternSpin71=boss.patternGap71+Math.PI/2;boss.exposedT=Math.max(boss.exposedT||0,spec.warn);boss.attackTimer=999;return;
 }
 const spec=definitions[boss.pattern71],pattern=boss.pattern71;
 if(boss.patternWarn71>0){boss.patternWarn71=Math.max(0,boss.patternWarn71-dt);return}
 if((pattern==='ring'||pattern==='spiral')&&!gapSafe(boss,boss.patternGap71)) {boss.pattern71='';boss.patternWarn71=0;boss.attackTimer=.6;boss.exposedT=.5;return}
 boss.patternExec71+=dt;boss.patternStep71-=dt;
 const emit=(angle,speed)=>fire(boss,angle,speed,boss.residentColor72||spec.color,pattern);
 if(pattern==='fan'&&boss.patternShot71===0){const count=boss.phase==='berserk'?7:spec.shots;for(let i=0;i<count;i++)emit(boss.patternAim71+(i-(count-1)/2)*spec.spread/(count-1),spec.speed+i%2*18);boss.patternShot71=count}
 else if(pattern==='ring'&&boss.patternShot71===0){for(let i=0;i<spec.shots;i++){const a=i*Math.PI*2/spec.shots;if(angularDistance(a,boss.patternGap71)>=spec.gap/2)emit(a,spec.speed+i%2*22)}boss.patternShot71=spec.shots}
 else if(pattern==='spiral'&&boss.patternStep71<=0&&boss.patternShot71<spec.shots){const a=boss.patternSpin71+.23*boss.patternShot71;for(const offset of [0,Math.PI])if(angularDistance(a+offset,boss.patternGap71)>.62)emit(a+offset,spec.speed);boss.patternShot71+=2;boss.patternStep71=spec.step}
 else if(pattern==='burst'&&boss.patternStep71<=0&&boss.patternShot71<spec.shots){for(let i=-1;i<=1;i++)emit(boss.patternAim71+.115*i,spec.speed+boss.patternShot71%2*15);boss.patternShot71+=3;boss.patternStep71=spec.step}
 else if(pattern==='summon'&&boss.patternShot71===0){for(let i=0;i<spec.shots;i++)summon(boss,i);boss.patternShot71=spec.shots}
 if((pattern==='spiral'||pattern==='burst')?boss.patternShot71>=spec.shots:boss.patternShot71>0){boss.pattern71='';boss.patternWarn71=0;boss.exposedT=spec.recover;boss.attackTimer=spec.recover+Math.max(.65,1.5/(boss.variantAttack*(boss.final&&boss.finalAttackMult||1)))}
}
