// K2 / jc.inGap from dd-engine-v88; director and geometry are partial adapters.
export function activeStageGap(gaps,x,y,r){for(const gap of gaps){if(gap.state!=='on')continue;const px=Math.max(gap.x-gap.hw,Math.min(x,gap.x+gap.hw)),py=Math.max(gap.y-gap.hh,Math.min(y,gap.y+gap.hh));if(Math.hypot(x-px,y-py)<r)return gap}return null}

// jc.update: warn -> on -> out -> removal. Time is reset on activation;
// source handles one transition per update, even for a large dt.
export function updateStageGaps(gaps,dt,onEvent=()=>{}){for(let i=gaps.length-1;i>=0;i--){const g=gaps[i];g.t+=dt;if(g.state==='warn'){if(g.t>=g.warn){g.state='on';g.t=0;onEvent('gapOn',g)}}else if(g.state==='out'){g.outT-=dt;if(g.outT<=0){gaps.splice(i,1);onEvent('gapRemoved',g)}}else if(g.t>=g.life){g.state='out';g.outT=.5;onEvent('gapOut',g)}}}
// jc.ejectFromGaps, followed by the modular room's solid/boundary resolver.
export function ejectFromStageGaps(gaps,entity,radius){for(const g of gaps){if(g.state!=='on')continue;const x=Math.max(g.x-g.hw,Math.min(entity.x,g.x+g.hw)),y=Math.max(g.y-g.hh,Math.min(entity.y,g.y+g.hh)),dx=entity.x-x,dy=entity.y-y,d=Math.hypot(dx,dy);if(d>=radius)continue;if(d<.001){const l=Math.abs(entity.x-(g.x-g.hw)),r=Math.abs(g.x+g.hw-entity.x),t=Math.abs(entity.y-(g.y-g.hh)),b=Math.abs(g.y+g.hh-entity.y);if(Math.min(l,r)<Math.min(t,b))entity.x=l<r?g.x-g.hw-radius:g.x+g.hw+radius;else entity.y=t<b?g.y-g.hh-radius:g.y+g.hh+radius}else{entity.x=x+dx/d*(radius+.5);entity.y=y+dy/d*(radius+.5)}}}
// jc.update → ee2('muerte'): death removes active, warned and withdrawing gaps.
// Clearing is separate from the lifecycle: disappearance on death has no gapOut tone.
export function clearStageGapsOnDeath(stage,room){stage.pending=null;room.gaps.length=0}
// Source fallback after ejection if solids reinsert the player into a gap.
// The source ic/lc/Fc routines are represented here by Room.resolve.
export function resolvePlayerStageGaps(room,player){if(!room.inGap(player.x,player.y,player.r+1))return false;ejectFromStageGaps(room.gaps,player,player.r+3);room.resolve(player);if(room.inGap(player.x,player.y,player.r+1)){const origin={x:player.x,y:player.y};for(let i=0;i<64;i++){const angle=i*Math.PI/8,distance=24+20*Math.floor(i/16),p={x:origin.x+Math.cos(angle)*distance,y:origin.y+Math.sin(angle)*distance,r:player.r+5};room.resolve(p);if(!room.inGap(p.x,p.y,player.r+1)&&(!room.boundary||room.boundary.contains(p.x,p.y,p.r))){player.x=p.x;player.y=p.y;break}}}return true}

// Partial adapter for jc/L2 -> te2 -> ne2. The room polygon/hash and the
// combined-gap safety check are conservative modular adaptations.
export function validateStageGap(room,player,gap,{pickups=[],turrets=[],revalidate=false}={}){
 const {x,y,hw,hh}=gap,w=2*hw,h=2*hh;
 if(!revalidate&&(x-hw<70||x+hw>room.width-70||y-hh<70||y+hh>room.height-70))return {ok:false,reason:'margen'};
 if(!revalidate&&Math.hypot(player.x-x,player.y-y)<Math.max(hw,hh)+110)return {ok:false,reason:'jugador'};
 const overlaps=(a,m)=>a.x>x-hw-m&&a.x<x+hw+m&&a.y>y-hh-m&&a.y<y+hh+m;
 if(!revalidate&&pickups.some(a=>overlaps(a,26)))return {ok:false,reason:'pickup'};
 if(!revalidate&&turrets.some(a=>overlaps(a,30)))return {ok:false,reason:'torreta'};
 if(!revalidate&&w*h>room.width*room.height*.22)return {ok:false,reason:'área'};
 // ne2 in the HTML rasterizes the candidate against source solids. In the
 // modular room multiple gaps can coexist: also block the existing active or
 // imminent rectangles so their union cannot disconnect the accessible floor.
 const hazards=[gap,...room.gaps.filter(g=>g!==gap&&g.state!=='out')];
 const cell=28,cols=Math.ceil(room.width/cell),rows=Math.ceil(room.height/cell),total=cols*rows,blocked=new Uint8Array(total);
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const px=(col+.5)*cell,py=(row+.5)*cell,p={x:px,y:py,r:14};let hit=px<22||px>room.width-22||py<22||py>room.height-22||(room.boundary&&!room.boundary.contains(px,py,14));
  if(!hit)hit=room.hash.query({x:px-14,y:py-14,w:28,h:28}).some(shape=>shape.r!==undefined?Math.hypot(px-shape.x,py-shape.y)<shape.r+14:(Math.hypot(px-Math.max(shape.x,Math.min(px,shape.x+shape.w)),py-Math.max(shape.y,Math.min(py,shape.y+shape.h)))<14));
  if(!hit&&hazards.some(g=>px>g.x-g.hw-14&&px<g.x+g.hw+14&&py>g.y-g.hh-14&&py<g.y+g.hh+14))hit=true;blocked[row*cols+col]=hit?1:0;
 }
 const index=(px,py)=>Math.max(0,Math.min(rows-1,Math.floor(py/cell)))*cols+Math.max(0,Math.min(cols-1,Math.floor(px/cell)));
 const visited=new Uint8Array(total),start=index(room.width/2,room.height/2),queue=[start];visited[start]=1;
 for(let i=0;i<queue.length;i++){const n=queue[i],col=n%cols;for(const next of [col>0?n-1:-1,col<cols-1?n+1:-1,n>=cols?n-cols:-1,n+cols<total?n+cols:-1])if(next>=0&&!visited[next]&&!blocked[next]){visited[next]=1;queue.push(next)}}
 let free=0,isolated=0;for(let i=0;i<total;i++)if(!blocked[i]){free++;if(!visited[i])isolated++}
 if(free/total<.55)return {ok:false,reason:'suelo'};if(isolated>2)return {ok:false,reason:'bolsillo'};const playerCell=index(player.x,player.y);if(!blocked[playerCell]&&!visited[playerCell])return {ok:false,reason:'aislamiento'};return {ok:true,free:free/total};
}
export function proposeStageGap(room,player,{zoneCount=0,pickups=[],turrets=[],random=Math.random,warnMul=1}={}){
 if(room.gaps.length>=2||room.gaps.length+zoneCount>=3)return null;const positions=[];for(let y=110;y<=room.height-110;y+=60)for(let x=110;x<=room.width-110;x+=60)positions.push({x,y});
 for(let i=positions.length-1;i>0;i--){const j=Math.floor(random()*(i+1))%(i+1);[positions[i],positions[j]]=[positions[j],positions[i]]}
 for(const p of positions.slice(0,10)){const w=170+random()*150,h=130+random()*130,gap={kind:'gap',x:p.x,y:p.y,w,h,hw:w/2,hh:h/2,life:7+random()*5,warn:2.2*warnMul,t:0,state:'warn',outT:0,col:'#22d3ee'};if(validateStageGap(room,player,gap,{pickups,turrets}).ok)return gap}return null;
}

// Adapted gap-only portion of jc/D2, R2 and the pending commit. The source
// scheduler owns many other arena events and checks laser/cone hazards too.
export function createGapDirector(){return {pending:null,lastSpatial:-99,nextId:1,lastResult:null}}
export function requestStageGap(stage,room,player,{time,roundTime,boss=false,active=true,zoneCount=0,pickups=[],turrets=[],random=Math.random,warnMul=1}={}){
 if(!active||boss||stage.pending||roundTime<6||time-stage.lastSpatial<9)return false;
 const gap=proposeStageGap(room,player,{zoneCount,pickups,turrets,random,warnMul});if(!gap)return false;
 stage.pending={gap,t:1.15,tries:0};stage.lastSpatial=time;stage.lastResult='announced';return true;
}
export function updateGapDirector(stage,room,player,dt,{dead=false,active=true,boss=false}={}){
 const p=stage.pending;if(!p)return null;if(dead||!active||boss){stage.pending=null;stage.lastResult='cancelled';return 'cancelled'}p.t-=dt;if(p.t>0)return null;
 const invalid=activeStageGap(room.gaps,player.x,player.y,player.r+4)?'jugador dentro':validateStageGap(room,player,p.gap,{revalidate:true}).reason;
 if(invalid){p.tries++;if(p.tries>4||dead){stage.pending=null;stage.lastResult=invalid;return 'cancelled'}p.t=.22;return 'retry'}
 const gap=p.gap;gap.id=`GAP-${stage.nextId++}`;gap.state='warn';gap.t=0;gap.outT=0;room.gaps.push(gap);stage.pending=null;stage.lastResult='committed';return 'committed';
}

// Partial port of dd-engine-v88 Tf/FA circle rule: IRA requests a gap once
// per eligible combat room, with a bounded retry. Other circle rules, source
// transitions and enemy-wave counters are not yet represented by this port.
export function updateIraGapRule(stage,room,player,{floor,roundInCircle,time,active,boss,zoneCount=0,pickups=[],request=requestStageGap}={}){
 if(floor!==4||!active||boss)return null;
 const rule=stage.circleRule||(stage.circleRule={status:'waiting',attempts:0,nextTry:0});
 if(rule.status!=='waiting'||time<rule.nextTry)return null;
 const threshold=roundInCircle===0?6.25:roundInCircle<5?8.25:7.25;
 if(time<threshold)return null;
 if(stage.pending||room.gaps.length||zoneCount){rule.nextTry=time+.7;return 'waiting';}
 if(rule.attempts>=7){rule.status='skipped-no-safe-placement';return 'skipped';}
 const accepted=request(stage,room,player,{time,roundTime:time,boss,active,zoneCount,pickups,warnMul:1.3});
 rule.attempts++;if(accepted){rule.status='announced';return 'announced'}rule.nextTry=time+1.1;if(rule.attempts>=7)rule.status='skipped-no-safe-placement';return 'retry';
}
