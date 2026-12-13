import test from 'node:test';import assert from 'node:assert/strict';import {Room} from '../src/room.js';import {CIRCLE_MEDALLIONS,circleFloorBay,medallionPlacement} from '../src/circle-floor.js';
test('drawCircleFloorComposition selecciona recursos por círculo y limita la escala al área transitable',()=>{
 const room=new Room({id:'a',width:1600,height:1000,doors:[],props:[],sourceGeometry:{pts:[[.1,.1],[.9,.1],[.9,.9],[.1,.9]]}}),bay=circleFloorBay(room),p=medallionPlacement(room,0,{width:680,height:392});
 assert.equal(bay.cx,800);assert.equal(bay.cy,500);assert.equal(p.w,630);assert.ok(p.h<=bay.h*.66+1);assert.equal(CIRCLE_MEDALLIONS[1],null);assert.equal(medallionPlacement(room,1,{width:680,height:392}),null);
});
test('medallón no se dibuja si no hay imagen válida o la sala es demasiado pequeña',()=>{
 const room=new Room({id:'tiny',width:300,height:200,doors:[],props:[]});assert.equal(medallionPlacement(room,0,null),null);assert.equal(medallionPlacement(room,0,{width:680,height:392}),null);
});
