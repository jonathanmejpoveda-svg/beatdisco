import {Circle} from './geometry.js';
import {World} from './room.js';
import {Camera} from './camera.js';
export class GameState {
 constructor(data){this.world=new World(data);const spawn=this.world.room.config.spawn||{x:this.world.room.width/2,y:this.world.room.height/2};this.player=new Circle(spawn.x,spawn.y,18);this.player.moving=false;this.camera=new Camera();this.camera.snap(this.player,this.world.room);this.time=0;this.lastTransition=null}
 update(dt,input){dt=Math.min(Math.max(dt,0),0.1);this.time+=dt;let dx=(input.right?1:0)-(input.left?1:0),dy=(input.down?1:0)-(input.up?1:0);const length=Math.hypot(dx,dy);this.player.moving=length>0;if(length){dx/=length;dy/=length;const steps=Math.max(1,Math.ceil(210*dt/8));for(let i=0;i<steps;i++){this.player.x+=dx*210*dt/steps;this.player.y+=dy*210*dt/steps;this.world.room.resolve(this.player);const door=this.world.room.exit(this.player,{x:dx,y:dy});if(door&&this.canTransition?.(door)===false){const r=this.world.room;this.player.x=Math.max(this.player.r,Math.min(r.width-this.player.r,this.player.x));this.player.y=Math.max(this.player.r,Math.min(r.height-this.player.r,this.player.y));break}if(door){this.lastTransition=this.world.transition(this.player,door);this.camera.snap(this.player,this.world.room);this.onTransition?.(this.lastTransition);break}}}this.camera.update(this.player,this.world.room,dt)}
}
