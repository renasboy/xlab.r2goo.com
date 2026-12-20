/* Each row is [flask capacity, supply per tap, conveyor speed, fall speed,
   required colors, mice]. Order and puzzle data follow X-Lab's Level.js. */
const levels = [
[1,50,100,500,[1],0],
[1,50,100,500,[2],0],
[1,50,100,500,[1,2,3],0],
[2,50,100,500,[1,3],0],
[2,50,100,500,[1,2,3],0],
[2,50,100,500,[4],0],
[2,50,100,500,[5],0],
[2,50,100,500,[6],0],
[2,50,100,500,[4,5,6],0],
[2,20,100,500,[1,2,6],0],
[2,20,100,500,[1,3,5],0],
[2,20,100,500,[2,3,4],0],
[4,20,150,500,[1,2,3],0],
[4,20,150,500,[4,5,6],0],
[4,10,150,500,[1,5,4],0],
[4,10,150,500,[2,6,5],0],
[4,10,150,500,[1,5,6],0],
[4,10,150,500,[3,4,5],0],
[4,10,150,500,[2,4,6],0],
[4,10,150,500,[4,5,6],2],
[3,10,150,500,[12,11],0],
[3,10,150,500,[9,10],0],
[3,10,150,500,[7,8],0],
[3,10,150,500,[1,10,9],0],
[3,10,150,500,[7,8,9],2],
[3,10,150,500,[10,11,12],2],
[3,10,150,500,[7,9,11],2],
[3,10,150,500,[8,10,12],2],
[3,10,150,500,[3,7,9],2],
[3,6,150,500,[1,10,12],2],
[3,6,150,500,[2,7,12],2],
[3,6,150,500,[3,8,9],2],
[3,6,150,400,[7,11,12],2],
[3,6,150,400,[8,10,11],2],
[3,6,150,400,[7,9,10],2],
[3,6,200,400,[7,8,9],2],
[3,6,200,400,[10,11,12],2],
[3,6,200,300,[1,2,3],2],
[3,6,200,300,[7,8,9],2],
[3,6,200,300,[10,11,12],2],
[3,6,250,300,[1,2,3],2],
[3,6,250,300,[7,10,11],2],
[3,6,250,300,[1,9,11],2],
[3,6,250,300,[2,8,12],2],
[3,6,250,300,[3,7,10],2],
[3,6,250,300,[7,8,10],2],
[3,6,300,300,[1,2,3],2],
[3,6,300,300,[8,9,10],2],
[3,6,300,300,[7,11,12],2],
[3,3,350,200,[0,0,0],4]
];
const names=['Black','Red','Yellow','Blue','Green','Violet','Orange','Lime','Teal','Magenta','Indigo','Amber','Coral'];
const paints=['#201532','#ff244e','#ffdb13','#199cff','#59ed37','#a956fc','#ff8716','#b6fa20','#12e2ae','#ff269b','#6352ff','#ffb911','#ff512b'];
const recipes=['123','1','2','3','23','13','12','223','233','113','133','122','112'];
function mix(drops){
  if (!drops.length) return -1;
  const n=[1,2,3].map(c=>drops.filter(d=>d===c).length);
  const used=n.filter(Boolean);
  if(used.length===3)return 0;
  if(used.length===1)return n.indexOf(used[0])+1;
  const key=n.map((v,i)=>String(i+1).repeat(v===0?0:v>Math.min(...used)?2:1)).join('');
  return recipes.indexOf(key);
}
function recipe(c,cap){
  const v=recipes[c].split('').map(Number);
  return Array.from({length:cap},(_,i)=>v[i%v.length]).sort();
}
const lanes=[.18,.5,.82];
const labs=['Little Lab','Botanical Lab','Cryo Lab','Tesla Lab','Space Lab'];
const mouseNames=['Rookie','Speedy','Thief','Scientist','Robo','Professor X'];
const modes={gauntlet:'Boss Rush',adventure:'Adventure',arcade:'Arcade',rush:'Rush',zen:'Zen',daily:'Daily challenge',free:'Free Lab'};
const rivals=[
 {name:'Dash',color:'#ff9c36',call:'Catch me if you can!',reply:'You beat my lap time!',move:'Speed burst',tip:'The belt speeds up for two seconds.'},
 {name:'Petal',color:'#92ef49',call:'Feed my garden!',reply:'You’ve got a green thumb.',move:'Vine snare',tip:'Vines cover flasks. Hit the green knots with any drop to cut them.'},
 {name:'Frostbite',color:'#54e4ff',call:'Chill out, Pip!',reply:'My paws are finally warm!',move:'Deep freeze',tip:'Ice spreads to more flasks. Any extra drop cracks it.'},
 {name:'Volt',color:'#ffe548',call:'Polarity unstable!',reply:'ERROR 404. Shard missing.',move:'Polarity flip',tip:'The belt reverses. A drop in flight still reaches its flask.'},
 {name:'Professor X',color:'#f596ff',call:'Gravity is optional!',reply:'Fine, Pip. You keep the prism.',move:'Gravity well',tip:'Watch for long falls, speed bursts, ice and reversals.'}
];
const powers={
 freeze:['Time freeze','Slow the belt for 5 seconds.'],
 rainbow:['Rainbow drop','Complete the next recipe instantly.'],
 magnet:['Magnet','Pull drops to nearby flasks for 8 seconds.'],
 clean:['Cleaner','Clear every unfinished flask.'],
 cheese:['Cheese','Distract every mouse for 10 seconds.'],
 turbo:['Turbo','Speed up the belt for 6 seconds.']
};
const mod=(n,d)=>(n%d+d)%d;
function dailyLevel(date){
 const day=Number(date.replace(/-/g,''));
 return 6+((day*2654435761%2147483647)%44);
}
function fits(drops,color,capacity){
 const needed=recipe(color,capacity);
 for(const d of drops){
   const i=needed.indexOf(d);
   if(i<0)return false;
   needed.splice(i,1);
 }
 return true;
}
// Each sequence refers to completed colors, one flask per step.
const experiments=[
 {name:'Jellybean',sequence:[4,4],note:'Two green flasks and a little patience. It likes to bounce.'},
 {name:'Glow juice',sequence:[7,7],note:'Two lime flasks. The first lit the bench. The second lit the whole lab.'},
 {name:'Pocket galaxy',sequence:[10,0],note:'Indigo, then black. I counted six tiny planets before the cork popped.'},
 {name:'Prism burst',sequence:[6,4,5],note:'Orange, green and violet. A full spectrum starts eight seconds of Fever.'},
 {name:'Captain Pip',sequence:[1,2,3],note:'Red, yellow and blue. I finally learned how to fly!'}
];
const chainWindow=2.4;
function progress(id,history){
 const target=experiments[id].sequence;
 for(let n=Math.min(history.length,target.length);n>0;n--)
   if(target.slice(0,n).every((c,j)=>history[history.length-n+j]===c))return n;
 return 0;
}
// A companion unlock uses lifetime earnings. Upgrades spend only the available balance.
const pals=[
 {name:'Chip',need:0,ability:'Cheese decoy',info:'Distracts the first harmful mouse you hit in each level or Boss Rush run.'},
 {name:'Poppy',need:5,ability:'First aid',info:'Restores a heart the first time you drop to one in a level or Boss Rush run.'},
 {name:'Bolt',need:14,ability:'Supercharge',info:'Earn a power charge every three useful catches instead of four.'},
 {name:'Luna',need:28,ability:'Time bubble',info:'Adds one second to every boss warning. Finish a flask to block.'}
];
const upgrades=[
 ['Chain timer','Extra time between flasks','s',.4],
 ['Fever tank','Extra time at double points','s',1],
 ['Power cells','Extra time on timed powers','s',1]
];
const prices=[4,10];
const earned=s=>Object.values(s.stars).reduce((a,b)=>a+b,0)+(s.missionCheese||0)+2*(s.rushBest||0);
const wallet=s=>earned(s)-(s.ranks||[]).reduce((sum,r)=>sum+prices.slice(0,r).reduce((a,b)=>a+b,0),0);
function buy(s,i){
 const cost=prices[s.ranks[i]];
 if(!upgrades[i]||cost==null||cost>wallet(s))return false;
 s.ranks[i]++;return true;
}
function dailyJobs(day){
 const seed=Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
 const sets=[
 [['hit',12,'Land useful drops'],['mix',6,'Finish flasks by hand'],['hit',18,'Land useful drops']],
 [['perfect',5,'Make perfect catches'],['power',3,'Use powers'],['chain',2,'Link consecutive flasks']],
 [['streak',6,'Reach a catch combo'],['red',7,'Land useful red drops'],['blue',7,'Land useful blue drops']]
 ];
 return sets.map((set,i)=>{
   const [key,goal,title]=set[Math.floor(seed/[1,3,9][i])%3];
   return {key,goal,title,reward:i+2};
 });
}
function missionState(s,day){
 if(!s.jobs||s.jobs.day!==day)s.jobs={day,counts:[0,0,0]};
 return s.jobs;
}
function advanceJobs(s,day,event){
 const {counts}=missionState(s,day);
 let payout=0,changed=false;
 dailyJobs(day).forEach(({key,goal,reward},i)=>{
   if(counts[i]>=goal)return;
   let amount=event.type===key?1:0;
   if(event.type==='hit'&&event.perfect&&key==='perfect')amount=1;
   if(event.type==='hit'&&key===['red','yellow','blue'][event.lane])amount=1;
   if(event.type==='hit'&&key==='streak')amount=event.combo-counts[i];
   if(event.type==='complete'&&event.manual&&key==='mix')amount=1;
   if(amount<=0)return;
   counts[i]=Math.min(goal,counts[i]+amount);changed=true;
   if(counts[i]===goal)payout+=reward;
 });
 if(payout)s.missionCheese=(s.missionCheese||0)+payout;
 return {changed,payout};
}
class Run{
 constructor(level=1,mode='adventure',slow=false,day=new Date().toISOString().slice(0,10),loadout=null){
   this.mode=mode;this.day=day;this.slow=slow;this.time=0;this.offset=.135;
   this.gauntlet=mode==='gauntlet';this.clears=0;
   this.level=this.gauntlet?10:mode==='daily'?dailyLevel(day):level;
   const gear=(this.gauntlet||mode==='adventure')?loadout:null;
   this.pal=gear?.pal??-1;this.spent=false;
   const [chainRank,feverRank,powerRank]=gear?.ranks||[0,0,0];
   this.chainLimit=chainWindow+.4*chainRank;
   this.feverDuration=8+feverRank;this.powerBonus=powerRank;
   this.warningTime=this.pal===3?3:2;
   this.chargeNeed=this.pal===2?3:4;
   this.world=Math.floor((this.level-1)/10);
   this.training=['zen','free'].includes(mode);
   this.infinite=['arcade','rush','zen'].includes(mode);
   this.practice=mode==='practice';
   this.boss=(mode==='adventure'||this.gauntlet||this.practice)&&this.level%10===0;
   this.skillIndex=0;this.blocked=0;this.strikes=0;
   this.history=[];this.challenge=-1;this.chain=0;this.maxChain=0;this.lastMix=-10;this.lastX=0;
   this.tilt=0;this.tiltRate=0;this.lastSpeed=null;this.reactionUntil=0;
   this.wave=1;this.completed=0;this.lives=3;this.score=0;this.combo=0;this.peak=0;this.perfect=0;
   this.fever=0;this.feverCount=0;this.charge=1;this.chargeProgress=0;
   this.errors=0;this.misses=0;this.reason='';this.reversed=false;
   this.flipAt=7;this.effects={};this.events=[];this.shots=[];this.next=[0,0,0];
   this.vessels=Array.from({length:6},(_,id)=>({id,p:id*.2,drops:[],color:-1,busy:0,pending:[],changed:-5}));
   this.order();
 }
 order(){
   const l=this.level, mode=this.mode;
   let cap=levels[l-1][0],list=levels[l-1][4].slice();
   if(this.infinite){
     const n=this.wave-1;
     cap=mode==='rush'?(n<3?2:3):mode==='zen'?2+n%2:Math.min(3,1+Math.floor((n+1)/2));
     const pool=cap===1?[1,2,3]:cap===2?[6,4,5]:[7,10,12,8,9,11];
     list=Array.from({length:3},(_,i)=>pool[(n*2+i)%pool.length]);
     this.world=Math.floor(n/3)%5;
   }else if(mode==='free'){cap=this.freeCapacity||2;list=[]}
   else if(mode==='daily'){
     cap=3;list=Array.from({length:3},(_,i)=>7+(l+i*5)%6);
   }else{
     if(l===1)list=[1,1,1];
     if(l===2)list=[2,2,3];
     if(l===3)list=[1,2,3,1,2,3];
     if(l>=6&&l<=8)list=[list[0],list[0],list[0]];
     if(this.boss&&this.wave===2)list=[[4,5,6],[1,2,3],[7,8,9],[10,11,12],[0,0,0]][this.world];
     if(l===50&&this.wave===1)list=[7,9,11];
   }
   this.capacity=cap;this.targets=list;this.done=list.map(()=>false);
   this.vessels.forEach(v=>this.reset(v));this.shots=[];
   this.mice=[];
   if(!this.training){
     const stage=this.infinite?this.wave*4:l;
     if(stage>=5)this.mice.push({p:.3,type:stage>=30?4:stage>=9?1:0});
     if(stage>=15)this.mice.push({p:.9,type:2});
     if(stage>=20)this.mice.push({p:.7,type:3});
     if(this.boss)this.mice.push({p:1.1,type:l===50?5:0});
   }
   this.flipAt=this.time+7;
   if(this.boss){
     this.attackAt=this.time+this.warningTime+(this.wave===1?1.6:.9);
     this.warning=false;this.surgeUntil=this.orbitUntil=this.time;
     this.skillIndex=0;
   }
   this.signal('order');
 }
 reset(v){
   v.drops=[];v.prevFill=0;v.impulse=0;v.old=-1;v.color=-1;v.busy=0;v.changed=-5;v.pending=[];
   v.vine=false;v.ice=this.world===2&&v.id%3===0&&!this.training;
   v.leaf=this.world===1&&v.id%3===1;
 }
 signal(type,data={}){this.events.push({type,...data})}
 get rushLeft(){return Math.max(0,60-this.time)}
 get hot(){return this.fever>this.time}
 active(key){return this.effects[key]>this.time}
 get nextMove(){
   // Professor X opens the second round with a reversal, then remixes earlier moves.
   return this.world===4?[4,0,2,3][(this.skillIndex+(this.wave-1)*3)%4]:this.world;
 }
 resolveAttack(counter){
   const move=this.nextMove;
   this.warning=false;this.attackAt=this.time+this.warningTime+(this.wave===1?3.4:2.3);
   this.skillIndex++;
   if(counter){
     this.blocked++;this.score+=150;this.signal('counter',{move});return;
   }
   this.strikes++;
   if(move===0)this.surgeUntil=this.time+2;
   if(move===4)this.orbitUntil=this.time+2.6;
   if(move===3)this.flip();
   if(move===1||move===2){
     // No interference with catches already committed or partially filled recipes.
     const empty=this.vessels.filter(v=>!v.busy&&!v.ice&&!v.vine&&!v.drops.length&&!v.pending.length)
       .sort((a,b)=>Math.abs(this.x(a)-.5)-Math.abs(this.x(b)-.5));
     for(const v of empty.slice(0,this.wave))v[move===1?'vine':'ice']=true;
   }
   this.signal('strike',{move});
 }
 get speed(){
   const pace=this.mode==='zen'?.113:this.mode==='free'?.145:this.infinite?Math.min(.3,.177+this.wave*.011):.176+this.level*.00185;
   const boost=this.turbo||this.active('turbo')?2.15:1;
   return (this.reversed?-1:1)*Math.min(.49,pace*boost*(this.time<this.surgeUntil?1.62:1)*(this.hot?1.31:1+Math.min(8,this.combo)*.013))*(this.slow?.68:1)*(this.active('freeze')?.43:1);
 }
 get delay(){return this.time<this.orbitUntil?.54:this.world===4?.31+.115*Math.sin(this.time*1.1):.24}
 x(v,dt=0){
   const t=this.time+dt;
   const wobble=v.type===1?.044*Math.sin(t*7+Math.sin(3*t)):0;
   return mod(this.offset+v.p+this.speed*dt+wobble+.10,1.2)-.10;
 }
 aim(i){
   const time=this.delay;
   const dist=v=>Math.abs(this.x(v,time)-lanes[i]);
   const nearest=this.vessels.filter(v=>v.busy<=this.time&&v.drops.length+v.pending.length<this.capacity)
       .sort((a,b)=>dist(a)-dist(b))[0];
   const mouse=!this.active('cheese')&&this.mice.find(m=>dist(m)<.035);
   const magnet=this.active('magnet');
   if(mouse&&!magnet&&(!nearest||dist(nearest)>.054))return {mouse};
   if(!nearest||dist(nearest)>(magnet?.142:this.hot?.095:.066))return {};
   const drops=[...nearest.drops,...nearest.pending,i+1];
   const quest=this.challenge>=0?experiments[this.challenge].sequence:null;
   const useful=quest?fits(drops,quest[progress(this.challenge,this.history)],this.capacity):this.mode==='free'||nearest.ice||nearest.vine||this.targets.some((c,j)=>!this.done[j]&&fits(drops,c,this.capacity));
   return {v:nearest,perfect:dist(nearest)<.046,useful};
 }
 fire(i){
   if(this.reason||this.time<this.next[i]||!lanes[i])return false;
   const shot={...this.aim(i),lane:i,start:this.time,at:this.time+this.delay};
   if(shot.v)shot.v.pending.push(i+1);
   this.next[i]=this.time+(this.hot?.055:.115);
   this.shots.push(shot);this.shots.sort((a,b)=>a.at-b.at);return true;
 }
 lose(msg,x){
   this.combo=0;this.perfect=0;this.chain=0;this.errors++;
   if(!this.training&&this.mode!=='rush')this.lives--;
   this.signal('error',{msg,x});
   if(this.pal===1&&!this.spent&&this.lives===1){
     this.spent=true;this.lives++;this.signal('assist',{msg:'Poppy +1 heart',x});
   }
   if(this.lives===0)this.reason='lost';
 }
 flip(){
   this.reversed=!this.reversed;this.flipAt=this.time+7;
   this.signal('reverse');
 }
 hitMouse(m){
   const x=this.x(m);m.hit=this.time+.55;
   if(m.type===3){
     const v=this.vessels.find(v=>v.drops.length&&!v.pending.length&&!v.busy&&!this.targets.some((c,j)=>!this.done[j]&&fits(v.drops,c,this.capacity)));
     if(v)this.reset(v);
     this.lives=Math.min(3,this.lives+1);this.signal('notice',{msg:'Scientist rescue!',x});return;
   }
   if(this.pal===0&&!this.spent){
     this.spent=true;this.signal('assist',{msg:'Chip decoy!',x});return;
   }
   if(m.type===4){this.flip();this.combo=this.perfect=0;return}
   if(m.type===2){
     const v=this.vessels.find(v=>v.drops.length&&!v.busy&&!v.pending.length);
     if(v){v.drops.pop();v.color=mix(v.drops);this.combo=this.perfect=0;this.signal('error',{msg:'Stolen drop!',x});return}
   }
   this.lose(mouseNames[m.type]+'!',x);
 }
 reward(shot,v){
   this.combo++;this.peak=Math.max(this.peak,this.combo);
   const mult=shot.perfect?1+Math.min(this.perfect,4)*.25:1;
   const pts=((shot.perfect?100:60)*mult+Math.min(this.combo-1,8)*10)*(this.hot?2:1);
   this.score+=pts;
   if(++this.chargeProgress>=this.chargeNeed){this.chargeProgress=0;this.charge=Math.min(3,this.charge+1)}
   if(!this.hot){
     this.perfect=shot.perfect?this.perfect+1:0;
     if(this.perfect===5){
       this.fever=this.time+this.feverDuration;this.perfect=0;this.feverCount++;this.lives=Math.min(3,this.lives+1);this.signal('fever');
     }
   }
   this.signal('hit',{x:this.x(v),pts,mult,perfect:shot.perfect,lane:shot.lane,combo:this.combo});
 }
 finish(c,x,manual=true){
   if(this.mode!=='free'){
     const idx=this.targets.findIndex((color,j)=>!this.done[j]&&color===c);
     if(idx<0){this.lose('Wrong mix',x);return}
     this.done[idx]=true;
   }
   if(this.boss&&manual&&this.warning)this.resolveAttack(true);
   this.completed++;this.score+=this.hot?400:200;
   this.signal('complete',{x,c,manual});
   if(manual){
     this.chain=this.chain>0&&this.time-this.lastMix<=this.chainLimit?this.chain+1:1;
     this.maxChain=Math.max(this.maxChain,this.chain);
     if(this.chain>1){
       const bonus=50*Math.min(this.chain-1,5)*(this.hot?2:1);
       this.score+=bonus;
       this.signal('chain',{from:this.lastX,x,c,count:this.chain,bonus});
     }
     this.lastX=x;this.lastMix=this.time;
     this.history=[...this.history,c].slice(-3);
     experiments.forEach(({sequence},id)=>{
       if(progress(id,this.history)!==sequence.length)return;
       this.signal('discovery',{id,x,guided:this.challenge===id});
       this.reactionUntil=this.time+2.35;this.reaction=id;
       if(id===3)this.fever=this.time+this.feverDuration;
       if(this.challenge===id){this.challenge=-1;this.shots=[];this.vessels.forEach(v=>v.pending=[])}
     });
   }
   if(this.mode!=='free'&&this.done.every(Boolean)){
     if(this.infinite||(this.boss&&this.wave===1)){
       this.wave++;this.order();this.signal('wave');
     }else if(this.gauntlet){
       this.clears++;
       this.signal('rivalCleared',{count:this.clears});
       if(this.clears===rivals.length){this.reason='win';return}
       // One continuous run. Reset the arena only, retaining the belt position,
       // score, health, cooldowns, spent rescue, powers and streaks.
       this.world++;this.level+=10;this.wave=1;this.completed=0;
       this.skillIndex=0;this.reversed=false;
       this.order();
     }else this.reason='win';
   }
 }
 land(shot){
   const {v,mouse,lane}=shot;
   if(mouse&&!this.active('cheese'))return this.hitMouse(mouse);
   if(!v){this.combo=this.perfect=0;this.misses++;this.signal('miss',{x:lanes[lane]});return}
   v.pending.shift();
   if(v.vine){v.vine=false;v.leaf=true;this.signal('notice',{x:this.x(v),msg:'Vines cut! ×2'});return}
   if(v.ice){v.ice=false;this.signal('notice',{x:this.x(v),msg:'Thawed!'});return}
   v.changed=this.time;v.old=v.color;v.prevFill=v.drops.length;
   v.impulse=Math.max(-1,Math.min(1,(lanes[lane]-this.x(v))/.064));v.drops.push(lane+1);
   const matches=this.targets.filter((c,j)=>!this.done[j]&&fits(v.drops,c,this.capacity));
   if(v.leaf&&!v.pending.length&&v.drops.length<this.capacity&&matches.length&&matches.every(c=>fits([...v.drops,lane+1],c,this.capacity))){
     v.drops.push(lane+1);v.leaf=false;
   }
   v.color=mix(v.drops);
   const valid=this.mode==='free'||this.targets.some((c,j)=>!this.done[j]&&fits(v.drops,c,this.capacity));
   if(valid)this.reward(shot,v);
   else if(v.drops.length<this.capacity){
     this.combo=this.perfect=0;this.signal('notice',{x:this.x(v),msg:'Off recipe'});
   }
   if(v.drops.length===this.capacity){
     v.busy=this.time+.35;
     this.finish(v.color,this.x(v));
   }
 }
 use(key){
   if(!this.charge||!powers[key]||this.reason)return false;
   if(key==='rainbow'&&this.mode==='free')return false;
   this.charge--;
   if(key==='rainbow')this.finish(this.targets[this.done.indexOf(false)],.5,false);
   else if(key==='clean'){this.shots=[];this.vessels.forEach(v=>this.reset(v))}
   else this.effects[key]=this.time+({freeze:5,magnet:8,turbo:6,cheese:10})[key]+this.powerBonus;
   this.signal('power',{key});return true;
 }
 step(dt){
   if(this.reason)return;
   const elapsed=this.mode==='rush'?Math.min(this.rushLeft,dt):dt;
   const speed=this.speed;
   // Damped slosh driven by speed changes. Substeps keep large frame gaps stable.
   this.tiltRate+=Math.max(-.5,Math.min(.5,speed-(this.lastSpeed??speed)))*185;
   this.lastSpeed=speed;
   for(let remaining=Math.min(.5,elapsed);remaining>0;remaining-=1/100){
     const dt=Math.min(.01,remaining);
     this.tiltRate-=dt*(132*this.tilt+8*this.tiltRate);
     this.tilt+=dt*this.tiltRate;
   }
   this.offset=mod(this.offset+elapsed*speed,1.2);this.time+=elapsed;
   if(this.time-this.lastMix>this.chainLimit)this.chain=0;
   if(!this.boss&&this.world===3&&this.time>=this.flipAt)this.flip();
   if(this.boss&&!this.warning&&this.attackAt-this.time<=this.warningTime){
     this.warning=true;this.signal('warning',{move:this.nextMove});
   }
   for(const v of this.vessels){
     if(v.busy&&v.busy<=this.time)this.reset(v);
     // Rinse spoiled partial mixes offscreen so the belt never fills with dead ends.
     if(this.mode!=='free'&&!v.pending.length&&v.drops.length&&!v.busy&&
        (this.x(v)<-.07||this.x(v)>1.07)&&!this.targets.some((c,j)=>!this.done[j]&&fits(v.drops,c,this.capacity)))this.reset(v);
   }
   while(!this.reason&&this.shots.length&&this.shots[0].at<=this.time)this.land(this.shots.shift());
   if(this.boss&&!this.reason&&this.time>=this.attackAt)this.resolveAttack(false);
   if(this.mode==='rush'&&this.time>=60)this.reason='time';
 }
}
// Steam Express. The same ingredient table drives the display and the controls.
// Six deliveries per stop. Each stop samples a fresh shuffled batch.
const stops=['Windmill Vale','Glowcap Grove','Aurora Pass'];
function routeDeck(random=Math.random){
 const shuffle=cards=>{
   for(let i=cards.length-1;i>0;i--){
     const j=Math.floor(random()*(i+1));
     [cards[i],cards[j]]=[cards[j],cards[i]];
   }
   return cards;
 };
 return [1,2,3,...shuffle([4,5,6]),...shuffle([4,5,6,7,9,10]),...shuffle([8,11,12,7,9,0])];
}
class Railway{
 constructor(scenic=false,random=Math.random){
   this.scenic=scenic;this.deck=routeDeck(random);
   this.index=0;this.spent=[];this.pressure=100;this.score=0;this.streak=0;this.peak=0;
   this.boost=0;this.mistakes=0;this.time=0;this.distance=0;this.begun=false;
   this.end='';this.halted=false;this.gears=0;this.signal='';this.until=0;
 }
 get stop(){return Math.min(2,Math.floor(this.index/6))}
 get target(){return this.deck[this.index]}
 get ingredients(){return this.end?[]:recipes[this.target].split('').map(Number)}
 get speed(){return this.begun?(this.boost?190:64+this.pressure*.67+this.stop*11):0}
 tick(dt){
   if(this.halted||this.end||!this.begun||!(dt>0))return;
   this.distance+=this.speed*dt;this.time+=dt;
   if(!this.scenic){
     this.pressure=Math.max(0,this.pressure-[4,6,8][this.stop]*dt);
     if(!this.pressure)this.end='empty';
   }
 }
 tell(text){this.signal=text;this.until=this.time+1.1}
 press(n){
   if(this.halted||this.end||![1,2,3].includes(n))return 'ignore';
   this.begun=true;
   const slot=this.ingredients.findIndex((c,i)=>c===n&&!this.spent.includes(i));
   if(slot<0){
     this.streak=0;this.boost=0;this.mistakes++;
     if(!this.scenic)this.pressure=Math.max(0,this.pressure-12);
     if(!this.pressure)this.end='empty';
     this.tell(this.scenic?'Try another color':'−12 steam');
     return 'miss';
   }
   this.spent.push(slot);this.signal='';
   if(this.spent.length<this.ingredients.length)return 'drop';
   const bonus=this.boost>0;
   this.score+=(100+Math.min(5,this.streak)*20)*(bonus?2:1);
   this.streak++;this.peak=Math.max(this.streak,this.peak);
   if(bonus)this.boost--;
   if(this.streak%4===0)this.boost=3;
   this.spent=[];this.index++;
   const arrived=this.index%6===0;
   this.pressure=Math.min(100,this.pressure+(arrived?34:14));
   if(arrived){
     const reward=this.index/6+2;this.gears+=reward;
     this.tell('Station reached · +'+reward+' gears');
     if(this.index===this.deck.length)this.end='win';
   }
   return arrived?'station':'cargo';
 }
}
function bankRoute(save,t){
 // Advance the paid total before saving so pausing or retrying never duplicates a payout.
 const amount=t.gears-(t.paid||0);
 t.paid=t.gears;
 save.factory.gears+=amount;
 const key=t.scenic?'scenic':'express';
 save.best[key]=Math.max(save.best[key]||0,t.score);
 if(t.end==='win')save.railStars=Math.max(save.railStars||0, t.scenic?1:t.mistakes?2:3);
 return amount;
}
if(typeof module!=='undefined')module.exports={Railway,bankRoute,stops,Run,pals,prices,upgrades,buy,earned,wallet,dailyJobs,advanceJobs,missionState,rivals,levels,recipe,mix,lanes,labs,modes,powers,fits,dailyLevel,experiments,progress,chainWindow};
