// Optional: npm install --no-save --no-package-lock playwright-core, set CHROME_PATH,
// start the server, then run node tools/browser-smoke.mjs.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox']});
try{for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
 const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
 const url=process.env.SMOKE_URL||'http://127.0.0.1:3000/';await page.goto(url,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.DEADBEAT?.game);
 assert.equal(await page.evaluate(()=>window.DEADBEAT.assets.errors.length),0);assert.equal(await page.evaluate(()=>window.DEADBEAT.assets.images.size),10);
 assert.equal(await page.evaluate(()=>DEADBEAT.game.world.room.id),'r0');
 const direction=await page.evaluate(()=>{const g=DEADBEAT.game,r=g.world.room,d=r.doors.find(d=>d.to==='r1');g.player.x=d.wallX+d.nx*45;g.player.y=d.wallY+d.ny*45;return {east:'ArrowRight',west:'ArrowLeft',north:'ArrowUp',south:'ArrowDown'}[d.side]});
 await page.keyboard.down(direction);await page.waitForFunction(()=>window.DEADBEAT.game.world.room.id==='r1',null,{timeout:10000});await page.keyboard.up(direction);
 // Isolate a target in clear space, then exercise the actual keyboard firing loop.
 await page.evaluate(()=>{const g=DEADBEAT.game,r=g.world.room;let found;for(let y=150;y<r.height-150&&!found;y+=40)for(let x=150;x<r.width-250;x+=40){if(r.hash.query({x:x-30,y:y-30,w:200,h:60}).length===0){found={x,y};break}}if(!found)throw Error('Sin área libre para smoke');g.player.x=found.x;g.player.y=found.y;g.player.health=3;g.enemies.splice(1);Object.assign(g.enemies[0],{x:found.x+100,y:found.y,speed:0,hp:40});});
 await page.keyboard.down('Space');await page.waitForFunction(()=>DEADBEAT.game.enemies.length===0,null,{timeout:10000});await page.keyboard.up('Space');
 assert.ok((await page.evaluate(()=>DEADBEAT.game.defeated))>0);await page.waitForFunction(()=>{const s=localStorage.getItem('deadbeat_modular_v1');return s&&JSON.parse(s).defeated>0},null,{timeout:10000});await page.reload({waitUntil:'networkidle'});await page.waitForFunction(()=>DEADBEAT?.game);assert.equal(await page.evaluate(()=>DEADBEAT.game.world.room.id),'r1');assert.ok((await page.evaluate(()=>DEADBEAT.game.defeated))>0);assert.deepEqual(errors,[]);
 await page.goto(new URL('?demo=1',url).href,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.DEADBEAT?.game);assert.equal(await page.evaluate(()=>DEADBEAT.game.world.room.id),'refugio');
 await page.evaluate(()=>{DEADBEAT.game.player.x=1170;DEADBEAT.game.player.y=425});await page.keyboard.down('ArrowRight');await page.waitForFunction(()=>DEADBEAT.game.world.room.id==='pista',null,{timeout:10000});await page.keyboard.up('ArrowRight');
 await page.evaluate(()=>{DEADBEAT.game.player.x=30;DEADBEAT.game.player.y=425});await page.keyboard.down('ArrowLeft');await page.waitForFunction(()=>DEADBEAT.game.world.room.id==='refugio',null,{timeout:10000});await page.keyboard.up('ArrowLeft');
 assert.deepEqual(errors,[]);console.log(`OK ${viewport.width}x${viewport.height}: campaña, disparo y prueba anterior de transiciones`);await page.close();
}}finally{await browser.close()}
