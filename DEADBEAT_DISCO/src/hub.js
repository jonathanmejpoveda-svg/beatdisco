// Coordinates and station labels from buildHubSpace in dd-engine-v88.
export const HUB_STATIONS=Object.freeze([
 {id:'lift',zone:'C',label:'GRIETA DE DESCENSO',prompt:'ELEGIR CÍRCULO DE DESCENSO',x:1250,y:1365,radius:142,color:'#22d3ee',sprite:'hub_portal_frame'},
 {id:'dj',zone:'B',label:'CABINA · VIRGILIO',prompt:'HABLAR CON VIRGILIO',x:1250,y:525,radius:132,color:'#f43f5e',sprite:'npc_dj_booth_world'},
 {id:'arsenal',zone:'D',label:'ARSENAL DE CARONTE',prompt:'ARMAS Y MEJORAS',x:705,y:855,radius:136,color:'#facc15'},
 {id:'bar',zone:'E',label:'BARRA «EL ÚLTIMO TRAGO»',prompt:'CHARLAR EN LA BARRA',x:1790,y:855,radius:136,color:'#f472b6',sprite:'npc_bartender_hub'},
 {id:'arcade',zone:'F',label:'RINCÓN ARCADE',prompt:'RÉCORDS DEL CLUB',x:655,y:1135,radius:124,color:'#38bdf8'},
 {id:'seals',zone:'F',label:'ESPEJO DE LOS SELLOS',prompt:'CONSULTAR SELLOS OCULTOS',x:1845,y:1135,radius:124,color:'#c084fc'}
]);
export function nearestHubStation(player){return HUB_STATIONS.map(station=>({station,d:Math.hypot(player.x-station.x,player.y-station.y)})).filter(v=>v.d<=v.station.radius).sort((a,b)=>a.d-b.d)[0]?.station||null}
export function hubWorld(){const width=2500,height=1860,rx=290,ry=265,rw=1920,rh=1320,cut=210;const points=[[rx+cut,ry],[rx+rw-cut,ry],[rx+rw,ry+cut],[rx+rw,ry+rh-cut],[rx+rw-cut,ry+rh],[rx+cut,ry+rh],[rx,ry+rh-cut],[rx,ry+cut]];return {start:'hub_afterparty',rooms:[{id:'hub_afterparty',name:'THE LAST AFTERPARTY',type:'hub',width,height,accent:'#f43f8e',floor:'floor_10_hub_checker',spawn:{x:1250,y:965},sourceGeometry:{index:0,pts:points.map(([x,y])=>[x/width,y/height]),center:[1250/width,925/height]},props:[],doors:[]}]}}
