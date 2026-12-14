import test from 'node:test';import assert from 'node:assert/strict';
import {decorIntervals} from '../src/source-decor.js';
import {Camera} from '../src/camera.js';
import {triggerFlash,advanceFlash,flashOpacity,cameraImpulse,updateVisualEffects,bossDefeatEffect} from '../src/visual-effects.js';

test('decor excludes doors and the staged edge, retaining qualifying intervals',()=>{const edge={a:{x:0,y:0},dx:1000,dy:0,len:1000};const room={doors:[{wallX:250,wallY:0}],stagePlacement:{edge,t0:600,t1:750}};assert.deepEqual(decorIntervals(edge,room),[[26,134],[366,576],[774,974]]);assert.deepEqual(decorIntervals(edge,{doors:[],stagePlacement:{edge:{},t0:100,t1:900}}),[[26,974]])});
test('arrival zoom recovers without moving camera world position',()=>{const c=new Camera();c.x=45;c.y=80;c.beginArrival(true);assert.equal(c.arrivalZoom,1.16);c.advanceArrival(.1);assert.ok(Math.abs(c.arrivalZoom-1.0928)<1e-10);assert.deepEqual([c.x,c.y],[45,80])});
test('flash eases on, reverses at 140ms and extends on repeated trigger',()=>{const e={particles:[],deaths:[]};triggerFlash(e);advanceFlash(e.flash,.07);const before=flashOpacity(e.flash);assert.ok(before>0&&before<.55);triggerFlash(e);advanceFlash(e.flash,.08);assert.ok(flashOpacity(e.flash)>before);assert.equal(e.flash.target,.55);advanceFlash(e.flash,.06);assert.equal(e.flash.target,0);const peak=flashOpacity(e.flash);advanceFlash(e.flash,.2);assert.ok(peak>0);assert.equal(flashOpacity(e.flash),0);assert.equal(flashOpacity(e.flash,true),0)});
test('impulses use original maximum and linear simulation decay',()=>{const e={particles:[],deaths:[]};cameraImpulse(e,25,.3);cameraImpulse(e,6,.1);updateVisualEffects(e,.1);assert.ok(Math.abs(e.shake-24.2)<1e-10);assert.ok(Math.abs(e.zoomKick-.16)<1e-10);bossDefeatEffect(e,{x:0,y:0,r:10,resident:'anden'},{x:1},()=>0);assert.equal(e.shake,25);assert.equal(e.zoomKick,.3);assert.equal(e.flash.target,.55)});

