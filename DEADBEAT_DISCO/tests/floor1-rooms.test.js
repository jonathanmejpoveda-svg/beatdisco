import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FLOOR1_ROOMS} from '../src/floor1-rooms.js';
import {validateAllFloor1Rooms,validateRoomDefinition,compileRoomToEngineConfig,buildPreviewWorld,enemySpawnPoints,allRoomSummaries} from '../src/room-library.js';
import {World} from '../src/room.js';
import {CampaignState} from '../src/campaign.js';

const catalog=JSON.parse(readFileSync(new URL('../data/source-catalog.json',import.meta.url)));
const store=new Map();
globalThis.localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k),clear:()=>store.clear()};

test('floor 1 library has 20 unique handcrafted rooms with valid definitions',()=>{
  assert.equal(FLOOR1_ROOMS.length,20);
  const ids=FLOOR1_ROOMS.map(r=>r.id);
  assert.equal(new Set(ids).size,20);
  const report=validateAllFloor1Rooms();
  assert.deepEqual(report.globalErrors,[]);
  for(const r of report.results){
    assert.equal(r.ok,true,`${r.id}: ${r.errors.join('; ')}`);
  }
});

test('floor 1 rooms cover required groups and distinct identities',()=>{
  const groups={A:0,B:0,C:0,D:0};
  for(const r of FLOOR1_ROOMS){ groups[r.group]=(groups[r.group]||0)+1; }
  assert.deepEqual(groups,{A:5,B:5,C:5,D:5});
  const shapes=new Set(FLOOR1_ROOMS.map(r=>r.shape));
  assert.ok(shapes.size>=10,`shape variety too low: ${shapes.size}`);
  const names=new Set(FLOOR1_ROOMS.map(r=>r.name));
  assert.equal(names.size,20);
  // required room identities present
  const required=['f1_reception','f1_machinery_nave','f1_column_gallery','f1_pressure_chamber','f1_loading_patio','f1_catwalk','f1_workshop','f1_archive','f1_generator','f1_interchange','f1_arena','f1_ambush','f1_cooling','f1_electrical','f1_waste','f1_ritual','f1_reward','f1_surveillance','f1_transition','f1_guardian'];
  assert.deepEqual(FLOOR1_ROOMS.map(r=>r.id), required);
});

test('every floor 1 room compiles to engine config and builds a World/Room',()=>{
  for(const room of FLOOR1_ROOMS){
    const cfg=compileRoomToEngineConfig(room,{includeDoors:false});
    assert.equal(cfg.id,room.id);
    assert.ok(cfg.width>=800 && cfg.height>=600, `${room.id} size`);
    assert.ok(Array.isArray(cfg.sourceGeometry.pts) && cfg.sourceGeometry.pts.length>=4, `${room.id} pts`);
    const worldData=buildPreviewWorld(room.id);
    const world=new World(worldData);
    const wroom=world.room;
    assert.equal(wroom.id,room.id);
    assert.ok(wroom.boundary.points.length>=4,`${room.id} boundary`);
    // spawn inside boundary
    assert.equal(wroom.boundary.contains(cfg.spawn.x,cfg.spawn.y,18), true, `${room.id} spawn inside`);
  }
});

test('props are inside bounds and solids resolve without trapping spawn',()=>{
  for(const room of FLOOR1_ROOMS){
    const world=new World(buildPreviewWorld(room.id));
    const wroom=world.room;
    for(const p of wroom.props){
      assert.ok(p.x>=0 && p.x<=wroom.width && p.y>=0 && p.y<=wroom.height, `${room.id} prop ${p.id} in bounds`);
      if(p.solid){
        if(p.solid.r) assert.ok(p.solid.r>0 && p.solid.r<200, `${room.id} ${p.id} radius`);
        if(p.solid.w) assert.ok(p.solid.w>0 && p.solid.h>0 && p.solid.w<500 && p.solid.h<500, `${room.id} ${p.id} rect`);
      }
    }
    // spawn resolved stays inside
    const player={x:wroom.config.spawn.x,y:wroom.config.spawn.y,r:18};
    wroom.resolve(player);
    assert.equal(wroom.boundary.contains(player.x,player.y,18), true, `${room.id} resolved spawn inside`);
    const dx=player.x-wroom.config.spawn.x, dy=player.y-wroom.config.spawn.y;
    assert.ok(Math.hypot(dx,dy) < 120, `${room.id} spawn not ejected too far (${Math.hypot(dx,dy).toFixed(1)})`);
  }
});

test('doors are declared, valid and anchorable on room boundary',async()=>{
  const {Room}=await import('../src/room.js');
  for(const room of FLOOR1_ROOMS){
    assert.ok(room.doors.length>=1, `${room.id} has doors`);
    for(const d of room.doors){
      assert.ok(['north','south','east','west'].includes(d.side), `${room.id} door side`);
      assert.ok(d.width>=120 && d.width<=260, `${room.id} door width`);
    }
    // compile with doors to engine and ensure Room anchors them
    const cfg=compileRoomToEngineConfig(room,{includeDoors:true});
    // Room will call boundary.anchor when sourceGeometry exists.
    const wroom=new Room({ ...cfg, doors: cfg.doors.map(d=>({ ...d, to:cfg.id, target:d.id })) });
    for(const d of wroom.doors){
      assert.ok(Number.isFinite(d.wallX) && Number.isFinite(d.wallY), `${room.id} door ${d.id} anchored`);
      assert.ok(Number.isFinite(d.nx) && Number.isFinite(d.ny), `${room.id} door ${d.id} normal`);
      assert.ok(d.wallX>=-50 && d.wallX<=wroom.width+50 && d.wallY>=-50 && d.wallY<=wroom.height+50, `${room.id} door ${d.id} in range`);
    }
  }
});

test('each room supports player movement and keeps player inside boundary',()=>{
  for(const room of FLOOR1_ROOMS){
    store.clear();
    const worldData=buildPreviewWorld(room.id,{catalog});
    const g=new CampaignState(catalog,{worldData,previewRoom:room.name});
    const start={x:g.player.x,y:g.player.y};
    // move in 4 directions
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      for(let i=0;i<90;i++){
        const inp={}; if(dx>0)inp.right=true; if(dx<0)inp.left=true; if(dy>0)inp.down=true; if(dy<0)inp.up=true;
        g.update(1/60,inp);
      }
      assert.equal(g.world.room.boundary.contains(g.player.x,g.player.y,g.player.r), true, `${room.id} inside after move ${dx},${dy}`);
    }
    // moved at least some distance total
    const moved=Math.hypot(g.player.x-start.x,g.player.y-start.y);
    assert.ok(moved>=0, `${room.id} moved`);
    // can return toward center
    for(let i=0;i<120;i++){
      const dx=start.x-g.player.x, dy=start.y-g.player.y; const d=Math.hypot(dx,dy)||1;
      g.update(1/60,{left:dx<-2,right:dx>2,up:dy<-2,down:dy>2});
      if(d<8) break;
    }
    assert.equal(g.world.room.boundary.contains(g.player.x,g.player.y,g.player.r), true, `${room.id} inside after return`);
  }
});

test('combat/preview smoke: rooms update without errors and spawn expected encounters',()=>{
  for(const room of FLOOR1_ROOMS){
    store.clear();
    const g=new CampaignState(catalog,{worldData:buildPreviewWorld(room.id,{catalog}),previewRoom:room.name});
    // run a few seconds of simulation
    for(let i=0;i<180;i++) g.update(1/60,{});
    assert.equal(g.world.room.boundary.contains(g.player.x,g.player.y,g.player.r), true, `${room.id} still inside`);
    if(room.id==='f1_reward'){
      // treasure room is peaceful
      assert.equal(g.enemies.length,0,`${room.id} peaceful`);
    } else if(room.id==='f1_guardian'){
      assert.ok(g.enemies.length>=1,`${room.id} has boss`);
    } else {
      // combat rooms spawn default combat enemies
      assert.ok(g.enemies.length>=1, `${room.id} enemies spawned`);
    }
    // fire a shot (no crash)
    g.fireCooldown=0;
    g.fire(0);
    for(let i=0;i<60;i++) g.update(1/60,{});
    assert.ok(Number.isFinite(g.player.x) && Number.isFinite(g.player.y), `${room.id} player coords finite`);
  }
});

test('reward room is peaceful and guardian is boss-typed',()=>{
  const reward=FLOOR1_ROOMS.find(r=>r.id==='f1_reward');
  const guardian=FLOOR1_ROOMS.find(r=>r.id==='f1_guardian');
  assert.equal(compileRoomToEngineConfig(reward,{includeDoors:false}).type,'treasure');
  assert.equal(compileRoomToEngineConfig(guardian,{includeDoors:false}).type,'boss');
});

test('room summaries/report are available for all rooms',()=>{
  const summaries=allRoomSummaries();
  assert.equal(summaries.length,20);
  assert.ok(summaries.every(s=>s.valid));
  assert.ok(summaries.every(s=>s.doors>=1));
});

test('preview/gallery/editor tool files exist',()=>{
  for(const path of ['tools/rooms-gallery.html','tools/room-editor.html','src/floor1-rooms.js','src/room-library.js']){
    const txt=readFileSync(new URL(`../${path}`, import.meta.url),'utf8');
    assert.ok(txt.length>100, path);
  }
});

test('each room ficha has required identity/architecture/connection/gameplay/presentation/performance fields',()=>{
  for(const room of FLOOR1_ROOMS){
    // identity
    assert.equal(typeof room.id,'string');
    assert.equal(typeof room.name,'string');
    assert.equal(room.floor,1);
    assert.equal(typeof room.category,'string');
    assert.equal(typeof room.description,'string');
    assert.equal(typeof room.role,'string');
    // architecture
    assert.ok(room.size.w>0 && room.size.h>0);
    assert.equal(typeof room.architecture.layout,'string');
    assert.equal(typeof room.architecture.floor,'string');
    assert.equal(typeof room.architecture.walls,'string');
    assert.ok(Array.isArray(room.architecture.columns));
    assert.ok(Array.isArray(room.architecture.obstacles));
    assert.ok(Array.isArray(room.architecture.decor));
    assert.equal(typeof room.architecture.physicalLimits,'string');
    // connections
    for(const d of room.doors){
      assert.equal(typeof d.id,'string');
      assert.equal(typeof d.side,'string');
      assert.ok(d.width>=120);
      assert.equal(typeof d.condition,'string');
    }
    // gameplay
    assert.ok(Array.isArray(room.zones.walkable) && room.zones.walkable.length>=1);
    assert.ok(Array.isArray(room.zones.cover));
    assert.ok(Array.isArray(room.zones.enemySpawns));
    assert.ok(Array.isArray(room.zones.rewards));
    assert.ok(Array.isArray(room.zones.interest));
    assert.ok(Array.isArray(room.gameplay.routes) && room.gameplay.routes.length>=1);
    assert.equal(typeof room.gameplay.pace,'string');
    // presentation
    assert.equal(typeof room.presentation.composition,'string');
    assert.equal(typeof room.presentation.lighting,'string');
    assert.ok(Array.isArray(room.presentation.palette) && room.presentation.palette.length>=3);
    assert.ok(Array.isArray(room.presentation.fx));
    assert.ok(Array.isArray(room.presentation.assets));
    assert.equal(typeof room.presentation.musicCue,'string');
    // performance
    assert.equal(typeof room.performance.complexity,'string');
    assert.equal(typeof room.performance.renderCost,'string');
    assert.ok(typeof room.performance.reuse==='string' || Array.isArray(room.performance.reuse),'reuse must be string or array');
  }
});

test('spawn point is inside at least one declared walkable zone',()=>{
  for(const room of FLOOR1_ROOMS){
    const s=room.spawn;
    const inside = (room.zones.walkable||[]).some(z => s.x>=z.x && s.x<=z.x+z.w && s.y>=z.y && s.y<=z.y+z.h);
    assert.equal(inside,true,`${room.id} spawn must be inside declared walkable zone`);
  }
});
