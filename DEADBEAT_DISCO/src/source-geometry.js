// Geometry selection recovered from dd-engine-v88: ng plus v8.6 dungeon override.
// Optional __PW77 runtime changes are deliberately disabled in this standalone adapter.
export function sourceGeometry(catalog, seed, node){
 const Is=catalog.profiles,Ft=catalog.complexProfiles,Yo={seed},qe=99;
 const Xe=n=>n>=100?9:Math.min(8,Math.floor((n-1)/11));
 const Je=n=>n>=100?0:(n-1)%11;
 const window={__PW77:null};
function Ks(e2){let a2=e2>>>0;return function(){a2=a2+1831565813|0;let e3=Math.imul(a2^a2>>>15,1|a2);return e3=e3+Math.imul(e3^e3>>>7,61|e3)^e3,((e3^e3>>>14)>>>0)/4294967296}}function rg(e2){const a2=e2.map(e3=>[e3[0],e3[1]]).sort((e3,a3)=>e3[0]-a3[0]||e3[1]-a3[1]),t2=(e3,a3,t3)=>(a3[0]-e3[0])*(t3[1]-e3[1])-(a3[1]-e3[1])*(t3[0]-e3[0]),o2=[],r2=[];for(const e3 of a2){for(;o2.length>1&&t2(o2.at(-2),o2.at(-1),e3)<=1e-8;)o2.pop();o2.push(e3)}for(const e3 of a2.slice().reverse()){for(;r2.length>1&&t2(r2.at(-2),r2.at(-1),e3)<=1e-8;)r2.pop();r2.push(e3)}return o2.slice(0,-1).concat(r2.slice(0,-1))}function ng(e2,a2){
const t2=Math.max(0,Math.min(101,Math.floor(Number(e2)||0))),o2=t2+1,r2=Xe(o2),n2=Je(o2),l2=Ks((Yo.seed||1)^Math.imul(t2+1,32452843)|0);if(a2)return{id:"shop72",label:"LA CABINA · TIENDA",w:1040,h:780,base:"compact",pts:Is[3].pts.map(e3=>e3.slice()),center:[.5,.5],index:t2};let i2=[0,12,1,13,3,14,15,9,5,16,7][(n2+r2)%11];5===n2&&(i2=6),10===n2&&(i2=3),t2===qe&&(i2=3);try{const e3=window.__PW77;e3&&e3.enabled&&i2<12&&5!==n2&&10!==n2&&t2!==qe&&(i2=e3.geoPick(i2,o2,n2))}catch(e3){}const s2=i2<12?Is[i2]:Ft[i2-12],c2=i2<12?s2.pts.map(e3=>e3.slice()):(function(e3){return e3.pts?e3.pts.map(e4=>e4.slice()):"oct"===e3.compose?rg([[.03,.27],[.72,.27],[.72,.92],[.03,.92]].concat(Is[3].pts.map(e4=>[.46+.51*e4[0],.03+.83*e4[1]]))):"diamond"===e3.compose?rg([[.03,.12],[.55,.12],[.55,.89],[.03,.89]].concat(Is[4].pts.map(e4=>[.26+.7*e4[0],.02+.96*e4[1]]))):rg([[.23,.2],[.77,.2],[.77,.97],[.23,.97]].concat(Is[9].pts.map(e4=>[.04+.92*e4[0],.02+.57*e4[1]])))})(s2);let d2=s2.w,u2=s2.h;if(0!==t2){const e3=.86+.28*l2();d2=20*Math.round(d2*e3/20),u2=20*Math.round(u2*(.88+.24*l2())/20)}5===i2&&(d2=20*Math.round((960+200*l2())/20),u2=20*Math.round((700+140*l2())/20)),5!==n2&&10!==n2&&t2!==qe||(d2=Math.max(d2,1480),u2=Math.max(u2,1040)),d2=Math.min(1980,Math.max(960,d2)),u2=Math.min(1480,Math.max(700,u2)),0===n2&&(d2=Math.max(d2,1600),u2=Math.max(u2,820));
let p2=s2.center?s2.center.slice():null;if(r2%2&&i2>=12){for(const e3 of c2)e3[0]=1-e3[0];c2.reverse(),p2&&(p2[0]=1-p2[0])}try{const e3=window.__PW77;if(e3&&e3.enabled&&i2<12&&(10===i2||11===i2)&&e3.geoFlip(o2)){for(const e4 of c2)e4[0]=1-e4[0];c2.reverse(),p2&&(p2[0]=1-p2[0])}}catch(e3){}return{id:s2.id,label:s2.label,w:d2,h:u2,pts:c2,center:p2,base:s2.base||s2.id,index:t2}}
 let result=ng(node.shop?node.floor*11:node.index,node.shop);
 if(!node.shop&&node.floor<9&&node.kind!=="boss"&&node.kind!=="core"&&node.local!==5){
  const random=Ks(seed^Math.imul(node.index+1,668265261)^31161|0);
  const choices=node.kind==="start"?[0]:node.kind==="treasure"?[5,3]:[0,0,1,3,5,8];
  const template=Is[choices[Math.floor(random()*choices.length)]];
  const multiplier=.94+.14*random();
  result={...result,id:template.id,label:node.kind==='treasure'?'CÁMARA DEL TESORO':node.kind==='start'?'ENTRADA SEGURA':template.label,base:template.base||template.id,
   w:Math.max(1100,Math.min(1780,Math.round(template.w*multiplier/20)*20)),
   h:Math.max(800,Math.min(1380,Math.round(template.h*(.96+.1*random())/20)*20)),
   pts:template.pts.map(p=>p.slice()),center:[.5,.5]};
 }
 return result;
}
