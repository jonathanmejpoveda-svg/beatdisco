import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {projectileContact} from '../src/geometry.js';import {CampaignState} from '../src/campaign.js';
const catalog=JSON.parse(readFileSync(new URL('../data/source-catalog.json',import.meta.url)));
test('Ih: primer impacto continuo, contacto tangente y ausencia de contacto',()=>{
 assert.equal(projectileContact({prevX71:0,prevY71:0,x:100,y:0,r:2},{x:50,y:0,r:3}),.45);
 assert.equal(projectileContact({prevX71:0,prevY71:5,x:100,y:5,r:2},{x:50,y:0,r:3}),.5);
 assert.equal(projectileContact({prevX71:0,prevY71:5.1,x:100,y:5.1,r:2},{x:50,y:0,r:3}),Infinity);
 assert.equal(projectileContact({x:50,y:0,r:2},{x:50,y:0,r:3}),0);
});
test('proyectil impacta al enemigo más cercano aunque la lista esté invertida (simulación controlada)',()=>{
 const g=new CampaignState(catalog);g.player.x=100;g.player.y=100;g.enemies.splice(0,g.enemies.length,...[{id:'far',x:204,y:100,r:2},{id:'near',x:200,y:100,r:2}].map(e=>({...e,hp:100,maxHp:100,speed:0,attackCooldown:99,type:'adapted'})));
 g.projectiles.push({x:196,y:100,vx:80,vy:0,r:1,damage:10,life:1,pierce:0,hit:new Set()});g.update(.1,{});assert.equal(g.enemies[0].hp,100);assert.equal(g.enemies[1].hp,90);
});

import {Room} from '../src/room.js';import {traceProjectileSolid} from '../src/projectile-geometry.js';
const gap={x:350,y:350,hw:50,hh:80,state:'on',t:0,life:99};
const makeRoom=(props=[])=>{const r=new Room({id:'fixture',type:'normal',width:900,height:700,doors:[],props});r.gaps.push({...gap});return r};
function fixture(props=[]){const g=new CampaignState(catalog),r=makeRoom(props);g.world.room=r;g.player.x=700;g.player.y=500;g.enemies=[];g.roomStates.set('0:fixture',{enemies:g.enemies,pickups:[],paid:false});return g}
const shot=(x,y,vx=100)=>({x,y,vx,vy:0,r:2,damage:10,life:10,pierce:0,hit:new Set()});
test('bh/sg: un hueco activo y su borde no bloquean proyectiles (controlado)',()=>{
 const room=makeRoom();for(const y of [350,270,269]){const t=traceProjectileSolid(room,280,y,420,y,1);assert.equal(t.blocked,false);assert.equal(t.x,420)}
 const g=fixture();g.projectiles.push(shot(290,350,300));for(let i=0;i<5;i++)g.update(.1,{});assert.equal(g.projectiles.length,1);assert.ok(g.projectiles[0].x>400);
});
test('bh/sg: un obstáculo delgado bloquea barrido continuo aun dentro de hueco (controlado)',()=>{
 const room=makeRoom([{x:350,y:350,solid:{w:1,h:50}}]);const t=traceProjectileSolid(room,340,350,360,350,1);assert.equal(t.blocked,true);assert.ok(t.x<350);
 const g=fixture([{x:350,y:350,solid:{w:1,h:50}}]);g.projectiles.push(shot(340,350,200));g.update(.1,{});assert.equal(g.projectiles.length,0);
});
test('impacto en blanco antes del sólido se resuelve; blanco posterior queda protegido (controlado)',()=>{
 for(const [x,expected] of [[345,90],[355,100]]){const g=fixture([{x:350,y:350,solid:{w:1,h:50}}]);const enemy={id:'target',x,y:350,r:1,hp:100,maxHp:100,speed:0,attackCooldown:99,type:'adapted'};g.enemies.push(enemy);g.projectiles.push(shot(340,350,200));g.update(.1,{});assert.equal(enemy.hp,expected)}
});
test('proyectil hostil cruza hueco pero no el sólido; barrido respeta escudo (controlado)',()=>{
 const hostile=(x,y)=>({x,y,vx:200,vy:0,r:2,life:0,maxLife:10});const g=fixture();g.player.x=420;g.player.y=350;g.shield=1;g.enemyProjectiles.push(hostile(290,350));for(let i=0;i<7;i++)g.update(.1,{});assert.equal(g.health,3);assert.equal(g.shield,0);assert.ok(g.invulnerable>0);
 const h=fixture([{x:350,y:350,solid:{w:1,h:50}}]);h.player.x=420;h.player.y=350;h.enemyProjectiles.push(hostile(290,350));for(let i=0;i<7;i++)h.update(.1,{});assert.equal(h.health,3);assert.equal(h.enemyProjectiles.length,0);
});
