// Real UI/keyboard/mouse input; all evaluate calls below only read state.
// First combat on each engine, not a claim of equal seeds, geometry or timing.
import {chromium} from 'playwright-core';
import {mkdirSync} from 'node:fs';
const root=process.env.SMOKE_URL||'http://127.0.0.1:3000/',out=process.env.SCENE_DIR||'evidence/escenas/fase-combate';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox']});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
for(const original of [true,false]){
 const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 let held=[];const keys=async next=>{for(const k of held)if(!next.includes(k))await p.keyboard.up(k);for(const k of next)if(!held.includes(k))await p.keyboard.down(k);held=next};
 const read=()=>p.evaluate(original=>{if(original){const d=DMO.explore.state(),o=DMO.observe();return {id:d.key,player:o.me,doors:d.doors,view:o.view,enemies:o.enemies,health:o.hud.lives,phase:DMO.explore77.state().wave,dead:o.hud.dying}}const g=DEADBEAT.game,r=g.world.room;return {id:r.id,player:g.player,doors:r.doors.map(d=>({to:d.to,x:d.wallX,y:d.wallY,normal:{x:d.nx,y:d.ny},open:true})),view:{left:g.camera.x,top:g.camera.y,right:g.camera.x+g.camera.width,bottom:g.camera.y+g.camera.height,w:innerWidth,h:innerHeight},enemies:g.enemies.map(e=>({x:e.x,y:e.y,type:e.type,r:e.r})),health:g.health,dead:g.dead}},original);
 try{
  await p.goto(new URL(original?'legacy':'',root).href,{waitUntil:'domcontentloaded'});await wait(2000);
  if(original){await p.getByRole('button',{name:/JUGAR/}).click();await p.getByRole('button',{name:'ENTRAR AL REFUGIO',exact:true}).click();await wait(1000);await p.getByRole('button',{name:'DESCENDER',exact:true}).click();await p.getByRole('button',{name:/INICIAR DESCENSO/}).click();await wait(800);await p.keyboard.press('Space');await wait(7000)}
  else{await p.locator('#new-game').click();await wait(600);await p.keyboard.press('Space');await p.keyboard.down('ArrowDown');await wait(1550);await p.keyboard.up('ArrowDown');await p.keyboard.press('e');await wait(600);await p.keyboard.press('Space');await wait(2500)}
  let s=await read();console.log(original?'original entrada':'modular entrada',JSON.stringify(s));const start=s.id,door=s.doors.find(d=>d.open&&!d.lift&&!d.shop);if(!door)throw Error('sin puerta abierta');
  // Follow the selected open door via its reported anchor and outward normal.
  // This reads the game but never moves entities except through keyboard input.
  const end=Date.now()+20000;
  while(Date.now()<end){s=await read();if(s.id!==start)break;if(s.dead)throw Error('derrota al buscar puerta');const tx=door.x-door.normal.x*65,ty=door.y-door.normal.y*65,dx=tx-s.player.x,dy=ty-s.player.y,move=[];if(Math.abs(dx)>12)move.push(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dy)>12)move.push(dy>0?'ArrowDown':'ArrowUp');await keys(move);await wait(100)}
  await keys([]);s=await read();if(s.id===start)throw Error('no se cruzó la puerta con entradas normales: '+JSON.stringify(s));console.log(original?'original llegada':'modular llegada',JSON.stringify(s));
  const deadline=Date.now()+15000;while(Date.now()<deadline){s=await read();if(s.dead||s.enemies.some(e=>e.x>s.view.left+25&&e.x<s.view.right-25&&e.y>s.view.top+25&&e.y<s.view.bottom-25))break;await wait(150)}const visible=s.enemies.filter(e=>e.x>s.view.left+25&&e.x<s.view.right-25&&e.y>s.view.top+25&&e.y<s.view.bottom-25);if(!visible.length)throw Error('sin enemigos visibles: '+JSON.stringify(s));
  await p.screenshot({path:`${out}/${original?'original':'modular'}-combate.png`});console.log(original?'original combate':'modular combate',JSON.stringify(s));
  const e=visible[0],v=s.view,x=(e.x-v.left)/(v.right-v.left)*v.w,y=(e.y-v.top)/(v.bottom-v.top)*v.h;
  if(x>=0&&x<v.w&&y>=0&&y<v.h){await p.mouse.move(x,y);await p.mouse.down();await wait(400);await p.screenshot({path:`${out}/${original?'original':'modular'}-ataque.png`});await p.mouse.up();console.log(original?'original ataque':'modular ataque',JSON.stringify(await read()))}
  if(errors.length)throw Error(errors.join('; '));
 }finally{await keys([]).catch(()=>{});await p.close()}
}
await browser.close();
