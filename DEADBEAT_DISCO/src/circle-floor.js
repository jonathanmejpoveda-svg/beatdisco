// Partial dd-engine-v88 drawCircleFloorComposition / DD_STAGE24.inlay.
// Source medallion selection and size rules are preserved; the modular polygon
// and material/light rendering are still approximations of the original scene.
export const CIRCLE_MEDALLIONS=['limbo_floor_medallion',null,'gula_floor_medallion','avaricia_floor_medallion','ira_floor_medallion','herejia_floor_medallion','violencia_floor_medallion','fraude_floor_medallion','traicion_floor_medallion','nucleo_floor_mandala'];
const THEMES=[['#475569','#94a3b8','#38bdf8'],['#86198f','#c084fc','#ff2d95'],['#9a3412','#facc15','#f97316'],['#854d0e','#fef08a','#facc15'],['#991b1b','#fb923c','#ef4444'],['#6b21a8','#f472b6','#c084fc'],['#166534','#ef4444','#4ade80'],['#155e75','#c084fc','#22d3ee'],['#0284c7','#f43f5e','#7dd3fc'],['#6d28d9','#38bdf8','#e2e8f0']];
function span(poly,value,axis,fallback){
 const other=axis==='y'?'x':'y',cross=[];
 for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if(a[axis]<=value&&b[axis]>value||b[axis]<=value&&a[axis]>value)cross.push(a[other]+(value-a[axis])/(b[axis]-a[axis])*(b[other]-a[other]))}
 cross.sort((a,b)=>a-b);let best=null;for(let i=0;i+1<cross.length;i+=2){const v={lo:cross[i],hi:cross[i+1]};if(!best||v.hi-v.lo>best.hi-best.lo)best=v}return best||fallback;
}
export function circleFloorBay(room){
 const poly=room.boundary?.points;if(!poly||poly.length<3)return {cx:room.width/2,cy:room.height/2,w:room.width-120,h:room.height-120};
 let best=null;for(const sample of [.3,.42,.5,.58,.68,.74]){
  const h=span(poly,room.height*sample,'y',{lo:40,hi:room.width-40}),v=span(poly,(h.lo+h.hi)/2,'x',{lo:40,hi:room.height-40});
  const cy=(v.lo+v.hi)/2,top=span(poly,cy-(v.hi-v.lo)*.24,'y',{lo:40,hi:room.width-40}),bottom=span(poly,cy+(v.hi-v.lo)*.24,'y',{lo:40,hi:room.width-40});
  const x0=Math.max(h.lo,top.lo,bottom.lo),x1=Math.min(h.hi,top.hi,bottom.hi),w=Math.max(0,x1-x0),score=w*(v.hi-v.lo);
  if(!best||score>best.score)best={cx:(x0+x1)/2,cy,w:Math.max(220,w-88),h:Math.max(200,v.hi-v.lo-88),score};
 }return best;
}
export function medallionPlacement(room,index,image){
 const bay=circleFloorBay(room),iw=image?.naturalWidth||image?.width,ih=image?.naturalHeight||image?.height;
 if(index<0||index>=CIRCLE_MEDALLIONS.length||index!==1&&!CIRCLE_MEDALLIONS[index]||!iw||!ih||bay.w<(index===1?520:360)||bay.h<(index===1?340:240))return null;
 const ratio=index===9||index===1?.78:.66,aspect=index===1?1114/688:iw/ih;let w=Math.min(index===1?760:index===9?820:630,bay.w*ratio),h=w/aspect;if(h>bay.h*ratio){h=bay.h*ratio;w=h*aspect}w=Math.round(w);h=Math.round(h);return {bay,cx:Math.round(bay.cx),cy:Math.round(bay.cy),w,h,x:Math.round(bay.cx-w/2),y:Math.round(bay.cy-h/2)};
}
const velvetTiles=new WeakMap();
function velvetPattern(ctx,image){let tile=velvetTiles.get(image);if(!tile){tile=document.createElement('canvas');tile.width=tile.height=256;const pen=tile.getContext('2d');pen.imageSmoothingEnabled=true;pen.drawImage(image,0,0,256,256);velvetTiles.set(image,tile)}return ctx.createPattern(tile,'repeat')}
// Source lustFloorInlay82 crops and tints the dedicated room image once.
const lustFloors=new WeakMap();
function lustFloor(image){let cv=lustFloors.get(image);if(cv)return cv;cv=document.createElement('canvas');cv.width=557;cv.height=344;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(image,8,8,1114,688,0,0,557,344);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(29,9,30,.40)';c.fillRect(0,0,557,344);c.globalCompositeOperation='source-over';c.strokeStyle='#ba8a65';c.globalAlpha=.48;c.lineWidth=1;for(let k=0;k<20;k++){const a=2*Math.PI*k/20,x=Math.round(278+219*Math.cos(a)),y=Math.round(157+118*Math.sin(a));c.beginPath();c.moveTo(x,y-3);c.lineTo(x+3,y);c.lineTo(x,y+3);c.lineTo(x-3,y);c.closePath();c.stroke()}c.globalAlpha=.18;c.strokeStyle='#e4b990';for(let k=0;k<12;k++){const a=2*Math.PI*k/12;c.beginPath();c.moveTo(Math.round(278+104*Math.cos(a)),Math.round(157+55*Math.sin(a)));c.lineTo(Math.round(278+186*Math.cos(a)),Math.round(157+100*Math.sin(a)));c.stroke()}c.globalAlpha=1;lustFloors.set(image,cv);return cv}
export function drawCircleFloor(ctx,room,index,assets){
 const key=index===1?'lujuria_reference_floor':CIRCLE_MEDALLIONS[index],image=key&&assets.get(key),p=medallionPlacement(room,index,image);if(!p)return false;
 const {bay,cx,cy,w,h,x,y}=p;ctx.save();ctx.imageSmoothingEnabled=true;
 // DD_STAGE24.inlay: only these circles get the velvet backing.
 const velvet=assets.get('floor_11_vip_velvet');if(velvet&&[0,1,3,5].includes(index)){
  const width=Math.round(Math.min(w+82,bay.w*.82)),height=Math.round(Math.min(h+96,bay.h*.8));
  if(width>=w+4&&height>=h+4){const ox=Math.round(cx-width/2),oy=Math.round(cy-height/2);ctx.fillStyle='#110919';ctx.shadowColor='#060311';ctx.shadowBlur=9;ctx.fillRect(ox-2,oy-2,width+4,height+4);ctx.shadowBlur=0;ctx.globalAlpha=index===0?.86:.76;
   // Same 256-pixel pattern tile as dd-world-24.getFloorPattern.
   ctx.fillStyle=velvetPattern(ctx,velvet);ctx.fillRect(ox,oy,width,height);ctx.lineWidth=3;ctx.strokeStyle=index===3?'#ebc469':'#ed4683';ctx.strokeRect(ox,oy,width,height);ctx.globalAlpha=.6;ctx.lineWidth=1;ctx.strokeStyle='#e5af8f';ctx.strokeRect(ox+6.5,oy+6.5,width-13,height-13)}
 }
 const [hi,sec,neon]=THEMES[index];ctx.imageSmoothingEnabled=false;
 const ellipse=(rx,ry,col,alpha,width)=>{ctx.globalAlpha=alpha;ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();for(let i=0;i<=64;i++){const a=i*Math.PI/32,px=Math.round(cx+rx*Math.cos(a)),py=Math.round(cy+ry*Math.sin(a));if(!i)ctx.moveTo(px,py);else ctx.lineTo(px,py)}ctx.closePath();ctx.stroke()};
 ellipse(w*.505,h*.47,'#050711',.66,8);ellipse(w*.505,h*.47,hi,.43,2);ellipse(w*.516,h*.48,sec,.18,1);
 for(let i=0;i<16;i++){const a=i*Math.PI/8,px=Math.round(cx+w*.51*Math.cos(a)),py=Math.round(cy+h*.475*Math.sin(a));ctx.globalAlpha=.7;ctx.fillStyle='#050711';ctx.fillRect(px-2,py-2,5,5);ctx.globalAlpha=.44;ctx.fillStyle=sec;ctx.fillRect(px-1,py-1,2,2)}
 // The original adds Wb radial glow. A small equivalent glow is an adaptation.
 const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,w*.5);glow.addColorStop(0,neon+'1f');glow.addColorStop(1,neon+'00');ctx.globalAlpha=1;ctx.fillStyle=glow;ctx.fillRect(cx-w/2,cy-w/2,w,w);
 ctx.globalAlpha=index===1?.84:index===9?.66:.74;ctx.imageSmoothingEnabled=true;ctx.drawImage(index===1?lustFloor(image):image,x,y,w,h);ctx.restore();return true;
}
