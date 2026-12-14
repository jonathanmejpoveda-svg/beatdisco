// Installed only when explicitly requested. Reads engine APIs and copies the
// existing canvas; it never invokes game controls or writes to game objects.
// A callback is not a presentation fence: snapshots and image share an rAF
// callback, but ordering relative to the engine's draw is not guaranteed.
import {mkdirSync,writeFileSync} from 'node:fs';
export function installAndenFrameRecorder(mode){
 const events={},ring=[];let previous=null,last=0,seen=false,lastBoss=false,error=null,sequence=0;
 window.__andenFrameRecorder={events,get error(){return error},get seen(){return seen}};
 function read(){
  const canvas=document.querySelector('#game');if(!canvas)return null;
  const rect=canvas.getBoundingClientRect();let boss,pattern,game,view,cine,player,death,phase,extra={};
  if(mode==='original'){
   if(!window.DMO||!window.__DD_BRIDGE)return null;
   const o=DMO.observe(),snap=window.__DD_BRIDGE.getSnapshot(),tele=DMO.telemetry(),stats=DMO.testStats();boss=snap.boss||null;pattern=DMO.circles.pattern();game=o.t;view=o.view;cine=window.DD_CINE?.getState()||null;player={lives:o.hud?.lives,damageTotal:stats.damageTotal};phase=tele.bossState?.phase||null;death={bossLog:stats.bossLog?.length||0};
  }else{
   const g=window.DEADBEAT?.game;if(!g)return null;const b=g.enemies.find(e=>e.type==='resident'&&e.resident==='anden');boss=b?{x:b.x,y:b.y,r:b.r,hp:b.hp,maxHp:b.maxHp,hitFlash:b.hitFlash||0,exposedT:b.exposedT||0,entrance:b.entrance||0}:null;pattern=b?{id:b.pattern71||'',warn:b.patternWarn71||0}:null;game=g.time;view={x:g.camera.x,y:g.camera.y,width:g.camera.width,height:g.camera.height};cine=null;player={lives:g.health,shield:g.shield};phase=b?.phase||null;death={records:(g.visualEffects?.deaths||[]).filter(d=>d.resident==='anden').map(d=>({x:d.x,y:d.y,age:d.age,duration:d.duration}))};extra={room:g.world.room.id};
  }
  return {wall:performance.now(),game,boss,pattern,phase,view,cine,player,death,canvas:{x:rect.x,y:rect.y,width:rect.width,height:rect.height,bufferWidth:canvas.width,bufferHeight:canvas.height},...extra};
 }
 function step(now){
  try{if(now-last>=50){last=now;const s=read();if(s){if(s.boss)seen=true;const active=seen&&(!!s.boss||lastBoss||Object.values(events).some(e=>now<e.until));if(active){
   const p=previous;const triggers=[];
   if(!events.impacto&&s.boss&&p?.boss&&s.boss.hp<p.boss.hp&&!s.cine&&!p.cine)triggers.push(['impacto',1000]);
   if(!events.recuperacion&&s.boss&&p?.boss&&p.pattern?.id&&!s.pattern?.id&&p.pattern.warn<=0)triggers.push(['recuperacion',3500]);
   if(!events.derrota&&p?.boss&&!s.boss)triggers.push(['derrota',1300]);
   // JPEG encoding can affect frame cadence; wall timestamps expose the cost.
   const started=performance.now(),image=document.querySelector('#game').toDataURL('image/jpeg',.72),encodeMs=performance.now()-started,frame={id:sequence++,sample:s,encodeMs,image};
   for(const [name,duration] of triggers)events[name]={trigger:frame.id,until:now+duration,frames:ring.slice()};
   for(const e of Object.values(events))if(now<=e.until)e.frames.push(frame);
   ring.push(frame);if(ring.length>12)ring.shift();
  }lastBoss=!!s.boss;previous=s;}}
  }catch(e){error=String(e?.stack||e)}requestAnimationFrame(step);
 }requestAnimationFrame(step);
}
export async function saveAndenFrames(page,dir){
 const data=await page.evaluate(()=>window.__andenFrameRecorder?{seen:window.__andenFrameRecorder.seen,error:window.__andenFrameRecorder.error,events:window.__andenFrameRecorder.events}:null);mkdirSync(dir,{recursive:true});if(!data){writeFileSync(`${dir}/resumen.json`,JSON.stringify({error:'recorder not installed'},null,2));return null}
 const frames=new Map();for(const event of Object.values(data.events))for(const f of event.frames)frames.set(f.id,f);
 mkdirSync(`${dir}/frames`,{recursive:true});for(const f of frames.values()){const payload=f.image.split(',')[1];if(!payload)throw Error('Canvas frame could not be encoded');writeFileSync(`${dir}/frames/${String(f.id).padStart(5,'0')}.jpg`,Buffer.from(payload,'base64'));delete f.image}
 writeFileSync(`${dir}/resumen.json`,JSON.stringify({seen:data.seen,error:data.error,events:Object.fromEntries(Object.entries(data.events).map(([key,e])=>[key,{trigger:e.trigger,frames:e.frames.map(f=>f.id)}])),frames:[...frames.values()]},null,2)+'\n');return {seen:data.seen,error:data.error,events:Object.fromEntries(Object.entries(data.events).map(([k,e])=>[k,e.frames.length])),frames:frames.size};
}
