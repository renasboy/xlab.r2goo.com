const {createCanvas,Path2D,GlobalFonts,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm');
GlobalFonts.registerFromPath('dist/LilitaOne.ttf','Lilita');
const board=createCanvas(1,1);
function el(){return {dataset:{},style:{},children:[],append(a){this.children.push(a)},addEventListener(){},setAttribute(){},focus(){},querySelector(){return el()}}}
const els={board,railCanvas:createCanvas(1,1),prism:createCanvas(1,1)},document={getElementById(id){return els[id]??=el()},createElement:el,querySelectorAll:()=>[],addEventListener(){}};
const env={Path2D,document,window:{addEventListener(){}},devicePixelRatio:1,innerWidth:1280,innerHeight:720,navigator:{userAgent:''},setInterval(){},setTimeout(){},requestAnimationFrame(){}};
vm.createContext(env);
function run(code){return vm.runInContext(code,env)}
for(const f of ['engine.js','tycoon.js','rail.js','main.js'])run(fs.readFileSync('dist/'+f,'utf8'));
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
run(`
function tap(a){$('panel').onclick({target:{closest(){return {dataset:{action:a}}}}})}
function check(value,msg){if(!value)throw Error(msg)}
home();save.open=7;save.stars={1:3,2:2,3:1};save.intro=false;
$('play').onclick();check(dialog==='story','Intro');
forwardStory();check(story.index===1,'Split');
forwardStory();check(story.index===2,'Final beat');
forwardStory();check(save.intro&&run.level===7,'Start after intro');
home();$('play').onclick();check(run.level===7&&!story,'Quick resume');
home();$('levels').onclick();check(dialog==='map','Map');
tap('story');check(story.kind==='replay','Replay');
for(let t=0;t<10500;t+=50)frame(t);
check(dialog==='map'&&!story,'Timed replay');
check(stationCount(0)===3&&shards()===0,'Old scores');
for(let i=0;i<5;i++){
 tap('station-'+i);check(page===i,'Station');const before=JSON.stringify(save);
 tap('practice-'+i);check(run.practice&&run.world===i,'Practice');
 run.step(2);frame(10);check($('duel').className==='danger','Warning');
 run.step(2);frame(40);pause();dismiss();
 for(let j=0;j<6;j++){
   run.reward({perfect:true,lane:0},run.vessels[0]);
   run.finish(run.targets[run.done.indexOf(false)],.5);
 }
 frame(110);frame(600);check(dialog==='result','Practice results');
 tap('returnLab');check(dialog==='map'&&before===JSON.stringify(save),'Practice changed save');
}
for(let i=0;i<5;i++){
 start((i+1)*10);
 for(let j=0;j<6;j++)run.finish(run.targets[run.done.indexOf(false)],.5);
 frame(100);frame(600);check(shards()===i+1&&dialog==='result','Shard');
 if(i<4){tap('next');check(run.level===(i+1)*10+1,'Continue');home()}
}
tap('ending');check(story.kind==='end','Ending');forwardStory();forwardStory();forwardStory();
check(dialog==='map'&&$('panel').innerHTML.includes('Prism restored'),'Full lab');
tap('world-3');check(dialog==='levels'&&page===3,'Levels');tap('map');check(page===3,'Map back');
home();save.intro=false;playAdventure();closePanel();check(!dialog&&run.level===50,'Skip');
home();playAdventure();run.lose('test',.5);run.lose('test',.5);run.lose('test',.5);frame(100);frame(600);
check(dialog==='result','Loss');tap('retry');check(run.lives===3,'Retry');home();
`);
console.log('Story, replay, skip, lab, saved game, practice isolation, shards and ending passed.');
run(`
home();
save.stars={1:3,2:2,3:1};save.open=4;save.ranks=[0,0,0];save.missionCheese=0;save.rushBest=0;save.pal=0;
$('squad').onclick();check(dialog==='hq'&&wallet(save)===6,'Legacy wallet');
tap('pick-3');tap('equip-3');check(save.pal===0,'Locked equip');
tap('pick-1');tap('equip-1');check(save.pal===1,'Equip');
tap('hq-gear');tap('buy-0');tap('buy-1');
check(save.ranks.join()==='1,0,0'&&wallet(save)===2&&save.pal===1,'Spend');
tap('hq-tasks');check($('panel').innerHTML.includes('<progress'),'Mission menu');
tap('hq-pals');tap('arena');check(dialog==='arena','Arena intro');
tap('gauntlet');check(run.gauntlet&&run.pal===1&&run.chainLimit===2.8,'Rush start');
const campaignBefore=JSON.stringify([save.stars,save.open,save.scores]);
for(let stage=0;stage<5;stage++){
 check(run.world===stage,'Wrong opponent');
 for(let i=0;i<6;i++)run.finish(run.targets[run.done.indexOf(false)],.5,false);
 flush();frame(100+stage*16);check(save.rushBest===stage+1,'Rush best');
}
frame(800);check(dialog==='result'&&run.reason==='win'&&run.clears===5,'Rush win');
check(wallet(save)===12,'Boss earnings');
tap('gauntlet');check(run.world===0&&run.lives===3,'Retry');
for(let i=0;i<6;i++)run.finish(run.targets[run.done.indexOf(false)],.5,false);
flush();check(wallet(save)===12,'Duplicate reward');
for(let i=0;i<4;i++)run.lose('test',.5);
frame(50);frame(600);check(run.reason==='lost'&&dialog==='result','Rush loss');
tap('returnHQ');check(!run&&dialog==='hq','Return');
check(campaignBefore===JSON.stringify([save.stars,save.open,save.scores]),'Rush changed Adventure');
closePanel();showModes();tap('arena');tap('gauntlet');pause();tap('retry');
check(run.gauntlet&&run.world===0,'Pause retry');
home();
`);
console.log('HQ menus, purchases, unlocks, Boss Rush wins, losses, restarts and reward isolation passed.');
const assert=require('node:assert/strict');
let stored=JSON.stringify({open:4,stars:{1:3,2:2,3:2},intro:true,scores:{1:980}});
const localStorage={getItem(key){assert.equal(key,'xlab-v2');return stored},setItem(key,v){assert.equal(key,'xlab-v2');stored=v}};
function reload(){
 const nodes={railCanvas:createCanvas(1,1),board:createCanvas(1,1)};
 const ctx=vm.createContext({...env,localStorage,document:{...document,getElementById(id){return nodes[id]??=el()}}});
 const invoke=src=>vm.runInContext(src,ctx);
 for(const f of ['engine.js','tycoon.js','rail.js','main.js'])invoke(fs.readFileSync('dist/'+f,'utf8'));
 return invoke;
}
let read=reload();
assert.equal(read('wallet(save)'),7);
read(`save.pal=1;buy(save,2);persist();playAdventure();pause();
 $('panel').onclick({target:{closest(){return {dataset:{action:'tasks'}}}}});
 if(dialog!=='tasks')throw Error('Pause missions');
 closePanel();if(dialog!=='pause')throw Error('Back to pause');
 dismiss();powerMenu();if(!$('panel').innerHTML.includes('6 seconds'))throw Error('Power duration');
 dismiss();run.reward({perfect:true,lane:0},run.vessels[0]);flush();home()`);
read=reload();
assert.equal(read('save.open===4&&save.pal===1&&wallet(save)===3&&save.ranks[2]===1&&save.scores[1]===980&&!!save.jobs'),true);
console.log('V2.3 local save migration, equipped companion and upgraded power persistence passed.');
// Exercise the same handlers on a restored save, including keyboard input.
read(`
function act(action){$('panel').onclick({target:{closest(){return {dataset:{action}}}}})}
function verifyLab(condition,msg){if(!condition)throw Error(msg)}
home();const oldCheese=wallet(save);
$('tycoon').onclick();verifyLab(dialog==='workshop','Title');
act('lab-build');act('lab-start');verifyLab(dialog==='rescue','Start pump');
for(let j=0;j<5;j++){
 for(let k=0;k<200&&!rescue.aligned;k++)trialFrame(.025);
 document.onkeydown({code:'Space',key:' ',preventDefault(){}});
}
verifyLab(dialog==='rescueResult'&&factory.gears===4,'Free rescue');
act('lab-next');verifyLab(selectedRig===1,'Next build');
act('lab-build');act('lab-start');
for(let j=0;j<5;j++)for(const c of rescue.needs.slice())act('lab-pad-'+c);
verifyLab(dialog==='rescueResult'&&factory.gears===8,'Mixer rescue');
act('lab-next');act('lab-build');act('lab-start');act('lab-again');
for(let j=0;j<3;j++){
 while(rescue.phase==='watch')trialFrame(.1);
 for(const c of rescue.sequence.slice())act('lab-pad-'+c);
}
verifyLab(dialog==='rescueResult'&&factory.gears===12&&residents(factory)===3,'Prism rescue');
act('lab-next');act('lab-move');act('lab-tab-decor');act('lab-side');act('lab-prop-2');act('lab-light');
act('lab-tab-staff');act('lab-train-0');verifyLab(factory.gears===2&&wallet(save)===oldCheese,'Wallet separation');
act('close');showModes();act('lab-open');act('lab-start');closePanel();verifyLab(!rescue&&dialog==='workshop','Exit');
closePanel();start(1,'free');
for(let i=0;i<4;i++)run.finish(2,.4);flush();verifyLab(factory.gears===4,'Production');
home();
`);
read=reload();
assert.equal(read("factory.gears===4&&factory.decor.join()==='0,2'&&factory.slots.join()==='1,0,2'&&factory.light===1&&factory.trained[0]&&residents(factory)===3"),true);
console.log('Tycoon UI, keyboard, three rescues, production and reload passed.');
read(`
function act(action){$('panel').onclick({target:{closest(){return {dataset:{action}}}}})}
function verifyLab(condition,msg){if(!condition)throw Error(msg)}
$('express').onclick();
verifyLab(dialog==='depot','Depot');
const gearsBefore=factory.gears,adventureBefore=save.open;
act('rail-go');frame(100);frame(140);verifyLab(!railRun.begun,'No early timer');
document.onkeydown({key:'1',preventDefault(){}});
act('rail-pause');frame(30000);verifyLab(railRun.time===0&&dialog==='railPause','Paused timer');
act('rail-resume');frame(31000);frame(31015);
verifyLab(railRun.time<.02,'Resume delta');
railFrame(100);
verifyLab(dialog==='railEnd'&&railRun.end==='empty','Pressure loss');
act('rail-retry');act('rail-2');
for(let j=0;j<18;j++){
 const list=railRun.ingredients;
 for(const n of list)act('rail-'+n);
}
verifyLab(dialog==='railEnd'&&factory.gears===gearsBefore+12&&save.railStars===2,'Express payout');
act('rail-open');act('rail-coat');verifyLab(save.coat===1,'Paint unlock');
act('rail-easy');act('rail-1');railFrame(1000);
for(let j=1;j<18;j++)for(const n of railRun.ingredients)act('rail-'+n);
verifyLab(save.open===adventureBefore&&save.railStars===2&&factory.gears===gearsBefore+24,'Separate modes');
act('rail-lab');verifyLab(dialog==='workshop'&&!railRun,'Lab return');closePanel();
showModes();act('rail-open');act('rail-go');closePanel();closePanel();
verifyLab(dialog==='rail'&&!railRun.halted,'Escape resume');
act('rail-pause');act('rail-home');verifyLab(!dialog&&!railRun,'Exit rail');
`);
read=reload();
assert.equal(read('save.coat===1&&save.railStars===2&&save.best.scenic>0&&save.best.express>0'),true);
console.log('Train UI, keyboard, pause, replay, reward persistence, paint and return paths passed.');
