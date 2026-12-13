import {clamp} from './geometry.js';
export class Camera {
 constructor(width=800,height=520){this.width=width;this.height=height;this.x=0;this.y=0;this.deadzone={x:90,y:65};this.smoothing=6}
 snap(target,room){this.x=target.x-this.width/2;this.y=target.y-this.height/2;this.clamp(room)}
 clamp(room){this.x=room.width<=this.width?(room.width-this.width)/2:clamp(this.x,0,room.width-this.width);this.y=room.height<=this.height?(room.height-this.height)/2:clamp(this.y,0,room.height-this.height)}
 update(target,room,dt){const cx=this.x+this.width/2,cy=this.y+this.height/2;const dx=target.x-cx,dy=target.y-cy;const alpha=1-Math.exp(-this.smoothing*dt);if(Math.abs(dx)>this.deadzone.x)this.x+=(dx-Math.sign(dx)*this.deadzone.x)*alpha;if(Math.abs(dy)>this.deadzone.y)this.y+=(dy-Math.sign(dy)*this.deadzone.y)*alpha;this.clamp(room)}
}
