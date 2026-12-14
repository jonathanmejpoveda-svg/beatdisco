import test from 'node:test';import assert from 'node:assert/strict';import {projectWorld} from '../tools/anden-frame-alignment.mjs';
const canvas={width:1280,height:800,bufferWidth:1280,bufferHeight:800};
test('world-to-canvas uses a single scale for both axes',()=>{assert.deepEqual(projectWorld('original',{canvas,view:{left:100,top:50,zoom:.7}},{x:200,y:150}),{x:70,y:70,scale:.7});const q=projectWorld('modular',{canvas,view:{x:-160,y:-42.5,width:1800,height:1125}},{x:740,y:520});assert.ok(Math.abs(q.x-640)<1e-9);assert.ok(Math.abs(q.y-400)<1e-9)});
test('alignment rejects anisotropic modular cameras',()=>{assert.throws(()=>projectWorld('modular',{canvas,view:{x:0,y:0,width:1800,height:800}},{x:1,y:1}),/Nonuniform/)});
