// Pure classification of *available* read-only original APIs. A health change
// establishes damage, not a visible hit-flash, and disappearance is not death.
export function bossLabels(sample, previous) {
 const b=sample.snap?.boss,p=sample.pattern,s=sample.o?.sweep,prior=previous?.snap?.boss;
 if(!b)return [];
 const labels=[];
 if(!prior || prior.id!==b.id || previous?.d?.key!==sample.d?.key) labels.push('entrada');
 if(sample.o?.boss?.entering===false)labels.push('combate');
 if(s)labels.push(s.warn?'preparacion-barrido':'ataque-barrido');
 else if(p?.id)labels.push(p.warn>0?'preparacion':'ataque');
 else if(sample.o?.boss?.entering===false)labels.push('reposo-aparente');
 if(prior && prior.id===b.id && b.hp<prior.hp)labels.push('dano-observado');
 return labels;
}
export function bossSameState(before,after,label){
 const a=before?.snap?.boss,b=after?.snap?.boss;if(!a||!b||a.id!==b.id||before.d?.key!==after.d?.key)return false;
 if(label==='entrada')return true;
 if(label==='dano-observado')return false; // event occurred between samples, not a visual state
 return bossLabels(after,before).includes(label);
}

// Route through already-cleared graph nodes to the nearest unvisited room.
// Open adjacent doors remain the final authority; never invoke a debug API.
export function chooseDoor(doors,nodes,visited,current){
 const open=doors.filter(d=>d.open&&!d.lift&&!d.shop);if(!open.length)return null;
 const known=new Set(visited),direct=open.find(d=>!known.has(d.to));if(direct)return direct;
 const map=new Map(nodes.map(n=>[n.key,n])),queue=open.map(d=>({key:d.to,first:d})),seen=new Set([current]);
 while(queue.length){const {key,first}=queue.shift();if(seen.has(key))continue;seen.add(key);if(!known.has(key)&&map.has(key)&&!map.get(key).shop)return first;
  const node=map.get(key);if(!node?.cleared)continue;for(const link of node.links||[]){const to=typeof link==='string'?link:link.to;if(to&&!seen.has(to))queue.push({key:to,first})}
 }return open[0];
}

// All claims derive from public read-only snapshots. A transition is not by
// itself proof that a screenshot contains a flash, recovery pose or death frame.
export function detectBossEvents(previous,current){
 const a=previous?.snap?.boss,b=current?.snap?.boss,phaseA=previous?.bossState?.phase,phaseB=current?.bossState?.phase,events=[];
 if(!a&&b)events.push({label:'aparicion',criterion:'jefe ausente → presente',confidence:'alta-evento'});
 if(a&&b&&phaseA&&phaseB&&phaseA!==phaseB)events.push({label:'fase-'+phaseB,criterion:`fase ${phaseA} → ${phaseB} en DMO.telemetry`,confidence:'alta-evento'});
 if(a&&b&&previous?.pattern?.id&&previous.pattern.warn<=0&&!current.pattern?.id)events.push({label:'recuperacion-candidata',criterion:'patrón ejecutado → patrón vacío; exposedT no expuesto',confidence:'baja-visual'});
 if(a&&b&&b.hp<a.hp)events.push({label:'dano-candidato',criterion:'HP del residente disminuyó; no prueba destello visible',confidence:'alta-dano-baja-visual'});
 if(a&&b&&current.pattern?.id&&current.pattern.id===previous?.pattern?.id&&current.pattern.index===previous.pattern.index&&current.pattern.warn<=0&&(current.pattern.shots||0)>(previous.pattern.shots||0))events.push({label:'emision-'+current.pattern.id,criterion:'aumento de disparos del patrón del residente',confidence:'alta-evento'});
 if(a&&!b)events.push({label:'desaparicion',criterion:'jefe presente → ausente; no prueba muerte',confidence:'baja-muerte'});
 const oldCount=previous?.stats?.bossLog?.length||0,newCount=current?.stats?.bossLog?.length||0;if(newCount>oldCount)events.push({label:'muerte-registro',criterion:'bossLog ganó un registro',confidence:'alta-evento-baja-visual'});
 return events;
}
