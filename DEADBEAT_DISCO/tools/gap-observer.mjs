// Read-only rAF observer. No game methods are called and only this observer's
// own records are modified. The factory is self-contained for addInitScript.
export function installGapObserver(host=window,options={}){
 const records=[],announcements=[],tracked=new Map(),proposalMap=new WeakMap();let pendingNotice=null,serial=0;
 const stamp=(g,wall)=>({game:+(g.time||0).toFixed(3),wall:+(wall/1000).toFixed(3)});
 function sample(g,wall){
  if(!g?.world?.room)return;
  const room=g.world.room,roomKey=`${g.floor}:${room.id}`,current=new Set(),proposal=g.stageDirector?.pending?.gap;
  if(proposal){let notice=proposalMap.get(proposal);if(!notice){notice={floor:g.floor,room:room.id,x:proposal.x,y:proposal.y,status:'pending',announced:stamp(g,wall)};proposalMap.set(proposal,notice);announcements.push(notice)}pendingNotice=notice}
  else if(pendingNotice&&pendingNotice.status==='pending'){pendingNotice.status='ended-unconfirmed';pendingNotice.ended=stamp(g,wall);pendingNotice=null}
  for(const z of room.gaps||[]){
   const notice=proposalMap.get(z);if(notice&&notice.status!=='committed'){notice.status='committed';notice.id=z.id;notice.appeared=stamp(g,wall)}
   const key=`${roomKey}:${z.id}`;current.add(key);let r=tracked.get(key);
   if(!r){r={serial:++serial,id:z.id,floor:g.floor,room:room.id,x:z.x,y:z.y,hw:z.hw,hh:z.hh,warn:z.warn,life:z.life,events:[],status:'observing'};records.push(r);tracked.set(key,r)}
   const previous=r.events.at(-1)?.state;if(previous!==z.state){
    const order={warn:0,on:1,out:2};if(!(z.state in order)||previous&&order[z.state]<order[previous])r.status='invalid-transition';
    r.events.push({state:z.state,...stamp(g,wall)});
   }
  }
  for(const [key,r] of tracked){if(current.has(key))continue;const last=r.events.at(-1)?.state;
   const reason=g.dead?'death':roomKey!==`${r.floor}:${r.room}`?'room-change':g.location!=='campaign'?'left-campaign':null;
   r.events.push({state:reason?'interrupted':'removed',reason,...stamp(g,wall)});
   if(r.status!=='invalid-transition')r.status=reason?'interrupted':last==='out'&&r.events.some(e=>e.state==='warn')&&r.events.some(e=>e.state==='on')?'complete':last==='out'?'incomplete-observation':'unexpected-disappearance';
   tracked.delete(key);
  }
  // A later center inside the former footprint, with no active gap touching
  // the player's circle, is an observation of re-entry, not proof of a full path.
  const p=g.player;if(p&&!g.dead)for(const r of records){if(r.status!=='complete'||r.reentered||r.floor!==g.floor||r.room!==room.id)continue;if(p.x<r.x-r.hw||p.x>r.x+r.hw||p.y<r.y-r.hh||p.y>r.y+r.hh)continue;const blocked=(room.gaps||[]).some(z=>{if(z.state!=='on')return false;const x=Math.max(z.x-z.hw,Math.min(p.x,z.x+z.hw)),y=Math.max(z.y-z.hh,Math.min(p.y,z.y+z.hh));return Math.hypot(p.x-x,p.y-y)<(p.r||0)});if(!blocked)r.reentered={...stamp(g,wall),x:p.x,y:p.y};}
 }
 host.__gapLifecycle={records,announcements,sample};
 if(options.auto!==false){const run=wall=>{sample(host.DEADBEAT?.game,wall);host.requestAnimationFrame(run)};host.requestAnimationFrame(run)}
 return host.__gapLifecycle;
}
