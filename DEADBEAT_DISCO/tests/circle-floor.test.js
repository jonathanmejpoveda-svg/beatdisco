import test from 'node:test';import assert from 'node:assert/strict';import {Room} from '../src/room.js';import {CIRCLE_MEDALLIONS,circleFloorBay,medallionPlacement} from '../src/circle-floor.js';
test('drawCircleFloorComposition selecciona recursos por círculo y limita la escala al área transitable',()=>{
 const room=new Room({id:'a',width:1600,height:1000,doors:[],props:[],sourceGeometry:{pts:[[.1,.1],[.9,.1],[.9,.9],[.1,.9]]}}),bay=circleFloorBay(room),p=medallionPlacement(room,0,{width:680,height:392});
 assert.equal(bay.cx,800);assert.equal(bay.cy,500);assert.equal(p.w,630);assert.ok(p.h<=bay.h*.66+1);assert.equal(CIRCLE_MEDALLIONS[1],null);assert.equal(medallionPlacement(room,1,{width:680,height:392}),null);
});
test('medallón no se dibuja si no hay imagen válida o la sala es demasiado pequeña',()=>{
 const room=new Room({id:'tiny',width:300,height:200,doors:[],props:[]});assert.equal(medallionPlacement(room,0,null),null);assert.equal(medallionPlacement(room,0,{width:680,height:392}),null);
});
import {drawCircleFloor} from '../src/circle-floor.js';
test('nueve círculos seleccionan cada medallón propio y terciopelo solo en los casos portados (controlado)',()=>{
 const room=new Room({id:'arena',width:1600,height:1000,doors:[],props:[]}),images=new Map(CIRCLE_MEDALLIONS.filter(Boolean).map(id=>[id,{id,width:680,height:392}])),velvet={id:'floor_11_vip_velvet',width:512,height:512};images.set(velvet.id,velvet);
 const previous=globalThis.document;globalThis.document={createElement(){return {getContext(){return {drawImage(){}}}}}};
 try{for(let index=0;index<10;index++){const draws=[],patterns=[];const ctx={globalAlpha:1,save(){},restore(){},fillRect(){},strokeRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},stroke(){},createPattern(im){patterns.push(im);return 'pattern'},createRadialGradient(){return {addColorStop(){}}},drawImage(im,x,y,w,h){draws.push({id:im.id,alpha:this.globalAlpha,x,y,w,h})}};const ok=drawCircleFloor(ctx,room,index,{get:id=>images.get(id)});if(index===1){assert.equal(ok,false);continue}assert.equal(ok,true);assert.equal(draws.length,1);assert.equal(draws[0].id,CIRCLE_MEDALLIONS[index]);assert.equal(draws[0].alpha,index===9?.66:.74);assert.equal(patterns.length,[0,3,5].includes(index)?1:0);const expected=medallionPlacement(room,index,images.get(CIRCLE_MEDALLIONS[index]));assert.deepEqual([draws[0].x,draws[0].y,draws[0].w,draws[0].h],[expected.x,expected.y,expected.w,expected.h])}}finally{globalThis.document=previous}
});
test('tamaño de núcleo y salas estrechas aplica máximos y umbrales de la fuente',()=>{const room=new Room({id:'large',width:2000,height:1400,doors:[],props:[]}),image={width:680,height:392},core=medallionPlacement(room,9,image),limbo=medallionPlacement(room,0,image);assert.equal(core.w,820);assert.equal(limbo.w,630);assert.equal(medallionPlacement(room,9,{width:0,height:0}),null)});
