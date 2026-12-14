// Controlled renderer comparison, NOT a campaign: independent plain fixture
// objects passed to both drawing APIs; no game, player or storage mutation.
// Source and modular images are decoded by the legacy page's own asset loader.
import {chromium} from 'playwright-core';
import {mkdir,writeFile} from 'node:fs/promises';
const root=process.env.SMOKE_URL||'http://127.0.0.1:3000/',out=process.env.SCENE_DIR||'evidence/escenas/fase-paridad-visual/comparacion-controlada';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(new URL('legacy',root).href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.DD_WORLD?.drawBoss&&window.DD_ASSETS?.get('boss_00_anden_idle'),{timeout:30000});
 const all=await page.evaluate(async()=>{
  const {BOSS_ART,bossArtState,drawBossArt}=await import('/src/boss-art.js');
  const assets={meta:window.DD_ASSETS.manifest.entries,get:id=>window.DD_ASSETS.get(id)};
  const catalog=await (await fetch('/data/source-catalog.json')).json();
  for(const [slug] of Object.values(BOSS_ART)){for(const suffix of ['idle','attack','hit','death'])await window.DD_ASSETS.ensure(slug+'_'+suffix);if(!window.DD_WORLD.canDrawBoss(slug)||!assets.get(slug+'_idle'))throw Error('Recurso de reposo no decodificado: '+slug)}
  const rows=[];
  for(const [resident,[slug]] of Object.entries(BOSS_ART))for(const scenario of ['idle','attack','recover','damage','phase','frozen','death']){
   const source={type:'resident',resident,color:catalog.bosses.find(b=>b.id===resident).color,x:256,y:310,r:34,hp:650,maxHp:1000,entrance:0,hitFlash:0,phase:'chase'};
   if(scenario==='attack')source.pattern71='fan';if(scenario==='recover')source.exposedT=.5;if(scenario==='damage')source.hitFlash=.12;if(scenario==='phase')source.berserk=true;if(scenario==='frozen')source.freezeTimer=1;if(scenario==='death'){source._ddaDead=true;source.age=.18;source.duration=1;source.flip=false}
   const original=document.createElement('canvas'),modular=document.createElement('canvas');original.width=modular.width=512;original.height=modular.height=512;const ctx=original.getContext('2d'),dst=modular.getContext('2d');
   for(const c of [ctx,dst]){c.fillStyle='#141022';c.fillRect(0,0,512,512)}
   dst.imageSmoothingEnabled=false;const state=bossArtState(source),time=2.3;
   // The final engine wrapper adds these source rings around DD_WORLD.drawBoss.
   function sourceRings(c,e,front){if(!(e.exposedT>0||(e.addsAlive||0)>0||e.freezeTimer>0))return;c.save();c.beginPath();c.rect(e.x-4*e.r,front?e.y:e.y-4*e.r,8*e.r,4*e.r);c.clip();if(e.freezeTimer>0){c.strokeStyle='#67e8f9';c.lineWidth=3;c.beginPath();c.arc(e.x,e.y,e.r+8,0,2*Math.PI);c.stroke()}if(e.exposedT>0){c.strokeStyle='#67e8f9';c.lineWidth=4;c.globalAlpha=.6+.4*Math.sin(12*time);c.beginPath();c.arc(e.x,e.y,e.r+12,0,2*Math.PI);c.stroke();c.globalAlpha=1}if((e.addsAlive||0)>0){c.strokeStyle='#22d3ee';c.lineWidth=3;c.setLineDash([10,8]);c.globalAlpha=.75;c.beginPath();c.arc(e.x,e.y,e.r+18+2*Math.sin(5*time),1.2*time,1.2*time+1.2*Math.PI);c.stroke();c.setLineDash([])}c.restore()}
   let sourceDrawn;if(scenario==='death')sourceDrawn=window.DD_WORLD.drawBossDeath(ctx,{...source,ddSlug:slug,ddFlip:false},time);else{sourceRings(ctx,source,false);sourceDrawn=window.DD_WORLD.drawBoss(ctx,source,{slug,state,flip:false,flash:source.hitFlash,color:source.color,entrance:1,frozen:!!source.freezeTimer,berserk:!!source.berserk},time);sourceRings(ctx,source,true)}
   const modularDrawn=drawBossArt(dst,assets,{...source},{x:400},time);if(!sourceDrawn||!modularDrawn)throw Error('No se dibujó '+resident+' '+scenario);
   const a=ctx.getImageData(0,0,512,512).data,b=dst.getImageData(0,0,512,512).data;let changed=0,sum=0,max=0;for(let i=0;i<a.length;i+=4){let d=0;for(let j=0;j<3;j++)d+=Math.abs(a[i+j]-b[i+j]);if(d)changed++;sum+=d;max=Math.max(max,d)}
   rows.push({resident,scenario,state,changedPixels:changed,totalPixels:512*512,meanAbsoluteChannelDifference:sum/(512*512*3),maxRgbDifference:max,original:scenario==='damage'?original.toDataURL('image/png'):null,modular:scenario==='damage'?modular.toDataURL('image/png'):null});
  }
  return rows;
 });
 for(const r of all){for(const name of ['original','modular'])if(r[name]){await writeFile(`${out}/${r.resident}-dano-${name}.png`,Buffer.from(r[name].split(',')[1],'base64'));delete r[name]}}
 await writeFile(`${out}/resultados.json`,JSON.stringify({method:'Controlled isolated canvas fixture; not game state or campaign; no scenery, actual combat timing, or engine-driven transitions. Rings are a direct transcription of the legacy wrapper; destination smoothing starts disabled as in the modular renderer.',resolution:[512,512],errors,results:all},null,2)+'\n');
 if(errors.length)throw Error(errors.join('; '));if(process.env.COMPARE_ASSERT_EXACT==='1'&&all.some(r=>r.changedPixels!==0))throw Error('Diferencias de píxel en fixture aislado: '+all.filter(r=>r.changedPixels).map(r=>r.resident+':'+r.scenario).join(', '));console.log(`Comparadas ${all.length} composiciones aisladas; diferencias=${all.filter(r=>r.changedPixels).length}; imágenes de daño: ${out}`);
}finally{await browser.close()}
