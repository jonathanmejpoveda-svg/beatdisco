import {bossContentTop,drawBossGlow,drawBossShadow,blitBossFrame,drawBossFreeze,drawBossHealth} from './boss-visuals.js';
// dd-world-24 and final Bf wrapper: slug mapping, anchor/revision gate,
// figure sizes, entrance and fallback poses. Dice feedback remains unported.
export const BOSS_ART=Object.freeze({anden:['boss_00_anden',196],magneta:['boss_01_magneta',190],bufe:['boss_02_bufe',178],cajero:['boss_03_cajero',190],pogo:['boss_04_pogo',186],oficiante:['boss_05_oficiante',194],matarife:['boss_06_matarife',188],imitador:['boss_07_imitador',192],traidor:['boss_08_traidor',200],nucleo:['boss_09_nucleo',204]});
export function bossArtState(boss){return boss._ddaDead?'death':boss.pattern71||boss.phase==='sweep'||boss._ddaAttackT>0?'attack':boss.exposedT>0?'recover':'idle'}
export function resolveBossArt(assets,boss,state=bossArtState(boss)){
 const spec=BOSS_ART[boss.resident];if(!spec)return null;const [slug,height]=spec,idleId=slug+'_idle',idle=assets.meta?.[idleId],idleImage=assets.get(idleId);if(!idleImage||!idle)return null;
 const wanted=({idle:'idle',attack:'attack',recover:'hit',hit:'hit',death:'death'})[state]||'idle',candidate=slug+'_'+wanted,other=assets.meta?.[candidate];
 const use=wanted!=='idle'&&idle.anchors&&other?.anchors&&(other.rev||null)===(idle.rev||null)&&assets.get(candidate);const id=use?candidate:idleId,entry=use?other:idle,im=use||idleImage,anchors=entry.anchors||{foot:[.5,.97],unit:.9};return {id,im,height,foot:anchors.foot,unit:anchors.unit,dedicated:!!use||wanted==='idle'};
}
// Final dd-engine-v88 Bf wrapper: protection/exposure arcs are split around
// the figure. The geometry is visual only; it does not grant protection.
export function drawBossRings(ctx,boss,time,front){if(!(boss.exposedT>0||(boss.addsAlive||0)>0||boss.freezeTimer>0))return;const {x,y,r}=boss;ctx.save();ctx.beginPath();ctx.rect(x-4*r,front?y:y-4*r,8*r,4*r);ctx.clip();if(boss.freezeTimer>0){ctx.strokeStyle='#67e8f9';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r+8,0,2*Math.PI);ctx.stroke()}if(boss.exposedT>0){ctx.strokeStyle='#67e8f9';ctx.lineWidth=4;ctx.globalAlpha=.6+.4*Math.sin(12*time);ctx.beginPath();ctx.arc(x,y,r+12,0,2*Math.PI);ctx.stroke();ctx.globalAlpha=1}if((boss.addsAlive||0)>0){ctx.strokeStyle='#22d3ee';ctx.lineWidth=3;ctx.setLineDash([10,8]);ctx.globalAlpha=.75;ctx.beginPath();ctx.arc(x,y,r+18+2*Math.sin(5*time),1.2*time,1.2*time+1.2*Math.PI);ctx.stroke();ctx.setLineDash([])}ctx.restore()}
// DD_WORLD.drawBoss estimates velocity between frames. This remains a
// procedural pose over a source image, not a recovered sprite animation.
const bossMotion=new WeakMap();
export function sourceBossPose({state,dedicated,frozen,entrance,speed,berserk,time,x,height,flash}){
 const k=height/190;let bob=0,tilt=0,sx=1,sy=1;
 if(!frozen){if(state==='attack'){if(dedicated)sy=1+Math.sin(time*11)*.006;else{tilt=.07;sx=1.045;sy=.965;bob=-2*k}}else if(entrance>=1&&speed>12){const cycle=time*(berserk?7.6:5.2);bob=-Math.abs(Math.sin(cycle))*2.4*k;tilt=Math.sin(cycle)*.016}else sy=1+Math.sin(time*2.1+x*.01)*.009;
  if(state==='recover'&&!dedicated){tilt-=.05;sx*=1.02;sy*=.975}}
 const n=Math.min(1,Math.max(0,flash)/.12);if(n>0){tilt-=.03*n;sx*=1+.025*n;sy*=1-.035*n}return {bob,tilt,sx,sy};
}
function motionSpeed(boss,time){const m=bossMotion.get(boss);let speed=0;if(m&&time>m.time){const instantaneous=Math.hypot(boss.x-m.x,boss.y-m.y)/Math.max(.001,time-m.time);speed=m.speed+(Math.min(600,instantaneous)-m.speed)*.35}else if(m&&time===m.time)speed=m.speed;bossMotion.set(boss,{x:boss.x,y:boss.y,time,speed});return speed}
export function drawBossArt(ctx,assets,boss,player,time){
 const state=bossArtState(boss),frame=resolveBossArt(assets,boss,state);if(!frame)return false;const r=Math.max(16,boss.r||34),height=frame.height*Math.pow(Math.max(.6,Math.min(2,r/34)),.75),iw=frame.im.naturalWidth||frame.im.width,ih=frame.im.naturalHeight||frame.im.height;if(!iw||!ih)return false;
 // DD_WORLD.setSmooth: isolate the setting so other renderer layers retain theirs.
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 const entrance=Math.max(0,Math.min(1,1-(boss.entrance||0)/1.3)),grow=.78+.22*entrance,alpha=.25+.75*entrance,footY=boss.y+.8*r,berserk=!!boss.berserk||boss.phase==='berserk';
 drawBossRings(ctx,boss,time,false);
 if(state==='death'){
  const a=Math.max(0,Math.min(1,(boss.age||0)/(boss.duration||1))),fade=a<.6?1:Math.max(0,1-(a-.6)/.4),fall=Math.max(0,(a-.04)/.96),ease=1-(1-fall)**2,flip=!!boss.flip,back=(flip?1:-1)*10*(1-(1-a)**2)*(height/190),flash=(a<.06?a/.06:Math.max(0,1-(a-.06)/.24))*.62;
  drawBossGlow(ctx,boss.x,footY-height*.42,height*(.66+.5*a),boss.color||'#ff2d7a',.2*fade);drawBossShadow(ctx,boss.x+back,footY,Math.max(r*1.5,height*.25),Math.max(8,r*.5),.62*fade);
  ctx.save();ctx.globalAlpha*=fade;ctx.translate(boss.x+back,footY);if(flip)ctx.scale(-1,1);if(!frame.dedicated){ctx.rotate(-.09*ease);ctx.scale(1+.16*ease,Math.max(.24,1-.62*ease))}blitBossFrame(ctx,frame,height,boss.resident,flash,.62,false,time);ctx.restore();ctx.restore();return true;
 }
 const pose=sourceBossPose({state,dedicated:frame.dedicated,frozen:boss.freezeTimer>0,entrance,speed:motionSpeed(boss,time),berserk,time,x:boss.x,height,flash:boss.hitFlash||0}),flash=Math.min(1,Math.max(0,boss.hitFlash||0)/.12);
 drawBossGlow(ctx,boss.x,footY-height*.42,height*.66,berserk?'#ff3b2f':boss.color||'#ff2d7a',(berserk?.2+.08*Math.sin(time*9):.13)*alpha);drawBossShadow(ctx,boss.x,footY,Math.max(r*1.5,height*.25)*grow,Math.max(8,r*.5)*grow,.62*alpha);
 ctx.save();ctx.globalAlpha*=alpha;ctx.translate(boss.x,footY+pose.bob);ctx.scale(player.x<boss.x?-grow:grow,grow);if(pose.tilt)ctx.rotate(pose.tilt);if(pose.sx!==1||pose.sy!==1)ctx.scale(pose.sx,pose.sy);blitBossFrame(ctx,frame,height,boss.resident,.36*flash*flash,.36,berserk,time);ctx.restore();
 if(boss.freezeTimer>0)drawBossFreeze(ctx,boss.x,footY,height);const lift=Math.max(0,(frame.foot[1]-bossContentTop(frame.im))*height/frame.unit-height);drawBossHealth(ctx,boss,footY-(height+lift)*grow,alpha);drawBossRings(ctx,boss,time,true);ctx.restore();return true;
}
