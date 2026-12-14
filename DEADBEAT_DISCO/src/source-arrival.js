// floorDropAnim2.beginStairArrival/update (dd-engine-v88).
// This ports the player/camera arrival only, not the source's shaft, stamp,
// player waist-split animation, or audio. The preceding DD_OPENING descent is
// an existing separate sequence and is not a replacement for floorDropAnim2.
export const DROP_TIMELINE=Object.freeze({
 cinematic:{prep:.62,open:2.32,fall:.08,reveal:.58,brace:.12,impact:.38},
 intense:{prep:.78,open:2.68,fall:.12,reveal:.72,brace:.14,impact:.42},
 arcade:{prep:.52,open:1.98,fall:.06,reveal:.52,brace:.12,impact:.36},
 reduced:{prep:.42,open:1.54,fall:.04,reveal:.4,brace:.08,impact:.28}
});
export function createSourceArrival(){return {active:false,phase:'idle',stage:'idle',t:0,reason:null,serial:0}}
// Refuse an obstructed path: unlike the original's ic/js/nc environment the
// modular room may have unrelated props at its centre. Do not teleport through.
export function beginSourceArrival(state,game,{direction='down',toHub=false,reduced=false,axisX=0,axisY=direction==='up'?-1:1}={}){
 if(state.active)return false;
 const final=game.floor>=9&&!toHub,mode=reduced?'reduced':game.floor>=8?'intense':'cinematic',timeline=DROP_TIMELINE[mode];
 const axisLength=Math.hypot(axisX||0,axisY||0),ax=axisLength>=.1?axisX/axisLength:0,ay=axisLength>=.1?axisY/axisLength:direction==='up'?-1:1,length=toHub?Math.min(game.floor>=9?96:72,74):final?88:62,start={x:game.player.x,y:game.player.y};
 for(let d=0;d<=length+8;d+=8){d=Math.min(d,length);const p={x:start.x+ax*d,y:start.y+ay*d,r:game.player.r};const x=p.x,y=p.y;game.world.room.resolve(p);if(Math.hypot(p.x-x,p.y-y)>.01||game.world.room.inGap(p.x,p.y,p.r)){state.reason='arrival-path-obstructed';return false}if(d===length)break}
 Object.assign(state,{active:true,phase:'skyfall',stage:'arrival',t:0,reason:null,serial:state.serial+1,start,end:{x:start.x+ax*length,y:start.y+ay*length},length,axis:{x:ax,y:ay},direction,toHub,final,mode,timeline,progress:0});
 game.player.vx=game.player.vy=0;game.aim=Math.atan2(ay,ax);game.invulnerable=Math.max(game.invulnerable||0,.9);
 game.camera.x=start.x-game.camera.width/2;game.camera.y=start.y-game.camera.height/2;
 game.camera.arrivalZoom=reduced?1:final?1.16:1.08;
 game.onSound?.('floorDrop',{stage:'stairArrival',floor:game.floor});
 return true;
}
export function abortSourceArrival(state,game,reason='abort'){
 if(!state.active)return false;state.active=false;state.phase='idle';state.stage=reason?'recovery':'idle';state.reason=reason;state.t=0;game.player.vx=game.player.vy=0;game.player.moving=false;game.player.walkFrame=null;game.camera.arrivalZoom=1;game.camera.snap(game.player,game.world.room);return true;
}
export function updateSourceArrival(state,game,dt){
 if(!state.active)return false;
 const step=Math.max(0,Math.min(.08,Number(dt)||0));if(!step)return true;
 const player=game.player,cam=game.camera;
 if(state.phase==='skyfall'){
  state.t+=step;const u=Math.max(0,Math.min(1,state.t/Math.max(.2,state.timeline.reveal)));state.progress=u;
  const oldX=player.x,oldY=player.y;player.x=state.start.x+(state.end.x-state.start.x)*u;player.y=state.start.y+(state.end.y-state.start.y)*u;
  if(Math.hypot(player.x-oldX,player.y-oldY)>.01)game.aim=Math.atan2(player.y-oldY,player.x-oldX);
  player.vx=player.vy=0;player.moving=true;const speed=state.length/Math.max(.2,state.timeline.reveal),rate=Math.max(4.5,Math.min(11.5,Math.max(35,Math.min(150,speed))*.062));player.stridePhase=((player.stridePhase||0)+step*rate)%4;player.walkFrame=Math.floor(player.stridePhase);
  const blend=1-Math.exp(-step*8.5);cam.x+=(player.x-(cam.x+cam.width/2))*blend;cam.y+=(player.y-(cam.y+cam.height/2))*blend;
  cam.arrivalZoom=state.mode==='reduced'?1:state.final?1.04-.04*u:1.03-.03*u;
  if(u>=1){game.onSound?.('floorDrop',{stage:'arrival',floor:game.floor});state.phase='impact';state.stage='landing';state.t=0;player.moving=false;player.walkFrame=null}
 }else if(state.phase==='impact'){
  state.t+=step;player.x=state.end.x;player.y=state.end.y;player.vx=player.vy=0;
  const blend=1-Math.exp(-step*7.5);cam.x+=(player.x-(cam.x+cam.width/2))*blend;cam.y+=(player.y-(cam.y+cam.height/2))*blend;
  cam.arrivalZoom+=(1-cam.arrivalZoom)*Math.min(1,step*4.2);
  if(state.t>=Math.max(.2,state.timeline.impact)){state.active=false;state.phase='idle';state.stage='idle';state.reason='complete';state.t=0;cam.arrivalZoom=1;player.moving=false;player.walkFrame=null}
 }
 return true;
}
