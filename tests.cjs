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
const {pals,prices,buy,wallet,earned,advanceJobs,dailyJobs,missionState}=require('./dist/engine');
const date='2026-12-20';
const kit=(pal,mode='adventure',level=10)=>new Run(level,mode,false,date,{pal,ranks:[2,2,2]});
const funds={stars:{1:3,2:2,3:1},ranks:[0,0,0]};
assert.equal(wallet(funds),6);assert(buy(funds,0));assert.equal(wallet(funds),2);
assert(!buy(funds,0));assert(!buy(funds,1));assert(!buy(funds,9));
assert.equal(earned(funds),6);assert(earned(funds)>=pals[1].need);
funds.missionCheese=40;
for(let i=0;i<3;i++){while(buy(funds,i)){}assert.equal(funds.ranks[i],2);assert(!buy(funds,i))}
assert.equal(wallet(funds),4);
for(let n=0;n<40;n++){
 const day=new Date(Date.UTC(2026,11,15+n)).toISOString().slice(0,10);
 assert.deepEqual(missionState(funds,day).counts,[0,0,0]);
 assert.equal(new Set(dailyJobs(day).map(j=>j.key)).size,3);
 const old=funds.missionCheese;
 for(let pass=0;pass<2;pass++){
  for(let j=0;j<30;j++)for(const type of ['hit','complete','chain','power']){
   advanceJobs(funds,day,{type,perfect:true,combo:j+1,manual:true,lane:j%3});
  }
  assert.equal(funds.missionCheese,old+9);
  assert.deepEqual(funds.jobs.counts,dailyJobs(day).map(j=>j.goal));
 }
}
r=kit(0);r.hitMouse(r.mice[0]);assert.equal(r.lives,3);assert(r.spent);r.hitMouse(r.mice[0]);assert.equal(r.lives,2);
r=kit(1);r.lose('a',.3);r.lose('b',.3);assert.equal(r.lives,2);r.lose('c',.3);assert.equal(r.lives,1);
r=kit(2);for(let n=0;n<3;n++)r.reward({perfect:true,lane:0},r.vessels[0]);
assert.equal(r.charge,2);assert(r.use('magnet'));assert.equal(r.effects.magnet,10);
for(let n=0;n<2;n++)r.reward({perfect:true,lane:0},r.vessels[0]);
assert.equal(r.fever,10);r.finish(1,.2);r.step(3);assert.equal(r.chain,1);r.step(.3);assert.equal(r.chain,0);
r=kit(3);r.step(1.7);assert(r.warning);r.step(2.1);assert(r.warning);r.step(1);assert.equal(r.strikes,1);
for(const mode of ['practice','arcade','free','zen','daily','rush']){
 const x=kit(2,mode);assert.equal(x.pal,-1);assert.equal(x.chargeNeed,4);assert.equal(x.chainLimit,2.4);
}
for(const slow of [false,true])for(const pal of [0,1,2,3]){
 const x=solve(new Run(1,'gauntlet',slow,date,{pal,ranks:[0,0,0]}));
 assert.equal(x.reason,'win','Boss Rush '+pal+' '+slow+' '+x.level+' '+x.time);
 assert.equal(x.clears,5);assert.equal(x.errors,0);assert.equal(x.misses,0);
 assert.equal(x.events.filter(e=>e.type==='complete').length,30);
 assert.deepEqual(x.events.filter(e=>e.type==='rivalCleared').map(e=>e.count),[1,2,3,4,5]);
}
r=kit(1,'gauntlet');r.lives=1;r.charge=2;r.spent=true;r.effects.freeze=9;r.score=10;
for(let i=0;i<6;i++)r.finish(r.targets[r.done.indexOf(false)],.5,false);
assert.equal(r.level,20);assert.equal(r.score,1210);assert.equal(r.lives,1);assert.equal(r.charge,2);assert(r.spent&&r.active('freeze'));
r.lose('test',.4);assert.equal(r.reason,'lost');assert.equal(r.clears,1);
console.log('Boss Rush cleared with every mouse at both speeds. Upgrade, carryover and 40 mission days passed.');
const {machines,newLab,residents,manufacture,purchase,relocate,Rescue,settle}=require('./dist/tycoon');
const lab=newLab();
assert.equal(lab.gears,0);assert(!purchase(lab,'machine',1));assert(!purchase(lab,'train',0));
assert(!purchase(lab,'decor',1));assert(!purchase(lab,'decor',0));
function completeRescue(t){
 while(!t.done){
   if(t.id===0){
     for(let frame=0;!t.aligned&&frame<300;frame++)t.tick(1/60);
     assert(t.aligned);t.press(1);
   }else if(t.id===1){
     let [a,b]=t.needs;
     assert.equal(t.press(b),'part');t.press(a);
   }else{
     assert.equal(t.press(1),'ignore');
     const seen=[];let previous=0;
     while(t.phase==='watch'){
       if(t.lit&&t.lit!==previous)seen.push(t.lit);
       previous=t.lit;t.tick(.05);
     }
     assert.deepEqual(seen,t.sequence);
     for(const c of seen)t.press(c);
   }
 }
 assert.equal(t.lives,3);assert.equal(t.round,t.goal);assert.equal(t.press(1),'ignore');
}
for(let id=0;id<3;id++){
 assert(purchase(lab,'machine',id));assert(!purchase(lab,'machine',id));
 const t=new Rescue(id,()=>.5);
 assert.equal(settle(lab,t),0);
 completeRescue(t);
 assert.equal(settle(lab,t),machines[id].cost+4);
 assert.equal(settle(lab,t),0);
 assert.equal(residents(lab),id+1);
 assert(lab.best[id]>=300);
}
assert.equal(lab.gears,12);assert(purchase(lab,'train',0));assert(!purchase(lab,'train',0));
assert(purchase(lab,'decor',2));assert(!purchase(lab,'decor',2));assert.equal(lab.gears,2);
assert(relocate(lab,0,2));assert.deepEqual(lab.slots,[2,1,0]);
assert(!relocate(lab,0,4));assert(!relocate(lab,5,0));
assert.deepEqual(Array.from({length:4},()=>manufacture(lab)),[0,0,0,2]);
const rerun=new Rescue(0);completeRescue(rerun);assert.equal(settle(lab,rerun),5);
assert.equal(lab.gears,9);
for(const id of [0,1,2]){
 const t=new Rescue(id,()=>.3);
 for(let j=0;j<3;j++){
   if(id===2)t.tick(4);
   const bad=id===0?1:id===1?[1,2,3].find(c=>!t.needs.includes(c)):1+t.sequence[0]%3;
   assert.equal(t.press(bad),'miss');
 }
 assert(t.done);assert.equal(settle(lab,t),0);
}
console.log('Tycoon progression from zero, all machines, retries, training, placement and gear payments passed.');
const {Railway,bankRoute,stops}=require('./dist/engine');
assert.equal(stops.length,3);
for(const scenic of [true,false]){
 for(const rng of [()=>0,()=>.4,()=>.99999]){
   const ride=new Railway(scenic,rng),profile={best:{},factory:{gears:3}};
   ride.tick(100);assert.equal(ride.pressure,100);
   assert.equal(ride.press(9),'ignore');assert.equal(ride.begun,false);
   for(let j=0;j<18;j++){
     assert.equal(ride.stop,Math.floor(j/6));
     const cargo=ride.ingredients.slice().reverse();
     assert.equal(mix(cargo),ride.target);
     let outcome;
     for(const c of cargo){
       ride.tick(.36);outcome=ride.press(c);
     }
     if(j===3)assert.equal(ride.boost,3);
     if(j===4)assert.equal(ride.boost,2);
     if(j%6===5){
       assert.equal(outcome,'station');
       assert.equal(bankRoute(profile,ride),3+Math.floor(j/6));
       assert.equal(bankRoute(profile,ride),0);
     }else assert.equal(outcome,'cargo');
   }
   assert.equal(ride.end,'win');assert.equal(ride.press(1),'ignore');
   assert.equal(ride.gears,12);assert.equal(ride.peak,18);assert.equal(profile.factory.gears,15);
   assert.equal(profile.railStars,scenic?1:3);
   assert.equal(profile.best[scenic?'scenic':'express'],ride.score);
 }
}
const testRail=new Railway();
testRail.press(1);testRail.tick(1);assert.equal(testRail.pressure,96);
testRail.halted=true;testRail.tick(30);assert.equal(testRail.press(2),'ignore');assert.equal(testRail.pressure,96);
testRail.halted=false;assert.equal(testRail.press(1),'miss');assert.equal(testRail.pressure,84);
testRail.tick(22);assert.equal(testRail.end,'empty');
const easy=new Railway(true);easy.press(1);easy.tick(500);assert.equal(easy.pressure,100);
for(let n=0;n<40;n++)easy.press(1);
assert.equal(easy.end,'');assert.equal(easy.mistakes,40);
const repeat=new Railway();repeat.index=10;repeat.deck[10]=7;
repeat.press(2);repeat.press(2);assert.equal(repeat.press(2),'miss');
assert.equal(repeat.press(3),'cargo');assert.equal(repeat.index,11);
console.log('Steam Express and Scenic wins, repeated ingredients, wrong drops, stars, gears, pressure and pause passed.');
