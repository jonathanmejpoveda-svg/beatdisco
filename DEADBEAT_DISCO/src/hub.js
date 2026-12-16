// HUB — FUSIÓN INDUSTRIAL + DISCOTECA INFERNAL
// Estación industrial subterránea reconvertida en refugio/club infernal.
// Contrato conservado: hubWorld(), HUB_STATIONS, HUB_PROPS, nearestHubStation().

// Floor 2 spatial pass: preserve the hand-authored coordinate plan as a local grid,
// then place it in a room with wider circulation and separate station footprints.
export const HUB_LAYOUT = Object.freeze({scaleX:1.36, scaleY:1.38, offsetX:0, offsetY:16.6});
const mapX = x => x*HUB_LAYOUT.scaleX + HUB_LAYOUT.offsetX;
const mapY = (y, zone='') => y*HUB_LAYOUT.scaleY + HUB_LAYOUT.offsetY + (zone==='D'?62:zone==='F'?110:0);
const mapPoint = (x,y,zone='') => ({x:mapX(x)+(zone==='C'?250:zone==='G'?100:0),y:mapY(y,zone)});
export const hubBasePoint = mapPoint;
export const HUB_SIZE = Object.freeze({width:3550, height:2600});
export const HUB_SPAWN = Object.freeze(mapPoint(1250,965));

// Zonas físicas (A-G). Coordenadas en espacio mundo.
const HUB_ZONES_BASE = [
  {id:'A',name:'NÚCLEO CENTRAL',     color:'#f43f8e', cx:1250, cy:940,  w:520, h:340, label:'THE LAST AFTERPARTY'},
  {id:'B',name:'ARSENAL DE CARONTE', color:'#facc15', cx:640,  cy:860,  w:360, h:320, label:'ARSENAL'},
  {id:'C',name:'LA CABINA',          color:'#fb7185', cx:1860, cy:860,  w:360, h:320, label:'CABINA / BARRA'},
  {id:'D',name:'GRIETA',             color:'#22d3ee', cx:1390, cy:1440, w:600, h:300, label:'GRIETA DE DESCENSO'},
  {id:'E',name:'CABINA DJ',          color:'#a78bfa', cx:1250, cy:500,  w:520, h:260, label:'DJ VIRGILIO'},
  {id:'F',name:'RINCÓN ARCADE',      color:'#38bdf8', cx:640,  cy:1310, w:400, h:400, label:'ARCADE'},
  {id:'G',name:'PROGRESIÓN',         color:'#c084fc', cx:1860, cy:1320, w:400, h:440, label:'SELLOS / PROGRESIÓN'},
];
export const HUB_ZONES = Object.freeze(HUB_ZONES_BASE.map(z=>{const p=mapPoint(z.cx,z.cy,z.id);return {...z,cx:p.x,cy:p.y,w:z.w*HUB_LAYOUT.scaleX,h:z.h*HUB_LAYOUT.scaleY}}));

// Estaciones interactivas. IDs conservados para compatibilidad (lift,dj,arsenal,bar,arcade,seals) + cabina nueva.
const HUB_STATIONS_BASE = [
  {id:'lift',    zone:'D', label:'GRIETA DE DESCENSO',     prompt:'ELEGIR CÍRCULO DE DESCENSO', x:1530, y:1400, radius:150, color:'#22d3ee', sprite:'hub_portal_frame',  action:'lift'},
  {id:'dj',      zone:'E', label:'CABINA · VIRGILIO',      prompt:'HABLAR CON VIRGILIO',        x:1250, y:630,  radius:132, color:'#f43f5e', sprite:'npc_dj_booth_world', action:'dj'},
  {id:'arsenal', zone:'B', label:'ARSENAL DE CARONTE',     prompt:'ABRIR ARSENAL',              x:640,  y:855,  radius:136, color:'#facc15', sprite:null,                 action:'arsenal'},
  {id:'cabina',  zone:'C', label:'LA CABINA',              prompt:'OFERTAS DE ARMAS',           x:1860, y:845,  radius:132, color:'#fb7185', sprite:null,                 action:'cabina'},
  {id:'bar',     zone:'C', label:'BARRA «EL ÚLTIMO TRAGO»',prompt:'BEBER / CHARLAR',            x:1710, y:970,  radius:78,  color:'#f472b6', sprite:'npc_bartender_hub',  action:'bar'},
  {id:'arcade',  zone:'F', label:'RINCÓN ARCADE',          prompt:'VER RÉCORDS',                x:640,  y:1310, radius:124, color:'#38bdf8', sprite:null,                 action:'arcade'},
  {id:'seals',   zone:'G', label:'SALA DE PROGRESIÓN',     prompt:'VER PROGRESIÓN Y SELLOS',    x:1860, y:1385, radius:128, color:'#c084fc', sprite:null,                 action:'progression'},
];
// Move cabina's interaction pocket away from the bar's radius; keep station IDs/actions intact.
export const HUB_STATIONS = Object.freeze(HUB_STATIONS_BASE.map(s=>{const p=mapPoint(s.id==='cabina'?1980:s.id==='seals'?1825:s.x,s.id==='cabina'?920:s.id==='seals'?1385:s.y,s.zone);return {...s,...p,radius:s.radius}}));

// Props sólidos / decorativos. solid:{w,h} = colisión AABB centrada en (x,y+bottom? no: y).
// Room.resolve usa Circle-vs-Rect/Circle; props usan convención existente (x,y,solid:{w,h}).
// sortY controla profundidad; bottom ajusta dibujo vertical (convención renderer).
const HUB_PROPS_BASE = [
  // --- ESTRUCTURA / COLUMNAS (sólidas) ---
  {id:'col_nw',kind:'hub-arch',arch:'column',x:760,y:470,sortY:700,width:96,height:220,bottom:16,solid:{w:70,h:56}},
  {id:'col_ne',kind:'hub-arch',arch:'column',x:2140,y:520,sortY:700,width:96,height:220,bottom:16,solid:{w:70,h:56}},
  {id:'col_sw',kind:'hub-arch',arch:'column',x:500,y:1490,sortY:1340,width:96,height:220,bottom:16,solid:{w:70,h:56}},
  {id:'col_se',kind:'hub-arch',arch:'column',x:1580,y:1280,sortY:1340,width:96,height:220,bottom:16,solid:{w:70,h:56}},
  {id:'col_w', kind:'hub-arch',arch:'column',x:470,y:980,sortY:1040,width:90,height:210,bottom:16,solid:{w:66,h:54}},
  {id:'col_e', kind:'hub-arch',arch:'column',x:2180,y:1250,sortY:1040,width:90,height:210,bottom:16,solid:{w:66,h:54}},

  // --- ZONA E: DJ / ESCENARIO NORTE ---
  {id:'dj_booth',sprite:'hub_dj_shrine',x:1250,y:445,sortY:500,width:384,bottom:44,solid:{w:236,h:84},kind:'hub-art',zone:'E'},
  {id:'dj_npc',sprite:'npc_dj_booth_world',x:1250,y:430,sortY:501,width:150,bottom:120,solid:false,kind:'hub-art',zone:'E'},
  {id:'speaker_w',sprite:'prop_speaker_tower',x:985,y:500,sortY:560,width:96,height:160,bottom:0,solid:{w:56,h:42},kind:'hub-art',zone:'E'},
  {id:'speaker_e',sprite:'prop_speaker_tower',x:1515,y:500,sortY:560,width:96,height:160,bottom:0,flip:true,solid:{w:56,h:42},kind:'hub-art',zone:'E'},
  {id:'dj_amp_l',kind:'hub-arch',arch:'amp',x:1085,y:455,sortY:490,width:70,height:60,bottom:0,solid:{w:58,h:36},zone:'E'},
  {id:'dj_amp_r',kind:'hub-arch',arch:'amp',x:1415,y:455,sortY:490,width:70,height:60,bottom:0,solid:{w:58,h:36},zone:'E'},
  {id:'dj_rail_l',kind:'hub-arch',arch:'rail',x:980,y:610,sortY:610,width:140,height:18,bottom:0,solid:{w:130,h:14},zone:'E'},
  {id:'dj_rail_r',kind:'hub-arch',arch:'rail',x:1520,y:610,sortY:610,width:140,height:18,bottom:0,solid:{w:130,h:14},zone:'E'},

  // --- ZONA B: ARSENAL DE CARONTE (oeste) ---
  {id:'arsenal_counter',sprite:'hub_arsenal_shrine',x:590,y:845,sortY:890,width:276,bottom:48,flip:true,solid:{w:184,h:86},kind:'hub-art',zone:'B'},
  {id:'arsenal_rack',kind:'hub-arch',arch:'weapon_rack',x:430,y:760,sortY:800,width:120,height:150,bottom:0,solid:{w:90,h:40},zone:'B'},
  {id:'arsenal_crate',kind:'hub-arch',arch:'crate_stack',x:470,y:960,sortY:985,width:120,height:76,bottom:0,solid:{w:96,h:44},zone:'B'},
  {id:'arsenal_sandbag',kind:'hub-arch',arch:'sandbags',x:760,y:760,sortY:785,width:120,height:50,bottom:0,solid:{w:108,h:34},zone:'B'},
  {id:'arsenal_target',kind:'hub-arch',arch:'target',x:430,y:1040,sortY:1040,width:56,height:120,bottom:0,solid:false,zone:'B'},

  // --- ZONA C: CABINA / BARRA (este) ---
  {id:'bar_counter',sprite:'hub_bar_shrine',x:1910,y:845,sortY:890,width:286,bottom:50,solid:{w:196,h:86},kind:'hub-art',zone:'C'},
  {id:'bar_npc',sprite:'npc_bartender_hub',x:1760,y:900,sortY:935,width:92,bottom:90,solid:false,kind:'hub-art',zone:'C'},
  {id:'cabina_neon',kind:'hub-arch',arch:'neon_sign',x:1910,y:700,sortY:700,width:180,height:44,bottom:0,solid:false,zone:'C',text:'LA CABINA'},
  {id:'bar_shelf',kind:'hub-arch',arch:'shelf',x:2065,y:930,sortY:960,width:80,height:130,bottom:0,solid:{w:56,h:46},zone:'C'},
  {id:'vending_e',sprite:'prop_vending_machine',x:2048,y:740,sortY:800,width:104,height:150,bottom:0,flip:true,solid:{w:72,h:44},kind:'hub-art',zone:'C'},
  {id:'cooler_w',sprite:'prop_cooler_neon',x:1710,y:1045,sortY:1075,width:110,height:90,bottom:0,solid:{w:84,h:40},kind:'hub-art',zone:'C'},

  // --- ZONA D: GRIETA / DESCENSO (sur) ---
  {id:'portal_frame',sprite:'hub_portal_frame',x:1250,y:1305,sortY:1415,width:320,bottom:30,solid:false,kind:'hub-art',zone:'D'},
  {id:'stair_crack',sprite:'hub_abyss_stair_crack',x:1250,y:1415,sortY:1378,width:330,bottom:38,solid:false,kind:'hub-art',zone:'D'},
  {id:'lift_pad',sprite:'descent_abyssal_lift_pad',x:1250,y:1370,sortY:1368,width:260,bottom:24,solid:false,kind:'hub-art',zone:'D'},
  {id:'lift_pillar_l',kind:'hub-arch',arch:'lift_pillar',x:1045,y:1345,sortY:1410,width:64,height:190,bottom:0,solid:{w:52,h:46},zone:'D'},
  {id:'lift_pillar_r',kind:'hub-arch',arch:'lift_pillar',x:1455,y:1345,sortY:1410,width:64,height:190,bottom:0,solid:{w:52,h:46},zone:'D'},
  {id:'lift_cable_l',kind:'hub-arch',arch:'cable',x:1085,y:1280,sortY:1280,width:8,height:180,bottom:0,solid:false,zone:'D'},
  {id:'lift_cable_r',kind:'hub-arch',arch:'cable',x:1415,y:1280,sortY:1280,width:8,height:180,bottom:0,solid:false,zone:'D'},
  {id:'rift_hazard_l',kind:'hub-arch',arch:'hazard',x:1065,y:1475,sortY:1475,width:180,height:24,bottom:0,solid:false,zone:'D'},
  {id:'rift_hazard_r',kind:'hub-arch',arch:'hazard',x:1435,y:1475,sortY:1475,width:180,height:24,bottom:0,solid:false,zone:'D'},

  // --- ZONA F: ARCADE (suroeste) ---
  {id:'arcade_bank',sprite:'hub_arcade_shrine',x:640,y:1210,sortY:1250,width:236,bottom:42,flip:true,solid:{w:164,h:76},kind:'hub-art',zone:'F'},
  {id:'arcade_cab_l',kind:'hub-arch',arch:'arcade_cab',x:500,y:1125,sortY:1170,width:74,height:120,bottom:0,solid:{w:58,h:40},zone:'F'},
  {id:'arcade_cab_r',kind:'hub-arch',arch:'arcade_cab',x:780,y:1125,sortY:1170,width:74,height:120,bottom:0,solid:{w:58,h:40},zone:'F'},
  {id:'arcade_neon',kind:'hub-arch',arch:'neon_sign',x:640,y:1065,sortY:1065,width:160,height:36,bottom:0,solid:false,zone:'F',text:'ARCADE'},

  // --- ZONA G: PROGRESIÓN / SELLOS (sureste) ---
  {id:'seals_mirror',sprite:'hub_seals_shrine',x:1860,y:1210,sortY:1250,width:216,bottom:40,solid:{w:132,h:72},kind:'hub-art',zone:'G'},
  {id:'progress_terminal',kind:'hub-arch',arch:'terminal',x:1725,y:1130,sortY:1170,width:84,height:110,bottom:0,solid:{w:62,h:44},zone:'G'},
  {id:'seal_pillar_r',kind:'hub-arch',arch:'seal_pillar',x:2000,y:1135,sortY:1185,width:70,height:150,bottom:0,solid:{w:50,h:40},zone:'G'},
  {id:'progress_neon',kind:'hub-arch',arch:'neon_sign',x:1860,y:1065,sortY:1065,width:180,height:36,bottom:0,solid:false,zone:'G',text:'PROGRESO'},

  // --- ZONA A: NÚCLEO CENTRAL / LOUNGE ---
  {id:'sofa_nw',sprite:'hub_vip_booth_nw',x:785,y:545,sortY:580,width:208,bottom:54,solid:{w:138,h:62},kind:'hub-art',zone:'A'},
  {id:'sofa_ne',sprite:'hub_vip_booth_ne',x:1715,y:545,sortY:580,width:208,bottom:54,solid:{w:138,h:62},kind:'hub-art',zone:'A'},
  {id:'bench_w',sprite:'prop_bench_neon',x:1085,y:1220,sortY:1245,width:130,height:58,bottom:0,solid:{w:110,h:34},kind:'hub-art',zone:'A'},
  {id:'bench_e',sprite:'prop_bench_neon',x:1415,y:1220,sortY:1245,width:130,height:58,bottom:0,flip:true,solid:{w:110,h:34},kind:'hub-art',zone:'A'},
  {id:'planter_nw',sprite:'prop_potted_plant',x:1010,y:700,sortY:740,width:74,height:100,bottom:0,solid:{w:40,h:28},kind:'hub-art',zone:'A'},
  {id:'planter_ne',sprite:'prop_potted_plant',x:1490,y:700,sortY:740,width:74,height:100,bottom:0,flip:true,solid:{w:40,h:28},kind:'hub-art',zone:'A'},
  {id:'planter_sw',sprite:'prop_potted_plant',x:1010,y:1145,sortY:1185,width:74,height:100,bottom:0,solid:{w:40,h:28},kind:'hub-art',zone:'A'},
  {id:'planter_se',sprite:'prop_potted_plant',x:1490,y:1145,sortY:1185,width:74,height:100,bottom:0,flip:true,solid:{w:40,h:28},kind:'hub-art',zone:'A'},

  // --- AMBIENTE (no sólidos) ---
  {id:'bouncer_npc',sprite:'hub_bouncer_npc',x:1120,y:1320,sortY:1335,width:86,height:140,bottom:0,solid:{w:40,h:28},kind:'hub-art',zone:'D'},
  {id:'pipe_n',kind:'hub-arch',arch:'pipe_h',x:1250,y:335,sortY:335,width:700,height:26,bottom:0,solid:false},
  {id:'pipe_w',kind:'hub-arch',arch:'pipe_v',x:360,y:930,sortY:930,width:22,height:420,bottom:0,solid:false},
  {id:'pipe_e',kind:'hub-arch',arch:'pipe_v',x:2210,y:420,sortY:420,width:22,height:420,bottom:0,solid:false},
  {id:'vent_nw',kind:'hub-arch',arch:'vent',x:560,y:430,sortY:430,width:90,height:60,bottom:0,solid:false},
  {id:'vent_ne',kind:'hub-arch',arch:'vent',x:1940,y:430,sortY:430,width:90,height:60,bottom:0,solid:false},
  {id:'cable_bundle',kind:'hub-arch',arch:'cable_bundle',x:1250,y:350,sortY:350,width:420,height:30,bottom:0,solid:false},
  {id:'gen_w',kind:'hub-arch',arch:'generator',x:430,y:620,sortY:660,width:110,height:96,bottom:0,solid:{w:96,h:54},zone:'B'},
  {id:'gen_e',kind:'hub-arch',arch:'generator',x:2070,y:620,sortY:660,width:110,height:96,bottom:0,solid:{w:96,h:54},zone:'C'},
  {id:'duct_sw',kind:'hub-arch',arch:'duct',x:430,y:1320,sortY:1350,width:120,height:70,bottom:0,solid:{w:104,h:44}},
  {id:'duct_se',kind:'hub-arch',arch:'duct',x:2070,y:1320,sortY:1350,width:120,height:70,bottom:0,solid:{w:104,h:44}},

  // --- HABITANTES AMBIENTALES ---
  {id:'dancer_0',sprite:'enemy_dancer_walk',x:1085,y:860,sortY:860,width:96,height:120,bottom:4,flip:false,phase:0,ambient:true,solid:false,kind:'hub-art'},
  {id:'dancer_1',sprite:'enemy_dancer_windup',x:1415,y:860,sortY:860,width:96,height:120,bottom:4,flip:true,phase:1.7,ambient:true,solid:false,kind:'hub-art'},
  {id:'dancer_2',sprite:'enemy_dancer_walk',x:1160,y:1050,sortY:1050,width:96,height:120,bottom:4,flip:false,phase:3.1,ambient:true,solid:false,kind:'hub-art'},
  {id:'dancer_3',sprite:'enemy_dancer_windup',x:1340,y:1050,sortY:1050,width:96,height:120,bottom:4,flip:true,phase:2.4,ambient:true,solid:false,kind:'hub-art'},
];
const mapProp = prop => {
  const zone=prop.zone||'',p=mapPoint(prop.x,prop.y,zone);
  // Give the arcade its own south-west footprint; this opens a walkable lane below Arsenal.
  if(zone==='F')p.y+=64*HUB_LAYOUT.scaleY;
  const monumentShift=prop.id==='portal_frame'?230:0;
  const monumentWidth=prop.id==='portal_frame'?260:prop.width;
  return {...prop,width:monumentWidth,x:p.x,y:p.y+monumentShift,sortY:prop.sortY==null?p.y+monumentShift:mapY(prop.sortY,zone)+(zone==='F'?64*HUB_LAYOUT.scaleY:0)+monumentShift,solid:prop.solid&&typeof prop.solid==='object'?{...prop.solid}:prop.solid};
};
export const HUB_PROPS = Object.freeze(HUB_PROPS_BASE.map(mapProp));

// Luces ambientales (dibujadas proceduralmente por el renderer).
const HUB_LIGHTS_BASE = [
  {id:'dj_glow',x:1250,y:470,r:260,color:'#f43f8e',a:0.16,pulse:1.6},
  {id:'dj_glow2',x:1250,y:520,r:140,color:'#a78bfa',a:0.12,pulse:2.2},
  {id:'rift_glow',x:1250,y:1365,r:280,color:'#22d3ee',a:0.18,pulse:1.2},
  {id:'rift_core',x:1250,y:1365,r:90,color:'#67e8f9',a:0.18,pulse:2.8},
  {id:'arsenal_glow',x:640,y:860,r:180,color:'#facc15',a:0.10,pulse:0.7},
  {id:'cabina_glow',x:1860,y:860,r:180,color:'#fb7185',a:0.10,pulse:0.9},
  {id:'arcade_glow',x:640,y:1215,r:160,color:'#38bdf8',a:0.12,pulse:1.8},
  {id:'seals_glow',x:1860,y:1215,r:170,color:'#c084fc',a:0.12,pulse:1.1},
  {id:'center_warm',x:1250,y:940,r:320,color:'#ff4d8d',a:0.07,pulse:0.4},
  {id:'center_cool',x:1250,y:980,r:260,color:'#22d3ee',a:0.04,pulse:0.5},
];
export const HUB_LIGHTS = Object.freeze(HUB_LIGHTS_BASE.map(l=>{const zone=l.id.startsWith('rift')?'D':l.id==='arcade_glow'?'F':'';const p=mapPoint(l.x,l.y,zone);return {...l,...p,r:l.r}}));

// Señalización de suelo / marcas (procedural).
const HUB_MARKINGS_BASE = [
  {id:'path_n',type:'walkway',x:1185,y:560,w:130,h:250,color:'#22d3ee',a:0.10},
  {id:'path_s',type:'walkway',x:1185,y:1080,w:130,h:260,color:'#22d3ee',a:0.10},
  {id:'path_w',type:'walkway',x:760,y:900,w:340,h:90,color:'#be2767',a:0.10},
  {id:'path_e',type:'walkway',x:1400,y:900,w:340,h:90,color:'#be2767',a:0.10},
  {id:'dj_stage',type:'platform',x:1030,y:420,w:440,h:170,color:'#a78bfa',a:0.10},
  {id:'arsenal_pad',type:'platform',x:460,y:760,w:340,h:240,color:'#facc15',a:0.06},
  {id:'cabina_pad',type:'platform',x:1700,y:760,w:340,h:240,color:'#fb7185',a:0.06},
  {id:'arcade_pad',type:'platform',x:470,y:1085,w:330,h:240,color:'#38bdf8',a:0.06},
  {id:'seals_pad',type:'platform',x:1700,y:1085,w:330,h:240,color:'#c084fc',a:0.06},
  {id:'rift_pad',type:'platform',x:1060,y:1260,w:380,h:240,color:'#22d3ee',a:0.07},
];
export const HUB_MARKINGS = Object.freeze(HUB_MARKINGS_BASE.map(m=>{const zone=m.id==='rift_pad'?'D':m.id==='arcade_pad'?'F':'';const p=mapPoint(m.x,m.y,zone);return {...m,...p,w:m.w*HUB_LAYOUT.scaleX,h:m.h*HUB_LAYOUT.scaleY}}));

export function nearestHubStation(player){
  return HUB_STATIONS
    .map(station=>({station,d:Math.hypot(player.x-station.x,player.y-station.y)}))
    .filter(v=>v.d<=v.station.radius)
    .sort((a,b)=>a.d-b.d)[0]?.station||null;
}

export function hubWorld(){
  const {width,height}=HUB_SIZE;
  const rx=290, ry=265, rw=1920, rh=1320, cut=210;
  const points=[[rx+cut,ry],[rx+rw-cut,ry],[rx+rw,ry+cut],[rx+rw,ry+rh-cut],[rx+rw-cut,ry+rh],[rx+cut,ry+rh],[rx,ry+rh-cut],[rx,ry+cut]].map(([x,y])=>[mapX(x)+(x>=2000?150:0),mapY(y)]);
  return {
    start:'hub_afterparty',
    rooms:[{
      id:'hub_afterparty',
      name:'THE LAST AFTERPARTY',
      type:'hub',
      width,height,
      accent:'#f43f8e',
      floor:'floor_10_hub_checker',
      spawn:{...HUB_SPAWN},
      sourceGeometry:{index:0,pts:points.map(([x,y])=>[x/width,y/height]),center:[HUB_SPAWN.x/width,HUB_SPAWN.y/height]},
      props:HUB_PROPS.map(p=>({...p,kind:p.kind||'hub-art'})),
      doors:[],
    }]
  };
}

// Layout exportado para la herramienta de ajuste.
export function hubLayoutSnapshot(){
  return {
    version:1,
    size:HUB_SIZE,
    spawn:HUB_SPAWN,
    zones:HUB_ZONES,
    stations:HUB_STATIONS,
    props:HUB_PROPS,
    lights:HUB_LIGHTS,
    markings:HUB_MARKINGS,
  };
}
