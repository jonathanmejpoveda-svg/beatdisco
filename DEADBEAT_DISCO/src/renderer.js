import {materialTile} from './materials.js';
export function sortByDepth(items){return items.map((item,index)=>({item,index})).sort((a,b)=>(a.item.y-b.item.y)||(a.index-b.index)).map(x=>x.item)}
export function visible(item,camera,margin=140){return item.x>=camera.x-margin&&item.x<=camera.x+camera.width+margin&&item.y>=camera.y-margin&&item.y<=camera.y+camera.height+margin}
const atlasRects={crate:[492,119,60,38],barrel:[148,119,48,58],pillar:null,machine:[368,119,40,64],planter:[264,119,48,68],console:[412,119,40,60],enemy:[510,2,64,60]};
export class Renderer {
 constructor(canvas,assets){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.assets=assets}
 resize(camera){const rect=this.canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}camera.width=800;camera.height=800*h/w}
 render(game){const {ctx,canvas,assets}=this;const room=game.world.room,camera=game.camera;this.resize(camera);camera.clamp(room);const sx=canvas.width/camera.width,sy=canvas.height/camera.height;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#090713';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.setTransform(sx,0,0,sy,-camera.x*sx,-camera.y*sy);ctx.imageSmoothingEnabled=false;
  ctx.save();ctx.beginPath();if(room.boundary){room.boundary.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath()}else ctx.rect(0,0,room.width,room.height);ctx.clip();
  const atlas=assets.get('atlas_pixel_v5');
  // The build's floor image slots and atlas tiles are transparent; its own
  // art-direction module paints procedural materials instead.
  const floorIndex=game.floor??(room.config.floor==='floor_01_lust_dancefloor'?1:0);
  const material=typeof document!=='undefined'?materialTile(floorIndex):null;
  const tile=96;ctx.fillStyle='#241b2c';ctx.fillRect(0,0,room.width,room.height);
  for(let y=0;y<room.height;y+=tile)for(let x=0;x<room.width;x+=tile){if(x+tile<camera.x||x>camera.x+camera.width||y+tile<camera.y||y>camera.y+camera.height)continue;if(material)ctx.drawImage(material,x,y,tile,tile);else{ctx.fillStyle=(Math.floor(x/tile)+Math.floor(y/tile))%2?'#352436':'#241b2c';ctx.fillRect(x,y,tile,tile)}}
  ctx.fillStyle='rgba(10,4,20,.16)';ctx.fillRect(0,0,room.width,room.height);
  if(room.boundary){ctx.lineWidth=32;ctx.strokeStyle='#120b18';ctx.beginPath();room.boundary.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle=room.config.accent;ctx.globalAlpha=.6;ctx.stroke();ctx.globalAlpha=1;
   for(const d of room.doors){ctx.strokeStyle=room.config.accent;ctx.shadowColor=room.config.accent;ctx.shadowBlur=18;ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(d.wallX-d.tx*55,d.wallY-d.ty*55);ctx.lineTo(d.wallX+d.tx*55,d.wallY+d.ty*55);ctx.stroke();ctx.shadowBlur=0}
  }else{ctx.strokeStyle=room.config.accent;ctx.globalAlpha=.55;ctx.lineWidth=3;ctx.strokeRect(25,25,room.width-50,room.height-50);ctx.globalAlpha=1;
   for(const d of room.doors){ctx.fillStyle=room.config.accent;ctx.shadowColor=room.config.accent;ctx.shadowBlur=18;if(d.side==='west'||d.side==='east')ctx.fillRect(d.side==='west'?0:room.width-9,d.offset-d.width/2,9,d.width);else ctx.fillRect(d.offset-d.width/2,d.side==='north'?0:room.height-9,d.width,9);ctx.shadowBlur=0}
   const wall=assets.get(room.config.wall);if(wall){for(let x=0;x<room.width;x+=96)ctx.drawImage(wall,x,-38,96,144)}else{ctx.fillStyle='#1a1023';ctx.fillRect(0,0,room.width,80)}
  }
  for(const p of game.projectiles||[]){ctx.fillStyle='#ffe7a8';ctx.beginPath();ctx.arc(p.x,p.y,p.r+2,0,Math.PI*2);ctx.fill()}
  const actors=sortByDepth([...room.props,...(game.enemies||[]),{id:'player',kind:'player',x:game.player.x,y:game.player.y}]);for(const a of actors){if(!visible(a,camera))continue;ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(a.x,a.y+1,a.kind==='column'?36:24,10,0,0,Math.PI*2);ctx.fill();const key=a.kind==='player'?(game.player.moving?(Math.floor(game.time*7)%2?'player_walk_00':'player_walk_01'):'player_idle_00'):a.sprite;const image=assets.get(key);let w=a.kind==='column'?90:a.kind==='player'?62:70,h=a.kind==='column'?140:110;const atlasRect=atlasRects[a.kind];if(a.kind==='pillar'&&assets.get('wall_pillar_obsidian')){ctx.drawImage(assets.get('wall_pillar_obsidian'),a.x-45,a.y-140,90,140)}else if(image)ctx.drawImage(image,a.x-w/2,a.y-h,w,h);else if(atlas&&atlasRect)ctx.drawImage(atlas,...atlasRect,a.x-w/2,a.y-h,w,h);else{ctx.fillStyle=a.kind==='player'?'#ff4084':'#a0e6ea';ctx.fillRect(a.x-w/4,a.y-h/2,w/2,h/2)}if(a.kind==='enemy'){ctx.fillStyle='#260b19';ctx.fillRect(a.x-24,a.y-h-9,48,5);ctx.fillStyle='#ff447a';ctx.fillRect(a.x-24,a.y-h-9,48*Math.max(0,a.hp/a.maxHp),5)}}
  ctx.restore();
  // Simplified full-graph map; this is not the source game's discovery UI.
  const graph=game.world.graph;if(graph?.nodes.length){ctx.setTransform(sx,0,0,sy,0,0);const x=camera.width-178,y=16,w=162,h=112,b=graph.bounds;ctx.fillStyle='rgba(8,6,16,.88)';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#725066';ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);const spanX=Math.max(1,b.maxX-b.minX),spanY=Math.max(1,b.maxY-b.minY),scale=Math.min((w-28)/spanX,(h-28)/spanY,30),centerX=(b.minX+b.maxX)/2,centerY=(b.minY+b.maxY)/2;const pt=n=>({x:x+w/2+(n.x-centerX)*scale,y:y+h/2+(n.y-centerY)*scale});const nodes=new Map(graph.nodes.map(n=>[n.key,n]));ctx.strokeStyle='#684b60';for(const n of graph.nodes){const a=pt(n);for(const l of n.links){const to=nodes.get(l.to);if(!to)continue;const q=pt(to);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}for(const n of graph.nodes){const p=pt(n);ctx.fillStyle=n.key===game.world.room.id?'#ffffff':n.kind==='boss'||n.kind==='core'?'#ff456c':n.kind==='shop'?'#f7d870':n.kind==='treasure'?'#b96aff':'#7e8298';ctx.fillRect(p.x-4,p.y-4,8,8)}}
 }
}
