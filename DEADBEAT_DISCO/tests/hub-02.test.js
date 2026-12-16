import test from 'node:test';
import assert from 'node:assert/strict';
import {HUB_SIZE,HUB_SPAWN,HUB_STATIONS,HUB_ZONES,HUB_PROPS,hubWorld,nearestHubStation} from '../src/hub.js';
import {Camera,adaptiveCameraZoom} from '../src/camera.js';
import {World} from '../src/room.js';

test('HUB 02 expands the original playable footprint while preserving all seven station ids',()=>{
  assert.deepEqual(HUB_SIZE,{width:3550,height:2600});
  assert.ok(HUB_SIZE.width>=1.35*2500 && HUB_SIZE.height>=1.35*1860);
  assert.deepEqual(new Set(HUB_STATIONS.map(s=>s.id)),new Set(['lift','dj','arsenal','cabina','bar','arcade','seals']));
  assert.equal(HUB_ZONES.length,7);
  const room=new World(hubWorld()).room;
  assert.equal(room.width,HUB_SIZE.width);assert.equal(room.height,HUB_SIZE.height);
  assert.ok(room.boundary.contains(HUB_SPAWN.x,HUB_SPAWN.y));
  assert.equal(nearestHubStation(HUB_SPAWN),null,'spawn begins in a clear central circulation area');
});

test('HUB 02 interaction radii are separated and the new station positions stay inside the room',()=>{
  for(let i=0;i<HUB_STATIONS.length;i++){
    const a=HUB_STATIONS[i];
    assert.ok(a.x-a.radius>0&&a.x+a.radius<HUB_SIZE.width,`${a.id} horizontal bounds`);
    assert.ok(a.y-a.radius>0&&a.y+a.radius<HUB_SIZE.height,`${a.id} vertical bounds`);
    assert.equal(nearestHubStation({x:a.x,y:a.y})?.id,a.id);
    for(const b of HUB_STATIONS.slice(i+1)){
      assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>a.radius+b.radius,`${a.id}/${b.id} interaction circles overlap`);
    }
  }
});

test('HUB 02 player zoom is legible and overview fits the full expanded map',()=>{
  const close=adaptiveCameraZoom(1280,800,{width:HUB_SIZE.width,height:HUB_SIZE.height},true);
  const overview=adaptiveCameraZoom(1280,800,{width:HUB_SIZE.width,height:HUB_SIZE.height},true,true);
  assert.ok(close>.88&&close<.90);
  assert.ok(overview<.30);
  const room={width:HUB_SIZE.width,height:HUB_SIZE.height};
  const cam=new Camera(1280/close,800/close);cam.sourceMode=true;cam.snap(HUB_SPAWN,room);
  assert.ok(Number.isFinite(cam.x)&&Number.isFinite(cam.y));
  const before=cam.y+cam.height/2;cam.hubFocusTarget={x:0,y:-150};
  for(let i=0;i<20;i++)cam.update(HUB_SPAWN,room,.1,0,0);
  assert.ok(cam.y+cam.height/2<before-100,'DJ framing eases up to reveal the whole stage');
  cam.snap(HUB_SPAWN,room);assert.equal(cam.hubFocus.y,0,'location snap clears temporary focus');
});

test('HUB 02 keeps solids in navigable station space and preserves the rift footprint',()=>{
  const world=new World(hubWorld()),room=world.room;
  for(const prop of HUB_PROPS){
    assert.ok(prop.x>=0&&prop.x<=room.width&&prop.y>=0&&prop.y<=room.height,`${prop.id} bounds`);
    if(prop.solid&&typeof prop.solid==='object'){
      const p={x:prop.x,y:prop.y,r:14};room.resolve(p);
      assert.ok(Math.hypot(p.x-prop.x,p.y-prop.y)>0,`${prop.id} should block at its declared solid footprint`);
    }
  }
  const rift=HUB_PROPS.find(p=>p.id==='portal_frame');
  assert.ok(rift.y>1900,'monumental rift sits south of the disco nucleus');
  assert.equal(HUB_STATIONS.find(s=>s.id==='lift').action,'lift');
});
