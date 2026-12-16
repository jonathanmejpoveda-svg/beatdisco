// Permanent meta-progression (original keys/shape). Fichas and upgrades persist across runs.
export const META_KEYS=Object.freeze({currency:'dmodisco_currency_v1',upgrades:'dmodisco_upgrades_v1',best:'dmodisco_best_v5',bestRound:'dmodisco_best_round_v1',bestCombo:'dmodisco_best_combo_v216',history:'dmodisco_hist_v3',ach:'dmodisco_ach_v1'});
export const PERMANENT_UPGRADES=Object.freeze([
 {key:'life',label:'+1 vida inicial',cost:150},
 {key:'bomb',label:'+1 bomba inicial',cost:100},
 {key:'boost',label:'+1 boost inicial',cost:100},
]);
function storeNum(key,def=0){try{const v=localStorage.getItem(key);if(v===null)return def;const n=parseInt(v,10);return Number.isFinite(n)?n:def}catch{return def}}
function storeJson(key,def=null){try{const v=localStorage.getItem(key);return v===null?def:JSON.parse(v)}catch{return def}}
function saveNum(key,value){try{localStorage.setItem(key,String(value))}catch{}}
function saveJson(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}

export function loadMeta(){
 const upgrades=storeJson(META_KEYS.upgrades,{})||{};
 const ach=storeJson(META_KEYS.ach,[])||[];
 const history=storeJson(META_KEYS.history,[])||[];
 return {
  currency:Math.max(0,storeNum(META_KEYS.currency,0)),
  upgrades:{life:!!upgrades.life,bomb:!!upgrades.bomb,boost:!!upgrades.boost},
  best:Math.max(0,storeNum(META_KEYS.best,0)),
  bestRound:Math.max(0,storeNum(META_KEYS.bestRound,0)),
  bestCombo:Math.max(0,storeNum(META_KEYS.bestCombo,0)),
  history:Array.isArray(history)?history.filter(x=>x&&typeof x==='object').slice(0,5):[],
  achievements:Array.isArray(ach)?ach.filter(x=>typeof x==='string'):[],
 };
}
export function saveMeta(meta){
 saveNum(META_KEYS.currency,Math.max(0,Math.floor(meta.currency||0)));
 saveJson(META_KEYS.upgrades,{life:!!meta.upgrades?.life,bomb:!!meta.upgrades?.bomb,boost:!!meta.upgrades?.boost});
 saveNum(META_KEYS.best,Math.max(0,Math.floor(meta.best||0)));
 saveNum(META_KEYS.bestRound,Math.max(0,Math.floor(meta.bestRound||0)));
 saveNum(META_KEYS.bestCombo,Math.max(0,Math.floor(meta.bestCombo||0)));
 saveJson(META_KEYS.history,(meta.history||[]).slice(0,5));
 saveJson(META_KEYS.achievements||META_KEYS.ach,meta.achievements||[]); // keep schema tolerant
 saveJson(META_KEYS.ach,meta.achievements||[]);
}
export function canBuyUpgrade(meta,key){
 const def=PERMANENT_UPGRADES.find(u=>u.key===key);
 if(!def||!meta||meta.upgrades?.[key])return false;
 return (meta.currency||0)>=def.cost;
}
export function buyUpgrade(meta,key){
 const def=PERMANENT_UPGRADES.find(u=>u.key===key);
 if(!def||!meta||meta.upgrades?.[key]||(meta.currency||0)<def.cost)return false;
 meta.currency-=def.cost;
 meta.upgrades[key]=true;
 saveMeta(meta);
 return true;
}
// Original end-of-run fichas: Math.floor(score/50) on normal (non-modified) run.
export function fichasForScore(score){return Math.max(0,Math.floor((Number(score)||0)/50))}
export function applyRunResult(meta,{score=0,round=0,kills=0,maxCombo=0,won=false,modified=false,build='',fichasEarned=null}={}){
 if(!meta) return {fichas:0,records:[]};
 const records=[];
 if(!modified){
  if(maxCombo>(meta.bestCombo||0)){meta.bestCombo=maxCombo;records.push('combo')}
  if(round>(meta.bestRound||0)){meta.bestRound=round;records.push('round')}
  if(score>(meta.best||0)){meta.best=score;records.push('score')}
 }
 const fichas=modified?0:(Number.isFinite(fichasEarned)?Math.max(0,Math.floor(fichasEarned)):fichasForScore(score));
 if(!modified){
  meta.currency=(meta.currency||0)+fichas;
  const entry={round:Number(round)||0,kills:Number(kills)||0,score:Number(score)||0,maxCombo:Number(maxCombo)||0,won:!!won,build:build||'',date:new Date().toISOString()};
  const history=[entry,...(meta.history||[])].filter(e=>e&&Number(e.round)>=0);
  history.sort((a,b)=>(Number(b.round)||0)-(Number(a.round)||0)||(Number(b.score)||0)-(Number(a.score)||0));
  meta.history=history.slice(0,5);
 }
 saveMeta(meta);
 return {fichas,records};
}
export function startingKit(meta){
 const up=meta?.upgrades||{};
 return {maxHealth:3+(up.life?1:0),bombs:3+(up.bomb?1:0),boosts:3+(up.boost?1:0),bombUpgrade:!!up.bomb,boostUpgrade:!!up.boost};
}
