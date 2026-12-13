import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildCampaignFloor,CampaignState} from '../src/campaign.js';
import {World} from '../src/room.js';
const catalog=JSON.parse(readFileSync(new URL('../data/source-catalog.json',import.meta.url)));

test('catálogos adicionales recuperados del HTML, sin declarar sus reglas integradas',()=>{
 assert.equal(catalog.circles.length,10);assert.equal(catalog.floorThemes.length,10);
 assert.equal(Object.keys(catalog.passives).length,8);assert.equal(Object.keys(catalog.synergies).length,4);
 assert.equal(Object.keys(catalog.pickups).length,11);assert.equal(Object.keys(catalog.bossPatterns).length,5);
 assert.deepEqual(catalog.bosses[0].patterns,['fan','burst','ring']);
 assert.equal(catalog.passives.needle.effect,'pierce');assert.equal(catalog.floorThemes[0].bpm,118);
});
for(let floor=0;floor<10;floor++)test(`integración estructural círculo ${floor+1}: descriptores, enlaces y guardado`,()=>{
 const g=new CampaignState(catalog,{seed:1,floor});const world=new World(buildCampaignFloor(catalog,1,floor));
 const desc=catalog.circles[floor], boss=catalog.bosses[floor], start=floor*11;
 assert.equal(desc.desde,start+1);assert.equal(desc.hasta,floor===9?100:start+11);
 assert.equal(catalog.rooms[floor===9?99:start+10].r,floor===9?'nucleo':'resident');
 assert.ok(catalog.rooms[floor===9?99:start+10].n.includes(floor===9?'NÚCLEO':boss.name==='ANDÉN'?'PORTERO':boss.name.replace(/^EL /,'')),boss.name);
 for(const room of world.rooms.values()){
  assert.equal(room.config.circle.nombre,desc.nombre);assert.equal(room.config.theme.key,catalog.floorThemes[floor].key);
  if(['boss','core'].includes(room.config.type))assert.equal(room.config.residentSource.id,boss.id);
  if(room.config.sourceRoom)assert.ok(room.config.sourceRoom>=desc.desde&&room.config.sourceRoom<=desc.hasta);
  for(const door of room.doors){const other=world.rooms.get(door.to);assert.ok(other.doors.some(back=>back.to===room.id));}
 }
 const restored=CampaignState.restore(catalog,JSON.parse(JSON.stringify(g.serialize())));
 assert.equal(restored.floor,floor);assert.equal(restored.world.room.id,g.world.room.id);
 assert.equal(restored.world.room.config.sourceRoom,start+1);
});
