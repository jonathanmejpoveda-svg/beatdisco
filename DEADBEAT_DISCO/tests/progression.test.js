import test from 'node:test';
import assert from 'node:assert/strict';
import {PERMANENT_UPGRADES,META_KEYS,fichasForScore,startingKit,buyUpgrade,applyRunResult,loadMeta,saveMeta} from '../src/progression.js';

function withMockStorage(fn){
 const store=new Map();
 const mock={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k),clear:()=>store.clear()};
 const prev=globalThis.localStorage;
 globalThis.localStorage=mock;
 try{return fn(store)}finally{if(prev===undefined) delete globalThis.localStorage; else globalThis.localStorage=prev;}
}

test('permanent upgrades catalog matches original keys/costs',()=>{
 assert.deepEqual(PERMANENT_UPGRADES.map(u=>[u.key,u.cost,u.label]),[
  ['life',150,'+1 vida inicial'],
  ['bomb',100,'+1 bomba inicial'],
  ['boost',100,'+1 boost inicial'],
 ]);
});

test('fichas formula is floor(score/50)',()=>{
 assert.equal(fichasForScore(0),0);
 assert.equal(fichasForScore(49),0);
 assert.equal(fichasForScore(50),1);
 assert.equal(fichasForScore(999),19);
 assert.equal(fichasForScore(-10),0);
});

test('starting kit uses original base plus bought upgrades',()=>{
 assert.deepEqual(startingKit({upgrades:{}}),{maxHealth:3,bombs:3,boosts:3,bombUpgrade:false,boostUpgrade:false});
 assert.deepEqual(startingKit({upgrades:{life:true,bomb:true,boost:false}}),{maxHealth:4,bombs:4,boosts:3,bombUpgrade:true,boostUpgrade:false});
});

test('buyUpgrade spends fichas once and persists',()=>withMockStorage((store)=>{
 const meta=loadMeta();
 meta.currency=260;
 assert.equal(buyUpgrade(meta,'life'),true);
 assert.equal(meta.currency,110);
 assert.equal(meta.upgrades.life,true);
 assert.equal(buyUpgrade(meta,'life'),false); // no double buy
 assert.equal(buyUpgrade(meta,'bomb'),true);
 assert.equal(meta.currency,10);
 assert.equal(buyUpgrade(meta,'boost'),false); // insufficient
 assert.equal(JSON.parse(store.get(META_KEYS.upgrades)).life,true);
 assert.equal(store.get(META_KEYS.currency),'10');
}));

test('applyRunResult awards fichas and updates records/history',()=>withMockStorage(()=>{
 const meta=loadMeta();
 const r=applyRunResult(meta,{score:1234,round:4,kills:20,maxCombo:3,won:false,modified:false,build:'M1911'});
 assert.equal(r.fichas,24);
 assert.equal(meta.currency,24);
 assert.equal(meta.best,1234);
 assert.equal(meta.bestRound,4);
 assert.equal(meta.history.length,1);
 assert.equal(meta.history[0].score,1234);
 // modified run gives no fichas/records
 const meta2=loadMeta();
 const r2=applyRunResult(meta2,{score:9999,round:9,kills:99,maxCombo:9,won:true,modified:true});
 assert.equal(r2.fichas,0);
 assert.equal(meta2.currency,24); // unchanged
}));
