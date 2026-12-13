import test from 'node:test';import assert from 'node:assert/strict';import {World,Room} from '../src/room.js';import {pursuitWaypoint,pursuitVector} from '../src/enemy-navigation.js';
function room(){return new World({start:'one',rooms:[{id:'one',width:600,height:400,props:[{x:300,y:200,solid:{r:60}}],doors:[]}]}).room}
test('perseguidor elige desvío alrededor de un obstáculo',()=>{const r=room(),enemy={x:120,y:200,r:12,speed:75},target={x:480,y:200};const first=pursuitWaypoint(enemy,target,r,.05);assert.notEqual(first.y,200);let deviated=false;for(let i=0;i<240&&Math.hypot(enemy.x-target.x,enemy.y-target.y)>35;i++){const mv=pursuitVector(enemy,target,r,.05,enemy.speed);enemy.x+=mv.x;enemy.y+=mv.y;r.resolve(enemy);if(Math.abs(enemy.y-200)>40)deviated=true}assert.ok(deviated);assert.ok(Math.hypot(enemy.x-target.x,enemy.y-target.y)<50,JSON.stringify(enemy))});
test('camino directo no introduce desvío y limpia el waypoint',()=>{const r=room(),e={x:100,y:80,r:12,wpT:1},target={x:500,y:80};assert.equal(pursuitWaypoint(e,target,r,.1),target);assert.equal(e.wpT,0)});

test('qd: el perseguidor entra y sale de hueco activo; el hueco no es sólido (controlado)',()=>{
 const room=new Room({id:'gap',width:900,height:700,props:[],doors:[]});room.gaps.push({x:350,y:350,hw:50,hh:80,state:'on'});
 const enemy={x:250,y:350,r:12},target={x:500,y:350};let inside=false;
 for(let i=0;i<30;i++){const step=pursuitVector(enemy,target,room,.1,100);enemy.x+=step.x;enemy.y+=step.y;room.resolve(enemy);inside ||= !!room.inGap(enemy.x,enemy.y,enemy.r)}
 assert.ok(inside);assert.ok(enemy.x>412);assert.equal(room.inGap(enemy.x,enemy.y,enemy.r),null);
});
test('qd: barrido detecta poste fino entre muestras aunque esté sobre hueco (controlado)',()=>{
 const room=new Room({id:'gap',width:900,height:700,props:[{x:350,y:350,solid:{w:1,h:700}}],doors:[]});room.gaps.push({x:350,y:350,hw:50,hh:80,state:'on'});
 const enemy={x:250,y:350,r:12},target={x:500,y:350};for(let i=0;i<30;i++){const step=pursuitVector(enemy,target,room,.1,100);enemy.x+=step.x;enemy.y+=step.y;room.resolve(enemy)}assert.ok(enemy.x<=337.5);
});
test('qd: selector detecta obstáculo menor que el paso del antiguo muestreo (controlado)',()=>{
 const room=new Room({id:'fine',width:900,height:700,props:[{x:350,y:350,solid:{w:1,h:20}}],doors:[]});
 const enemy={x:250,y:350,r:1},target={x:500,y:350};assert.notEqual(pursuitWaypoint(enemy,target,room,.1),target);
});
