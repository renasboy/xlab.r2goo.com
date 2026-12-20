const assert=require('node:assert/strict');
const {Run,levels,recipe,mix}=require('./dist/engine');
assert.equal(levels.length,50);
for(let l=1;l<=50;l++)for(const slow of [false,true]){
 const r=new Run(l,slow);
 const plan=r.targets.map(c=>recipe(c,r.capacity));
 for(let k=0;k<plan.length;k++)assert.equal(mix(plan[k]),r.targets[k]);
 // Play only through the public update and fire functions, including time of flight.
 for(let frame=0;!r.reason&&frame<15000;frame++){
   for(let i=0;i<3;i++){
     const v=r.aim(i);
     if(!v||v==='mouse'||!plan[v.id])continue;
     const j=plan[v.id].indexOf(i+1);
     if(j!==-1&&r.fire(i))plan[v.id].splice(j,1);
   }
   r.step(1/60);
 }
 assert.equal(r.reason,'win','Level '+l);assert.equal(r.misses,0);
 assert.equal(r.done.filter(Boolean).length,r.targets.length);
}
let r=new Run(50);r.vessels[0].drops=[1,2,3];r.vessels[0].color=0;r.check();assert.deepEqual(r.done,[true,false,false]);
r=new Run(3);for(let v of r.vessels.slice(0,2)){v.drops=[1];v.color=1}r.check();assert.equal(r.reason,'mix');
r=new Run(50);r.stock[0]--;r.check();assert.equal(r.reason,'empty');
r=new Run(20);while(r.aim(0)!=='mouse')r.step(.01);r.fire(0);r.step(r.delay);assert.equal(r.reason,'mouse');
r=new Run(1);r.fire(0);assert(!r.fire(0));r.step(.34);assert.equal(r.reason,'win');
console.log('Passed 100 timed campaign runs, duplicate targets, impossible mix, supply, mouse, cooldown and opening drop.');
