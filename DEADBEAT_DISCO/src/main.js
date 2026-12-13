import {AssetManager} from './assets.js';
import {GameState} from './game.js';
import {CampaignState} from './campaign.js';
import {Renderer} from './renderer.js';
import {GameFlow} from './flow.js';

const status=document.querySelector('#status'),roomLabel=document.querySelector('#room'),hud=document.querySelector('#hud'),canvas=document.querySelector('#game');
const menu=document.querySelector('#main-menu'),pause=document.querySelector('#pause-menu'),newButton=document.querySelector('#new-game'),continueButton=document.querySelector('#continue-game');
const flow=new GameFlow(),input={up:false,down:false,left:false,right:false,fire:false,aim:null};let game,assets,catalog,renderer,previous=performance.now(),lastSave=previous,hasRun=false;
const demo=new URLSearchParams(location.search).has('demo'),saveKey='deadbeat_modular_v1';
const keys={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',' ':'fire'};
const resetInput=()=>{for(const key of ['up','down','left','right','fire'])input[key]=false;input.aim=null};
const readSave=()=>{if(demo)return null;try{return localStorage.getItem(saveKey)}catch{return null}};
function save(){if(!game?.serialize)return;try{localStorage.setItem(saveKey,JSON.stringify(game.serialize()))}catch{} }
function syncUI(){menu.hidden=flow.state!=='menu';pause.hidden=flow.state!=='paused';canvas.setAttribute('aria-hidden',String(!flow.playing));continueButton.disabled=!hasRun&&!readSave();document.querySelector('#pause-button').hidden=!flow.playing;document.querySelector('.touch').hidden=!flow.playing}
function begin(isNew){if(!game||flow.state!=='menu')return;if(isNew){game=demo?new GameState(assets.demoData):new CampaignState(catalog,{startInHub:true});window.DEADBEAT.game=game;if(!demo)try{localStorage.removeItem(saveKey)}catch{}}else if(!hasRun){const saved=readSave();if(!saved)return;try{game=CampaignState.restore(catalog,JSON.parse(saved));window.DEADBEAT.game=game}catch(error){console.warn('Guardado modular inválido:',error);status.textContent='Guardado inválido · inicia una partida nueva';return}}hasRun=true;flow.start();resetInput();previous=performance.now();syncUI();canvas.focus()}
function pauseGame(){if(flow.pause()){resetInput();save();syncUI();document.querySelector('#resume-game').focus()}}
function resumeGame(){if(flow.resume()){resetInput();previous=performance.now();syncUI();canvas.focus()}}
function goToMenu(){if(flow.menu()){save();resetInput();syncUI();newButton.focus()}}
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(flow.playing)pauseGame();else if(flow.state==='paused')resumeGame();e.preventDefault();return}if(!flow.playing)return;if(keys[e.key]){input[keys[e.key]]=true;e.preventDefault()}if(!e.repeat&&(e.key==='e'||e.key==='E'))game?.interact?.();if(!e.repeat&&(e.key==='q'||e.key==='Q'))game?.nextWeapon?.();if(!e.repeat&&(e.key==='r'||e.key==='R')&&(game?.dead||game?.finished)){try{localStorage.removeItem(saveKey)}catch{}location.reload()}});
window.addEventListener('keyup',e=>{if(keys[e.key]){input[keys[e.key]]=false;if(flow.playing)e.preventDefault()}});window.addEventListener('blur',resetInput);
canvas.addEventListener('pointermove',e=>{if(!flow.playing||!game)return;const r=canvas.getBoundingClientRect();input.aim={x:game.camera.x+(e.clientX-r.left)/r.width*game.camera.width,y:game.camera.y+(e.clientY-r.top)/r.height*game.camera.height}});
canvas.addEventListener('pointerdown',e=>{if(flow.playing&&e.pointerType==='mouse'){input.fire=true;canvas.setPointerCapture(e.pointerId)}});for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{input.fire=false});
for(const button of document.querySelectorAll('[data-direction]')){const set=(value,e)=>{e.preventDefault();if(flow.playing||!value)input[button.dataset.direction]=value};button.addEventListener('pointerdown',e=>{button.setPointerCapture(e.pointerId);set(true,e)});for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,e=>set(false,e))}
for(const button of document.querySelectorAll('[data-action]'))button.addEventListener('click',()=>{if(!flow.playing)return;if(button.dataset.action==='interact')game?.interact?.();if(button.dataset.action==='weapon')game?.nextWeapon?.()});
newButton.addEventListener('click',()=>begin(true));continueButton.addEventListener('click',()=>begin(false));document.querySelector('#pause-button').addEventListener('click',pauseGame);document.querySelector('#resume-game').addEventListener('click',resumeGame);document.querySelector('#return-menu').addEventListener('click',goToMenu);
try{
 assets=new AssetManager();const [manifest,data,sourceCatalog]=await Promise.all([assets.json('data/assets.json'),assets.json('data/rooms.json'),assets.json('data/source-catalog.json')]);catalog=sourceCatalog;assets.demoData=data;await assets.load(manifest);
 game=demo?new GameState(data):new CampaignState(catalog);renderer=new Renderer(canvas,assets);window.DEADBEAT={game,assets,renderer,flow};
 const backdrop=assets.get('menu_main_backdrop');if(backdrop)menu.style.backgroundImage=`linear-gradient(90deg,rgba(8,5,15,.98) 10%,rgba(8,5,15,.77) 62%,rgba(8,5,15,.48)),url("${backdrop.src}")`;
 syncUI();newButton.disabled=false;newButton.focus();
 function frame(now){if(flow.playing){game.update((now-previous)/1000,input);if(now-lastSave>1000&&game.serialize){save();lastSave=now}}previous=now;renderer.render(game);roomLabel.textContent=game.world.room.config.name;status.textContent=assets.errors.length?`Recursos no cargados: ${assets.errors.join(', ')}`:game.message||'Demostración modular';hud.textContent=game.weapon?`♥ ${game.health}/${game.maxHealth} · ${game.weapon.name} · ${game.credits} CR · ${game.location==='hub'?'REFUGIO':`CÍRCULO ${game.floor+1}/10 · ${game.enemies.length} enemigos`}`:'';requestAnimationFrame(frame)}requestAnimationFrame(frame)
}catch(error){console.error(error);status.textContent=`Error de arranque: ${error.message}`;status.classList.add('error');newButton.disabled=true}
