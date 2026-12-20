const assert=require('node:assert/strict');
const {Run,levels,recipe,mix,lanes,labs,modes,powers,fits,dailyLevel}=require('./dist/engine');
assert.equal(levels.length,50);
const durations=[];
function solve(r,maxWaves=2){
 let wave=0,plan;
 // Assign one recipe per flask. Send actual timed drops only while a useful catch is indicated.
 for(let frame=0;!r.reason&&frame<9000&&r.wave<=maxWaves;frame++){
   if(wave!==r.wave){wave=r.wave;plan=r.targets.map(c=>recipe(c,r.capacity))}
   for(let i=0;i<3;i++){
     const a=r.aim(i),v=a.v;
     if(!v||!a.useful||v.pending.length||!plan[v.id])continue;
     const missing=plan[v.id].slice();
     for(const d of v.drops)missing.splice(missing.indexOf(d),1);
     if(missing.includes(i+1))r.fire(i);
   }
   r.step(1/50);
 }
 return r;
}
for(let l=1;l<=50;l++)for(const slow of [false,true]){
 const r=solve(new Run(l,'adventure',slow));
 assert.equal(r.reason,'win','Level '+l+' wave '+r.wave);
 assert.equal(r.misses,0);assert.equal(r.errors,0);
 assert(r.done.every(Boolean));
 if(l%10===0)assert.equal(r.wave,2);
 if(!slow)durations.push(r.time);
}
console.log('All 50 levels cleared at both speeds. Opening 10 in seconds:',durations.slice(0,10).map(Math.round));
for(const mode of ['zen','arcade'])assert.equal(solve(new Run(1,mode),7).wave,8);
let r=new Run(1,'rush');for(let i=0;i<4000;i++)r.step(.02);assert.equal(r.reason,'time');assert.equal(r.time,60);
for(let d=1;d<=31;d++){
 let date='2026-12-'+String(d).padStart(2,'0');
 let daily=solve(new Run(1,'daily',false,date));assert.equal(daily.reason,'win');assert.equal(daily.level,dailyLevel(date));
}
r=new Run(1,'free');assert(r.fire(0));assert(!r.fire(0));r.step(.26);assert.equal(r.vessels[0].color,1);
r.use('clean');assert.equal(r.vessels[0].color,-1);
for(const [n,c] of [[1,1],[2,4],[3,0]])assert.equal(mix(recipe(c,n)),c);
assert.equal(mix([2,1,1]),12);
assert.equal(new Run(4).mice.length,0);assert.equal(new Run(5).mice.length,1);
r=new Run(5);for(let n=0;n<3;n++){
 while(!r.aim(0).mouse)r.step(.01);
 r.fire(0);r.step(.26);
}assert.equal(r.reason,'lost');
r=new Run(5);r.use('cheese');for(let i=0;i<500;i++){assert(!r.aim(0).mouse);r.step(.01)}
r=new Run(1);const normal=r.speed;
r.use('freeze');assert(r.speed<normal);r.step(5.1);assert.equal(r.speed,normal);
r.charge=3;r.use('turbo');assert(r.speed>normal);r.use('magnet');assert(r.aim(1).v);r.use('rainbow');assert.equal(r.completed,1);assert(!r.use('rainbow'));
r=new Run(3);for(let n=0;n<5;n++){
 const i=n%3;
 while(!r.aim(i).perfect)r.step(.01);
 r.fire(i);r.step(.25);
}assert(r.hot);assert.equal(r.feverCount,1);assert.equal(r.charge,2);r.step(8.1);assert(!r.hot);
r=new Run(31);r.step(7.1);assert(r.reversed);
r=new Run(50);assert.equal(r.mice.at(-1).type,5);
r=new Run(20);r.lives=1;r.hitMouse(r.mice.find(m=>m.type===3));assert.equal(r.lives,2);
console.log('Passed endless waves, timer, 31 dailies, free lab, powers, mice, bosses and Fever.');
const {experiments,progress,chainWindow}=require('./dist/engine');
for(const [id,ex] of experiments.entries()){
 const free=new Run(1,'free');
 free.challenge=id;
 free.freeCapacity=[2,3,3,2,1][id];free.order();
 for(const [idx,c] of ex.sequence.entries()){
   const need=recipe(c,free.capacity);
   for(let f=0;f<1200&&free.completed===idx;f++){
     for(let i=0;i<3;i++){
       const a=free.aim(i);
       if(a.v?.id===idx&&a.useful&&!a.v.pending.length&&need.includes(i+1)&&free.fire(i))need.splice(need.indexOf(i+1),1);
     }
     free.step(1/50);
   }
   assert.equal(free.completed,idx+1,ex.name);
   assert.equal(progress(id,free.history),idx+1);
 }
 assert.equal(free.reaction,id);assert.equal(free.challenge,-1);
 assert(free.events.some(e=>e.type==='discovery'&&e.id===id&&e.guided));
}
r=new Run(1,'free');
r.finish(1,.15);r.step(.5);r.finish(2,.52);assert.equal(r.chain,2);
assert.equal(r.score,450);r.step(chainWindow+.05);r.finish(2,.3);assert.equal(r.chain,1);
r.finish(1,.4);r.lose('Wrong mix',.4);assert.equal(r.chain,0);
r=new Run(1);r.use('rainbow');assert.equal(r.history.length,0);assert.equal(r.chain,0);
r=new Run(1,'free');
for(let i=0;i<5;i++)r.reward({perfect:true,lane:0},r.vessels[0]);
assert.deepEqual(r.events.filter(e=>e.type==='hit').map(e=>e.mult),[1,1.25,1.5,1.75,2]);
r.step(.01);r.turbo=true;r.step(.07);assert(Math.abs(r.tilt)>.01);
for(let f=0;f<300;f++)r.step(.01);
assert(Math.abs(r.tilt)<.001);
console.log('All 5 secret experiments completed by timed drops. Chain, multiplier and slosh checks passed.');
const {rivals}=require('./dist/engine');
for(const [i,boss] of rivals.entries()){
 const level=(i+1)*10;
 for(const slow of [true,false]){
   const b=solve(new Run(level,'practice',slow));
   assert.equal(b.reason,'win',boss.name);
   assert.equal(b.completed,6);assert(b.practice&&b.boss);assert.equal(b.errors,0);
 }
 const b=new Run(level);
 const base=b.speed;
 b.step(1.7);assert(b.warning);assert.equal(b.nextMove,i);
 b.step(2);assert.equal(b.strikes,1);
 if(i===0){assert(b.speed>base);b.step(2.1);assert.equal(b.speed,base)}
 if(i===1){
   const vine=b.vessels.find(v=>v.vine);assert(vine);
   b.land({lane:0,v:vine});assert(vine.leaf&&!vine.vine&&!vine.drops.length)
 }
 if(i===2)assert.equal(b.vessels.filter(v=>v.ice).length,3);
 if(i===3)assert(b.reversed);
 if(i===4){
   assert.equal(b.delay,.54);
   for(const move of [0,2,3]){assert.equal(b.nextMove,move);b.step(5.5)}
   assert(b.reversed);assert.equal(b.strikes,4)
 }
 const c=new Run(level);c.step(1.8);
 c.finish(c.targets[0],.5);
 assert.equal(c.score,350);assert.equal(c.blocked,1);
 assert(!c.warning);c.step(2);assert.equal(c.strikes,0);
 c.step(2);assert(c.warning);c.use('rainbow');assert.equal(c.blocked,1);
 c.step(2);assert.equal(c.strikes,1);
}
for(const level of [20,30]){
 const b=new Run(level);
 for(const v of b.vessels){v.ice=false;if(v.id%2)v.pending=[1];else v.drops=[2]}
 b.step(3.7);
 assert(b.vessels.every(v=>!v.ice&&!v.vine));
}
console.log('Boss telegraphs, counter timing, attack effects, committed drops and practice wins passed.');
