// dd-engine-v88 Ch: render both warning and execution, including the summon
// markers, cyan corridor endpoint and circular warning progress indicator.
export function drawBossTelegraph(ctx,boss,spec){if(!boss.pattern71||!spec)return;const warn=boss.patternWarn71>0;ctx.save();ctx.translate(boss.x,boss.y);ctx.lineWidth=warn?2:1.5;ctx.strokeStyle=spec.color;ctx.fillStyle=spec.color;ctx.globalAlpha=warn?.8:.35;ctx.setLineDash(warn?[10,9]:[]);if(boss.pattern71==='ring'||boss.pattern71==='spiral'){ctx.beginPath();ctx.arc(0,0,82,0,2*Math.PI);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle='#67e8f9';ctx.lineWidth=4;const a=boss.patternGap71;for(const off of [-.55,.55]){ctx.beginPath();ctx.moveTo(50*Math.cos(a+off),50*Math.sin(a+off));ctx.lineTo(240*Math.cos(a+off),240*Math.sin(a+off));ctx.stroke()}ctx.beginPath();ctx.arc(218*Math.cos(a),218*Math.sin(a),9,0,2*Math.PI);ctx.stroke()}else if(boss.pattern71==='summon'){for(let i=0;i<2;i++){const a=(boss.patternGap71||0)+Math.PI+.7*(i-.5);ctx.beginPath();ctx.arc(190*Math.cos(a),190*Math.sin(a),24,0,2*Math.PI);ctx.stroke()}}else{const a=boss.patternAim71,spread=boss.pattern71==='fan'?spec.spread/2:.23;for(const off of [-spread,0,spread]){ctx.beginPath();ctx.moveTo(44*Math.cos(a+off),44*Math.sin(a+off));ctx.lineTo(340*Math.cos(a+off),340*Math.sin(a+off));ctx.stroke()}}if(warn){ctx.setLineDash([]);ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,boss.r+8,-Math.PI/2,-Math.PI/2+2*Math.PI*(1-boss.patternWarn71/spec.warn));ctx.stroke()}ctx.restore()}

// dd-engine-v88 ddBossFloorCues + wf. This is rendering only: the sweep
// trajectory, hit radius and duration continue to be driven by updateAnden.
export function drawBossSweep(ctx,boss,time){
 const sw=boss.sweep;if(!sw)return;
 const angle=sw.a0+sw.dir*Math.min(1,Math.max(0,(sw.t-sw.warn)/sw.fire))*sw.arc;
 const ex=boss.x+720*Math.cos(angle),ey=boss.y+720*Math.sin(angle);
 ctx.save();ctx.lineCap='round';
 if(sw.t<sw.warn){
  const end=sw.a0+sw.dir*sw.arc,steps=Math.max(6,Math.ceil(Math.abs(end-sw.a0)/(Math.PI/30)));
  ctx.beginPath();ctx.moveTo(boss.x,boss.y);for(let i=0;i<=steps;i++){const a=sw.a0+(end-sw.a0)*i/steps;ctx.lineTo(boss.x+720*Math.cos(a),boss.y+720*Math.sin(a))}ctx.closePath();ctx.globalAlpha=.06;ctx.fillStyle='#f43f5e';ctx.fill();
  ctx.globalAlpha=.4+.25*Math.sin(18*time);ctx.strokeStyle='#fda4af';ctx.lineWidth=3;ctx.setLineDash([12,10]);
 }else{
  ctx.globalAlpha=.35;ctx.strokeStyle='#f43f5e';ctx.lineWidth=26;ctx.beginPath();ctx.moveTo(boss.x,boss.y);ctx.lineTo(ex,ey);ctx.stroke();
  ctx.globalAlpha=.95;ctx.strokeStyle='#fecdd3';ctx.lineWidth=6;
 }
 ctx.beginPath();ctx.moveTo(boss.x,boss.y);ctx.lineTo(ex,ey);ctx.stroke();ctx.restore();
}
