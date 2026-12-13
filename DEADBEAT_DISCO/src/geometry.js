export class Vector2 {
  constructor(x=0,y=0){this.x=x;this.y=y}
  add(v){return new Vector2(this.x+v.x,this.y+v.y)}
  sub(v){return new Vector2(this.x-v.x,this.y-v.y)}
  scale(s){return new Vector2(this.x*s,this.y*s)}
  dot(v){return this.x*v.x+this.y*v.y}
  get length(){return Math.hypot(this.x,this.y)}
  normalized(){return this.length?this.scale(1/this.length):new Vector2()}
}
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export class Circle {constructor(x,y,r){Object.assign(this,{x,y,r})}}
export class Rect {constructor(x,y,w,h){Object.assign(this,{x,y,w,h})}}
export class Polygon {
 constructor(points){if(points.length<3)throw Error('Polígono requiere tres puntos');this.points=points}
 contains(p){let inside=false;for(let i=0,j=this.points.length-1;i<this.points.length;j=i++){const a=this.points[i],b=this.points[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside}return inside}
}
export class OrientedRect {constructor(x,y,w,h,angle=0){Object.assign(this,{x,y,w,h,angle})}}
export class Capsule {constructor(a,b,r){Object.assign(this,{a,b,r})}}
export function closestPointOnSegment(p,a,b){const ab=b.sub(a),d=ab.dot(ab);return a.add(ab.scale(d?clamp(p.sub(a).dot(ab)/d,0,1):0))}
export function circleCircle(a,b){const dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy),depth=a.r+b.r-d;if(depth<=0)return null;return {normal:new Vector2(d?dx/d:1,d?dy/d:0),depth,contact:new Vector2(b.x+(d?dx/d:1)*b.r,b.y+(d?dy/d:0)*b.r)}}
// Normal points from the obstacle to the circle, including when the center is inside.
export function circleRect(c,r){const x=clamp(c.x,r.x,r.x+r.w),y=clamp(c.y,r.y,r.y+r.h),dx=c.x-x,dy=c.y-y,d=Math.hypot(dx,dy);if(d>=c.r)return null;if(d>0)return {normal:new Vector2(dx/d,dy/d),depth:c.r-d,contact:new Vector2(x,y)};const sides=[{d:c.x-r.x,n:new Vector2(-1,0)},{d:r.x+r.w-c.x,n:new Vector2(1,0)},{d:c.y-r.y,n:new Vector2(0,-1)},{d:r.y+r.h-c.y,n:new Vector2(0,1)}].sort((a,b)=>a.d-b.d);return {normal:sides[0].n,depth:c.r+sides[0].d,contact:new Vector2(c.x+sides[0].n.x*sides[0].d,c.y+sides[0].n.y*sides[0].d)}}
export function circleOrientedRect(c,r){const cos=Math.cos(r.angle),sin=Math.sin(r.angle),dx=c.x-r.x,dy=c.y-r.y;const local=new Circle(dx*cos+dy*sin,-dx*sin+dy*cos,c.r);const hit=circleRect(local,new Rect(-r.w/2,-r.h/2,r.w,r.h));if(!hit)return null;const rot=v=>new Vector2(v.x*cos-v.y*sin,v.x*sin+v.y*cos);const contact=rot(hit.contact).add(new Vector2(r.x,r.y));return {...hit,normal:rot(hit.normal),contact}}
export function circleCapsule(c,cap){const p=closestPointOnSegment(new Vector2(c.x,c.y),cap.a,cap.b);return circleCircle(c,new Circle(p.x,p.y,cap.r))}
export function pushOut(circle,hit){if(hit){circle.x+=hit.normal.x*hit.depth;circle.y+=hit.normal.y*hit.depth}return circle}
export class SpatialHash {
 constructor(size=128){if(size<=0)throw Error('Tamaño inválido');this.size=size;this.cells=new Map()}
 keys(r){const k=[];for(let y=Math.floor(r.y/this.size);y<=Math.floor((r.y+r.h)/this.size);y++)for(let x=Math.floor(r.x/this.size);x<=Math.floor((r.x+r.w)/this.size);x++)k.push(`${x},${y}`);return k}
 insert(item,rect=item){for(const key of this.keys(rect)){if(!this.cells.has(key))this.cells.set(key,new Set());this.cells.get(key).add(item)}}
 query(rect){const result=new Set();for(const key of this.keys(rect))for(const item of this.cells.get(key)||[])result.add(item);return [...result]}
 clear(){this.cells.clear()}
}

// Ih in dd-engine-v88: first contact of the segment prevX71/prevY71→x/y
// with the combined projectile/target circle. Infinity denotes no contact.
export function projectileContact(p,target){const x=Number.isFinite(p.prevX71)?p.prevX71:p.x,y=Number.isFinite(p.prevY71)?p.prevY71:p.y,dx=p.x-x,dy=p.y-y,lx=x-target.x,ly=y-target.y,r=(target.r||0)+(p.r||0),c=lx*lx+ly*ly-r*r;if(c<=0)return 0;const a=dx*dx+dy*dy;if(a<1e-9)return Infinity;const b=2*(lx*dx+ly*dy),disc=b*b-4*a*c;if(disc<0)return Infinity;const t=(-b-Math.sqrt(disc))/(2*a);return t>=0&&t<=1?t:Infinity}
