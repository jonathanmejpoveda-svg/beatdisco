// Canvas-relative mouse coordinates for real input; this does not write game state.
export function screenPoint(target,camera,canvas){
 const x=canvas.x+(target.x-camera.x)/camera.width*canvas.width;
 const y=canvas.y+(target.y-camera.y)/camera.height*canvas.height;
 return {x:Math.max(canvas.x+1,Math.min(canvas.x+canvas.width-1,x)),y:Math.max(canvas.y+1,Math.min(canvas.y+canvas.height-1,y))};
}
// Score only feasible keyboard steps; enemies/hazards remain untouched.
export function chooseCombatStep(player,enemies,gaps,grid){
 let best={dx:0,dy:0,score:-Infinity};for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
  const n=Math.hypot(dx,dy)||1,x=player.x+dx/n*75,y=player.y+dy/n*75,cx=Math.round(x/grid.step),cy=Math.round(y/grid.step);
  if(cx<0||cy<0||cx>=grid.cols||cy>=grid.rows||!grid.ok[cy*grid.cols+cx])continue;
  const distances=enemies.map(e=>Math.hypot(e.x-x,e.y-y)),near=Math.min(...distances);let score=-.14*Math.abs(near-260);
  for(const d of distances)if(d<180)score-=(180-d)*1.8;
  for(const g of gaps)if(g.state==='on'&&x>g.x-g.hw-30&&x<g.x+g.hw+30&&y>g.y-g.hh-30&&y<g.y+g.hh+30)score-=1000;
  if(score>best.score)best={dx,dy,score};
 }return best;
}
