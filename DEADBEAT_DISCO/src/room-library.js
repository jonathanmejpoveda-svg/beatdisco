import {FLOOR1_ROOMS,FLOOR1_ID,FLOOR1_WALL,FLOOR1_THEME} from './floor1-rooms.js';

export {FLOOR1_ROOMS,FLOOR1_ID,FLOOR1_WALL,FLOOR1_THEME};

export function listFloor1Rooms(){
  return FLOOR1_ROOMS.map(r=>({id:r.id,name:r.name,group:r.group,category:r.category,role:r.role,shape:r.shape,w:r.size.w,h:r.size.h,doors:r.doors.length,props:r.props.length,enemyBudget:r.gameplay?.enemyBudget||null}));
}

export function getFloor1Room(id){
  return FLOOR1_ROOMS.find(r=>r.id===id)||null;
}

export function validateRoomDefinition(room){
  const errors=[];
  const req=(cond,msg)=>{ if(!cond) errors.push(msg); };
  req(room && typeof room==='object','room missing');
  if(!room || typeof room!=='object') return {ok:false,errors};
  for(const k of ['id','name','floor','group','category','description','role','size','shape','boundary','spawn','doors','props','zones','gameplay','presentation','performance','architecture']){
    req(room[k]!==undefined,`missing ${k}`);
  }
  req(typeof room.id==='string' && /^[a-z0-9_]+$/.test(room.id), 'id invalid');
  req(typeof room.name==='string' && room.name.length>0,'name invalid');
  req(room.floor===1,'floor must be 1');
  req(room.size && room.size.w>=800 && room.size.h>=600 && room.size.w<=2200 && room.size.h<=1800,'size out of range');
  req(Array.isArray(room.boundary) && room.boundary.length>=4,'boundary must have >=4 points');
  if(Array.isArray(room.boundary)){
    for(const p of room.boundary){
      req(Array.isArray(p) && p.length===2 && p.every(Number.isFinite),'boundary point invalid');
      if(Array.isArray(p)) { req(p[0]>=0&&p[0]<=1&&p[1]>=0&&p[1]<=1,'boundary point out of 0..1'); }
    }
    // non-degenerate area
    let area=0; for(let i=0;i<room.boundary.length;i++){const a=room.boundary[i],b=room.boundary[(i+1)%room.boundary.length]; area+=a[0]*b[1]-b[0]*a[1];}
    req(Math.abs(area)>0.01,'boundary degenerate');
  }
  req(room.spawn && Number.isFinite(room.spawn.x) && Number.isFinite(room.spawn.y),'spawn invalid');
  if(room.spawn && room.size){ req(room.spawn.x>0&&room.spawn.x<room.size.w&&room.spawn.y>0&&room.spawn.y<room.size.h,'spawn out of bounds'); }
  req(Array.isArray(room.doors) && room.doors.length>=1,'at least one door required');
  const seenDoors=new Set();
  for(const d of (room.doors||[])){
    req(typeof d.id==='string' && d.id,'door id missing');
    req(!seenDoors.has(d.id),`door duplicate ${d.id}`);
    seenDoors.add(d.id);
    req(['north','south','east','west'].includes(d.side),`door side invalid ${d.id}`);
    req(Number.isFinite(d.width) && d.width>=120 && d.width<=260,`door width invalid ${d.id}`);
  }
  req(Array.isArray(room.props),'props must be array');
  const seenProps=new Set();
  for(const p of (room.props||[])){
    req(typeof p.id==='string' && p.id, 'prop id missing');
    req(!seenProps.has(p.id),`prop duplicate ${p.id}`);
    seenProps.add(p.id);
    req(Number.isFinite(p.x)&&Number.isFinite(p.y),`prop coords invalid ${p.id}`);
    req(p.x>=0&&p.x<=room.size?.w && p.y>=0&&p.y<=room.size?.h,`prop out of bounds ${p.id}`);
    // solid can be false, {w,h}, {r}
    if(p.solid){
      const ok = (Number.isFinite(p.solid.r) && p.solid.r>0) || (Number.isFinite(p.solid.w)&&Number.isFinite(p.solid.h)&&p.solid.w>0&&p.solid.h>0);
      req(ok,`prop solid invalid ${p.id}`);
    }
  }
  // gameplay/zones sanity
  req(room.gameplay && typeof room.gameplay==='object','gameplay missing');
  req(room.zones && typeof room.zones==='object','zones missing');
  req(Array.isArray(room.zones?.enemySpawns),'enemySpawns must be array');
  req(Array.isArray(room.zones?.walkable),'walkable zones must be array');
  req(room.presentation && typeof room.presentation==='object','presentation missing');
  req(room.performance && typeof room.performance==='object','performance missing');
  return {ok:errors.length===0, errors};
}

export function validateAllFloor1Rooms(){
  const results = FLOOR1_ROOMS.map(r=>({id:r.id,...validateRoomDefinition(r)}));
  const ids=new Set();
  const dupIds=[];
  for(const r of FLOOR1_ROOMS){ if(ids.has(r.id)) dupIds.push(r.id); ids.add(r.id); }
  const globalErrors=[];
  if(FLOOR1_ROOMS.length!==20) globalErrors.push(`expected 20 rooms, got ${FLOOR1_ROOMS.length}`);
  if(dupIds.length) globalErrors.push(`duplicate ids: ${dupIds.join(',')}`);
  // shape uniqueness (not strict but useful)
  const shapes=new Set(FLOOR1_ROOMS.map(r=>r.shape));
  if(shapes.size < 8) globalErrors.push(`low shape variety: ${shapes.size}`);
  return {ok:results.every(r=>r.ok) && globalErrors.length===0, globalErrors, results};
}

function engineDoor(door, index){
  // engine/Room/World door shape for standalone/preview. offset null => centered by Room boundary anchor.
  // For single-room preview worlds we omit doors at World level; but keep metadata.
  return {
    id: door.id,
    side: door.side,
    offset: door.offset ?? 999999, // sentinel replaced by compiler
    width: door.width || 180,
    to: door.connectsTo || null,
    target: door.target || null,
    condition: door.condition || 'clear',
    tags: door.tags || [],
  };
}

export function compileRoomToEngineConfig(room, options={}){
  const {includeDoors=true, doorToResolver=null} = options;
  const w=room.size.w, h=room.size.h;
  const props = (room.props||[]).map(p=>{
    // convert to engine prop shape
    const base = {id:p.id, kind:p.sprite ? 'hub-art' : (p.type||'prop'), type:p.type, x:p.x, y:p.y, sourceIndex:p.sourceIndex ?? 0};
    if(p.sprite){
      base.sprite=p.sprite; base.width=p.width||64; base.height=p.height; base.bottom=p.bottom??0; base.sortY=p.sortY ?? (p.y + (p.bottom??0)); base.flip=!!p.flip; base.solid=p.solid||false;
    } else {
      // atlas/renderer-known prop kinds: crate, barrel, pillar, machine, planter, console
      if(p.solid) base.solid = p.solid;
      else base.solid = false;
      // renderer draws known kinds by kind name
      base.kind = p.type || 'prop';
      if(p.width) base.width = p.width;
      if(p.height) base.height = p.height;
    }
    if(p.decor) base.decor=true;
    if(p.hazard) base.hazard=true;
    if(p.cover) base.cover=true;
    return base;
  });

  const doors = includeDoors ? (room.doors||[]).map((d,i)=>{
    const out = engineDoor(d,i);
    // Room.anchor() will compute wallX/wallY when sourceGeometry exists and offset is used differently.
    // But Room.build() for sourceGeometry rooms calls boundary.anchor(door.side, config.sourceGeometry.index)
    // and assigns wallX/wallY/nx/ny/tx/ty; it does NOT need offset for anchoring.
    // It does need width/side/id.
    // For non-sourceGeometry rooms, Room.build uses offset. We'll keep both.
    if(out.offset===999999) out.offset = (d.side==='north'||d.side==='south') ? w/2 : h/2;
    if(doorToResolver){ const resolved=doorToResolver(d,room); if(resolved){ out.to=resolved.to; out.target=resolved.target; } }
    return out;
  }) : [];

  const type = room.id==='f1_guardian' ? 'boss'
    : room.id==='f1_reward' ? 'treasure'
    : room.id==='f1_transition' ? 'combat'
    : 'combat';
  return {
    id: room.id,
    name: room.name,
    type,
    floor: FLOOR1_ID,
    wall: FLOOR1_WALL,
    accent: room.presentation?.palette?.[1] || '#f43f8e',
    circle: {nombre:'Piso 1 — Sector Industrial', color:'#f43f8e'},
    width: w,
    height: h,
    spawn: {x: room.spawn.x, y: room.spawn.y},
    sourceGeometry: { index: stableIndex(room.id), pts: room.boundary.map(([x,y])=>[x,y]), center: room.center || [.5,.5] },
    props,
    doors,
    // metadata preserved for tools/future generator
    meta: {
      floor1: true,
      group: room.group,
      category: room.category,
      role: room.role,
      description: room.description,
      shape: room.shape,
      zones: room.zones,
      gameplay: room.gameplay,
      presentation: room.presentation,
      performance: room.performance,
      architecture: room.architecture,
      connections: room.doors,
    },
  };
}

function stableIndex(id){
  let h=0; for(let i=0;i<id.length;i++) h=(Math.imul(31,h)+id.charCodeAt(i))|0; return Math.abs(h%100);
}

export function buildPreviewWorld(roomId, options={}){
  const room = getFloor1Room(roomId);
  if(!room) throw new Error(`Room not found: ${roomId}`);
  const config = compileRoomToEngineConfig(room, {includeDoors:false});
  if(options.catalog && config.type==='boss'){
    // Use floor 1 resident for boss preview when catalog available.
    config.residentSource = options.catalog.bosses?.[0] || null;
  }
  return { start: config.id, rooms: [config], graph:null, templates:{}, preview:{roomId:room.id, floor1:true} };
}

export function buildFloor1LibraryWorld(options={}){
  // All rooms in one world, no inter-room doors (preview/gallery mode).
  const rooms = (options.ids ? options.ids.map(getFloor1Room).filter(Boolean) : FLOOR1_ROOMS)
    .map(r=>compileRoomToEngineConfig(r,{includeDoors:false}));
  return { start: rooms[0]?.id || 'f1_reception', rooms, graph:null, templates:{}, preview:{floor1:true, all:true} };
}

export function enemySpawnPoints(room){
  const zones = room.zones?.enemySpawns || [];
  const pts=[];
  for(const z of zones){
    const count = Math.max(1, z.count||1);
    for(let i=0;i<count;i++){
      pts.push({x:z.x + (z.w||80)/2 + i*12, y:z.y + (z.h||80)/2, type:z.type||'dancer', zone:z});
    }
  }
  return pts;
}

export function roomSummary(room){
  const v=validateRoomDefinition(room);
  return {
    id:room.id,name:room.name,group:room.group,category:room.category,shape:room.shape,
    size:room.size,doors:room.doors.length,props:room.props.length,
    enemySpawns:(room.zones?.enemySpawns||[]).length,
    budget:room.gameplay?.enemyBudget,
    valid:v.ok,errors:v.errors,
  };
}

export function allRoomSummaries(){
  return FLOOR1_ROOMS.map(roomSummary);
}
