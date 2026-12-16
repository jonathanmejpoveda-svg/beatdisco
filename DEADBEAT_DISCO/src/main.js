import {loadExperimentalIdle} from './experimental-idle.js';
import {mountWardrobe} from './wardrobe.js';
import {AssetManager} from './assets.js';
import {GameState} from './game.js';
import {CampaignState} from './campaign.js';
import {Renderer} from './renderer.js';
import {nearestHubStation} from './hub.js';
import {AudioManager} from './audio.js';
import {GameFlow} from './flow.js';
import {loadMeta,buyUpgrade,PERMANENT_UPGRADES,fichasForScore} from './progression.js';
import {buildPreviewWorld,getFloor1Room} from './room-library.js';

const status=document.querySelector('#status'),roomLabel=document.querySelector('#room'),hud=document.querySelector('#hud'),canvas=document.querySelector('#game');
const menu=document.querySelector('#main-menu'),pause=document.querySelector('#pause-menu'),newButton=document.querySelector('#new-game'),continueButton=document.querySelector('#continue-game');
const audio=new AudioManager(),flow=new GameFlow(),input={up:false,down:false,left:false,right:false,fire:false,aim:null};let game,assets,catalog,renderer,previous=performance.now(),lastSave=previous,hasRun=false,cinematic=false;
const params=new URLSearchParams(location.search);const demo=params.has('demo'),roomPreviewId=params.get('room'),saveKey='deadbeat_modular_v1';
const wardrobe=mountWardrobe({panel:document.querySelector('#wardrobe'),menu,opener:document.querySelector('#open-wardrobe'),close:document.querySelector('#wardrobe-close')});
const keys={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',' ':'fire'};
const resetInput=()=>{for(const key of ['up','down','left','right','fire'])input[key]=false;input.aim=null};
const readSave=()=>{if(demo)return null;try{return localStorage.getItem(saveKey)}catch{return null}};
function save(){if(roomPreviewId) return; if(!game?.serialize||game.floorArrival?.active)return;try{localStorage.setItem(saveKey,JSON.stringify(game.serialize()))}catch{} }
function syncUI(){document.body.classList.toggle('scene-active',flow.state==='playing'||flow.state==='paused');menu.hidden=flow.state!=='menu';pause.hidden=flow.state!=='paused';canvas.setAttribute('aria-hidden',String(!flow.playing));continueButton.disabled=!hasRun&&!readSave();document.querySelector('#pause-button').hidden=!flow.playing;document.querySelector('.touch').hidden=!flow.playing}
function runCinematic(type,onDone){const opening=window.DD_OPENING;const play=type==='intro'?opening?.playIntro:opening?.playDescent;if(!play){onDone();return}cinematic=true;resetInput();window.DD_MODULAR_OPENING_AUDIO={enabled:audio.enabled,volume:audio.volume};const finish=()=>{cinematic=false;previous=performance.now();resetInput();onDone()};if(!play(finish))finish()}
// Source hub lift axis assumes ic() leaves its original centreline unchanged;
// see docs/cinematic-source-gaps.md for the missing source transition.
function interact(){if(cinematic||!flow.playing||game?.shopOpen||game?.floorArrival?.active)return;
  if(game?.location==='hub'){
    const station=nearestHubStation(game.player);
    if(station?.id==='lift'){const max=game.unlockedFloor||0;if(max<=0){runCinematic('descent',()=>{if(game.leaveHub?.(0)){game.beginFloorArrival?.({axisX:0,axisY:-1,reduced:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches});syncShop();save()}});return}if(game.openLiftSelector){game.openLiftSelector();syncShop();return}runCinematic('descent',()=>{if(game.interact())game.beginFloorArrival?.({axisX:0,axisY:-1,reduced:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches});syncShop();save()});return}
    if(station?.id==='seals' || station?.id==='progression'){ game.interact?.(); openProgress(); syncShop(); return; }
  }
  const oldFloor=game?.floor;if(game?.interact?.()&&game.floor!==oldFloor)game.beginFloorArrival?.({reduced:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches});syncShop()}
function bindAudio(){if(game){const handler=(event,weapon)=>event==='floorDrop'?audio.playFloorDrop(weapon.stage,weapon.floor):audio.play(event,weapon);if(game.setSoundHandler)game.setSoundHandler(handler);else game.onSound=handler}}
function begin(isNew){if(!game||flow.state!=='menu')return;if(isNew){game=demo?new GameState(assets.demoData):new CampaignState(catalog,{startInHub:true});window.DEADBEAT.game=game;if(!demo)try{localStorage.removeItem(saveKey)}catch{}}else if(!hasRun){const saved=readSave();if(!saved)return;try{game=CampaignState.restore(catalog,JSON.parse(saved));window.DEADBEAT.game=game}catch(error){console.warn('Guardado modular inválido:',error);status.textContent='Guardado inválido · inicia una partida nueva';return}}hasRun=true;audio.startGame();bindAudio();flow.start();resetInput();previous=performance.now();syncUI();canvas.focus();if(isNew&&!demo)runCinematic('intro',()=>{})}
function syncShop(){const panel=document.querySelector('#shop-menu');panel.hidden=!game?.shopOpen;document.querySelector('#pause-button').hidden=!flow.playing||!!game?.shopOpen;document.querySelector('.touch').hidden=!flow.playing||!!game?.shopOpen;if(!game?.shopOpen)return;resetInput();const ctx=game.shopContext||'floor';const title=document.querySelector('#shop-title');const sub=document.querySelector('#shop-credit');const replaceLabel=document.querySelector('label[for="shop-replace"]');const select=document.querySelector('#shop-replace');const offers=document.querySelector('#shop-offers');
 if(ctx==='lift'){title.innerHTML='GRIETA<span>.</span>';sub.textContent='Elige un círculo desbloqueado';replaceLabel.style.display='none';select.style.display='none';offers.replaceChildren(...game.shopOffers().map(offer=>{const button=document.createElement('button');button.textContent=offer.name+(offer.role?` · ${offer.role}`:'');button.disabled=false;button.addEventListener('click',()=>{const floor=offer.floorIndex;game.shopOpen=false;syncShop();runCinematic('descent',()=>{if(game.leaveHub?.(floor)){game.beginFloorArrival?.({axisX:0,axisY:-1,reduced:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches});}syncShop();save();});});return button}));document.querySelector('#shop-close').focus();return}
 const isHub=ctx==='hub';
 const isCabina=ctx==='cabina';
 title.innerHTML=isHub?'ARSENAL<span>.</span>':isCabina?'LA CABINA<span>.</span>':'ARMAS<span>.</span>';
 sub.textContent=isHub?`${game.credits} CR · ${game.meta?.currency??0} ✦ · ARSENAL DE CARONTE · MÁXIMO DOS ARMAS`:isCabina?`${game.credits} CR · OFERTAS DEL REFUGIO · MÁXIMO DOS ARMAS`:`${game.credits} CR · MÁXIMO DOS ARMAS`;
 replaceLabel.style.display='';select.style.display='';
 const prior=select.value;select.replaceChildren(...game.weaponIds.map(id=>{const option=document.createElement('option');option.value=id;option.textContent=game.catalog.weapons[id]?.name||id;return option}));if(game.weaponIds.includes(prior))select.value=prior;offers.replaceChildren(...game.shopOffers().map(offer=>{const button=document.createElement('button');const owned=game.weaponIds.includes(offer.id);const canReequip=!owned && offer.owned===true;const labelRight=owned?'EQUIPADA':(offer.sold?'COMPRADA':(canReequip?'REEQUIPAR':offer.cost+' CR'));button.textContent=`${offer.name} · ${labelRight}`;button.disabled=owned||offer.sold||(!canReequip&&game.credits<offer.cost);button.title=offer.role?`${offer.role}${offer.shape?' · '+offer.shape:''}`:'';button.addEventListener('click',()=>{game.buyWeapon(offer.id,select.value);save();syncShop()});return button}));document.querySelector('#shop-close').focus()}
function pauseGame(){if(flow.pause()){audio.pause();resetInput();save();syncUI();document.querySelector('#resume-game').focus()}}
function resumeGame(){if(flow.resume()){audio.resume();resetInput();previous=performance.now();syncUI();canvas.focus()}}
function goToMenu(){if(flow.menu()){audio.menu();save();resetInput();syncUI();newButton.focus()}}
window.addEventListener('keydown',e=>{if(wardrobe.isOpen())return;if(flow.state==='menu'&&['ArrowDown','ArrowUp','s','S','w','W'].includes(e.key)&&!e.target.matches('input,select,textarea')){const items=[...menu.querySelectorAll('.menu-buttons button:not(:disabled),#continue-game:not(:disabled)')],current=items.indexOf(document.activeElement),step=['ArrowDown','s','S'].includes(e.key)?1:-1;items[(current+step+items.length)%items.length]?.focus();e.preventDefault();return}if(e.key==='Escape'&&progressPanel&&!progressPanel.hidden){closeProgress();e.preventDefault();return}if(e.key==='Escape'&&game?.shopOpen){game.shopOpen=false;syncShop();e.preventDefault();return}if(e.key==='Escape'){if(flow.playing)pauseGame();else if(flow.state==='paused')resumeGame();e.preventDefault();return}if(!e.repeat&&(e.key==='o'||e.key==='O')&&game?.location==='hub'&&!game?.shopOpen&&!cinematic&&(progressPanel?.hidden??true)){game.camera.hubOverview=!game.camera.hubOverview;e.preventDefault();return}if(!flow.playing||game?.shopOpen||cinematic||game?.floorArrival?.active||(progressPanel&&!progressPanel.hidden))return;if(keys[e.key]){input[keys[e.key]]=true;e.preventDefault()}if(!e.repeat&&(e.key==='e'||e.key==='E'))interact();if(!e.repeat&&(e.key==='q'||e.key==='Q'))game?.nextWeapon?.();if(!e.repeat&&(e.key==='r'||e.key==='R')&&(game?.dead||game?.finished)){if(roomPreviewId){const roomDef=getFloor1Room(roomPreviewId); if(roomDef){game=new CampaignState(catalog,{worldData:buildPreviewWorld(roomPreviewId,{catalog}),previewRoom:roomDef.name,meta:loadMeta()}); window.DEADBEAT.game=game; bindAudio(); resetInput(); syncUI(); canvas.focus(); status.textContent=`Preview sala: ${roomDef.name} (${roomDef.id})`; } } else if(game.respawnAtHub){game.respawnAtHub({keepProgress:true});resetInput();save();syncUI();canvas.focus()}else{try{localStorage.removeItem(saveKey)}catch{}location.reload()}}});
window.addEventListener('keyup',e=>{if(keys[e.key]){input[keys[e.key]]=false;if(flow.playing&&(progressPanel?.hidden??true))e.preventDefault()}});window.addEventListener('blur',resetInput);
canvas.addEventListener('pointermove',e=>{if(!flow.playing||!game||cinematic||game.floorArrival?.active)return;const r=canvas.getBoundingClientRect();const view=game.camera.renderView||game.camera;input.aim={x:view.x+(e.clientX-r.left)/r.width*view.width,y:view.y+(e.clientY-r.top)/r.height*view.height}});
canvas.addEventListener('pointerdown',e=>{if(flow.playing&&!cinematic&&!game?.floorArrival?.active&&e.pointerType==='mouse'){input.fire=true;canvas.setPointerCapture(e.pointerId)}});for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{input.fire=false});
for(const button of document.querySelectorAll('[data-direction]')){const set=(value,e)=>{e.preventDefault();if((flow.playing&&!cinematic&&!game?.floorArrival?.active)||!value)input[button.dataset.direction]=value};button.addEventListener('pointerdown',e=>{button.setPointerCapture(e.pointerId);set(true,e)});for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,e=>set(false,e))}
for(const button of document.querySelectorAll('[data-action]'))button.addEventListener('click',()=>{if(!flow.playing||cinematic||game?.floorArrival?.active)return;if(button.dataset.action==='interact')interact();if(button.dataset.action==='weapon')game?.nextWeapon?.()});
const idlePreviewButton=document.querySelector('#preview-idle'),idlePreviewStatus=document.querySelector('#idle-preview-status');
let idlePreviewResource=null;
idlePreviewButton.addEventListener('click',async()=>{if(!renderer||flow.state!=='menu')return;if(renderer.idlePreview){renderer.idlePreview=null;idlePreviewButton.setAttribute('aria-pressed','false');idlePreviewButton.textContent='REPOSO NUEVO: DESACTIVADO';idlePreviewStatus.textContent='Vista experimental · solo reposo';return}idlePreviewButton.disabled=true;idlePreviewStatus.textContent='Cargando vista experimental…';try{idlePreviewResource ||=await loadExperimentalIdle();renderer.idlePreview=idlePreviewResource;idlePreviewButton.setAttribute('aria-pressed','true');idlePreviewButton.textContent='REPOSO NUEVO: ACTIVADO';idlePreviewStatus.textContent='Solo reposo · no cambia la partida';}catch(error){idlePreviewStatus.textContent=`No disponible: ${error.message}`;renderer.idlePreview=null}finally{idlePreviewButton.disabled=false}});
document.querySelector('#menu-options').addEventListener('click',()=>document.querySelector('#menu-audio [data-audio-toggle]').focus());
const progressPanel=document.querySelector('#progress-menu');const progressBody=document.querySelector('#progress-body');const progressClose=document.querySelector('#progress-close');
function renderUpgrades(meta){
 const wrap=document.querySelector('#progress-upgrades');const currency=document.querySelector('#progress-currency');
 if(!wrap||!currency)return;currency.textContent=String(meta.currency||0);
 wrap.replaceChildren(...PERMANENT_UPGRADES.map(def=>{
  const owned=!!meta.upgrades?.[def.key];
  const row=document.createElement('button');
  row.type='button';
  row.className='shop-row';
  row.disabled=owned || (meta.currency||0) < def.cost;
  row.textContent = owned ? `${def.label} ✅` : `${def.label} — ${def.cost} fichas`;
  row.addEventListener('click',()=>{if(buyUpgrade(meta,def.key)){/* apply life immediately to current run */ if(def.key==='life' && game && typeof game.maxHealth==='number'){game.maxHealth=Math.max(game.maxHealth,4);game.health=Math.min(game.maxHealth,(game.health||0)+1);} renderUpgrades(meta); openProgress();}});
  return row;
 }));
}
function renderPassives(){
 let wrap=document.querySelector('#progress-passives');
 if(!wrap){
  wrap=document.createElement('div');wrap.id='progress-passives';wrap.className='menu-buttons';wrap.style.maxWidth='none';
  const anchor=document.querySelector('#progress-upgrades');
  const h=document.createElement('h3');h.style.marginTop='18px';h.style.fontSize='12px';h.style.letterSpacing='.12em';h.style.color='#f5d7e4';h.textContent='PASIVOS (INCURSIÓN)';
  const note=document.createElement('p');note.className='subtitle';note.style.margin='6px 0 10px';note.id='progress-passives-note';
  anchor.parentNode.insertBefore(note, anchor.nextSibling);
  anchor.parentNode.insertBefore(wrap, note.nextSibling);
  anchor.parentNode.insertBefore(h, note);
 }
 const note=document.querySelector('#progress-passives-note');
 const inRun = game && (flow.playing||flow.state==='paused') && game.catalog?.passives;
 const passives = game?.passives || [];
 if(note) note.textContent = inRun ? `Créditos: ${game.credits||0} CR · Equipados: ${passives.length}/6 (máx. 6)` : 'Disponibles durante una incursión. Efectos activos en adaptación: Aguja (+1 perforación), Imán (atrae pickups), Sello del DJ (sala sin daño).';
 const passiveCatalog = game?.catalog?.passives || catalog?.passives || null;
 if(!passiveCatalog){wrap.replaceChildren(); return;}
 const entries=Object.entries(passiveCatalog);
 wrap.replaceChildren(...entries.map(([id,def])=>{
  const owned=passives.includes(id);
  const cost = def.rarity?350:200;
  const canBuy=inRun && !owned && passives.length<6 && (game.credits||0)>=cost;
  const btn=document.createElement('button');btn.type='button';
  const status = owned ? 'EQUIPADO' : (inRun ? `${cost} CR` : (def.rarity?'RARO':'COMÚN'));
  btn.textContent=`${def.icon||'•'} ${def.name} · ${status}`;
  btn.title=def.desc||'';
  btn.disabled = !inRun || owned || passives.length>=6 || (game.credits||0)<cost;
  if(!inRun) btn.disabled=false; // allow viewing
  if(!inRun){btn.addEventListener('click',()=>{ if(note) note.textContent = `${def.name}: ${def.desc}`; });}
  else {btn.addEventListener('click',()=>{ if(game.buyPassive?.(id)){ save(); openProgress(); }});}
  return btn;
 }));
}
function openProgress(){const saved=readSave();let g=null;if(saved){try{g=JSON.parse(saved)}catch{g=null}}if(!g&&game&&game.serialize)g=game.serialize();const meta=(game&&game.meta)?game.meta:loadMeta();const lines=[];if(g){const unlocked=Math.min(10,((g.unlockedFloor??0))+(g.finished?1:0));lines.push(`Planta máxima desbloqueada: ${Math.min(10,(g.unlockedFloor??0)+1)}/10`);lines.push(`Sellos abiertos: ${unlocked}/10`);lines.push(`Créditos (incursión): ${g.credits??0}`);lines.push(`Puntuación: ${g.score??0} ( +${fichasForScore(g.score??0)} ✦ al finalizar )`);lines.push(`Derrotas: ${g.defeated??0}`);lines.push(`Armas en propiedad: ${(g.ownedWeapons||g.weaponIds||[]).length}`);lines.push(`Armas equipadas: ${(g.weaponIds||[]).map(id=>catalog?.weapons?.[id]?.name||id).join(', ')||'—'}`);lines.push(`Estado: ${g.finished?'Núcleo superado':'En campaña'}`);}else{lines.push('Sin partida registrada.');lines.push('Inicia una nueva partida para comenzar la incursión.');}
lines.push(``);
lines.push(`Fichas permanentes: ${meta.currency||0} ✦`);
lines.push(`Mejor puntuación: ${meta.best||0} · Mejor piso: ${Math.max(0,(meta.bestRound||0))}`);
progressBody.textContent=lines.join('\n');renderUpgrades(meta);renderPassives();resetInput();progressPanel.hidden=false;progressClose.focus()}
function closeProgress(){if(!progressPanel.hidden){progressPanel.hidden=true;resetInput();if(flow.state==='menu')document.querySelector('#menu-progress')?.focus(); else canvas?.focus();}}
document.querySelector('#menu-progress').addEventListener('click',openProgress);progressClose.addEventListener('click',closeProgress);
for(const button of document.querySelectorAll('[data-audio-toggle]'))button.addEventListener('click',()=>{if(audio.enabled)audio.disable();else if(audio.enable()&&flow.state==='menu')audio.menu();for(const b of document.querySelectorAll('[data-audio-toggle]'))b.textContent=audio.enabled?'SILENCIAR':'ACTIVAR AUDIO'});for(const input of document.querySelectorAll('[data-audio-volume]'))input.addEventListener('input',()=>{audio.setVolume(Number(input.value));for(const other of document.querySelectorAll('[data-audio-volume]'))other.value=String(audio.volume)});document.querySelector('#shop-close').addEventListener('click',()=>{game.shopOpen=false;syncShop();canvas.focus()});newButton.addEventListener('click',()=>begin(true));continueButton.addEventListener('click',()=>begin(false));document.querySelector('#pause-button').addEventListener('click',pauseGame);document.querySelector('#resume-game').addEventListener('click',resumeGame);document.querySelector('#return-menu').addEventListener('click',goToMenu);
try{
 assets=new AssetManager();const [manifest,data,sourceCatalog]=await Promise.all([assets.json('data/assets.json'),assets.json('data/rooms.json'),assets.json('data/source-catalog.json')]);catalog=sourceCatalog;assets.demoData=data;await assets.load(manifest);
 const opening=await window.DD_OPENING?.preload();if(opening?.missing.length)throw Error('Recursos de apertura ausentes: '+opening.missing.join(', '));
 game=demo?new GameState(data):new CampaignState(catalog);renderer=new Renderer(canvas,assets);window.DEADBEAT={game,assets,renderer,flow,audio};
 const backdrop=assets.get('menu_final_backdrop')||assets.get('menu_main_backdrop');if(backdrop)menu.style.backgroundImage=`linear-gradient(90deg,rgba(8,5,15,.50),transparent 48%),url("${backdrop.src}")`;const logo=assets.get('logo_deadbeat_graffiti');if(logo)document.querySelector('#menu-logo').src=logo.src;
 if(roomPreviewId){
  const roomDef=getFloor1Room(roomPreviewId);
  if(!roomDef) throw new Error(`Sala de preview no encontrada: ${roomPreviewId}`);
  game=new CampaignState(catalog,{worldData:buildPreviewWorld(roomPreviewId,{catalog}),previewRoom:roomDef.name,meta:loadMeta()});
  window.DEADBEAT.game=game;
  hasRun=true; audio.startGame(); bindAudio(); flow.start(); resetInput(); previous=performance.now(); syncUI(); canvas.focus();
  status.textContent=`Preview sala: ${roomDef.name} (${roomDef.id})`;
 } else {
  syncUI();newButton.disabled=false;idlePreviewButton.disabled=false;newButton.focus();
 }
 function frame(now){const progressOpen=progressPanel&&!progressPanel.hidden;if(flow.playing&&!game.shopOpen&&!cinematic&&!progressOpen){const wasArriving=!!game.floorArrival?.active;game.update((now-previous)/1000,input);if(wasArriving&&!game.floorArrival?.active){resetInput();save()}if(now-lastSave>1000&&game.serialize){save();lastSave=now}}audio.syncGame(game,(flow.playing&&!cinematic&&!progressOpen)||flow.state==='paused',Math.min(.1,(now-previous)/1000));previous=now;renderer.render(game);roomLabel.textContent=game.world.room.config.name;status.textContent=assets.errors.length?`Recursos no cargados: ${assets.errors.join(', ')}`:game.message||'Demostración modular';hud.textContent=game.weapon?`♥ ${game.health}/${game.maxHealth} · ◈ ${game.shield||0} · ${game.weapon.name} · ${game.credits} CR · ${game.score||0} PTS · ${game.location==='hub'?'REFUGIO':`${game.world.room.config.circle?.nombre||`CÍRCULO ${game.floor+1}/10`} · ${game.enemies.length} enemigos`}`:'';requestAnimationFrame(frame)}requestAnimationFrame(frame)
}catch(error){console.error(error);status.textContent=`Error de arranque: ${error.message}`;status.classList.add('error');newButton.disabled=true}
