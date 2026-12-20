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
const lanes=[.21,.5,.79];
class Run {
  constructor(level, slow=false) {
    this.level=level;
    const [cap,supply,speed,fall,targets,mice]=levels[level-1];
    this.capacity=cap;
    this.stock=[supply,supply,supply];
    this.speed=(speed/1136)*(slow?.65:1);
    this.delay=(165/fall);
    this.targets=targets;
    this.mice=mice===4?[.14,.42,.71,.86]:mice?[.14,.71]:[];
    this.vessels=[0,.29,.58].map((p,id)=>({p,id,drops:[],color:-1}));
    this.shots=[];this.time=0;this.next=[0,0,0];this.offset=0;
    this.score=0;this.misses=0;this.combo=0;this.done=[];this.reason='';
  }
  x(p,dt=0){return (p+this.offset+dt*this.speed)%1.2-.1}
  aim(lane,dt=this.delay){
    const dist=p=>Math.abs(this.x(p,dt)-lanes[lane]);
    const v=this.vessels.find(v=>dist(v.p)<.052 && v.drops.length<this.capacity);
    return v|| (this.mice.some(p=>dist(p)<.05)?'mouse':null);
  }
  fire(i){
    if(this.reason||!this.stock[i]||this.time<this.next[i])return false;
    this.stock[i]--;this.next[i]=this.time+.16;
    this.shots.push({lane:i,at:this.time+this.delay});
    return true;
  }
  step(dt,notify=()=>{}){
    if(this.reason)return;
    this.time+=dt;
    this.offset=((this.origin||0)+this.time*this.speed+1.2)%1.2;
    while(this.shots.length&&this.shots[0].at<=this.time){
      const {lane,at}=this.shots.shift();
      const v=this.aim(lane,at-this.time);
      if(v==='mouse'){this.reason='mouse';return}
      if(v){
        v.drops.push(lane+1);v.color=mix(v.drops);
        this.combo++;const points=100+25*Math.min(4,this.combo-1);
        this.score+=points;
        notify(lane,points,v);
      }else{this.combo=0;this.misses++;notify(lane,0)}
      this.check();
      if(this.reason)return;
    }
  }
  check(){
    const open=this.vessels.filter(v=>v.drops.length<this.capacity);
    const full=this.vessels.filter(v=>v.drops.length===this.capacity);
    this.done=this.targets.map(c=>{
      const i=full.findIndex(v=>v.color===c);
      return i<0?false:!!full.splice(i,1).length;
    });
    const needs=this.targets.filter((_,i)=>!this.done[i]).map(c=>recipe(c,this.capacity));
    if(!needs.length){this.reason='win';return}
    const left=this.stock.map((n,i)=>n+this.shots.filter(s=>s.lane===i).length);
    // Each outstanding recipe needs a different flask and shares the same supply.
    const feasible=(idx,options,stock)=>{
      if(idx===needs.length)return true;
      return options.some(v=>{
        const remaining=needs[idx].slice(),s=stock.slice();
        for(const d of v.drops){
          const k=remaining.indexOf(d);
          if(k<0)return false;
          remaining.splice(k,1);
        }
        for(const d of remaining)if(--s[d-1]<0)return false;
        return feasible(idx+1,options.filter(o=>o!==v),s);
      });
    };
    if(!feasible(0,open,left))
      this.reason=feasible(0,open,[99,99,99])?'empty':'mix';
  }
}
if(typeof module!=='undefined')module.exports={Run,levels,recipe,mix,lanes};
