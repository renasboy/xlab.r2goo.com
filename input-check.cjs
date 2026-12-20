// Feed simulated Android tap sequences through the listeners installed by each
// build. This covers input routing and game logic, not the browser hit tester.
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function node(){
 const listeners={};
 return {dataset:{},children:[],style:{},listeners,
   append(child){this.children.push(child)},setAttribute(){},focus(){},querySelector:node,
   closest(sel){return sel==='#dispensers button'&&this.dataset.lane!=null?this:null},
   addEventListener(type,fn,opts){listeners[type]={fn,opts}}};
}
function test(file){
 const board=createCanvas(1,1);
 let size={width:360,height:740,left:11,top:26};
 board.getBoundingClientRect=()=>size;
 const els={board},document={getElementById(id){return els[id]??=node()},createElement:node,querySelectorAll:()=>[],addEventListener(){}};
 const env={Path2D,document,window:{addEventListener(){}},devicePixelRatio:3,innerWidth:377,innerHeight:788,navigator:{userAgent:'Android Chrome'},setTimeout(){},requestAnimationFrame(){},setInterval(){}};
 vm.createContext(env);
 const read=source=>vm.runInContext(source,env);
 if(file)for(const s of fs.readFileSync(file,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))read(s[1]);
 else for(const s of ['engine','tycoon','rail','main'])read(fs.readFileSync('dist/'+s+'.js','utf8'));
 const game=els.game,buttons=els.dispensers.children;
 assert.equal(buttons.length,3);
 assert.equal(game.listeners.touchstart.opts.passive,false);
 const trigger=(type,target,extra={})=>{
   const e={target,type,cancelable:true,preventDefault(){this.used=true},...extra};
   game.listeners[type].fn(e);return e;
 };
 for(const [w,h] of [[320,568],[360,740],[393,852],[412,915],[740,360],[852,393],[915,412],[1280,720]]){
   size.width=w;size.height=h;
   read("start(1,'free');resize()");
   const center=read('dispY+.43*S'),lanes=read('lanes');
   const point=(i,target=buttons[i])=>({target,clientX:size.left+w*lanes[i],clientY:size.top+center});
   assert.equal(read('W'),w);assert.equal(read('H'),h);
   for(let i=0;i<3;i++){
     const x=lanes[i]*100,hit=buttons[i].style;
     assert(x>parseFloat(hit.left)&&x<parseFloat(hit.left)+parseFloat(hit.width));
     const strip=els.dispensers.style;
     assert(center>parseFloat(strip.top)*h/100&&center<(parseFloat(strip.top)+parseFloat(strip.height))*h/100);
     read("start(1,'free')");
     trigger('pointerdown',buttons[i],{...point(i),pointerType:'touch',button:-1});
     const e=trigger('touchstart',buttons[i],{changedTouches:[point(i)]});assert(e.used);
     assert.equal(read('run.shots.length'),1);assert.equal(read('run.shots[0].lane'),i);
     read('run.step(.16)'); // Beyond the game cooldown, delayed compatibility click.
     trigger('click',buttons[i],{...point(i),detail:1});assert.equal(read('run.shots.length'),1);
     trigger('pointerdown',buttons[i],{...point(i),pointerType:'touch',button:0});
     assert.equal(read('run.shots.length'),2);
     read("start(1,'free')");
     trigger('click',buttons[i],{...point(i),detail:1});assert.equal(read('run.shots[0].lane'),i);
     read("start(1,'free')");
     trigger('pointerdown',buttons[i],{...point(i),pointerType:'mouse',button:2});
     assert.equal(read('run.shots.length'),0);
     trigger('pointerdown',buttons[i],{...point(i),pointerType:'mouse',button:0});
     assert.equal(read('run.shots[0].lane'),i);
     read("start(1,'free')");
     trigger('click',buttons[i],{detail:0});assert.equal(read('run.shots[0].lane'),i);
   }
   read("start(1,'free')");
   trigger('touchstart',game,{changedTouches:[point(0,game),point(1,game),point(2,game)]});
   assert.equal(read('run.shots.map(s=>s.lane).join()'),'0,1,2');
   read("start(1,'free')");
   trigger('touchstart',game,{changedTouches:[{target:game,clientX:21,clientY:45}]});
   assert.equal(read('run.shots.length'),0);
   read('pause()');trigger('touchstart',buttons[0],{changedTouches:[point(0)]});
   assert.equal(read('run.shots.length'),0);read('home()');
   // Use real recipe resolution, including landings, for all three colors.
   for(let i=0;i<3;i++){
     read("start(1,'free')");
     for(let j=0;j<2;j++){
       read('for(let f=0;f<800&&!run.aim('+i+').v;f++)run.step(.01)');
       trigger('touchstart',buttons[i],{changedTouches:[point(i)]});
       read('run.step(.3)');
     }
     assert.equal(read('run.score>0'),true);
     assert.equal(read('run.misses'),0);
   }
 }
 console.log(file||'Modular game','passed all three drops at eight sizes.');
}
for(const f of process.argv.length>2?process.argv.slice(2):[null])test(f);
