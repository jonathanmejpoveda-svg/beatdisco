import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CampaignState} from '../src/campaign.js';
import {actorDepth,sortByDepth} from '../src/renderer.js';
import {bossArtState} from '../src/boss-art.js';
import {bossDefeatEffect,updateVisualEffects} from '../src/visual-effects.js';
const catalog=JSON.parse(readFileSync(new URL('../data/source-catalog.json',import.meta.url)));
function encounter(floor){const game=new CampaignState(catalog,{floor});game.world.room=[...game.world.rooms.values()].find(r=>r.config.residentSource);game.enterRoom();const boss=game.enemies[0];boss.entrance=0;boss.attackTimer=99;boss.phaseTimer=99;game.player.x=boss.x-200;game.player.y=boss.y;return {game,boss}}
function hit(game,boss,damage){game.projectiles.push({x:boss.x-35,y:boss.y,vx:200,vy:0,r:3,damage,life:1,pierce:0,hit:new Set()});game.update(.02,{})}
test('los diez residentes conservan color, reciben impacto real y crean muerte con orientación y duración',()=>{
 for(let floor=0;floor<10;floor++){
  const {game,boss}=encounter(floor),source=catalog.bosses[floor];assert.equal(boss.resident,source.id);assert.equal(boss.color,source.color);
  const health=game.health,hp=boss.hp;hit(game,boss,10);assert.ok(boss.hp<hp,source.id);assert.equal(game.health,health,'daño del residente no es daño al jugador');assert.equal(boss.hitFlash,.12);assert.ok(game.visualEffects.particles.length>=3&&game.visualEffects.particles.length<=5);assert.ok(game.visualEffects.particles.every(p=>p.color==='#e5e7eb'));
  boss.hp=1;hit(game,boss,10000);assert.ok(!game.enemies.includes(boss));const death=game.visualEffects.deaths[0];assert.equal(death.color,source.color);assert.equal(death.flip,true);assert.equal(death.duration,1);assert.equal(bossArtState(death),'death');updateVisualEffects(game.visualEffects,.99);assert.equal(game.visualEffects.deaths.length,1);updateVisualEffects(game.visualEffects,.02);assert.equal(game.visualEffects.deaths.length,0);
 }
});
test('guardar y restaurar una partida anterior recupera color sin perder estado',()=>{const {game,boss}=encounter(0);boss.hp-=123;delete boss.color;const restored=CampaignState.restore(catalog,JSON.parse(JSON.stringify(game.serialize())));assert.equal(restored.enemies[0].color,catalog.bosses[0].color);assert.equal(restored.enemies[0].hp,boss.hp)});
test('transición de aviso a disparo, recuperación e impacto no cambia la máquina visual',()=>{const {game,boss}=encounter(0);boss.attackTimer=0;game.update(.01,{});assert.equal(boss.pattern71,'fan');const aim=boss.patternAim71;assert.equal(bossArtState(boss),'attack');game.player.y+=200;let elapsed=0;while(boss.pattern71&&elapsed<2){game.update(.05,{});elapsed+=.05}assert.equal(boss.patternAim71,aim);assert.equal(boss.pattern71,'');assert.ok(boss.exposedT>0);assert.equal(bossArtState(boss),'recover');boss.hitFlash=.12;assert.equal(bossArtState(boss),'recover');boss.exposedT=0;assert.equal(bossArtState(boss),'idle')});
test('profundidad usa los pies de jefe, muerte y jugador y conserva empates',()=>{const prop={id:'prop',y:120},live={id:'vivo',type:'resident',y:100,r:34},death={id:'muerte',type:'resident',_ddaDead:true,y:100,r:34},player={id:'jugador',kind:'player',y:110};assert.equal(actorDepth(live),127.2);assert.equal(actorDepth(death),127.2);assert.equal(actorDepth(player),124);assert.deepEqual(sortByDepth([death,player,prop,live]).map(x=>x.id),['prop','jugador','muerte','vivo'])});
test('muerte captura dirección al derrotar y no sigue la posición posterior del jugador',()=>{const effects={particles:[],deaths:[]},boss={resident:'anden',x:40,y:50,r:34,color:'#abc'},player={x:50};bossDefeatEffect(effects,boss,player,()=>0);player.x=0;assert.equal(effects.deaths[0].flip,false);assert.equal(effects.deaths[0].color,'#abc')});
