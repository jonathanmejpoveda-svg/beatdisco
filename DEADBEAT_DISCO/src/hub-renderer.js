import {HUB_STATIONS,HUB_ZONES,HUB_LIGHTS,HUB_MARKINGS,HUB_SPAWN,HUB_LAYOUT,hubBasePoint,nearestHubStation} from './hub.js';
import {flashOpacity} from './visual-effects.js';

function clamp01(v){return Math.max(0,Math.min(1,v));}
function pulse(time,speed,phase=0){return 0.5+0.5*Math.sin(time*speed+phase);}
const HUB_BASE_WIDTH=2500,HUB_BASE_HEIGHT=1860;
function applyHubDesignTransform(ctx){ctx.translate(HUB_LAYOUT.offsetX,HUB_LAYOUT.offsetY);ctx.scale(HUB_LAYOUT.scaleX,HUB_LAYOUT.scaleY);}

export function drawHubFloor(ctx, room, assets, time){
  const W=room.width, H=room.height;
  // Base industrial concrete/metal fill
  ctx.save();
  applyHubDesignTransform(ctx);
  ctx.fillStyle='#18131d';
  ctx.fillRect(0,0,HUB_BASE_WIDTH,HUB_BASE_HEIGHT);

  // Metal plate grid
  ctx.strokeStyle='rgba(255,255,255,0.035)';
  ctx.lineWidth=1;
  for(let x=290;x<=2210;x+=96){ ctx.beginPath(); ctx.moveTo(x,265); ctx.lineTo(x,1585); ctx.stroke(); }
  for(let y=265;y<=1585;y+=96){ ctx.beginPath(); ctx.moveTo(290,y); ctx.lineTo(2210,y); ctx.stroke(); }

  // Darker industrial panels
  for(let gx=0;gx<20;gx++){
    for(let gy=0;gy<14;gy++){
      const px=290+gx*96, py=265+gy*96;
      if((gx+gy)%3===0){ ctx.fillStyle='rgba(0,0,0,0.10)'; ctx.fillRect(px+2,py+2,92,92); }
      // rivets
      ctx.fillStyle='rgba(255,220,180,0.05)';
      for(const [rx,ry] of [[6,6],[90,6],[6,90],[90,90]]){ ctx.fillRect(px+rx,py+ry,2,2); }
    }
  }

  ctx.restore();
  // Zone floor pads / markings are already expressed in expanded world space.
  for(const m of HUB_MARKINGS){
    ctx.save();
    ctx.globalAlpha=m.a ?? 0.08;
    ctx.fillStyle=m.color || '#fff';
    if(m.type==='walkway'){
      ctx.fillRect(m.x,m.y,m.w,m.h);
      ctx.globalAlpha=(m.a ?? 0.08)*1.8;
      ctx.strokeStyle=m.color; ctx.lineWidth=2;
      ctx.strokeRect(m.x+4,m.y+4,m.w-8,m.h-8);
      // chevrons
      ctx.globalAlpha=(m.a ?? 0.08)*1.2;
      ctx.beginPath();
      const step=28;
      if(m.h>m.w){
        for(let yy=m.y+20; yy<m.y+m.h-10; yy+=step){ ctx.moveTo(m.x+12,yy+10); ctx.lineTo(m.x+m.w/2,yy); ctx.lineTo(m.x+m.w-12,yy+10); }
      } else {
        for(let xx=m.x+20; xx<m.x+m.w-10; xx+=step){ ctx.moveTo(xx, m.y+10); ctx.lineTo(xx+10,m.y+m.h/2); ctx.lineTo(xx,m.y+m.h-10); }
      }
      ctx.stroke();
    } else if(m.type==='platform'){
      roundRect(ctx,m.x,m.y,m.w,m.h,10);
      ctx.fill();
      ctx.globalAlpha=(m.a ?? 0.08)*2.2;
      ctx.strokeStyle=m.color; ctx.lineWidth=2;
      roundRect(ctx,m.x,m.y,m.w,m.h,10); ctx.stroke();
      // inner border
      ctx.globalAlpha=(m.a ?? 0.08)*1.0;
      ctx.setLineDash([8,8]);
      roundRect(ctx,m.x+10,m.y+10,m.w-20,m.h-20,6); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // Central nexus ring (industrial/disco hybrid)
  const cx=1250, cy=935;
  // outer metal ring (legacy design coordinates mapped onto the expanded floor).
  ctx.save(); applyHubDesignTransform(ctx);
  ctx.strokeStyle='rgba(180,170,190,0.20)'; ctx.lineWidth=10;
  ctx.beginPath(); ctx.arc(cx,cy,270,0,Math.PI*2); ctx.stroke();
  ctx.strokeStyle='rgba(244,63,142,0.25)'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(cx,cy,274,0,Math.PI*2); ctx.stroke();
  ctx.strokeStyle='rgba(34,211,238,0.18)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(cx,cy,250,0,Math.PI*2); ctx.stroke();
  // radial ticks
  for(let i=0;i<24;i++){
    const a=(i/24)*Math.PI*2;
    const r0=i%6===0?228:246, r1=268;
    ctx.strokeStyle=i%6===0?'rgba(250,204,21,0.35)':'rgba(255,255,255,0.10)';
    ctx.lineWidth=i%6===0?3:1.5;
    ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0); ctx.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1); ctx.stroke();
  }
  // inner disco floor pattern
  for(let r=210;r>40;r-=34){
    ctx.strokeStyle=`rgba(244,63,142,${0.03 + (210-r)*0.0003})`;
    ctx.lineWidth=1;
    ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke();
  }
  ctx.restore();

  // Zone labels on floor (subtle)
  ctx.save();
  ctx.font='bold 11px monospace';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  for(const z of HUB_ZONES){
    if(z.id==='A') continue;
    ctx.globalAlpha=0.18;
    ctx.fillStyle=z.color;
    ctx.fillText(z.name, z.cx, z.cy + (z.id==='D'? -90 : z.id==='E'? 78 : 92));
  }
  ctx.restore();

  // Hazard stripes near grieta
  const hazardL=hubBasePoint(1120,1520,'D'),hazardR=hubBasePoint(1380,1520,'D');
  drawHazardStripes(ctx,hazardL.x-80*HUB_LAYOUT.scaleX,hazardL.y-11,160*HUB_LAYOUT.scaleX,22*HUB_LAYOUT.scaleY,time);
  drawHazardStripes(ctx,hazardR.x-80*HUB_LAYOUT.scaleX,hazardR.y-11,160*HUB_LAYOUT.scaleX,22*HUB_LAYOUT.scaleY,time);
}

function roundRect(ctx,x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}

function drawHazardStripes(ctx,x,y,w,h,time){
  ctx.save();
  ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
  ctx.fillStyle='rgba(250,204,21,0.18)';
  ctx.fillRect(x,y,w,h);
  ctx.fillStyle='rgba(20,15,10,0.55)';
  const off=((time*18)%28);
  for(let i=-40;i<w+40;i+=28){ ctx.beginPath(); ctx.moveTo(x+i+off,y); ctx.lineTo(x+i+14+off,y); ctx.lineTo(x+i-4+off,y+h); ctx.lineTo(x+i-18+off,y+h); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle='rgba(250,204,21,0.35)'; ctx.lineWidth=1;
  ctx.strokeRect(x+.5,y+.5,w-1,h-1);
  ctx.restore();
}

export function drawHubLights(ctx,time){
  ctx.save();
  ctx.globalCompositeOperation='screen';
  for(const l of HUB_LIGHTS){
    const p=pulse(time, l.pulse, (l.x+l.y)*0.01);
    const a=(l.a||0.1)*(0.7+0.5*p);
    const r=(l.r||120)*(0.96+0.06*p);
    const g=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,r);
    g.addColorStop(0, colorAlpha(l.color,a));
    g.addColorStop(0.45, colorAlpha(l.color,a*0.35));
    g.addColorStop(1, colorAlpha(l.color,0));
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.arc(l.x,l.y,r,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}

function colorAlpha(hex,a){
  // hex like #rrggbb
  const m=/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex||'#ffffff');
  if(!m) return `rgba(255,255,255,${a})`;
  return `rgba(${parseInt(m[1],16)},${parseInt(m[2],16)},${parseInt(m[3],16)},${clamp01(a)})`;
}

export function drawHubStructure(ctx,room,time){
  // Structural ceiling beams / overhead pipes drawn on floor layer as depth cues
  ctx.save(); applyHubDesignTransform(ctx);
  // top industrial beam
  ctx.fillStyle='rgba(28,24,34,0.75)';
  ctx.fillRect(480,320,1540,18);
  ctx.fillStyle='rgba(250,204,21,0.08)';
  ctx.fillRect(480,336,1540,3);
  // bolts
  ctx.fillStyle='rgba(255,220,160,0.15)';
  for(let x=500;x<2000;x+=80){ ctx.fillRect(x,325,4,3); ctx.fillRect(x,332,4,3); }

  // side conduits
  ctx.strokeStyle='rgba(120,110,130,0.30)'; ctx.lineWidth=6;
  ctx.beginPath(); ctx.moveTo(430,430); ctx.lineTo(430,1500); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2070,430); ctx.lineTo(2070,1500); ctx.stroke();
  ctx.strokeStyle='rgba(34,211,238,0.10)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(437,430); ctx.lineTo(437,1500); ctx.stroke();
  ctx.strokeStyle='rgba(244,63,142,0.10)';
  ctx.beginPath(); ctx.moveTo(2063,430); ctx.lineTo(2063,1500); ctx.stroke();

  // hanging cables (catenary-ish)
  for(const c of [{x0:700,x1:1100,y:360,sag:28,color:'#f43f8e'},{x0:1400,x1:1800,y:360,sag:28,color:'#22d3ee'},{x0:900,x1:1600,y:345,sag:42,color:'#a78bfa'}]){
    ctx.strokeStyle=colorAlpha(c.color,0.18); ctx.lineWidth=2;
    ctx.beginPath();
    for(let i=0;i<=20;i++){ const t=i/20; const x=c.x0+(c.x1-c.x0)*t; const y=c.y+Math.sin(t*Math.PI)*c.sag; if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }
    ctx.stroke();
  }

  // vertical support pillars shadows on floor (extra depth)
  for(const p of [[760,470],[2140,520],[500,1490],[1580,1280],[470,980],[2180,1250]]){
    ctx.fillStyle='rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(p[0]+10,p[1]+18,42,16,0,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}

export function drawHubArchProp(ctx,prop,time,assets){
  const a=prop.arch;
  ctx.save();
  if(a==='column'){
    const x=prop.x,y=prop.y,w=prop.width||90,h=prop.height||210;
    // base shadow
    ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x,y+10,w*0.42,14,0,0,Math.PI*2); ctx.fill();
    // column body
    const g=ctx.createLinearGradient(x-w/2,y-h,x+w/2,y);
    g.addColorStop(0,'#2a2433'); g.addColorStop(0.35,'#5a5368'); g.addColorStop(0.5,'#7a7388'); g.addColorStop(0.7,'#4a4458'); g.addColorStop(1,'#211c2a');
    ctx.fillStyle=g; roundRect(ctx,x-w/2+8,y-h+10,w-16,h-10,6); ctx.fill();
    // capital/base plates
    ctx.fillStyle='#3a3344'; ctx.fillRect(x-w/2+2,y-h+10,w-4,14); ctx.fillRect(x-w/2+2,y-14,w-4,14);
    // neon strip
    const p=pulse(time,1.8,prop.x*0.01);
    ctx.fillStyle=colorAlpha('#f43f8e',0.25+0.35*p);
    ctx.fillRect(x-w/2+12,y-h+34,5,h-60);
    ctx.fillStyle=colorAlpha('#22d3ee',0.15+0.25*(1-p));
    ctx.fillRect(x+w/2-17,y-h+34,5,h-60);
    // rivets
    ctx.fillStyle='rgba(255,220,160,0.25)';
    for(const yy of [y-h+16,y-h+56,y-h/2,y-24]){ ctx.fillRect(x-w/2+10,yy,3,3); ctx.fillRect(x+w/2-13,yy,3,3); }
    ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=1; roundRect(ctx,x-w/2+8,y-h+10,w-16,h-10,6); ctx.stroke();
  }
  else if(a==='amp'){
    const x=prop.x,y=prop.y,w=prop.width||70,h=prop.height||60;
    ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.fillRect(x-w/2+4,y-4,w-8,10);
    ctx.fillStyle='#2b2532'; roundRect(ctx,x-w/2,y-h,w,h,4); ctx.fill();
    ctx.strokeStyle='#6b6275'; ctx.lineWidth=1.5; roundRect(ctx,x-w/2,y-h,w,h,4); ctx.stroke();
    ctx.fillStyle='#141018'; ctx.beginPath(); ctx.arc(x,y-h/2+2,Math.min(w,h)*0.28,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#8b8295'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='#3a3344'; ctx.beginPath(); ctx.arc(x,y-h/2+2,Math.min(w,h)*0.12,0,Math.PI*2); ctx.fill();
    const p=pulse(time,8,prop.x);
    ctx.fillStyle=colorAlpha('#22d3ee',0.3+0.5*p); ctx.fillRect(x-w/2+6,y-h+6,w-12,4);
  }
  else if(a==='rail'){
    const x=prop.x,y=prop.y,w=prop.width||140,h=prop.height||18;
    ctx.fillStyle='#55505e'; ctx.fillRect(x-w/2,y-h/2,w,h);
    ctx.fillStyle='#8a8294'; ctx.fillRect(x-w/2,y-h/2,w,3);
    ctx.fillStyle=colorAlpha('#f43f8e',0.25+0.2*pulse(time,2,x)); ctx.fillRect(x-w/2+4,y-h/2+5,w-8,2);
  }
  else if(a==='weapon_rack'){
    const x=prop.x,y=prop.y,w=prop.width||120,h=prop.height||150;
    ctx.fillStyle='rgba(0,0,0,0.2)'; ctx.fillRect(x-w/2+6,y-8,w-12,14);
    ctx.fillStyle='#3a3442'; ctx.fillRect(x-w/2,y-h,8,h); ctx.fillRect(x+w/2-8,y-h,8,h);
    for(const yy of [0,38,76,114]){ ctx.fillStyle='#5a5464'; ctx.fillRect(x-w/2,y-h+10+yy,w,6); }
    // weapon silhouettes
    ctx.strokeStyle='#9ca3af'; ctx.lineWidth=3;
    for(let i=0;i<3;i++){ const wx=x-w/2+22+i*30; ctx.beginPath(); ctx.moveTo(wx,y-h+22); ctx.lineTo(wx,y-h+90); ctx.stroke(); ctx.fillStyle='#6b7280'; ctx.fillRect(wx-5,y-h+40,10,18); }
    ctx.fillStyle=colorAlpha('#facc15',0.12+pulse(time,1.5,x)*0.08); ctx.fillRect(x-w/2+8,y-h+10,w-16,h-20);
  }
  else if(a==='sandbags'){
    const x=prop.x,y=prop.y,w=prop.width||120,h=prop.height||50;
    ctx.fillStyle='rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(x,y+4,w*0.45,10,0,0,Math.PI*2); ctx.fill();
    for(let row=0;row<2;row++) for(let i=0;i<4-row;i++){
      const bx=x-w/2+18+i*28+row*14, by=y-10-row*18;
      ctx.fillStyle=row===0?'#5a5448':'#6a6458'; roundRect(ctx,bx-16,by-10,32,16,6); ctx.fill();
      ctx.strokeStyle='rgba(0,0,0,0.25)'; ctx.lineWidth=1; ctx.stroke();
    }
  }
  else if(a==='target'){
    const x=prop.x,y=prop.y;
    ctx.fillStyle='#6b6270'; ctx.fillRect(x-3,y-100,6,100);
    for(let i=3;i>=0;i--){ ctx.fillStyle=i%2===0?'#d4cfc8':'#c0392b'; ctx.beginPath(); ctx.arc(x,y-108,8+i*8,0,Math.PI*2); ctx.fill(); }
  }
  else if(a==='neon_sign'){
    const x=prop.x,y=prop.y,text=prop.text||'';
    const p=pulse(time,2.2,x*0.02);
    ctx.font='bold 22px monospace'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillStyle=colorAlpha(prop.zone==='C'?'#fb7185':prop.zone==='F'?'#38bdf8':'#c084fc',0.08+0.08*p);
    ctx.fillRect(x-90,y-26,180,52);
    ctx.strokeStyle=colorAlpha(prop.zone==='C'?'#fb7185':prop.zone==='F'?'#38bdf8':'#c084fc',0.35+0.35*p);
    ctx.lineWidth=2; ctx.strokeRect(x-90,y-26,180,52);
    ctx.fillStyle=colorAlpha('#ffffff',0.75+0.25*p);
    ctx.fillText(text,x,y+1);
  }
  else if(a==='shelf'){
    const x=prop.x,y=prop.y,w=prop.width||80,h=prop.height||130;
    ctx.fillStyle='#3a2e2a'; ctx.fillRect(x-w/2,y-h,w,h);
    ctx.fillStyle='#5a4a42'; ctx.fillRect(x-w/2,y-h,w,6);
    for(let i=1;i<4;i++){ ctx.fillStyle='#5a4a42'; ctx.fillRect(x-w/2+4,y-h+i*30,w-8,5); }
    // bottles/items
    const colors=['#f43f8e','#22d3ee','#facc15','#a78bfa','#4ade80','#fb7185'];
    for(let row=0;row<3;row++) for(let i=0;i<3;i++){ ctx.fillStyle=colorAlpha(colors[(row*3+i)%colors.length],0.6); ctx.fillRect(x-w/2+12+i*18,y-h+row*30+10,8,16); }
  }
  else if(a==='lift_pillar'){
    const x=prop.x,y=prop.y,w=prop.width||64,h=prop.height||190;
    ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x,y+8,w*0.45,12,0,0,Math.PI*2); ctx.fill();
    const g=ctx.createLinearGradient(x-w/2,0,x+w/2,0);
    g.addColorStop(0,'#25222c'); g.addColorStop(0.5,'#6a6575'); g.addColorStop(1,'#25222c');
    ctx.fillStyle=g; ctx.fillRect(x-w/2,y-h,w,h);
    ctx.fillStyle='#3d3945'; ctx.fillRect(x-w/2-4,y-h,w+8,16); ctx.fillRect(x-w/2-4,y-10,w+8,16);
    const p=pulse(time,2.4,x);
    ctx.fillStyle=colorAlpha('#22d3ee',0.25+0.4*p); ctx.fillRect(x-4,y-h+24,8,h-40);
    ctx.fillStyle=colorAlpha('#67e8f9',0.1+0.2*p); ctx.fillRect(x-10,y-h+24,20,h-40);
    // warning chevrons
    ctx.fillStyle='rgba(250,204,21,0.25)';
    for(let yy=y-40;yy>y-h+30;yy-=26){ ctx.beginPath(); ctx.moveTo(x-16,yy); ctx.lineTo(x,yy-10); ctx.lineTo(x+16,yy); ctx.lineTo(x+16,yy+6); ctx.lineTo(x,yy-4); ctx.lineTo(x-16,yy+6); ctx.closePath(); ctx.fill(); }
  }
  else if(a==='cable'){ ctx.strokeStyle='rgba(120,200,220,0.22)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(prop.x,prop.y-prop.height); ctx.lineTo(prop.x,prop.y); ctx.stroke(); }
  else if(a==='hazard'){ drawHazardStripes(ctx,prop.x-prop.width/2,prop.y-prop.height/2,prop.width,prop.height,time); }
  else if(a==='arcade_cab'){
    const x=prop.x,y=prop.y,w=prop.width||74,h=prop.height||120;
    ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x,y+6,w*0.4,10,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#1f1a28'; roundRect(ctx,x-w/2,y-h,w,h,6); ctx.fill();
    ctx.strokeStyle=colorAlpha('#38bdf8',0.4+0.3*pulse(time,3,x)); ctx.lineWidth=2; roundRect(ctx,x-w/2,y-h,w,h,6); ctx.stroke();
    // screen
    const screenOn=pulse(time,4,x*0.3)>0.15;
    ctx.fillStyle=screenOn?colorAlpha('#0ea5e9',0.18):'#0a0810'; roundRect(ctx,x-w/2+8,y-h+12,w-16,44,3); ctx.fill();
    if(screenOn){ ctx.fillStyle=colorAlpha('#7dd3fc',0.5*pulse(time,6,x)); ctx.fillRect(x-w/2+14,y-h+20,w-28,4); ctx.fillRect(x-w/2+14,y-h+30,(w-28)*(0.3+0.6*pulse(time,2,x+1)),3); }
    // controls
    ctx.fillStyle='#333'; ctx.fillRect(x-w/2+6,y-h+62,w-12,18);
    ctx.fillStyle='#f43f8e'; ctx.beginPath(); ctx.arc(x-10,y-h+72,5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#facc15'; ctx.beginPath(); ctx.arc(x+8,y-h+70,4,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#22d3ee'; ctx.beginPath(); ctx.arc(x+18,y-h+74,4,0,Math.PI*2); ctx.fill();
  }
  else if(a==='terminal'){
    const x=prop.x,y=prop.y,w=prop.width||84,h=prop.height||110;
    ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x,y+6,w*0.4,10,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#221e2b'; roundRect(ctx,x-w/2,y-h,w,h*0.72,6); ctx.fill();
    ctx.fillStyle='#2a2633'; ctx.fillRect(x-w/2+8,y-h*0.3,w-16,h*0.3);
    const p=pulse(time,1.6,x);
    ctx.strokeStyle=colorAlpha('#c084fc',0.4+0.4*p); ctx.lineWidth=2; roundRect(ctx,x-w/2,y-h,w,h*0.72,6); ctx.stroke();
    ctx.fillStyle=colorAlpha('#c084fc',0.12+0.1*p); ctx.fillRect(x-w/2+8,y-h+10,w-16,h*0.45);
    ctx.fillStyle=colorAlpha('#e9d5ff',0.55); ctx.font='9px monospace'; ctx.textAlign='left'; ctx.textBaseline='top';
    ctx.fillText('> SELLOS',x-w/2+12,y-h+16); ctx.fillText('> FICHAS',x-w/2+12,y-h+30); ctx.fillText('> STATS',x-w/2+12,y-h+44);
  }
  else if(a==='seal_pillar'){
    const x=prop.x,y=prop.y,w=prop.width||70,h=prop.height||150;
    ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x,y+6,w*0.4,10,0,0,Math.PI*2); ctx.fill();
    const g=ctx.createLinearGradient(x-w/2,0,x+w/2,0); g.addColorStop(0,'#2a2432'); g.addColorStop(0.5,'#5e5668'); g.addColorStop(1,'#2a2432');
    ctx.fillStyle=g; roundRect(ctx,x-w/2,y-h,w,h,5); ctx.fill();
    const p=pulse(time,1.1,x);
    ctx.strokeStyle=colorAlpha('#c084fc',0.35+0.35*p); ctx.lineWidth=2; roundRect(ctx,x-w/2,y-h,w,h,5); ctx.stroke();
    // seal slots
    for(let i=0;i<5;i++){ ctx.fillStyle=colorAlpha(i<3?'#c084fc':'#3a3344',i<3?0.2+0.2*p:0.4); ctx.beginPath(); ctx.arc(x,y-h+28+i*24,8,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,0.15)'; ctx.lineWidth=1; ctx.stroke(); }
  }
  else if(a==='pipe_h'){
    ctx.fillStyle='#5a5562'; roundRect(ctx,prop.x-prop.width/2,prop.y-prop.height/2,prop.width,prop.height,8); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.08)'; ctx.fillRect(prop.x-prop.width/2+10,prop.y-prop.height/2+3,prop.width-20,4);
    for(let x=prop.x-prop.width/2+30;x<prop.x+prop.width/2;x+=90){ ctx.fillStyle='#7a7582'; ctx.fillRect(x,prop.y-prop.height/2-2,10,prop.height+4); }
  }
  else if(a==='pipe_v'){
    ctx.fillStyle='#5a5562'; roundRect(ctx,prop.x-prop.width/2,prop.y-prop.height/2,prop.width,prop.height,8); ctx.fill();
  }
  else if(a==='vent'){
    const x=prop.x,y=prop.y,w=prop.width,h=prop.height;
    ctx.fillStyle='#2f2a36'; roundRect(ctx,x-w/2,y-h/2,w,h,4); ctx.fill();
    ctx.strokeStyle='#6a6572'; ctx.lineWidth=1; roundRect(ctx,x-w/2,y-h/2,w,h,4); ctx.stroke();
    ctx.strokeStyle='#55505e';
    for(let i=0;i<5;i++){ const ly=y-h/2+10+i*10; ctx.beginPath(); ctx.moveTo(x-w/2+8,ly); ctx.lineTo(x+w/2-8,ly); ctx.stroke(); }
  }
  else if(a==='cable_bundle'){
    // just a subtle shadowed bundle
    ctx.strokeStyle='rgba(30,25,35,0.5)'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(prop.x-prop.width/2,prop.y); ctx.quadraticCurveTo(prop.x,prop.y+12,prop.x+prop.width/2,prop.y); ctx.stroke();
  }
  else if(a==='generator'){
    const x=prop.x,y=prop.y,w=prop.width||110,h=prop.height||96;
    ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x,y+8,w*0.45,12,0,0,Math.PI*2); ctx.fill();
    const g=ctx.createLinearGradient(x-w/2,0,x+w/2,0); g.addColorStop(0,'#2b2832'); g.addColorStop(0.5,'#605a6a'); g.addColorStop(1,'#2b2832');
    ctx.fillStyle=g; roundRect(ctx,x-w/2,y-h,w,h,6); ctx.fill();
    ctx.strokeStyle='#7a7484'; ctx.lineWidth=1.5; roundRect(ctx,x-w/2,y-h,w,h,6); ctx.stroke();
    ctx.fillStyle='#141218'; roundRect(ctx,x-w/2+10,y-h+12,w-20,28,4); ctx.fill();
    const p=pulse(time,3.5,x);
    ctx.fillStyle=colorAlpha('#facc15',0.2+0.4*p); ctx.fillRect(x-w/2+14,y-h+16,w-28,6);
    ctx.fillStyle=colorAlpha('#22d3ee',0.15+0.2*(1-p)); ctx.fillRect(x-w/2+14,y-h+26,(w-28)*(0.4+0.4*p),4);
    // fan grille
    ctx.strokeStyle='#55505f'; ctx.lineWidth=1;
    for(let i=0;i<4;i++){ const gx=x-w/2+20+i*18; ctx.beginPath(); ctx.moveTo(gx,y-h+52); ctx.lineTo(gx,y-10); ctx.stroke(); }
    // status light
    ctx.fillStyle=colorAlpha('#4ade80',0.4+0.5*pulse(time,5,x)); ctx.beginPath(); ctx.arc(x+w/2-16,y-h+18,4,0,Math.PI*2); ctx.fill();
  }
  else if(a==='duct'){
    const x=prop.x,y=prop.y,w=prop.width||120,h=prop.height||70;
    ctx.fillStyle='rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(x,y+8,w*0.45,10,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#4a4552'; roundRect(ctx,x-w/2,y-h,w,h,8); ctx.fill();
    ctx.strokeStyle='#7a7584'; ctx.lineWidth=1.5; roundRect(ctx,x-w/2,y-h,w,h,8); ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.06)'; ctx.fillRect(x-w/2+8,y-h+8,w-16,6);
    for(let i=0;i<3;i++){ ctx.strokeStyle='rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.moveTo(x-w/2+15+i*28,y-h+20); ctx.lineTo(x-w/2+15+i*28,y-8); ctx.stroke(); }
  }
  else if(a==='crate_stack'){
    const x=prop.x,y=prop.y,w=prop.width||120,h=prop.height||76;
    ctx.fillStyle='rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(x,y+6,w*0.45,10,0,0,Math.PI*2); ctx.fill();
    // crates
    const crates=[{dx:-22,dy:0,ww:54,hh:38,c:'#556b4a'},{dx:26,dy:2,ww:48,hh:36,c:'#6a5a44'},{dx:2,dy:-34,ww:50,hh:34,c:'#5a6548'}];
    for(const c of crates){
      ctx.fillStyle=c.c; roundRect(ctx,x+c.dx-c.ww/2,y+c.dy-c.hh,c.ww,c.hh,3); ctx.fill();
      ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=1; ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.moveTo(x+c.dx-c.ww/2+4,y+c.dy-c.hh/2); ctx.lineTo(x+c.dx+c.ww/2-4,y+c.dy-c.hh/2); ctx.stroke();
      // cross brace
      ctx.strokeStyle='rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.moveTo(x+c.dx-c.ww/2+6,y+c.dy-c.hh+4); ctx.lineTo(x+c.dx+c.ww/2-6,y+c.dy-4); ctx.moveTo(x+c.dx+c.ww/2-6,y+c.dy-c.hh+4); ctx.lineTo(x+c.dx-c.ww/2+6,y+c.dy-4); ctx.stroke();
    }
    // hazard label
    ctx.fillStyle='rgba(250,204,21,0.35)'; ctx.fillRect(x-24,y-56,28,10);
  }
  ctx.restore();
}

export function drawHubForeground(ctx,room,time,game){
  // Grieta energy / DJ beams and ambient dust use the same expanded design grid.
  ctx.save(); applyHubDesignTransform(ctx);
  // Grieta energy / portal effect
  const gx=1250, gy=1410;
  ctx.save();
  // energy core glow
  const p=pulse(time,2.0,0);
  const g=ctx.createRadialGradient(gx,gy,10,gx,gy,120+20*p);
  g.addColorStop(0,colorAlpha('#a5f3fc',0.18+0.08*p));
  g.addColorStop(0.35,colorAlpha('#22d3ee',0.12+0.06*p));
  g.addColorStop(1,'rgba(34,211,238,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(gx,gy,140+15*p,70+10*p,0,0,Math.PI*2); ctx.fill();

  // rotating runes/ring segments
  ctx.strokeStyle=colorAlpha('#67e8f9',0.28+0.18*p); ctx.lineWidth=2;
  for(let i=0;i<3;i++){
    const a=time*0.5+i*(Math.PI*2/3);
    ctx.beginPath(); ctx.arc(gx,gy,95+i*12,a,a+0.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(gx,gy,95+i*12,a+Math.PI,a+Math.PI+0.9); ctx.stroke();
  }

  // vertical energy wisps
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<10;i++){
    const phase=i*0.73;
    const x=gx+Math.sin(time*1.2+phase)*70*(0.3+0.7*((i%3)/2));
    const y0=gy+30-Math.sin(time*1.8+phase)*10;
    const h=40+30*pulse(time,2.5,phase);
    const alpha=0.08+0.12*pulse(time,3+i*0.2,phase);
    const wg=ctx.createLinearGradient(x,y0,x,y0-h);
    wg.addColorStop(0,colorAlpha('#22d3ee',alpha)); wg.addColorStop(1,'rgba(34,211,238,0)');
    ctx.strokeStyle=wg; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(x,y0); ctx.quadraticCurveTo(x+Math.sin(time*3+phase)*8,y0-h/2,x+Math.sin(time*2+phase)*4,y0-h); ctx.stroke();
  }
  ctx.globalCompositeOperation='source-over';

  // DJ light beams
  const djx=1250,djy=500;
  for(let i=0;i<5;i++){
    const a=-Math.PI/2 + Math.sin(time*0.7+i*1.3)*0.7 + (i-2)*0.28;
    const len=220+40*Math.sin(time*1.5+i);
    const grad=ctx.createLinearGradient(djx,djy,djx+Math.cos(a)*len,djy+Math.sin(a)*len);
    const col=i%2===0?'#f43f8e':'#22d3ee';
    grad.addColorStop(0,colorAlpha(col,0.10+0.06*pulse(time,2,i)));
    grad.addColorStop(1,colorAlpha(col,0));
    ctx.strokeStyle=grad; ctx.lineWidth=10;
    ctx.beginPath(); ctx.moveTo(djx,djy); ctx.lineTo(djx+Math.cos(a)*len,djy+Math.sin(a)*len); ctx.stroke();
  }

  // ambient floating dust/sparks (deterministic)
  for(let i=0;i<28;i++){
    const seed=i*97.13;
    const px=350+((seed*13.7+time*18*(0.3+(i%5)*0.1))%1800);
    const py=320+((seed*7.3+Math.sin(time*0.4+seed)*20)%1240);
    const a=0.06+0.08*pulse(time,1.5+i*0.2,seed);
    ctx.fillStyle=(i%3===0)?colorAlpha('#22d3ee',a):(i%3===1)?colorAlpha('#f43f8e',a):colorAlpha('#facc15',a*0.7);
    ctx.fillRect(px,py,2,2);
  }

  // Steam/smoke puffs near vents (deterministic)
  for(const vent of [{x:560,y:420},{x:1940,y:420}]){
    for(let i=0;i<4;i++){
      const tt=(time*0.25+i*0.25)%1;
      const alpha=(1-tt)*0.07;
      const sx=vent.x+Math.sin(time*0.8+i)*18;
      const sy=vent.y-tt*60;
      const r=10+tt*22;
      ctx.fillStyle=`rgba(200,200,220,${alpha})`;
      ctx.beginPath(); ctx.arc(sx,sy,r,0,Math.PI*2); ctx.fill();
    }
  }

  ctx.restore();
  ctx.restore();
}

export function drawHubStationLabels(ctx, game, time){
  const near=nearestHubStation(game.player);
  ctx.save();
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  for(const station of HUB_STATIONS){
    const isNear=near?.id===station.id;
    const baseY=station.y + (station.id==='dj'? 95 : station.id==='lift'? 92 : 78);
    // label plate
    const label=station.label;
    ctx.font='bold 12px sans-serif';
    const tw=ctx.measureText(label).width;
    const pw=tw+28;
    const ph=24;
    ctx.globalAlpha=isNear?0.92:0.62;
    ctx.fillStyle='#090812';
    roundRect(ctx,station.x-pw/2, baseY-ph/2, pw, ph, 5); ctx.fill();
    ctx.strokeStyle=isNear?station.color:'rgba(255,255,255,0.18)';
    ctx.lineWidth=isNear?2:1;
    roundRect(ctx,station.x-pw/2, baseY-ph/2, pw, ph, 5); ctx.stroke();
    // color tag
    ctx.globalAlpha=0.9;
    ctx.fillStyle=station.color;
    ctx.fillRect(station.x-pw/2, baseY-ph/2, 5, ph);
    // text
    ctx.globalAlpha=1;
    ctx.fillStyle=isNear?'#ffffff':'#d8d0de';
    ctx.fillText(label, station.x+4, baseY+1);

    // interaction prompt
    if(isNear){
      const prompt=`[E] ${station.prompt}`;
      ctx.font='bold 13px sans-serif';
      const pw2=ctx.measureText(prompt).width+26;
      const py=baseY - 34;
      const bob=Math.sin(time*4)*3;
      ctx.globalAlpha=0.92;
      ctx.fillStyle='rgba(10,8,16,0.92)';
      roundRect(ctx,station.x-pw2/2, py-14+bob, pw2, 28, 8); ctx.fill();
      ctx.strokeStyle=station.color; ctx.lineWidth=1.5;
      roundRect(ctx,station.x-pw2/2, py-14+bob, pw2, 28, 8); ctx.stroke();
      ctx.globalAlpha=1;
      ctx.fillStyle='#ffffff';
      ctx.fillText(prompt, station.x, py+bob+1);
    }

    // zone icon above some stations
    if(station.id==='lift'){
      const p=pulse(time,2.5,0);
      ctx.globalAlpha=0.35+0.35*p;
      ctx.strokeStyle='#22d3ee'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(station.x, station.y-70, 18+4*p, 0, Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(station.x, station.y-82); ctx.lineTo(station.x, station.y-58); ctx.moveTo(station.x-10, station.y-68); ctx.lineTo(station.x, station.y-58); ctx.lineTo(station.x+10, station.y-68); ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawHubZoneAccents(ctx,time){
  // subtle colored floor accents per zone (extra identity)
  ctx.save();
  for(const z of HUB_ZONES){
    const p=pulse(time,0.8,z.cx*0.01);
    ctx.globalAlpha=0.04+0.02*p;
    ctx.strokeStyle=z.color;
    ctx.lineWidth=1;
    // corner brackets
    const x=z.cx-z.w/2, y=z.cy-z.h/2, w=z.w, h=z.h, s=18;
    ctx.beginPath();
    ctx.moveTo(x,y+s); ctx.lineTo(x,y); ctx.lineTo(x+s,y);
    ctx.moveTo(x+w-s,y); ctx.lineTo(x+w,y); ctx.lineTo(x+w,y+s);
    ctx.moveTo(x+w,y+h-s); ctx.lineTo(x+w,y+h); ctx.lineTo(x+w-s,y+h);
    ctx.moveTo(x+s,y+h); ctx.lineTo(x,y+h); ctx.lineTo(x,y+h-s);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHubOverlay(ctx,room,game,time,assets){
  // station labels/prompts
  drawHubStationLabels(ctx,game,time);
  // foreground energy/particles
  drawHubForeground(ctx,room,time,game);
  // "YOU ARE HERE" subtle spawn marker when near center and idle
  const dx=game.player.x-HUB_SPAWN.x, dy=game.player.y-HUB_SPAWN.y;
  if(Math.hypot(dx,dy)<80 && Math.hypot(game.player.vx||0,game.player.vy||0)<10){
    ctx.save(); ctx.globalAlpha=0.18+0.08*pulse(time,2,0); ctx.fillStyle='#ffffff'; ctx.font='10px monospace'; ctx.textAlign='center';
    ctx.fillText('▲ NÚCLEO CENTRAL', HUB_SPAWN.x, HUB_SPAWN.y+86);
    ctx.restore();
  }
}

export function drawHubProp(ctx, prop, assets, time){
  if(prop.kind==='hub-arch') { drawHubArchProp(ctx,prop,time,assets); return true; }
  return false;
}
