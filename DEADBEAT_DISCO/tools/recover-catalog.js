// Read only JavaScript *literals* from the supplied build; never evaluate it.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const html=readFileSync(resolve(root,'../index.html'),'utf8');
const engine=html.match(/<script id="dd-engine-v88">([\s\S]*?)<\/script>/)?.[1];
if(!engine)throw Error('No se encontró dd-engine-v88');
function literalAt(marker){
 const start=engine.indexOf(marker);if(start<0)throw Error(`Falta ${marker}`);let i=start+marker.length;
 const ws=()=>{while(/\s/.test(engine[i]||'')&&i<engine.length)i++};
 const identifier=()=>{const m=engine.slice(i).match(/^[A-Za-z_$][\w$]*/);if(!m)throw Error(`Identificador inválido en ${i}`);i+=m[0].length;return m[0]};
 const string=()=>{const begin=i++;let escaped=false;while(i<engine.length){const c=engine[i++];if(escaped){escaped=false;continue}if(c==='\\'){escaped=true;continue}if(c==='"'){const value=engine.slice(begin,i).replace(/\\\r?\n/g,'');return JSON.parse(value)}}throw Error('Cadena sin cerrar')};
 const value=()=>{ws();const c=engine[i];if(c==='"')return string();if(c==='['){i++;const out=[];ws();if(engine[i]===']'){i++;return out}while(true){out.push(value());ws();if(engine[i]===']'){i++;return out}if(engine[i++]!==',')throw Error(`Falta coma en ${i}`)}}
 if(c==='{'){i++;const out=Object.create(null);ws();if(engine[i]==='}'){i++;return out}while(true){ws();const key=engine[i]==='"'?string():identifier();ws();if(engine[i++]!==':')throw Error(`Falta dos puntos en ${i}`);out[key]=value();ws();if(engine[i]==='}'){i++;return out}if(engine[i++]!==',')throw Error(`Falta coma en ${i}`)}}
 const number=engine.slice(i).match(/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);if(number){i+=number[0].length;return Number(number[0])}const word=identifier();if(word==='true')return true;if(word==='false')return false;if(word==='null')return null;throw Error(`Valor no literal ${word} en ${i}`)};
 return value();
}
const rooms=literalAt('Co='),weapons=literalAt('const ja='),profiles=literalAt('Is='),complexProfiles=literalAt('Ft='),props=literalAt('Go='),bosses=literalAt('Ye='),finalBoss=literalAt('We=');
if(rooms.length!==100||Object.keys(weapons).length!==121||profiles.length!==12||complexProfiles.length!==5)throw Error('Recuento inesperado, no se escribe catálogo');
const circles=literalAt('const sa='),floorThemes=literalAt('Zl='),passives=literalAt('ho='),synergies=literalAt('go='),pickups=literalAt('mu='),bossPatterns=literalAt('Ao='),bossVariants=literalAt('ei='),bossRules=literalAt('ai='),achievements=literalAt('Dl='),modifiers=literalAt('Ji=');
if(circles.length!==10||floorThemes.length!==10||Object.keys(passives).length!==8||achievements.length!==6||modifiers.length!==8)throw Error('Contenido adicional inesperado');
const data={provenance:{file:'../index.html',script:'dd-engine-v88',sha256:createHash('sha256').update(html).digest('hex'),roomVariable:'Co',weaponVariable:'ja',geometryVariables:['Is','Ft'],propVariable:'Go',bossVariables:['Ye','We'],additionalVariables:['sa','Zl','ho','go','mu','Ao','ei','ai','Dl','Ji'],note:'Literales recuperados; las reglas que los transforman no están todas migradas.'},rooms,weapons,profiles,complexProfiles,props,bosses,finalBoss,circles,floorThemes,passives,synergies,pickups,bossPatterns,bossVariants,bossRules,achievements,modifiers};
writeFileSync(resolve(root,'data/source-catalog.json'),JSON.stringify(data,null,2)+'\n');
console.log(`Recuperados ${rooms.length} descriptores, ${Object.keys(weapons).length} armas y ${profiles.length+complexProfiles.length} perfiles.`);
