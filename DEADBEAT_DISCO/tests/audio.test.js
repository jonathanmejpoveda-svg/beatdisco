import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {AudioManager,SHOT_TONES} from '../src/audio.js';import {CampaignState} from '../src/campaign.js';
const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8'),script=source.match(/<script id="dd-cover-audio-24">([\s\S]*?)<\/script>/)[1];
test('sintetizador de portada copiado literalmente de la fuente',()=>{const start=script.indexOf('var M=(function(){'),end=script.indexOf('})();window.DDC_COVER={music:M}',start),module=readFileSync(new URL('../src/cover-audio.js',import.meta.url),'utf8');assert.ok(module.includes(script.slice(start,end+'})();'.length)))});
test('audio usa tonos recuperados, respeta volumen y recibe disparo de campaña',()=>{const played=[];const param={value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}};class Context{constructor(){this.currentTime=1;this.destination={}}createGain(){return {gain:{...param},connect(){}}}createOscillator(){const osc={frequency:{...param},connect(){},start(){played.push(osc.type)},stop(){}};return osc}resume(){}suspend(){}}const cover={start(){},stop(){},ui(){},setVol(){}};const a=new AudioManager({AudioContextClass:Context,coverFactory:()=>cover});assert.deepEqual(SHOT_TONES.shotgun,[100,.15,'sawtooth',.055]);assert.equal(a.enable(),true);const c=JSON.parse(readFileSync(new URL('../data/source-catalog.json',import.meta.url)));const game=new CampaignState(c);game.onSound=(event,weapon)=>a.play(event,weapon);assert.equal(game.fire(0),true);assert.deepEqual(played,['square']);a.setVolume(.5);assert.equal(a.gain.gain.value,.145);a.disable();assert.equal(a.play('purchase'),false)});

test('Ai y Mi reproducen las parejas originales con sus retardos',()=>{
 const notes=[];const parameter=()=>({value:0,setValueAtTime(value,time){this.value=value;this.time=time},exponentialRampToValueAtTime(){}});
 class Context{constructor(){this.currentTime=10;this.destination={}}resume(){}createGain(){return {gain:parameter(),connect(){}}}createOscillator(){const o={frequency:parameter(),connect(){},start(time){notes.push({freq:o.frequency.value,type:o.type,time})},stop(){}};return o}}
 const a=new AudioManager({AudioContextClass:Context,coverFactory:()=>({start(){},stop(){},ui(){},setVol(){}})});a.enable();assert.equal(a.play('bossIn'),true);assert.equal(a.play('bossPhase'),true);
 assert.deepEqual(notes,[{freq:150,type:'sawtooth',time:10},{freq:96,type:'square',time:10.14},{freq:660,type:'square',time:10},{freq:990,type:'square',time:10.04}]);assert.equal(a.events,2);
});

for(const [id,floor,roomId] of [['anden',0,'r10'],['magneta',1,'r21'],['bufe',2,'r32'],['cajero',3,'r43'],['pogo',4,'r54'],['oficiante',5,'r65'],['matarife',6,'r76'],['imitador',7,'r87'],['traidor',8,'r98'],['nucleo',9,'r99']])test(`${id}: eventos de entrada y fase una sola vez (simulación controlada)`,()=>{
 const c=JSON.parse(readFileSync(new URL('../data/source-catalog.json',import.meta.url)));const g=new CampaignState(c,{floor});const events=[];g.onSound=e=>events.push(e);
 // NÚCLEO es la sala inicial del piso; salir y regresar no vuelve a emitir entrada.
 if(id==='nucleo')g.roomStates.delete(`${floor}:${roomId}`);
 g.world.room=g.world.rooms.get(roomId);g.enterRoom();assert.deepEqual(events,['bossIn']);g.enterRoom();assert.deepEqual(events,['bossIn']);
 const b=g.enemies[0];b.hp=b.maxHp*.6;b.entrance=0;b.phaseTimer=99;b.attackTimer=99;if(b.addTimer!==undefined)b.addTimer=99;g.player.x=50;g.player.y=50;g.update(.01,{});assert.equal(events.filter(e=>e==='bossPhase').length,1);g.update(.01,{});assert.equal(events.filter(e=>e==='bossPhase').length,1);
});
