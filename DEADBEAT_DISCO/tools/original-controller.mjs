// Pure decisions on observations returned by the unmodified original. This is
// a heuristic, not collision simulation; only the visible subset is available.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function segmentDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-(a.x+dx*t),p.y-(a.y+dy*t))}
export function inside(poly,p){if(!poly||poly.length<3)return true;let value=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)value=!value}return value}
function clearance(poly,p){if(!poly||poly.length<3)return 1e3;let d=Infinity;for(let i=0;i<poly.length;i++)d=Math.min(d,segmentDistance(p,poly[i],poly[(i+1)%poly.length]));return inside(poly,p)?d:-d}
function inGap(p,g,margin){return Math.abs(p.x-g.x)<g.w/2+margin&&Math.abs(p.y-g.y)<g.h/2+margin}
function blocked(a,b,props){return props.some(p=>segmentDistance(p,a,b)<Math.max(10,(p.br||0)*.65))}
export function chooseTarget(o,boss){const all=[...(o.enemies||[])];if(o.boss&&boss)all.push({...o.boss,type:'boss'});const v=o.view;const valid=all.filter(e=>e.x>=v.left&&e.x<=v.right&&e.y>=v.top&&e.y<=v.bottom);return valid.sort((a,b)=>{const score=e=>distance(e,o.me)+(blocked(o.me,e,o.props||[])?500:0)+(e.type==='boss'?-120:0);return score(a)-score(b)})[0]||null}
export function chooseMovement(o,poly,target){const me=o.me,dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]], enemies=[...(o.enemies||[]),...(o.boss?[{...o.boss,type:'boss'}]:[])];let best=null;
 for(const [dx,dy] of dirs){const norm=Math.hypot(dx,dy);let score=0,minEnemy=1e3,minBullet=1e3,minWall=1e3;for(const seconds of [.25,.5,.75]){const p={x:me.x+dx/norm*200*seconds,y:me.y+dy/norm*200*seconds},wall=clearance(poly,p);minWall=Math.min(minWall,wall);if(wall<me.r+25)score-=6000+(me.r+25-wall)*60;else if(wall<120)score-=(120-wall)*4;
  for(const prop of o.props||[]){const d=distance(p,prop)-(prop.br||20)-me.r;if(d<12)score-=3500+(12-d)*15;else if(d<65)score-=(65-d)*2}
  for(const gap of o.gaps||[])if((gap.state==='on'||gap.state==='warn')&&inGap(p,gap,me.r+14))score-=2500;
  for(const z of o.zones||[])if(['fire','elec','pressure'].includes(z.type)&&['on','warn'].includes(z.state)&&distance(p,z)<z.r+me.r)score-=600;
  for(const e of enemies){const d=distance(p,e)-(e.r||12)-me.r;minEnemy=Math.min(minEnemy,d);if(d<170)score-=Math.pow((170-d)/14,2)*8}
  for(const bullet of o.bullets||[]){const bp={x:bullet.x+(bullet.vx||0)*seconds,y:bullet.y+(bullet.vy||0)*seconds},d=distance(p,bp)-(bullet.r||4)-me.r;minBullet=Math.min(minBullet,d);if(d<75)score-=Math.pow((75-d)/8,2)*12}
  if(o.laser&&o.laser.phase!=='fade'){const z=o.laser,angle=z.angle+(z.phase==='fire'?z.sweepRate*seconds:0),a={x:z.cx,y:z.cy},end={x:a.x+Math.cos(angle)*4000,y:a.y+Math.sin(angle)*4000},start={x:a.x-Math.cos(angle)*4000,y:a.y-Math.sin(angle)*4000},d=segmentDistance(p,start,end);if(d<(z.halfWidth||13)+me.r+28)score-=z.phase==='fire'?2400:500}
  for(const windup of o.windups||[]){const end={x:windup.x+windup.dx*windup.len,y:windup.y+windup.dy*windup.len};if(segmentDistance(p,windup,end)<me.r+38)score-=350}
  for(const ring of o.rings||[])if(Math.abs(distance(p,ring)-ring.r)<me.r+30)score-=200;
 }
 if(target){const dest={x:me.x+dx/norm*150,y:me.y+dy/norm*150};score-=Math.abs(distance(dest,target)-340)*.08}
 const candidate={dx,dy,score,minEnemy,minBullet,minWall};if(!best||score>best.score)best=candidate
 }return best;
}
export function resources(o,decision,now,last){const close=(o.enemies||[]).filter(e=>distance(e,o.me)<190).length,imminent=decision.minBullet<35||decision.minEnemy<35;return {bomb:o.hud.bombs>0&&now-last.bomb>6000&&(close>=6||close>=3&&o.hud.lives<=1),dodge:now-last.dodge>1800&&imminent,boost:o.hud.boosts>0&&now-last.boost>12000&&close>=4&&o.hud.lives<=2}}

// Shortest path on a conservative 50-unit grid. Props are bounding circles,
// so failure to find a path is explicit and is never interpreted as success.
export function doorWaypoint(me,door,poly,props){
 const target={x:door.x+door.normal.x*100,y:door.y+door.normal.y*100};if(distance(me,target)<75)return {x:door.x-door.normal.x*65,y:door.y-door.normal.y*65};
 if(!poly?.length)return target;const step=50,minX=Math.floor(Math.min(...poly.map(p=>p.x))/step),maxX=Math.ceil(Math.max(...poly.map(p=>p.x))/step),minY=Math.floor(Math.min(...poly.map(p=>p.y))/step),maxY=Math.ceil(Math.max(...poly.map(p=>p.y))/step),w=maxX-minX+1,h=maxY-minY+1;
 const pts=[],ok=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p={x:(x+minX)*step,y:(y+minY)*step};pts.push(p);ok.push(clearance(poly,p)>me.r+8&&!props.some(q=>distance(p,q)<(q.br||0)+me.r+8))}
 const closest=p=>{let n=-1,b=Infinity;for(let i=0;i<pts.length;i++)if(ok[i]){const d=distance(p,pts[i]);if(d<b){n=i;b=d}}return n};const start=closest(me),goal=closest(target);if(start<0||goal<0)return null;
 const q=[start],from=new Int32Array(pts.length).fill(-1);from[start]=start;for(let n=0;n<q.length&&from[goal]<0;n++){const i=q[n],x=i%w,y=Math.floor(i/w);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=x+dx,ny=y+dy,j=ny*w+nx;if(nx<0||nx>=w||ny<0||ny>=h||!ok[j]||from[j]>=0||dx&&dy&&(!ok[y*w+nx]||!ok[ny*w+x]))continue;from[j]=i;q.push(j)}}if(from[goal]<0)return null;
 const path=[];for(let i=goal;i!==start;i=from[i])path.push(i);path.reverse();return path.length?pts[path[Math.min(2,path.length-1)]]:target;
}
