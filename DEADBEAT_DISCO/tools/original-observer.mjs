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
