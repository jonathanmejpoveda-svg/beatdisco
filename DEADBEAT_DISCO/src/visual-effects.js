// dd-engine-v88: vs, Ss and the particle loop; f.addBossDeath after the
// dd-world wrapper keeps the procedural fallback alive for one second.
export function emitParticles(particles,x,y,color,min=12,max=20,random=Math.random){const n=min+Math.floor(random()*(max-min+1));if(particles.length>260)particles.splice(0,particles.length-260);for(let i=0;i<n;i++){const angle=random()*Math.PI*2,speed=60+120*random();particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:0,maxLife:.4+.4*random(),r:2+2*random(),color})}}
export function updateVisualEffects(effects,dt){for(let i=effects.particles.length-1;i>=0;i--){const p=effects.particles[i];p.life+=dt;if(p.life>p.maxLife)effects.particles.splice(i,1);else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=40*dt}}for(let i=effects.deaths.length-1;i>=0;i--){const d=effects.deaths[i];d.age+=dt;if(d.age>=d.duration)effects.deaths.splice(i,1)}}
export function bossDefeatEffect(effects,boss,player,random=Math.random){const color=boss.color||boss.residentColor72||'#f43f5e';emitParticles(effects.particles,boss.x,boss.y,color,30,40,random);emitParticles(effects.particles,boss.x,boss.y,color,40,60,random);effects.deaths.push({type:'resident',resident:boss.resident,color,x:boss.x,y:boss.y,r:boss.r,age:0,duration:1,_ddaDead:true,flip:player.x<boss.x});if(effects.deaths.length>64)effects.deaths.shift()}
// wp death and ordinary projectile defeat use the original vs burst ranges.
export function playerDefeatEffect(effects,player,random=Math.random){emitParticles(effects.particles,player.x,player.y,'#f43f5e',60,90,random);emitParticles(effects.particles,player.x,player.y,'#fde68a',26,44,random)}
export function enemyDefeatEffect(effects,enemy,random=Math.random){emitParticles(effects.particles,enemy.x,enemy.y,enemy.color||'#f97316',12,20,random)}

// lu.applyBoss/C2: the implemented firearms deal physical damage.
export function bossImpactEffect(effects,boss,random=Math.random){emitParticles(effects.particles,boss.x,boss.y,'#e5e7eb',3,5,random)}
