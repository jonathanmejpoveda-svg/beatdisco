import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CampaignState} from '../src/campaign.js';
import {META_KEYS,loadMeta} from '../src/progression.js';

const catalog=JSON.parse(readFileSync(new URL('../data/source-catalog.json',import.meta.url)));
function withMockStorage(fn){
 const store=new Map();
 const mock={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k),clear:()=>store.clear()};
 const prev=globalThis.localStorage;
 globalThis.localStorage=mock;
 try{return fn(store)}finally{if(prev===undefined) delete globalThis.localStorage; else globalThis.localStorage=prev;}
}

test('campaign starts with score/passives and life upgrade applies to max health',()=>withMockStorage((store)=>{
 store.set(META_KEYS.upgrades, JSON.stringify({life:true,bomb:false,boost:false}));
 store.set(META_KEYS.currency, '0');
 const g=new CampaignState(catalog,{startInHub:true});
 assert.equal(g.maxHealth,4);
 assert.equal(g.health,4);
 assert.equal(g.score,0);
 assert.deepEqual(g.passives,[]);
}));

test('kills and room clear grant score; death awards fichas once',()=>withMockStorage((store)=>{
 const g=new CampaignState(catalog,{seed:1,floor:0,startInHub:false});
 // place a normal enemy and kill it
 const enemy={id:'e1',kind:'enemy',type:'dancer',x:g.player.x+100,y:g.player.y,r:18,hp:10,maxHp:10,speed:0,attackCooldown:0,hitFlash:0};
 g.enemies.push(enemy);
 g.roomStates.set(`${g.floor}:${g.world.room.id}`,{paid:false,enemies:g.enemies,pickups:[]});
 for(let i=0;i<40 && g.enemies.length;i++){ for(const e of g.enemies) e.hp=0; g.update(0.05,{}); }
 assert.ok(g.score >= 35); // at least one kill
 // force death
 g.dead=true; g.health=0; g.awardRunResultIfNeeded();
 const fichas1 = g.lastRunReward?.fichas ?? 0;
 assert.ok(fichas1 === Math.floor(g.score/50));
 // no double award
 const again=g.awardRunResultIfNeeded();
 assert.equal(again,null);
 assert.equal(Number(store.get(META_KEYS.currency)),fichas1);
}));

test('victory awards fichas and preserves permanent meta after respawn',()=>withMockStorage(()=>{
 const g=new CampaignState(catalog,{startInHub:true});
 g.score=500; g.defeated=10; g.finished=true;
 const reward=g.awardRunResultIfNeeded();
 assert.equal(reward.fichas,10);
 assert.equal(g.meta.currency,10);
 g.respawnAtHub({keepProgress:true});
 assert.equal(g.score,0);
 assert.equal(g.runRewarded,false);
 assert.equal(g.meta.currency,10); // permanent
}));

test('passive buy/equip respects credits and max 6; needle adds pierce',()=>withMockStorage(()=>{
 const g=new CampaignState(catalog,{seed:1,floor:0,startInHub:false});
 g.credits=1000;
 assert.equal(g.buyPassive('needle'),true);
 assert.equal(g.passives.includes('needle'),true);
 assert.equal(g.credits,800);
 assert.equal(g.buyPassive('needle'),false); // no duplicate
 g.fireCooldown=0;
 g.fire(0);
 assert.ok(g.projectiles[0].pierce >= 1); // needle grants +1
 // max 6
 g.credits=5000;
 for(const id of ['magnet','pact','echo','coil','prism','tempo','lowpass']){
  g.buyPassive(id);
 }
 assert.equal(g.passives.length,6);
}));

test('pact awards shield/credits on no-damage room clear',()=>withMockStorage(()=>{
 const g=new CampaignState(catalog,{seed:1,floor:0,startInHub:false});
 g.passives=['pact'];
 g.credits=0; g.shield=0;
 // find a combat room
 g.world.room=[...g.world.rooms.values()].find(r=>r.config.type==='combat')||g.world.room;
 g.enterRoom();
 const key=`${g.floor}:${g.world.room.id}`;
 // clear enemies and mark undamaged/unpaid
 g.enemies.length=0;
 const state=g.roomStates.get(key);
 state.enemies.length=0;
 state.paid=false;
 state.pactUsed=false;
 g.roomDamaged=false;
 g.update(0.05,{});
 assert.equal(state.paid,true);
 assert.equal(state.pactUsed,true);
 assert.ok(g.shield===1 || g.credits===35);
}));

test('save/restore keeps score and passives (compat with old fields)',()=>withMockStorage(()=>{
 const g=new CampaignState(catalog,{seed:1,floor:0,startInHub:true});
 g.score=321; g.passives=['needle','magnet']; g.roomsCleared=2; g.runRewarded=false;
 const save=JSON.parse(JSON.stringify(g.serialize()));
 assert.equal(save.score,321);
 assert.deepEqual(save.passives,['needle','magnet']);
 const r=CampaignState.restore(catalog,save);
 assert.equal(r.score,321);
 assert.deepEqual(r.passives,['needle','magnet']);
 assert.equal(r.roomsCleared,2);
}));
