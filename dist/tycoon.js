'use strict';
// Each machine and its operator share an ID, independent of where the
// player chooses to place it. Bench purchases never touch Mouse HQ cheese.
const machines=[
 {name:'Pulse Pump',mouse:'Pipkin',cost:0,help:'Tap Pump when the needle is in the gold zone. Land five hits.',goal:5},
 {name:'Twin Mixer',mouse:'Daisy',cost:4,help:'Make five colors. Tap two ingredients per flask in either order.',goal:5},
 {name:'Echo Prism',mouse:'Orbit',cost:6,help:'Watch the colors, then repeat them. Each round adds one note.',goal:3}
];
const ornaments=['Glow fern','Orrery','Fishbowl'];
const decorCost=[0,3,5];
function newLab(){
 return {gears:0,progress:0,slots:[0,1,2],built:[false,false,false],wins:[0,0,0],best:[0,0,0],
   trained:[false,false,false],owns:[true,false,false],decor:[0,-1],light:0};
}
const residents=lab=>lab.wins.filter(Boolean).length;
const production=lab=>lab.trained.filter(Boolean).length+1;
function manufacture(lab){
 if(++lab.progress<4)return 0;
 lab.progress=0;
 const yieldCount=production(lab);
 lab.gears+=yieldCount;return yieldCount;
}
function purchase(lab,kind,id){
 if(!Number.isInteger(id)||!machines[id])return false;
 const record={machine:[lab.built,machines[id].cost],decor:[lab.owns,decorCost[id]],train:[lab.trained,5]}[kind];
 if(!record||kind==='train'&&!lab.wins[id])return false;
 const [flags,price]=record;
 if(flags[id]||lab.gears<price)return false;
 lab.gears-=price;flags[id]=true;return true;
}
function relocate(lab,id,to){
 const at=lab.slots.indexOf(id);
 if(at<0||!Number.isInteger(to)||to<0||to>2)return false;
 [lab.slots[at],lab.slots[to]]=[lab.slots[to],lab.slots[at]];
 return true;
}
class Rescue{
 constructor(id,random=Math.random){
   this.id=id;this.round=0;this.lives=3;this.score=0;this.time=0;this.done=false;
   this.random=random;this.input=[];this.sequence=[];this.phase='play';this.streak=0;
   this.needle=0;this.center=.52;this.direction=1;
   this.target=0;this.precision=0;
   this.prepare();
 }
 get goal(){return machines[this.id].goal}
 get width(){return .16-this.round*.012}
 get aligned(){return Math.abs(this.needle-this.center)<=this.width}
 get beat(){return Math.floor(this.elapsed/.66)}
 get lit(){return this.phase==='watch'&&this.elapsed%.66<.51?this.sequence[this.beat]:0}
 prepare(){
   this.input=[];
   if(this.id===0){
     if(this.round){
       this.center=this.needle<.5?.7+this.random()*.1:.2+this.random()*.1;
       this.direction=this.needle<.5?1:-1;
     }
   }else if(this.id===1){
     const pool=[4,5,6].filter(c=>c!==this.target);
     this.target=pool[Math.floor(this.random()*pool.length)];
     this.needs=[[2,3],[1,3],[1,2]][this.target-4];
   }else{
     while(this.sequence.length<this.round+3)this.sequence.push(1+Math.floor(this.random()*3));
     this.replay();
   }
 }
 replay(){
   if(this.done||this.id!==2)return;
   this.elapsed=0;this.phase='watch';this.input=[];
 }
 tick(dt){
   if(this.done)return;
   this.time+=dt;
   if(this.id===0){
     const p=this.needle+this.direction*dt*(.72+.1*this.round);
     const cycle=(p%2+2)%2;
     this.needle=1-Math.abs(1-cycle);
     if(cycle>1)this.direction*=-1;
   }else if(this.phase==='watch'){
     this.elapsed+=dt;
     if(this.elapsed>=this.sequence.length*.66)this.phase='play';
   }
 }
 press(color){
   if(this.done||this.phase!=='play'||!Number.isInteger(color)||color<1||color>3)return 'ignore';
   let ok=this.aligned;
   if(this.id===1)ok=this.needs.includes(color)&&!this.input.includes(color);
   if(this.id===2)ok=this.sequence[this.input.length]===color;
   if(!ok){
     this.lives--;this.streak=0;this.input=[];
     if(!this.lives)this.done=true;
     else if(this.id===2)this.replay();
     return 'miss';
   }
   this.input.push(color);
   if(this.id===1&&this.input.length<2||this.id===2&&this.input.length<this.sequence.length)return 'part';
   this.streak++;
   this.score+=100+25*(this.streak-1);
   if(this.id===0&&Math.abs(this.needle-this.center)<.045){this.precision++;this.score+=50}
   if(++this.round>=this.goal){this.done=true;return 'won'}
   this.prepare();return 'round';
 }
}
function settle(lab,trial){
 if(!trial.done||trial.round!==trial.goal||trial.paid||!lab.built[trial.id])return 0;
 trial.paid=true;
 const id=trial.id;
 const pay=(lab.wins[id]===0?machines[id].cost+4:3)+(lab.trained[id]?2:0);
 lab.wins[id]++;lab.gears+=pay;
 lab.best[id]=Math.max(lab.best[id],trial.score);
 return pay;
}
if(typeof module!=='undefined')module.exports={machines,ornaments,decorCost,newLab,residents,production,manufacture,purchase,relocate,Rescue,settle};
