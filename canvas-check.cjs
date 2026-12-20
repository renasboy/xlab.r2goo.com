const {createCanvas,Path2D,GlobalFonts,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm');
GlobalFonts.registerFromPath('dist/LilitaOne.ttf','Lilita');
const board=createCanvas(1,1);
function el(){return {dataset:{},style:{},children:[],append(a){this.children.push(a)},addEventListener(){},setAttribute(){},focus(){},querySelector(){return el()}}}
const els={board},document={getElementById(id){return els[id]??=el()},createElement:el,querySelectorAll:()=>[],addEventListener(){}};
const env={Path2D,document,window:{addEventListener(){}},devicePixelRatio:1,innerWidth:1280,innerHeight:720,navigator:{userAgent:''},setInterval(){},setTimeout(){},requestAnimationFrame(){}};
vm.createContext(env);
function run(code){return vm.runInContext(code,env)}
for(const f of ['engine.js','main.js'])run(fs.readFileSync('dist/'+f,'utf8'));
(async()=>{
const bg=await loadImage('dist/lab.webp');
for(const [w,h] of [[568,320],[667,375],[1280,720],[390,844],[844,390],[320,568],[768,1024],[1024,768],[360,740],[1920,1080]]){
 Object.assign(env,{innerWidth:w,innerHeight:h});
 run('start(20);run.time=1;run.offset=.08;run.step(.01);run.land({lane:1,v:run.vessels[3]});run.land({lane:2,v:run.vessels[3]});run.finish(4,.18);run.finish(5,.64);flush();run.step(.17);frame(10)');
 if(!run('mouth>nozzle'))throw Error('Overlap @'+w);
 let c=createCanvas(w,h),ctx=c.getContext('2d');const z=Math.max(w/bg.width,h/bg.height);ctx.drawImage(bg,(w-z*bg.width)/2,(h-z*bg.height)/2,z*bg.width,z*bg.height);ctx.drawImage(board,0,0);
 fs.writeFileSync('qa-'+w+'.png',c.toBuffer('image/png'));
 run(`pause();guide();home();notebook();
  for(let id=0;id<5;id++){
   entry(id);tryExperiment(id);if(run.challenge!==id)throw Error('Quest');
   for(const c of experiments[id].sequence)run.finish(c,.5);
   flush();if(!save.discoveries[id])throw Error('Save');frame(250);run.step(2.5);frame(500);
   if(dialog!=='entry')throw Error('Guided reveal');
   home();
  }
  worldMap();choose(0);collection();collection('styles');collection('badges');showModes();
  for(const mode of Object.keys(modes)){
   start(1,mode);powerMenu();dismiss();frame(100);frame(145);
   if(mode==="free"){
     $('targets').onclick();
     for(const c of [6,4,5])run.finish(c,.5);
     flush();if(!run.hot||!save.prism)throw Error('Secret');
   }
   if(mode==="rush"){run.step(60);frame(180);frame(680);if(dialog!=="result")throw Error("Rush")}
   home();
  }
  for(const auto of [true,false]){
   save.auto=auto;start(1);run.charge=3;for(let i=0;i<3;i++)run.use('rainbow');frame(100);frame(550);
   if(auto&&run.level!==2)throw Error('No advance');
   if(!auto&&dialog!=="result")throw Error('Win screen');
   home();
  }
  for(const l of [5,9,15,20,25,30,40,50]){
   start(l);save.kit=l%4;run.fever=8;run.combo=12;frame(200);run.use("cheese");frame(260);frame(330)
  }`);
}
console.log('10 canvas sizes and play/pause/help/win state transitions passed.');
})();
