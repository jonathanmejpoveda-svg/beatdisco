// Isolated source adapter for dd-engine-v88 Sh/Kr and boss damage mitigation.
// Not wired into campaign encounters yet: collision placement, room lifecycle,
// spawn visuals and enemy creation must be provided by the eventual caller.
export function queueResidentMinion(boss,index,player,{pending,enemyCount,enemyLimit,findOpen,inGap=()=>false,blocked=()=>false}){
 if(blocked()||boss.noAdds||boss.addsSpawned>=boss.addsMax||enemyCount+pending.length>=enemyLimit-1)return false;
 const angle=(boss.patternGap71||0)+Math.PI+.7*(index-.5);
 const pos=findOpen(boss.x+190*Math.cos(angle),boss.y+190*Math.sin(angle),22);
 if(!pos||Math.hypot(pos.x-player.x,pos.y-player.y)<130||inGap(pos.x,pos.y,26))return false;
 pending.push({x:pos.x,y:pos.y,type:index%2?'speaker':'dancer',elite:false,t:.9,max:.9,bossAdd71:true,bossMul72:{speed:boss.addSpeedMul||1,credit:boss.addsDropCredits||0}});
 boss.addsSpawned++;return true;
}
// Source wa / melee collision applies both multipliers independently.
export function residentDamageMultiplier(boss){return (boss.exposedT>0?1.5:1)*(boss.addsAlive>0?.65:1)}
