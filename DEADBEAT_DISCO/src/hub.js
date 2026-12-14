// Coordinates and station labels from buildHubSpace in dd-engine-v88.
export const HUB_STATIONS=Object.freeze([
 {id:'lift',zone:'C',label:'GRIETA DE DESCENSO',prompt:'ELEGIR CÍRCULO DE DESCENSO',x:1250,y:1365,radius:142,color:'#22d3ee',sprite:'hub_portal_frame'},
 {id:'dj',zone:'B',label:'CABINA · VIRGILIO',prompt:'HABLAR CON VIRGILIO',x:1250,y:525,radius:132,color:'#f43f5e',sprite:'npc_dj_booth_world'},
 {id:'arsenal',zone:'D',label:'ARSENAL DE CARONTE',prompt:'ARMAS Y MEJORAS',x:705,y:855,radius:136,color:'#facc15'},
 {id:'bar',zone:'E',label:'BARRA «EL ÚLTIMO TRAGO»',prompt:'CHARLAR EN LA BARRA',x:1790,y:855,radius:136,color:'#f472b6',sprite:'npc_bartender_hub'},
 {id:'arcade',zone:'F',label:'RINCÓN ARCADE',prompt:'RÉCORDS DEL CLUB',x:655,y:1135,radius:124,color:'#38bdf8'},
 {id:'seals',zone:'F',label:'ESPEJO DE LOS SELLOS',prompt:'CONSULTAR SELLOS OCULTOS',x:1845,y:1135,radius:124,color:'#c084fc'}
]);
// buildHubSpace source coordinates, footprint and sort anchors. Decorative
// stair image is non-solid; the station interactions are defined separately.
export const HUB_PROPS=Object.freeze([
 {id:'dj_booth',sprite:'hub_dj_shrine',x:1250,y:445,sortY:486,width:384,bottom:44,solid:{w:236,h:84}},
 {id:'arsenal_counter',sprite:'hub_arsenal_shrine',x:590,y:845,sortY:886,width:276,bottom:48,flip:true,solid:{w:184,h:86}},
 {id:'bar_counter',sprite:'hub_bar_shrine',x:1910,y:845,sortY:886,width:286,bottom:50,solid:{w:196,h:86}},
 {id:'sofa_nw',sprite:'hub_vip_booth_nw',x:785,y:545,sortY:576,width:208,bottom:54,solid:{w:138,h:62}},
 {id:'sofa_ne',sprite:'hub_vip_booth_ne',x:1715,y:545,sortY:576,width:208,bottom:54,solid:{w:138,h:62}},
 {id:'arcade_bank',sprite:'hub_arcade_shrine',x:655,y:1210,sortY:1246,width:236,bottom:42,flip:true,solid:{w:164,h:76}},
 {id:'seals_mirror',sprite:'hub_seals_shrine',x:1845,y:1210,sortY:1244,width:216,bottom:40,solid:{w:132,h:72}},
 {id:'stair_crack',sprite:'hub_abyss_stair_crack',x:1250,y:1398,sortY:1378,width:330,bottom:38,solid:false},
 ...[
  ['planter_nw','prop_potted_plant',1005,702,88,false],['planter_ne','prop_potted_plant',1495,702,88,true],['planter_sw','prop_potted_plant',1005,1178,88,false],['planter_se','prop_potted_plant',1495,1178,88,true],
  ['bench_w','prop_bench_neon',1085,1252,74,false],['bench_e','prop_bench_neon',1415,1252,74,true],['speaker_w','prop_speaker_tower',985,502,122,false],['speaker_e','prop_speaker_tower',1515,502,122,true],['cooler_w','prop_cooler_neon',452,692,104,false],['vending_e','prop_vending_machine',2048,692,118,true]
 ].map(([id,sprite,x,y,height,flip])=>({id,sprite,x,y,sortY:y,height,bottom:0,flip,solid:false})),
 ...[[1030,785,false,0],[1470,785,true,1.7],[1015,1085,false,3.1],[1965,918,true,2.4]].map(([x,y,flip,phase],i)=>({id:`dancer_${i}`,sprite:i%2?'enemy_dancer_windup':'enemy_dancer_walk',x,y,sortY:y,height:96,bottom:4,flip,phase,ambient:true,solid:false}))
]);
export function nearestHubStation(player){return HUB_STATIONS.map(station=>({station,d:Math.hypot(player.x-station.x,player.y-station.y)})).filter(v=>v.d<=v.station.radius).sort((a,b)=>a.d-b.d)[0]?.station||null}
export function hubWorld(){const width=2500,height=1860,rx=290,ry=265,rw=1920,rh=1320,cut=210;const points=[[rx+cut,ry],[rx+rw-cut,ry],[rx+rw,ry+cut],[rx+rw,ry+rh-cut],[rx+rw-cut,ry+rh],[rx+cut,ry+rh],[rx,ry+rh-cut],[rx,ry+cut]];return {start:'hub_afterparty',rooms:[{id:'hub_afterparty',name:'THE LAST AFTERPARTY',type:'hub',width,height,accent:'#f43f8e',floor:'floor_10_hub_checker',spawn:{x:1250,y:965},sourceGeometry:{index:0,pts:points.map(([x,y])=>[x/width,y/height]),center:[1250/width,925/height]},props:HUB_PROPS.map(p=>({...p,kind:'hub-art'})),doors:[]}]}}
