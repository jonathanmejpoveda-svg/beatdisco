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
