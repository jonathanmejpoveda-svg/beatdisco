// Visual layers from dd-world-24 drawBoss/blitEnemyFrame. Cached canvases are
// keyed by the image object so disposing the AssetManager can release them.
const caches=new WeakMap();
const halos={anden:.46,magneta:.36,bufe:.30,cajero:.36,pogo:.42,oficiante:.34,matarife:.36,imitador:.46,traidor:.34,nucleo:.30};
function cached(im){let v=caches.get(im);if(!v){v={};caches.set(im,v)}return v}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function silhouette(im,color,half=false){
 const cache=cached(im),key=color+(half?':half':'');if(key in cache)return cache[key];
 let c=null;try{c=canvas(Math.max(1,Math.round(im.naturalWidth*(half?.5:1))),Math.max(1,Math.round(im.naturalHeight*(half?.5:1))));const p=c.getContext('2d');p.drawImage(im,0,0,c.width,c.height);p.globalCompositeOperation='source-in';p.fillStyle=color;p.fillRect(0,0,c.width,c.height)}catch{c=null}return cache[key]=c;
}
function halo(im){
 const cache=cached(im);if('halo' in cache)return cache.halo;let result=null;
 try{const k=.5,pad=28,w=Math.ceil((im.naturalWidth+2*pad)*k),h=Math.ceil((im.naturalHeight+2*pad)*k),mask=canvas(w,h),m=mask.getContext('2d');m.drawImage(im,pad*k,pad*k,im.naturalWidth*k,im.naturalHeight*k);m.globalCompositeOperation='source-in';m.fillStyle='#f1e6ff';m.fillRect(0,0,w,h);result=canvas(w,h);const c=result.getContext('2d');c.globalAlpha=.09;for(const ring of [8,16,24])for(let i=0;i<16;i++){const a=i/16*Math.PI*2;c.drawImage(mask,Math.cos(a)*ring*k,Math.sin(a)*ring*k)}}catch{result=null}return cache.halo=result;
}
function tintedHalo(im,color){const cache=cached(im),key='halo:'+color;if(key in cache)return cache[key];let c=null;try{const base=halo(im);if(!base)return cache[key]=null;c=canvas(base.width,base.height);const p=c.getContext('2d');p.drawImage(base,0,0);p.globalCompositeOperation='source-in';p.fillStyle=color;p.fillRect(0,0,c.width,c.height)}catch{c=null}return cache[key]=c}
export function bossContentTop(im){
 const cache=cached(im);if('top' in cache)return cache.top;let top=0;
 try{const w=Math.max(1,Math.round(im.naturalWidth/4)),h=Math.max(1,Math.round(im.naturalHeight/4)),c=canvas(w,h),p=c.getContext('2d',{willReadFrequently:true});p.drawImage(im,0,0,w,h);const data=p.getImageData(0,0,w,h).data;scan:for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>48){top=y/h;break scan}}catch{}return cache.top=top;
}
export function drawBossGlow(ctx,x,y,r,color,alpha){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=alpha;const g=ctx.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();ctx.restore()}
export function drawBossShadow(ctx,x,y,rx,ry,alpha){ctx.save();ctx.translate(x,y);ctx.scale(1,Math.max(.25,ry/Math.max(1,rx)));const g=ctx.createRadialGradient(0,0,rx*.12,0,0,rx);g.addColorStop(0,`rgba(3, 1, 8, ${alpha})`);g.addColorStop(.68,`rgba(5, 2, 12, ${alpha*.42})`);g.addColorStop(1,'rgba(0, 0, 0, 0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,rx,0,2*Math.PI);ctx.fill();ctx.restore()}
export function blitBossFrame(ctx,frame,height,resident,flash,cap,berserk,time){
 const im=frame.im,scale=height/(frame.unit*(im.naturalHeight||im.height)),w=(im.naturalWidth||im.width)*scale,h=(im.naturalHeight||im.height)*scale,x=-frame.foot[0]*w,y=-frame.foot[1]*h;
 // The browser canvases are optional if the image cannot be read or decoded.
 const base=im.naturalWidth?halo(im):null,prev=ctx.globalAlpha;
 if(base){const pad=28*scale;ctx.globalAlpha=prev*(halos[resident]??.45);ctx.drawImage(base,x-pad,y-pad,w+2*pad,h+2*pad);if(berserk){const red=tintedHalo(im,'#ff2a1f');if(red){ctx.globalAlpha=prev*(.62+.38*(.5+.5*Math.sin(time*9)));ctx.drawImage(red,x-pad,y-pad,w+2*pad,h+2*pad)}}ctx.globalAlpha=prev}
 ctx.drawImage(im,x,y,w,h);
 if(berserk&&im.naturalWidth){const red=silhouette(im,'#ff2a1f',true);if(red){ctx.globalAlpha=prev*(.07+.09*(.5+.5*Math.sin(time*9)));ctx.drawImage(red,x,y,w,h);ctx.globalAlpha=prev}}
 if(flash>0&&im.naturalWidth){const white=silhouette(im,'#fff3dd');if(white){ctx.globalAlpha=prev*Math.min(cap,flash);ctx.drawImage(white,x,y,w,h);ctx.globalAlpha=prev}}
}
export function drawBossFreeze(ctx,x,footY,height){ctx.save();ctx.strokeStyle='rgba(145, 240, 255, 0.85)';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(x,footY-height*.5,height*.32,height*.56,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.14;ctx.fillStyle='#91f0ff';ctx.fill();ctx.restore()}
export function drawBossHealth(ctx,boss,topY,alpha){const pct=Math.max(0,Math.min(1,(Number(boss.hp)||0)/Math.max(1,Number(boss.maxHp)||1)));if(pct<=0)return;const bw=Math.max(72,Math.max(16,boss.r||34)*2.7),y=topY-12;ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle='rgba(5, 2, 10, 0.88)';ctx.fillRect(boss.x-bw/2-2,y-2,bw+4,10);ctx.fillStyle='#3b1d33';ctx.fillRect(boss.x-bw/2,y,bw,6);ctx.fillStyle=pct>.35?'#ff2d7a':'#ffb020';ctx.fillRect(boss.x-bw/2,y,bw*pct,6);ctx.restore()}
