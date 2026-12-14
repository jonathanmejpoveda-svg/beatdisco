// Controlled modular-only scene snapshots, not a playthrough or synchronized original.
import {chromium} from 'playwright-core';
import {mkdir,writeFile} from 'node:fs/promises';
const out=process.env.SCENE_DIR||'evidence/escenas/implementacion-anden/despues';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 const url=new URL(process.env.SMOKE_URL||'http://127.0.0.1:3069/');if(process.env.FIXTURE_RENDERER)url.searchParams.set('renderer',process.env.FIXTURE_RENDERER);
 await page.goto(url.href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.DEADBEAT?.assets&&window.DEADBEAT?.renderer,{timeout:30000});
 const images=await page.evaluate(async()=>{
  const {CampaignState}=await import('/src/campaign.js');const {Renderer}=await import(new URL(location.href).searchParams.get('renderer')||'/src/renderer.js');const {bossDefeatEffect}=await import('/src/visual-effects.js');
  const {assets}=window.DEADBEAT,catalog=await (await fetch('/data/source-catalog.json')).json(),game=new CampaignState(catalog);
  game.world.room=game.world.rooms.get('r10');game.enterRoom();const b=game.enemies[0];b.entrance=0;b.x=game.world.room.width/2;b.y=game.world.room.height/2;game.player.x=b.x-85;game.player.y=b.y+45;game.camera.snap(game.player,game.world.room);game.time=2.3;
  const canvas=document.createElement('canvas');canvas.style.cssText='position:absolute;width:1280px;height:800px';document.body.append(canvas);const renderer=new Renderer(canvas,assets),out={};
  for(const state of ['fan-impacto','recuperacion','derrota','profundidad']){b.pattern71=state==='fan-impacto'?'fan':'';b.patternAim71=.35;b.patternWarn71=.4;b.exposedT=state==='derrota'?0:.5;b.hitFlash=state==='fan-impacto'?.12:0;game.enemies=[b];game.visualEffects={particles:[],deaths:[]};if(state==='profundidad'){game.player.x=b.x-10;game.player.y=b.y-20}if(state==='derrota'||state==='profundidad'){bossDefeatEffect(game.visualEffects,b,game.player,()=>.2);game.visualEffects.deaths[0].age=.25;if('flashAge' in game.visualEffects)game.visualEffects.flashAge=.1;game.enemies=[]}renderer.render(game);out[state]=canvas.toDataURL('image/png')}
  return out;
 });
 for(const [name,data] of Object.entries(images))await writeFile(`${out}/${name}.png`,Buffer.from(data.split(',')[1],'base64'));
 console.log(`Escenas modulares controladas: ${out}`);
}finally{await browser.close()}
