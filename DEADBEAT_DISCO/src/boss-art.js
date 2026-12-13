// dd-world-24 and final Bf wrapper: slug mapping, anchor/revision gate,
// figure sizes, entrance and fallback poses. Glow, white silhouette, breathing
// speed estimation and dice feedback are not yet complete ports.
export const BOSS_ART=Object.freeze({anden:['boss_00_anden',196],magneta:['boss_01_magneta',190],bufe:['boss_02_bufe',178],cajero:['boss_03_cajero',190],pogo:['boss_04_pogo',186],oficiante:['boss_05_oficiante',194],matarife:['boss_06_matarife',188],imitador:['boss_07_imitador',192],traidor:['boss_08_traidor',200],nucleo:['boss_09_nucleo',204]});
export function bossArtState(boss){return boss._ddaDead?'death':boss.pattern71||boss.phase==='sweep'||boss._ddaAttackT>0?'attack':boss.exposedT>0?'recover':'idle'}
export function resolveBossArt(assets,boss,state=bossArtState(boss)){
 const spec=BOSS_ART[boss.resident];if(!spec)return null;const [slug,height]=spec,idleId=slug+'_idle',idle=assets.meta?.[idleId],idleImage=assets.get(idleId);if(!idleImage||!idle)return null;
 const wanted=({idle:'idle',attack:'attack',recover:'hit',hit:'hit',death:'death'})[state]||'idle',candidate=slug+'_'+wanted,other=assets.meta?.[candidate];
 const use=wanted!=='idle'&&idle.anchors&&other?.anchors&&(other.rev||null)===(idle.rev||null)&&assets.get(candidate);const id=use?candidate:idleId,entry=use?other:idle,im=use||idleImage,anchors=entry.anchors||{foot:[.5,.97],unit:.9};return {id,im,height,foot:anchors.foot,unit:anchors.unit,dedicated:!!use||wanted==='idle'};
}
export function drawBossArt(ctx,assets,boss,player,time){
 const state=bossArtState(boss),frame=resolveBossArt(assets,boss,state);if(!frame)return false;const r=Math.max(16,boss.r||34),height=frame.height*Math.pow(Math.max(.6,Math.min(2,r/34)),.75),iw=frame.im.naturalWidth||frame.im.width,ih=frame.im.naturalHeight||frame.im.height;if(!iw||!ih)return false;
 const entrance=Math.max(0,Math.min(1,1-(boss.entrance||0)/1.3)),grow=.78+.22*entrance,flash=Math.min(1,(boss.hitFlash||0)/.12),scale=height/(frame.unit*ih),w=iw*scale,h=ih*scale;
 ctx.save();if(state==='death'){const a=Math.max(0,Math.min(1,(boss.age||0)/(boss.duration||1))),fade=a<.6?1:Math.max(0,1-(a-.6)/.4),fall=Math.max(0,(a-.04)/.96),ease=1-(1-fall)**2,flip=!!boss.flip,back=(flip?1:-1)*10*(1-(1-a)**2)*(height/190);ctx.globalAlpha*=fade;ctx.translate(boss.x+back,boss.y+.8*r);if(flip)ctx.scale(-1,1);if(!frame.dedicated){ctx.rotate(-.09*ease);ctx.scale(1+.16*ease,Math.max(.24,1-.62*ease))}ctx.drawImage(frame.im,-frame.foot[0]*w,-frame.foot[1]*h,w,h);ctx.restore();return true}ctx.globalAlpha*=.25+.75*entrance;ctx.translate(boss.x,boss.y+.8*r);ctx.scale(player.x<boss.x?-grow:grow,grow);
 if(state==='attack'&&!frame.dedicated){ctx.rotate(.07);ctx.scale(1.045,.965);ctx.translate(0,-2*height/190)}else if(state==='attack')ctx.scale(1,1+Math.sin(time*11)*.006);else ctx.scale(1,1+Math.sin(time*2.1+boss.x*.01)*.009);
 if(state==='recover'&&!frame.dedicated){ctx.rotate(-.05);ctx.scale(1.02,.975)}if(flash){ctx.rotate(-.03*flash);ctx.scale(1+.025*flash,1-.035*flash)}ctx.drawImage(frame.im,-frame.foot[0]*w,-frame.foot[1]*h,w,h);ctx.restore();return true;
}
