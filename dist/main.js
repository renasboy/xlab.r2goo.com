'use strict';
const $=id=>document.getElementById(id);
const drawings={
  modes:'<path d="M8 3H16L21 6L24 19Q22 23 19 21L15 17H9L5 21Q2 23 0 19L3 6ZM6 8V10H4V12H6V14H8V12H10V10H8V8ZM15 9a1.5 1.5 0 1 0 .01 0M19 11a1.5 1.5 0 1 0 .01 0" fill-rule="evenodd"/>',
  trophy:'<path d="M5 2H19V4H23Q24 13 16 14Q13 15 13 19H18V22H6V19H11Q11 15 8 14Q0 13 1 4H5ZM5 6H3Q3 10 6 11ZM19 6L18 11Q21 10 21 6Z" fill-rule="evenodd"/>',
  bolt:'<path d="M14 0L2 14H10L8 24L22 9H14L17 0Z"/>',
  fast:'<path d="M1 3L12 12 1 21ZM12 3L23 12 12 21Z"/>',
  play:'<path d="M4 4Q4 0 8 2L22 10Q25 12 22 14L8 22Q4 24 4 20Z"/>',
  question:'<path fill-rule="evenodd" d="M12 0a12 12 0 1 1 0 24 12 12 0 1 1 0-24M6.5 9h3.8q0-2 2-2c2 0 2.3 2 .3 3.2q-2.6 1.4-2.6 4.5h3.7c0-2.3 4-2.9 4-6.2C17.7 2 6.5 2 6.5 9M12 16a2.1 2.1 0 1 0 .01 0"/>',
  grid:[1,14].map(x=>[1,14].map(y=>'<rect x="'+x+'" y="'+y+'" width="9" height="9" rx="2.5"/>').join('')).join(''),
  sound:'<path d="M2 8H6L12 3V21L6 16H2Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M16 8Q20 12 16 16M19 4Q27 12 19 20"/>',
  mute:'<path d="M2 8H6L12 3V21L6 16H2Z"/><path d="M16 9L22 15M22 9L16 15"/>',
  expand:'<path d="M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15"/>',
  shrink:'<path d="M3 9H9V3M15 3V9H21M3 15H9V21M15 21V15H21"/>',
  pause:'<rect x="4" y="2" width="6" height="20" rx="2"/><rect x="14" y="2" width="6" height="20" rx="2"/>',
  close:'<path d="M4 4L20 20M4 20L20 4"/>',
  lock:'<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 12V8a5 5 0 0 1 10 0v4"/>'
};
function icon(k){
 let s=drawings[k];
 if(['close','sound','mute','expand','shrink','lock'].includes(k))
   s=s.replace(/<path d="M(?!2 8)/g,'<path stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M');
 return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+s+'</svg>';
}
document.querySelectorAll('i').forEach(el=>el.innerHTML=icon(el.dataset.icon));
for(let j=0;j<24;j++){
 const p=document.createElement('span'),size=j<10?1+(j*7%5)*.8:1+j%3;
 p.className=j<10?'bubble':'spark';
 p.style.cssText='left:'+([3,37,8,2,35,49,94,5,45,87][j]??(j*31%97))+'%;top:'+(j*37%94+3)+'%;width:'+size+'vmin;height:'+size+'vmin;animation-delay:-'+j*.57+'s';
 $('magic').append(p);
}
let save={coat:0,railStars:0,factory:newLab(),pal:0,ranks:[0,0,0],rushBest:0,missionCheese:0,discoveries:{},bestChain:0,haptics:true,auto:true,found:{},best:{},kit:0,stamp:0,mixes:0,peak:0,fevers:0,played:{},scores:{},stars:{},open:1,music:true,fx:true,mute:false,slow:false};
try{Object.assign(save,JSON.parse(localStorage.getItem('xlab-v2')||'{}'))}catch{}
const persist=()=>{try{localStorage.setItem('xlab-v2',JSON.stringify(save))}catch{}};
let audio,beat=0,run=null,paused=false,dialog='',page=0,lastFocus;
function unlock(){
 if(!window.AudioContext)return;
 if(!audio)try{audio=new AudioContext()}catch{return}
 if(audio.state==='suspended')audio.resume().catch(()=>{});
}
function note(freq,dur=.15,vol=.09,delay=0,slide=1,type='sine',music=false){
 if(!audio||save.mute||(!music&&!save.fx)||document.hidden)return;
 const t=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(freq*slide,t+dur);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
 osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+dur+.02);
}
const musicRoots=[196,174.61,220,146.83,164.81];
const riffs=[[2,0,3,0,4,0,2.5,3],[2.5,3,0,4,3,0,2,0],[4,0,0,3,0,2,0,2.5],[1,2,3,0,1.5,3,2,0],[2,0,3,4,0,5,0,3]];
function music(){
 const active=run&&!paused&&save.music&&!save.mute&&!document.hidden;
 const ms=active?(run.hot?145:[250,225,290,202,268][run.world]):250;
 if(active){
   const j=beat++%32,base=musicRoots[run.world]*[1,.84,.667,.75][j>>3];
   const lead=riffs[run.world][j%8];
   if(!(j%4)||run.hot&&j%2===0)note(base,.48,.05,0,.995,'triangle',true);
   if(run.boss&&j%2===0)note(base*(j%4===0?.75:1.5),.16,.045,0,.5,'triangle',true);
   if(lead)note(base*lead,.3,.026,0,1,run.world===3?'triangle':'sine',true);
   if(run.hot)note(j%2?1240:110,.1,.036,0,.45,'triangle',true);
 }
 setTimeout(music,ms);
}
music();
document.addEventListener('pointerdown',unlock,{passive:true});
document.addEventListener('click',e=>{if(e.target.closest('button')){unlock();note(530,.085,.055,0,1.65)}},true);
function soundIcon(){
 $('sound').innerHTML='<i>'+icon(save.mute?'mute':'sound')+'</i>';
 $('sound').setAttribute('aria-label',save.mute?'Unmute sound':'Mute sound');
}
soundIcon();
$('sound').onclick=()=>{save.mute=!save.mute;persist();soundIcon();if(!save.mute)note(700)};
$('expand').hidden=!document.fullscreenEnabled||/; wv\)/.test(navigator.userAgent);
$('expand').onclick=async()=>{try{await(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}catch{$('expand').hidden=true}};
document.onfullscreenchange=()=>{
 $('expand').innerHTML='<i>'+icon(document.fullscreenElement?'shrink':'expand')+'</i>';
 $('expand').setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Fullscreen');
};
const total=()=>Object.values(save.scores).reduce((a,b)=>a+b,0);
const dot=c=>'<span class="swatch" role="img" aria-label="'+names[c]+'" style="--paint:'+paints[c]+'"></span>';
const btn=(a,t,cls='')=>'<button class="'+cls+'" data-action="'+a+'">'+t+'</button>';
function modal(type,title,html,close=true){
 if(!dialog)lastFocus=document.activeElement;
 $('panel').dataset.page=type;dialog=type;paused=true;turbo(false);
 $('overlay').hidden=false;$('app').inert=true;
 $('panel').innerHTML=(close?btn('close','<i>'+icon('close')+'</i>','round close'):'')+'<h1 id="heading">'+title+'</h1>'+html;
 const x=$('panel').querySelector('.close');if(x)x.setAttribute('aria-label','Close');
 $('panel').scrollTop=0;
 ($('panel').querySelector('.gold')||$('panel').querySelector('button:enabled')).focus({preventScroll:true});
}
function dismiss(){
 $('app').inert=false;$('overlay').hidden=true;dialog='';paused=false;
 if(lastFocus)lastFocus.focus({preventScroll:true});last=0;
}
function closePanel(){
 if(dialog==='depot'||dialog.startsWith('rail'))return clearRail();
 if(dialog==='rescue'||dialog==='rescueResult'){rescue=null;return labView()}
 if(dialog==='story')return exitStory();
 if(dialog==='result')return home();
 if(dialog==='entry'&&!run)return notebook();
 if((dialog==='guide'||dialog==='tasks')&&run)return pause();
 dismiss();
}
const dayKey=()=>new Date().toISOString().slice(0,10);
const descriptions=['Mix primary colors and dodge Rookie.','Leaf flasks double a useful ingredient.','Crack ice with an extra drop.','The belt reverses every 7 seconds.','Gravity changes how fast drops fall.'];
const cards=[
 ['adventure','★','50 levels across five labs'],
 ['arcade','∞','Endless waves · 3 hearts'],
 ['rush','60s','Score as much as you can'],
 ['zen','☼','Relaxed mixing · no losses'],
 ['daily','◆','A fresh puzzle at midnight UTC'],
 ['free','✦','Explore all 13 colors']
];
function tile(a,name,detail,mark='',lock=false){
 return '<button '+(lock?'disabled':'data-action="'+a+'"')+'>'+(mark?'<span class="mark">'+mark+'</span>':'')+name+'<small>'+detail+'</small></button>';
}
function showModes(){
 let s=cards.map(([id,name,desc])=>{
   const best=id==='adventure'?total():save.best[id==='daily'?dayKey():id];
   return tile('mode-'+id,modes[id],desc+(best?'<br>Best · '+best:''),name);
 }).join('');
 modal('modes','Game modes',railButton()+btn('lab-open',partArt(0)+'<span>Lab Tycoon<small>'+residents(factory)+' / 3 rescued</small></span><i>'+icon('play')+'</i>','arena labEntry')+rushCard()+'<div class="tiles">'+s+'</div>');
}
if(save.prism)save.discoveries[3]=true;
const position=id=>(id%3*50)+'% '+(Math.floor(id/3)*50)+'%';
const sticker=(id,cls='')=>'<span class="sticker '+cls+'" style="background-position:'+position(id)+'" aria-hidden="true"></span>';
function bookCount(){
 const count=experiments.filter((_,id)=>save.discoveries[id]).length;
 $('foundCount').textContent=count+'/5';
 return count;
}
function notebook(){
 const count=bookCount();
 const entries=experiments.map((e,id)=>{
   const known=save.discoveries[id];
   return btn('entry-'+id,sticker(4+id,known?'':'unseen')+'<span>'+(known?e.name:'Experiment '+(id+1))+'<small>'+e.sequence.map(c=>names[c]).join(' · ')+'</small></span><b class="badge">'+(known?'✓':'?')+'</b>','experiment'+(known?' known':''));
 }).join('');
 modal('secrets','Secret Experiment Book','<p class="note">Professor Pip’s discoveries · '+count+' of 5<br>Pick an experiment to try it in Free Lab.</p><div class="experiments">'+entries+'</div>');
}
function entry(id){
 const e=experiments[id],known=save.discoveries[id];
 const formula=e.sequence.map(c=>'<span>'+names[c]+'<span class="ingredients">'+recipes[c].split('').map(v=>dot(+v)).join(' + ')+'</span></span>').join('');
 modal('entry',known?e.name:'Experiment '+(id+1),sticker(id+4,'specimen'+(known?'':' unseen'))+'<p class="note">'+(known?e.note:'Make each color in its own flask. Finish them in this order to reveal what’s inside.')+'</p><div class="formula">'+formula+'</div>'+btn('try-'+id,known?'Mix again':'Try in Free Lab','gold')+btn('notebook','Back to book','backBook'));
}
function tryExperiment(id){
 start(1,'free');
 run.challenge=id;run.freeCapacity=recipes[experiments[id].sequence[0]].length;
 run.order();layoutKey='';flush();
}
function showExperiment(){
 const id=run.revealed;
 const e=experiments[id];
 run.revealed=null;
 const next=experiments.findIndex((_,i)=>!save.discoveries[i]);
 modal('entry',e.name,sticker(id+4,'specimen')+'<p class="note">'+e.note+'</p>'+btn(next>=0?'try-'+next:'notebook',next>=0?'Next experiment':'See all five','gold')+'<div class="actions">'+btn('resume','Keep mixing')+btn('notebook','Book')+'</div>');
}
function react(face,seconds){
 run.face=face;run.faceUntil=run.time+seconds;
}
function feedbackHUD(){
 if(!$('reward').hidden&&run.time>run.rewardUntil)$('reward').hidden=true;
 if(run.boss){
   const rival=rivals[run.world],p=$('pip');
   if(p.dataset.face!=='boss'+run.world){
     p.dataset.face='boss'+run.world;p.className='crew';p.style.backgroundPosition=portraitPos(run.world);p.setAttribute('aria-label',rival.name);
   }
   const count=6-run.completed;
   if($('health').dataset.left!==String(count)){
     $('health').dataset.left=count;
     $('health').innerHTML=Array.from({length:6},(_,i)=>'<i class="'+(i<count?'alive':'')+'"></i>').join('');
     $('health').setAttribute('aria-label',count+' mixes left');
   }
   const name=rival.name+' · '+run.wave+'/2';
   const msg=run.warning?rivals[run.nextMove].move+' '+Math.ceil(run.attackAt-run.time)+'s · Mix to block':
      run.time<run.surgeUntil?'Speed burst!':run.time<run.orbitUntil?'Long falls!':
      run.vessels.some(v=>v.vine)?'Cut vines with a drop':run.vessels.some(v=>v.ice)?'Thaw with a drop':
      run.active('cheese')?'Cheese '+Math.ceil(run.effects.cheese-run.time)+'s':run.active('freeze')?'Slow '+Math.ceil(run.effects.freeze-run.time)+'s':'Mix to hit';
   if($('rivalName').textContent!==name)$('rivalName').textContent=name;
   if($('attack').textContent!==msg)$('attack').textContent=msg;
   $('duel').className=run.warning?'danger':'';
 }else{
 const face=run.reaction===4&&run.reactionUntil>run.time?8:run.time<run.faceUntil?run.face:run.hot?3:0;
 if(face===0&&run.pal>=0){
   if($('pip').dataset.face!=='pal'+run.pal){
     $('pip').dataset.face='pal'+run.pal;$('pip').className='pal';$('pip').style.backgroundPosition=palPosition(run.pal);
     $('pip').setAttribute('aria-label',pals[run.pal].name);
   }
 }else if($('pip').dataset.face!==String(face)){
   $('pip').className='sticker';$('pip').setAttribute('aria-label','Professor Pip');
   $('pip').dataset.face=face;
   $('pip').style.backgroundPosition=position(face);
 }
 }
 $('chainMeter').hidden=run.chain===0;
 if(run.chain){
   const msg=run.chain>1?'Chain ×'+run.chain:'Chain ready';
   if($('chainText').textContent!==msg)$('chainText').textContent=msg;
   $('chainBar').style.transform='scaleX('+Math.max(0,1-(run.time-run.lastMix)/run.chainLimit)+')';
 }
 $('newFind').hidden=run.boss||!(run.reactionUntil>run.time);
 if(!$('newFind').hidden){
   $('mutation').style.backgroundPosition=position(run.reaction+4);
   $('findName').textContent=experiments[run.reaction].name;
   $('foundTitle').textContent=run.firstFind?'New discovery!':'Experiment complete!';
 }
}
function buzz(pattern){
 if(!save.haptics||!navigator.vibrate||document.hidden)return;
 try{navigator.vibrate(pattern)}catch{}
}
function plop(freq,strong){
 note(freq,.085,strong?.10:.055,0,2.1);
 note(freq*1.6,.105,.032,.036,1.42);
 if(strong)note(freq*3,.2,.032,.046,.83,'triangle');
}
bookCount();
$('secrets').onclick=notebook;

const portraitPos=i=>(i%3*50)+'% '+(i>2?100:0)+'%';
const portrait=i=>'<span aria-hidden="true" class="crew" style="background-position:'+portraitPos(i)+'"></span>';
const shards=()=>rivals.filter((_,i)=>save.stars[10*(i+1)]).length;
const stationCount=i=>Object.keys(save.stars).filter(n=>n>10*i&&n<=10*(i+1)).length;
function station(i,selected){
 const count=stationCount(i),won=save.stars[10*i+10],ink=rivals[i].color;
 const path=['M30 14V35A34 34 0 1 0 54 35V14Z','M31 14V39L8 85Q3 99 17 99H67Q81 99 76 85L53 39V14Z','M27 14V32L10 46V88L21 99H63L74 88V46L57 32V14Z','M29 14V35Q8 35 8 52V88Q8 99 23 99H61Q76 99 76 88V52Q76 35 55 35V14Z','M31 14V30L5 65L27 98H57L79 65L53 30V14Z'][i];
 const y=98-6.7*count;
 return `<button class="station" style="--liquid:${ink}" data-action="station-${i}" aria-pressed="${selected}" aria-label="${labs[i]}, ${count} of 10 levels complete">
 <svg viewBox="0 0 84 108" aria-hidden="true">
 <defs><clipPath id="glass${i}"><path d="${path}"/></clipPath></defs>
 <ellipse cx="42" cy="99" rx="33" ry="6" fill="#1e053c99"/>
 <path d="${path}" stroke="#160531" stroke-width="8" fill="#365eb6a6"/>
 <g clip-path="url(#glass${i})">
 ${count?`<rect x="1" y="${y}" width="82" height="85" fill="${ink}"/>
 <ellipse cx="42" cy="${y}" rx="39" ry="4" fill="white" opacity=".55"/>
 <circle class="fizz" cx="30" cy="90" r="4" fill="white"/>
 <circle class="fizz" cx="52" cy="85" r="2" fill="white" style="animation-delay:-.7s"/>`:''}
 <path d="M66 40L64 80Q57 93 23 93" stroke-width="11" fill="none" stroke="#390c634d"/>
 <path d="M22 51L19 64M19 74V75" stroke="#fffd" stroke-linecap="round" stroke-width="5"/>
 </g>
 <path d="${path}" fill="none" stroke="#bceaff" stroke-width="3"/>
 <rect x="22" y="7" width="40" height="11" rx="5" stroke="#180834" stroke-width="3" fill="#a2c6ee"/>
 <path d="M27 11H56" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
 ${won?`<path d="M42 37L57 59L42 82L27 59Z" fill="${ink}" stroke="#fff" stroke-width="3"/><path d="M42 37V59H27ZM57 59H42V82Z" fill="white" opacity=".75"/>`:''}
 </svg><span>${won?'★ ':''}${count}/10</span></button>`;
}
const palPosition=i=>(i%2*100)+'% '+(Math.floor(i/2)*100)+'%';
const palArt=i=>'<span class="pal" style="background-position:'+palPosition(i)+'" aria-hidden="true"></span>';
const wedge='<svg class="cheddar" viewBox="0 0 42 38" aria-hidden="true"><path d="M3 19L27 3Q37 6 39 15V31L3 35Z" fill="#ffb414" stroke="#572039" stroke-width="3" stroke-linejoin="round"/><path d="M3 19L27 3Q37 6 39 15Z" fill="#fff078" stroke="#743324" stroke-width="2"/><g fill="#e97312"><circle cx="12" cy="27" r="3"/><circle cx="30" cy="24" r="5"/><ellipse cx="25" cy="12" rx="4" ry="2"/></g></svg>';
function updateHQ(){
 $('squad').innerHTML=palArt(save.pal)+'<span>HQ</span><b>'+wedge+wallet(save)+'</b>';
 $('squad').setAttribute('aria-label','Mouse HQ, '+wallet(save)+' cheese. Companions, missions and upgrades.');
}
function rushCard(){
 return btn('arena','<span class="lineup">'+rivals.map((_,i)=>portrait(i)).join('')+'</span><span>Boss Rush<small>'+save.rushBest+' / 5 best</small></span><i>'+icon('play')+'</i>','arena');
}
function jobList(){
   const day=dayKey(),{counts}=missionState(save,day);
   return '<div class="jobs">'+dailyJobs(day).map(({title,goal,reward},i)=>
     '<div><div><b>'+title+'</b><small>'+counts[i]+' / '+goal+'</small><progress max="'+goal+'" value="'+counts[i]+'"></progress></div><strong>'+(counts[i]===goal?'✓ ':'' )+'+'+reward+wedge+'</strong></div>').join('')+'</div>';
}
function squad(tab='pals',id=save.pal){
 const tabs=[['pals','Mice'],['tasks','Missions'],['gear','Upgrades']].map(([key,title])=>btn('hq-'+key,title,tab===key?'chosen':'')).join('');
 const funds='<div class="funds">'+wedge+wallet(save)+' cheese <small>· '+earned(save)+' earned</small></div>';
 let content='';
 if(tab==='pals'){
   const friends=pals.map((p,i)=>btn('pick-'+i,palArt(i)+'<span>'+p.name+'</span>'+(i===save.pal?'<b>✓</b>':p.need>earned(save)?'<b><i>'+icon('lock')+'</i></b>':''),'pick'+(id===i?' selected':'')+(p.need>earned(save)?' locked':''))).join('');
   const p=pals[id],need=p.need-earned(save);
   const action=need>0?btn('hq-tasks','Earn '+need+' more','earn'):save.pal===id?'<strong class="equipped">✓ Equipped</strong>':btn('equip-'+id,'Equip '+p.name,'equip');
   content='<div class="friends">'+friends+'</div><div class="ability"><div><h2>'+p.ability+'</h2><span>'+p.info+'</span></div>'+action+'</div>'+rushCard();
 }else if(tab==='tasks'){
   content=jobList()+'<p>Rewards are automatic. Play conveyor levels outside practice. New missions at midnight UTC.</p>'+btn('play','Play Adventure','gold');
 }else{
   content='<div class="jobs gear">'+upgrades.map(([name,detail,unit,step],i)=>{
     const rank=save.ranks[i],price=prices[rank],value=Math.round(step*(rank+(price?1:0))*10)/10;
     const action=!price?'<strong>Max ✓</strong>':'<button data-action="buy-'+i+'" '+(price>wallet(save)?'disabled':'')+' aria-label="Upgrade '+name+' for '+price+' cheese">'+price+wedge+'</button>';
     return '<div><div><b>'+name+' <em>'+rank+'/2</em></b><small>'+detail+' · '+(price?'Next ':'')+'+'+value+unit+'</small></div>'+action+'</div>';
   }).join('')+'</div><p>Each new Adventure star earns one cheese. Beat a new boss in Boss Rush for two. Spending keeps every mouse unlocked.</p>';
 }
 modal('hq','Mouse HQ',funds+'<div class="hqTabs">'+tabs+'</div>'+content+'<small class="fineprint">Companions and upgrades apply to Adventure and Boss Rush.</small>');
}
function arena(){
 const best=save.best.gauntlet||0;
 modal('arena','Boss Rush','<div class="lineup">'+rivals.map((_,i)=>portrait(i)).join('')+'</div><p>Five bosses in a row. Carry your hearts, streak and powers from Dash to Professor X. Finish a flask during a warning to block.</p><div class="partner">'+palArt(save.pal)+'<div>'+pals[save.pal].name+' · '+pals[save.pal].ability+'<small>'+pals[save.pal].info+'</small></div></div><p>Best · '+save.rushBest+'/5 bosses · '+best.toLocaleString()+' pts</p>'+btn('gauntlet','Start Boss Rush','gold')+btn('hq-pals','Mouse HQ','backBook'));
}
function rushResult(win){
 const head=win?'Clean sweep!':rivals[run.world].name+' stopped you';
 const faces='<div class="lineup">'+rivals.map((_,i)=>'<span class="'+(i<run.clears?'beaten':'remaining')+'">'+portrait(i)+'</span>').join('')+'</div>';
 modal('result',head,faces+'<p>'+run.clears+' / 5 bosses · '+run.blocked+' attacks blocked<br>'+run.score.toLocaleString()+' pts · Best '+save.best.gauntlet.toLocaleString()+'</p><small>'+pals[run.pal].name+' · '+run.peak+' best combo · '+wallet(save)+' cheese</small>'+btn('gauntlet','Try again','gold')+'<div class="actions">'+btn('returnHQ','Mouse HQ')+btn('home','Home')+'</div>',false);
}
function pingHQ(msg){
 $('reward').textContent=msg;$('reward').hidden=false;
 run.rewardUntil=run.time+1.65;
 [523,784,1047].forEach((f,i)=>note(f,.32,.045,i*.08));
}
function unlockNotice(before){
 const newPal=pals.filter(p=>p.need>before&&p.need<=earned(save)).pop();
 if(newPal)pingHQ(newPal.name+' joined Mouse HQ!');
}
updateHQ();
$('squad').onclick=()=>squad();

// Laboratory Tycoon
const factory=save.factory;
const partArt=(i,extra='')=>'<span class="part '+extra+'" aria-hidden="true" style="background-position:'+position(i)+'"></span>';
const gearText=n=>'<span class="cogs">'+n+' <span aria-hidden="true">⚙</span><span class="srOnly"> gears</span></span>';
let selectedRig=0,workTab='build',shelf=0,rescue=null;
function rigName(i){return machines[i].name}
function labView(){
 const f=factory;
 const bench=f.slots.map((id,i)=>{
   const m=machines[id],ready=f.built[id];
   return '<button class="rig'+(ready?'':' plan')+(selectedRig===id&&workTab==='build'?' current':'')+'" aria-label="'+m.name+(ready?'':' blueprint')+'" aria-pressed="'+(selectedRig===id&&workTab==='build')+'" data-action="lab-rig-'+id+'">'+partArt(id)+(f.wins[id]?partArt(6+id,'worker'):'')+'<b>'+(ready?m.name:'+ Build')+'</b></button>';
 }).join('');
 const decor=f.decor.map((id,i)=>'<button data-action="lab-shelf-'+i+'" aria-label="Decorate '+(i?'right':'left')+' shelf" class="shelf side'+i+(workTab==='decor'&&shelf===i?' current':'')+'">'+(id<0?'+':partArt(id+3))+'</button>').join('');
 const ready=f.built[selectedRig],m=machines[selectedRig];
 const tabs=[['build','Machines'],['decor','Decorate'],['staff','Team '+residents(f)+'/3']].map(([key,title])=>btn('lab-tab-'+key,title,key===workTab?'chosen':'')).join('');
 let body='';
 if(workTab==='build'){
   const rescued=f.wins[selectedRig]>0;
   const call=ready?btn('lab-start',rescued?'Run again':'Rescue '+m.mouse,'gold'):f.gears>=m.cost?btn('lab-build',m.cost?'Build · '+gearText(m.cost):'Build free','gold'):'<strong>Need '+gearText(m.cost-f.gears)+'</strong>';
   const hint=ready?(rescued?'Best '+f.best[selectedRig]+' · Earn '+(f.trained[selectedRig]?5:3)+' gears per win':m.help):'Build to rescue '+m.mouse+'. '+(m.cost>f.gears?'Win another machine game or mix four flasks to earn gears.':m.help);
   body='<div class="buildRow">'+partArt(6+selectedRig)+'<div><h2>'+m.name+'</h2><small>'+hint+'</small></div>'+call+'</div><div class="workFoot">'+btn('lab-move','Move right →')+'<small>'+f.progress+'/4 flasks · +'+production(f)+' gears</small></div>';
 }else if(workTab==='decor'){
   const items=ornaments.map((name,i)=>{
     const owned=f.owns[i];
     const label=owned?(f.decor[shelf]===i?'Remove':'Place'):'Buy · '+gearText(decorCost[i]);
     return '<button data-action="lab-prop-'+i+'" '+(!owned&&f.gears<decorCost[i]?'disabled':'')+'>'+partArt(i+3)+'<span>'+name+'<small>'+label+'</small></span></button>';
   }).join('');
   body='<div class="propList">'+items+'</div><div class="workFoot">'+btn('lab-side',shelf?'Right shelf ⇄':'Left shelf ⇄')+btn('lab-light','Light · '+['Moon','Mint','Rose'][f.light])+'</div>';
 }else{
   body='<div class="staffList">'+machines.map(({mouse,name},i)=>{
     const action=!f.wins[i]?btn('lab-rig-'+i,'Find'):f.trained[i]?'<strong>★ Trained</strong>':'<button data-action="lab-train-'+i+'" '+(f.gears<5?'disabled':'')+'>Train '+gearText(5)+'</button>';
     return '<div>'+partArt(6+i,f.wins[i]?'':'unfound')+'<span>'+mouse+'<small>'+name+'</small></span>'+action+'</div>';
   }).join('')+'</div><small class="fineprint">Each trained mouse adds 1 gear per four hand-mixed flasks and 2 per win on their machine.</small>';
 }
 const stage='<div class="shopScene light'+f.light+'">'+decor+'<div class="rigs">'+bench+'</div></div>';
 modal('workshop','Lab Tycoon','<div class="ledger">'+gearText(f.gears)+'<span>'+residents(f)+' / 3 rescued</span></div>'+stage+'<div class="hqTabs">'+tabs+'</div>'+body);
}
function openLab(){
 workTab='build';
 selectedRig=machines.findIndex((m,i)=>!factory.wins[i]&&(factory.built[i]||m.cost<=factory.gears));
 if(selectedRig<0)selectedRig=0;
 labView();
}
function labAction(a){
 const [,key,value]=a.split('-'),id=Number(value),f=factory;
 if(key==='open')return openLab();
 if(key==='start')return beginRescue();
 if(key==='pad')return rescuePress(id);
 if(key==='again'&&rescue){rescue.error=false;rescue.replay();return paintTrial()}
 if(key==='back'){rescue=null;return labView()}
 if(key==='next')return openLab();
 if(key==='rig'){selectedRig=id;workTab='build'}
 if(key==='tab')workTab=value;
 if(key==='move')relocate(f,selectedRig,(f.slots.indexOf(selectedRig)+1)%3);
 if(key==='shelf'){shelf=id;workTab='decor'}
 if(key==='side')shelf=1-shelf;
 if(key==='light')f.light=(f.light+1)%3;
 if(key==='prop'){
   if(!f.owns[id]&&!purchase(f,'decor',id))return;
   if(f.decor[1-shelf]===id)f.decor[1-shelf]=-1;
   f.decor[shelf]=f.decor[shelf]===id?-1:id;
 }
 if(key==='build'||key==='train'){
   if(!purchase(f,key==='build'?'machine':'train',key==='build'?selectedRig:id))return;
   [330,494,660,988].forEach((freq,i)=>note(freq,.35,.078,.073*i,1.05,'triangle'));buzz([15,40,25]);
 }else plop(370+f.light*60,false);
 persist();labView();
}
function beginRescue(){
 if(!factory.built[selectedRig])return;
 rescue=new Rescue(selectedRig);
 const t=rescue,m=machines[t.id];
 const controls=t.id===0?btn('lab-pad-1','Pump!','gold pumpKey'):[1,2,3].map(i=>'<button id="pad'+i+'" class="colorKey" style="--key:'+paints[i]+'" data-action="lab-pad-'+i+'">'+dot(i)+'<span>'+names[i]+'</span></button>').join('');
 const dial=t.id===0?'<div class="pumpTrack"><div id="zone"></div><div id="needle"></div></div>':'<div id="pattern"></div>';
 const title=factory.wins[t.id]?m.name:'Rescue '+m.mouse;
 const demo='<div class="trialTop">'+partArt(t.id)+'<div><b>'+m.name+'</b><small>'+m.help+'</small></div></div>';
 const consoleUI='<div class="instrument"><div id="trialStats"></div>'+dial+'<div id="feedback" aria-live="polite"></div></div>';
 modal('rescue',title,demo+consoleUI+'<div class="pads">'+controls+'</div><div class="workFoot">'+btn('lab-back','My lab')+(t.id===2?btn('lab-again','Replay notes'):'<small>'+(t.id===0?'Space or tap':'Keys 1 · 2 · 3')+'</small>')+'</div>');
 paintTrial();
}
function trialFrame(dt){
 if(document.hidden)return;
 const t=rescue,phase=t.phase,lit=t.lit;
 t.tick(Math.min(.1,dt));
 if(t.id===0)paintNeedle();
 if(t.phase!==phase||t.lit!==lit)paintTrial();
}
function paintNeedle(){
 const t=rescue;
 $('needle').style.left=(100*t.needle)+'%';
 $('needle').className=t.aligned?'aligned':'';
}
function paintTrial(){
 const t=rescue;if(!t)return;
 $('trialStats').innerHTML='<span aria-label="'+t.lives+' hearts">'+'♥'.repeat(t.lives)+'</span><span>'+t.round+' / '+t.goal+'</span><span>'+t.score+' pts</span>';
 let hint=t.error?'Try again':t.note||'';
 if(t.id===0){
   $('zone').style.cssText='left:'+100*(t.center-t.width)+'%;width:'+200*t.width+'%';
   paintNeedle();hint=hint||'Aim for gold';
 }else if(t.id===1){
   const next=t.needs.find(n=>!t.input.includes(n));
   $('pattern').innerHTML='<b>'+dot(t.target)+' '+names[t.target]+'</b><span> = </span>'+t.needs.map(n=>'<span class="'+(t.input.includes(n)?'used':'')+'">'+dot(n)+' '+names[n]+'</span>').join(' + ');
   hint=t.input.length?'Add '+names[next]:hint||'Mix the pair';
 }else{
   const watching=t.phase==='watch';
   $('pattern').innerHTML=t.sequence.map((c,i)=>{
     const active=watching&&t.beat===i&&t.lit;
     return '<span class="echoNote">'+(active||i<t.input.length?dot(c):'·')+'</span>';
   }).join('');
   for(let i=1;i<=3;i++)$('pad'+i).className='colorKey'+(t.lit===i?' signal':'');
   if(t.lit)note([0,392,494,659][t.lit],.37,.11);
   hint=watching?(t.error?'Listen again':'Watch')+(t.lit?' · '+names[t.lit]:' …'):'Your turn · '+t.input.length+'/'+t.sequence.length;
 }
 $('feedback').textContent=hint;
 $('feedback').className=t.error?'oops':'';
}
function rescuePress(i){
 const t=rescue;if(!t)return;
 const prior=t.precision;
 const state=t.press(i);
 if(state==='ignore')return;
 t.error=state==='miss';t.note=t.precision>prior?'Bullseye! +50':state==='round'?'Good hit!':'';
 if(t.error){note(208,.27,.12,0,.4,'triangle');buzz(35)}
 else{plop([0,262,330,440][i],state!=='part');buzz(11)}
 if(!t.done){paintTrial();return}
 const first=!factory.wins[t.id],m=machines[t.id],pay=settle(factory,t);
 rescue=null;
 if(pay){
   persist();[392,494,587,784,988].forEach((f,j)=>note(f,.45,.085,j*.08));
 }
 const title=pay?(first?m.mouse+' rescued!':'Batch complete!'):'Try again!';
 const text=pay?('+'+pay+' gears · '+t.score+' points'+(t.precision?' · '+t.precision+' bullseyes':'')+'<br>'+(first&&residents(factory)===3?'All three mice are home!':residents(factory)+' / 3 rescued · '+factory.gears+' gears saved')):t.round+' / '+t.goal+' complete. '+m.help;
 modal('rescueResult',title,'<div class="arrival">'+partArt(pay?6+t.id:t.id)+'</div><p>'+text+'</p>'+btn(pay?'lab-next':'lab-start',pay?'Back to lab':'Retry','gold')+btn(pay?'lab-start':'lab-back',pay?'Play again':'Back to lab','backBook'));
}
$('tycoon').onclick=openLab;
$('express').innerHTML=railMark+'<span>Steam<br>Express</span>';
$('express').onclick=depot;

function worldMap(i=Math.floor((save.open-1)/10)){
 page=i;
 const n=shards(),r=rivals[i],l=(i+1)*10;
 const ready=save.open>i*10;
 const status=n===5?'Prism restored!':n+' / 5 shards';
 const stage='<div class="bench"><div class="sky">'+(n===5?portrait(5):sticker(0))+'<div class="prismCount">'+status+'<small>Pick a flask</small></div></div><div class="stations">'+labs.map((_,j)=>station(j,j===i)).join('')+'</div></div>';
 const preview='<div class="rivalCard">'+portrait(i)+'<div><small>'+labs[i]+' · '+(ready?'Levels '+(l-9)+'–'+l:'Unlock at level '+(l-9))+'</small><h2>'+r.name+' <em>· '+r.move+'</em></h2><span>'+r.tip+'</span></div></div>';
 modal('map','Pip’s Lab',stage+preview+'<div class="launch">'+btn('world-'+i,'Levels '+(l-9)+'–'+l,ready?'gold':'')+btn('practice-'+i,'Practice boss',ready?'':'gold')+'</div><div class="labFoot">'+btn('story','Replay intro')+(n===5?btn('ending','See ending'):'<small>Beat each boss to win a shard.</small>')+'</div>');

}
let story=null;
function playAdventure(){
 if(save.intro)return start(save.open);
 showStory('first');
}
function showStory(kind){
 const end=kind==='end';
 const captions=end?[
   'Five shards, five labs. One last experiment…',
   'Click! The rainbow prism is whole again.',
   '“I’ll get the cheese!” says Pip. “Even for Professor X.”'
 ]:[
   'Professor Pip made a prism that could mix every color.',
   'Professor X cracked it into five pieces!',
   'Each rival took a shard. Help Pip win them back!'
 ];
 modal('story',end?'The last experiment':'Professor Pip’s Adventure',
  '<div class="film"><canvas id="prism" aria-hidden="true"></canvas><div class="cast">'+rivals.map((_,i)=>portrait(i)).join('')+'</div></div><div class="dialogue">'+sticker(end?3:0)+'<span aria-live="polite" id="caption">'+captions[0]+'</span></div><div class="storyActions">'+btn('skip',kind==='first'?'Skip intro':'Back to lab')+btn('forward','Next','gold')+'</div>',false);
 story={kind,captions,clock:0,stamp:null,index:-1};
 storyFrame(0);
}
function exitStory(){
 const first=story.kind==='first';story=null;
 if(first){save.intro=true;persist();start(save.open)}else worldMap(page);
}
function forwardStory(){
 if(story.index===2)return exitStory();
 story.clock=(story.index+1)*3.3;story.stamp=null;storyFrame(0);
}
function storyFrame(now){
 const s=story,end=s.kind==='end';
 if(!document.hidden&&s.stamp)s.clock+=Math.min(.15,(now-s.stamp)/1000);
 s.stamp=now;
 if(s.clock>=9.9)return exitStory();
 const index=Math.min(2,Math.floor(s.clock/3.3));
 if(index!==s.index){
   s.index=index;$('caption').textContent=s.captions[index];
   $('panel').querySelector('[data-action="forward"]').textContent=index===2?(s.kind==='first'?'Play':'Finish'):'Next';
   $('panel').querySelector('.cast').style.opacity=(end?index===0:index===2)?1:0;
   const face=$('panel').querySelector('.dialogue span');
   face.className=index===1&&!end?'crew':'sticker';
   face.style.backgroundPosition=index===1&&!end?portraitPos(4):position(end?3:index===2?1:0);
   const chord=(end?[392,494,659]:[523,220,440])[index];
   [1,1.25,1.5,2].forEach((ratio,i)=>note(chord*ratio,.55,.055,.09*i,index===1&&!end?.52:1,'triangle'));
 }
 // Triangular facets separate along ballistic arcs, then settle above the five rivals.
 const canvas=$('prism'),c=canvas.getContext('2d');
 const w=canvas.clientWidth||600,h=canvas.clientHeight||280,d=Math.min(devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
 }
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
 const clock=reduced?index*3.3+2.7:s.clock;
 const split=end?Math.max(0,1-clock/3.2):Math.min(1,Math.max(0,(clock-3.3)/2.65));
 const u=split*split*(3-2*split),r=Math.min(w*.26,h*.39);
 const cy=h*.46+(reduced?0:4*Math.sin(clock*2.7));
 const glow=c.createRadialGradient(w/2,cy,0,w/2,cy,r*1.6);
 glow.addColorStop(0,'#fffde3');glow.addColorStop(.4,'#67faff80');glow.addColorStop(1,'#845ffe00');
 c.globalAlpha=1-u;c.fillStyle=glow;c.fillRect(0,0,w,h);c.globalAlpha=1;
 const tri=(a,b,g,fill)=>{
   c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...g);c.closePath();
   c.fillStyle=fill;c.fill();c.strokeStyle='#ffffffdf';c.lineWidth=.016;c.stroke();
 };
 for(let i=0;i<5;i++){
   const k=i-2,dx=w/2+k*w*.19*u;
   const dy=cy+(h*.29-cy)*u-(.35+.06*Math.abs(k))*h*split*(1-split);
   const scale=r*(1-u)+Math.min(w*.055,h*.125)*u;
   c.save();c.translate(dx,dy);c.scale(scale,scale);c.rotate(k*2*Math.PI*split);
   const center=.4*k*(1-u),wide=.2+.6*u;
   const a=[center-wide,-.16],b=[center+wide,-.16],p=[0,.94],q=[center*.69,-.74];
   c.lineWidth=.014;c.shadowColor=rivals[i].color;c.shadowBlur=10;
   tri(a,b,p,rivals[i].color);tri(a,b,q,rivals[i].color);
   c.shadowBlur=0;tri(a,[center,-.16],p,'#35188150');tri(a,[center,-.16],q,'#ffffff8a');
   if(i<4&&u<.07)tri(b,q,[center*.69+.276,-.74],'#edfeffbf');
   c.restore();
 }
 if(!reduced)for(let j=0;j<26;j++){
   const a=j*2.41,phase=(clock*.5+j*.29)%1;
   c.fillStyle='#fffbcc';c.globalAlpha=Math.sin(phase*Math.PI)*.88;
   c.beginPath();c.arc(w*(.5+.47*Math.cos(a)),h*(1-phase),1+j%3,0,2*Math.PI);c.fill();
 }
 c.globalAlpha=1;
}
function choose(n){
 page=Math.max(0,Math.min(4,n));
 let s='';
 for(let l=page*10+1;l<=page*10+10;l++){
   s+=l<=save.open?btn('l'+l,l+(save.stars[l]?'<small>'+'★'.repeat(save.stars[l])+'</small>':l%10===0?'<small>Boss</small>':''),l===save.open&&!save.stars[l]?'gold':''):'<button disabled aria-label="Level '+l+' locked">'+l+'<small>'+(l%10===0?'Boss':'Locked')+'</small></button>';
 }
 modal('levels','Adventure','<small>Best total · '+total().toLocaleString()+' points</small><div class="scene" data-world="'+page+'"><h2>'+labs[page]+'</h2><small>'+descriptions[page]+'</small></div><div class="grid">'+s+'</div><div class="pager"><button data-action="prev" '+(!page?'disabled':'')+'>Back</button>'+btn('map','Pip’s Lab')+'<button data-action="more" '+(page===4?'disabled':'')+'>Next</button></div>');
}
function guide(){
 modal('guide','How to play','<p>Tap the colored dispensers as the flasks roll by. A bright mint line means a useful catch. A gold ring marks perfect timing.</p><div class="example">'+dot(2)+' + '+dot(3)+' = '+dot(4)+'</div><p>Match the dots in any order in one flask. A miss breaks your streak. Wrong mixes and most mice cost a heart. Blue goggles on a green mouse mean help!</p><p>Finish flasks within '+(run?.chainLimit||2.4).toFixed(1)+' seconds to chain them. Perfect catches build up to double points. Five trigger '+(run?.feverDuration||8)+' seconds of Fever. Every '+(run?.chargeNeed||4)+' useful drops earn a power. Hold the fast-forward button to speed up.</p><small>Use 1, 2, 3 or arrow keys · Space for speed · E for powers · P to pause</small>'+btn(run?'pause':'play',run?'Got it':'Play','gold'));
}
const kits=[['Classic','Violet glass and lab goggles',0],['Starlight','Gold rims, stars and crowns',5],['Neon','Teal tubes, neon rings and visors',15],['Royal','Ruby glass, gems and top hats',35]];
const medals=()=>[['Rush champion',save.rushBest===5,'Win Boss Rush'],['Full house',earned(save)>=28,'Collect all four mice'],['Chain reaction',save.bestChain>=5,'Chain five flasks'],['Pip’s apprentice',Object.keys(save.discoveries).length===5,'Find all five secret experiments'],['Prism burst',!!save.prism,'Free Lab · Orange, green, then violet'],['First reaction',save.mixes>0,'Make a color'],['On fire',save.fevers>0,'Trigger Fever'],['Lab legend',save.peak>=12,'12 catches in a row'],['Chromatic',Object.keys(save.found).length===13,'Discover all 13 colors'],['World tour',cards.every(([id])=>save.played[id]),'Play the six classic modes'],['Professor',!!save.stars[50],'Beat Professor X'],['Midnight ink',!!save.found[0],'Mix all three primaries']];
function markNew(){if(save.mixes>save.stamp&&kits.some(k=>save.mixes>=k[2]&&save.stamp<k[2]))$('collection').className='round new'}
function collection(tab='colors'){
 save.stamp=save.mixes;persist();$('collection').className='round';
 const tabs=['Colors','Styles','Badges'].map(t=>btn('book-'+t.toLowerCase(),t,tab===t.toLowerCase()?'chosen':'')).join('');
 let s='<small>'+save.mixes+' mixes · '+Object.keys(save.found).length+' / 13 colors</small><div class="pager">'+tabs+'</div>';
 if(tab==='colors'){
   s+='<div class="book">'+names.map((n,c)=>'<div><div class="color">'+(save.found[c]?dot(c)+n:'?')+'</div><div class="ingredients">'+recipes[c].split('').map(v=>dot(+v)).join(' + ')+'</div></div>').join('')+'</div>'+btn('mode-free','Free Lab','gold');
 }else if(tab==='styles'){
   s+='<p class="small-note">Equip a matching mouse costume, dispenser, flask and lab decoration.</p><div class="tiles">'+kits.map(([name,desc,need],i)=>tile('kit-'+i,name,desc+'<br>'+(save.mixes<need?need+' mixes':save.kit===i?'Equipped':'Equip'),['●','★','◎','♦'][i],save.mixes<need)).join('')+'</div>';
 }else{
   s+='<div class="book">'+medals().map(([n,yes,desc])=>'<div>'+(yes?'★ ':'')+n+'<small>'+desc+'</small></div>').join('')+'</div><small>Best combo · '+save.peak+' &nbsp; Fever bursts · '+save.fevers+'</small>';
 }
 modal('collection','Collection',s);
}
markNew();
function powerMenu(){
 if(!run||run.reason)return;
 modal('power','Power-ups','<p>'+run.charge+' charges · Earn one every '+run.chargeNeed+' catches</p><div class="tiles">'+Object.entries(powers).map(([key,[name,desc]],i)=>tile('power-'+key,name,desc.replace(/(\d+) seconds/,(_,n)=>(+n+run.powerBonus)+' seconds'),['❄','✦','⊕','↺','▰','ϟ'][i],!run.charge||key==='rainbow'&&run.mode==='free')).join('')+'</div>'+btn('resume','Resume','gold'));
}
function pause(){
 if(!run||run.reason)return;
 const setting=(k,t)=>'<div class="row">'+t+'<button data-action="'+k+'" aria-pressed="'+save[k]+'">'+(save[k]?'On':'Off')+'</button></div>';
 modal('pause','Paused','<small>'+(run.practice?'Boss practice':modes[run.mode])+' · '+(run.gauntlet?run.clears+'/5 bosses':run.completed+' mixes')+' · '+run.score+' pts</small>'+(run.pal>=0?'<div class="partner">'+palArt(run.pal)+'<div>'+pals[run.pal].name+(run.spent?' · Used':' · '+pals[run.pal].ability)+'<small>'+pals[run.pal].info+'</small></div></div>':'')+(run.boss?'<p>'+rivals[run.world].tip+' Finish a flask during a warning to block the attack and score 150 extra points.</p>':'')+setting('music','Music')+setting('fx','Sound effects')+(navigator.vibrate?setting('haptics','Haptics'):'')+setting('slow','Slow belt')+(run.mode==='adventure'?setting('auto','Auto advance'):'')+btn('resume','Resume','gold')+'<div class="actions">'+btn('retry','Retry')+btn('guide','Help')+(run.practice?'':btn('tasks','Missions'))+(run.mode==='free'?btn('notebook','Book'):'')+btn('home','Home')+'</div>');
}
function saveScore(){
 if(!run||run.mode==='adventure'||run.practice)return;
 const k=run.mode==='daily'?run.day:run.mode;
 save.best[k]=Math.max(save.best[k]||0,run.score);persist();
}
function continueAdventure(stars){
 const prev=run;
 start(prev.level+1);
 // Keep the conveyor in motion, carrying skill-based rewards over the boundary.
 run.charge=Math.max(1,prev.charge);
 run.chargeProgress=prev.chargeProgress;
 run.offset=prev.offset;
 run.perfect=prev.perfect;
 run.combo=prev.combo;run.peak=prev.combo;
 run.chain=prev.chain;run.maxChain=prev.chain;run.lastMix=prev.lastMix-prev.time;run.lastX=prev.lastX;
 run.history=prev.history.slice();run.reaction=prev.reaction;run.firstFind=prev.firstFind;
 run.reactionUntil=Math.max(0,prev.reactionUntil-prev.time);
 run.face=prev.face;run.faceUntil=prev.faceUntil-prev.time;
 run.fever=Math.max(0,prev.fever-prev.time);
 run.effects=Object.fromEntries(Object.entries(prev.effects).map(([k,end])=>[k,end-prev.time]));
 if(!run.boss&&!run.reactionUntil)banner('★'.repeat(stars)+'  Level '+run.level);
 hud();
}
function result(){
 const before=earned(save);
 const win=run.reason==='win',l=run.level,campaign=run.mode==='adventure';
 const stars=run.errors===0&&run.misses===0?3:run.errors<2&&run.misses<=3?2:1;
 if(win&&campaign){
   save.open=Math.max(save.open,Math.min(50,l+1));save.scores[l]=Math.max(save.scores[l]||0,run.score);save.stars[l]=Math.max(save.stars[l]||0,stars);persist();
 }
 saveScore();
 if(win||run.reason==='time')[523,659,784,1047].forEach((f,i)=>note(f,.45,.11,.105*i));
 else{note(320,.44,.09,0,.4);note(220,.45,.09,.16,.5)}
 if(run.gauntlet)return rushResult(win);
 if(campaign&&win&&save.auto&&!run.boss){
   const remaining=run.rewardUntil-run.time;
   const msg=$('reward').hidden?'':$('reward').textContent;
   continueAdventure(stars);
   if(msg){$('reward').textContent=msg;$('reward').hidden=false;run.rewardUntil=Math.min(remaining,1.1)}
   unlockNotice(before);return;
 }
 if(run.boss){
   const boss=rivals[run.world];
   const ending=win&&campaign&&l===50&&shards()===5;
   const title=win?(run.practice?'Practice cleared!':ending?'Prism restored!':'Shard recovered!'):'Out of hearts';
   const detail=win?'“'+boss.reply+'”':boss.tip;
   const desc=run.practice?'Practice · No progress saved':shards()+' / 5 shards · '+(win?'★'.repeat(stars):'Mix during a warning to block');
   const go=!win?'retry':run.practice?'returnLab':ending?'ending':l===50?'returnLab':'next';
   const shard='<svg class="shard" viewBox="0 0 100 120" aria-hidden="true"><path d="M50 5L92 48L50 115L8 48Z" fill="'+boss.color+'" stroke="#fff9c1" stroke-width="4"/><path d="M50 5V48H8ZM92 48L50 115V48Z" fill="#ffffff85"/><path d="M8 48H50V115Z" fill="#4a0b7a59"/><path d="M16 19L19 28L30 31L19 33L16 43L13 33L3 31L13 28Z" fill="white"/></svg>';
   modal('result',title,'<div class="prize">'+(run.practice||!win?portrait(run.world):ending?portrait(5):shard)+'</div><small>'+desc+'</small><p>'+boss.name+' · '+detail+'</p><small>'+run.score+' points · '+run.blocked+' blocked · '+run.completed+'/6 hits</small>'+btn(go,!win?'Retry':go==='next'?'Next lab':ending?'See ending':'Choose a rival','gold')+'<div class="actions">'+(go!=='returnLab'?btn('returnLab','Pip’s Lab'):btn('retry','Replay'))+btn('home','Home')+'</div>',false);
   return;
 }
 const title=win?(campaign?'Level complete!':'Daily complete!'):run.reason==='time'?'Time’s up!':'Out of hearts';
 const best=campaign?total():save.best[run.mode==='daily'?run.day:run.mode];
 const details='<div class="diagnosis">'+sticker(win?3:run.reason==='time'?1:2)+'<p>'+run.score+' points · '+run.completed+' mixes<br>Best combo ×'+run.peak+' · Chain ×'+run.maxChain+'</p></div><small>'+(campaign?'Adventure best total':'Best score')+' · '+best.toLocaleString()+'</small>';
 const next=campaign&&win;
 modal('result',title,(win?'<div class="stars">'+'★'.repeat(stars)+'<span style="color:#80609d">'+'★'.repeat(3-stars)+'</span></div>':'')+details+btn(next?(l<50?'next':'levels'):'retry',next?(l<50?'Next level':'Labs'):'Play again','gold')+'<div class="actions">'+(next?btn('retry','Replay'):'')+btn('home','Home')+'</div>',false);
}
$('panel').onclick=e=>{
 const a=e.target.closest('button')?.dataset.action;if(!a)return;
 if(a.startsWith('rail-'))return railAction(a.slice(5));
 if(a.startsWith('lab-'))return labAction(a);
 if(a==='tasks')return modal('tasks','Daily missions',jobList()+'<p>Progress resets at midnight UTC.</p>'+btn('pause','Back to pause','gold'));
 if(a==='arena')return arena();
 if(a==='gauntlet')return start(10,'gauntlet');
 if(a==='returnHQ'){home();return squad()}
 if(a.startsWith('hq-'))return squad(a.slice(3));
 if(a.startsWith('pick-')){
   squad('pals',+a.slice(5));
   $('panel').querySelector('[data-action="'+a+'"]').focus({preventScroll:true});return;
 }
 if(a.startsWith('equip-')){
   const id=+a.slice(6);
   if(pals[id]&&pals[id].need<=earned(save)){save.pal=id;persist();updateHQ();plop(450,true);squad()}
   return;
 }
 if(a.startsWith('buy-')){
   if(buy(save,+a.slice(4))){persist();updateHQ();plop(590,true);buzz(18);squad('gear')}
   return;
 }
 if(/^l\d+$/.test(a))return start(+a.slice(1));
 if(a==='notebook'){if(run)home();return notebook()}
 if(a.startsWith('entry-'))return entry(+a.slice(6));
 if(a.startsWith('try-'))return tryExperiment(+a.slice(4));
 if(a.startsWith('station-')){
   const i=+a.slice(8);worldMap(i);plop(290+66*i,true);
   $('panel').querySelector('[data-action="station-'+i+'"]').focus({preventScroll:true});return;
 }
 if(a.startsWith('practice-'))return start((+a.slice(9)+1)*10,'practice');
 if(a==='story')return showStory('replay');
 if(a==='ending'){if(run){page=run.world;home()}return showStory('end')}
 if(a==='returnLab'){const i=run.world;home();return worldMap(i)}
 if(a==='skip')return exitStory();
 if(a==='forward')return forwardStory();
 if(a.startsWith('world-'))return choose(+a.slice(6));
 if(a.startsWith('mode-'))return a==='mode-adventure'?choose(Math.floor((save.open-1)/10)):start(1,a.slice(5));
 if(a.startsWith('book-'))return collection(a.slice(5));
 if(a.startsWith('kit-')){save.kit=+a.slice(4);persist();return collection('styles')}
 if(a.startsWith('power-')){run.use(a.slice(6));dismiss();flush();return}
 if(['music','fx','slow','auto','haptics'].includes(a)){
   save[a]=!save[a];persist();run.slow=save.slow;
   pause();$('panel').querySelector('[data-action='+a+']').focus();return;
 }
 const act={map:()=>worldMap(page),close:closePanel,play:playAdventure,prev:()=>choose(page-1),more:()=>choose(page+1),resume:dismiss,home,retry:()=>start(run.level,run.mode),next:()=>start(run.level+1),levels:()=>{home();choose(4)},guide,pause};
 act[a]?.();
};
$('overlay').onclick=e=>{if(e.target===$('overlay')&&dialog!=='result')closePanel()};
$('help').onclick=guide;$('levels').onclick=()=>worldMap();$('pause').onclick=pause;
$('play').onclick=playAdventure;$('modes').onclick=showModes;$('collection').onclick=()=>collection();
$('power').onclick=powerMenu;
function home(){
 saveScore();run=null;dismiss();$('game').hidden=true;$('pause').hidden=true;$('help').hidden=false;
 $('home').hidden=false;updateHQ();markNew();$('play').focus();
}
const canvas=$('board'),ctx=canvas.getContext('2d');
let finishAt=0,arcs=[],ripples=[];
let W,H,S,mouth,nozzle,ground,dispY,jar,particles=[],flashes=[],last=0,dock,noticeUntil=0,layoutKey='';
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function resize(){
 const bounds=canvas.getBoundingClientRect?.();
 W=bounds?.width||innerWidth;H=bounds?.height||innerHeight;const d=Math.min(2,devicePixelRatio||1);
 canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0,0);
 const tall=W/H<=1.1;
 dock=$('dock').offsetHeight||Math.max(55,H*.09);
 ground=H-dock-Math.max(19,Math.min(H*.055,50));
 const topInset=tall?Math.max(0,$('stats').offsetTop||0):0;
 dispY=tall?Math.max(.327*H,topInset+159):H*(H<571?.265:.246);
 S=Math.min(W*.225,H*(H<460?.186:.212));
 jar=Math.min(W*.142,H*(H<460?.18:.192));
 mouth=ground-jar*1.03;
 nozzle=dispY+S*1.12;
 layoutDrops();
}
// The visible dispensers are drawn on the canvas. Give each a full-width
// touch lane in the same coordinate system, independent of the canvas DPR.
function layoutDrops(){
 const pad=Math.max(9,S*.15);
 const top=Math.max(0,dispY-pad),height=S*1.18+pad*2;
 const layer=$('dispensers');
 Object.assign(layer.style,{top:(100*top/H)+'%',height:(100*height/H)+'%',bottom:'auto'});
 [...layer.children].forEach((b,i)=>Object.assign(b.style,{
   left:(lanes[i]-.155)*100+'%',width:'31%',height:'100%',top:'0'
 }));
}
const dropPress=[null,null,null];
function dropLane(target,point){
 const b=target?.closest?.('#dispensers button');
 if(b)return Number(b.dataset.lane);
 if(target?.closest?.('button,#targets,#dock,nav'))return -1;
 const rect=canvas.getBoundingClientRect();
 if(!rect.width||!rect.height)return -1;
 const x=(point.clientX-rect.left)/rect.width,y=(point.clientY-rect.top)*H/rect.height;
 const pad=Math.max(9,S*.15);
 if(y<dispY-pad||y>dispY+S*1.18+pad)return -1;
 return lanes.findIndex(p=>Math.abs(p-x)<=.155);
}
function activateDrop(i,kind){
 if(i<0||i>2||!run||paused||run.reason)return;
 const now=Date.now(),prev=dropPress[i];
 // Chrome can send pointerdown, touchstart and a compatibility click for
 // one finger. Never suppress successive real touches or another lane.
 if(prev&&prev.run===run&&prev.kind!==kind&&kind!=='keyboard'){
   if(kind==='click'&&now-prev.when<850)return;
   if((kind==='touch'&&prev.kind==='pointer'||kind==='pointer'&&prev.kind==='touch')&&now-prev.when<50)return;
 }
 dropPress[i]={when:now,kind,run};
 fire(i);
 unlock();
}
function handleDrop(e){
 if(!run||paused||run.reason)return;
 if(e.type==='touchstart'){
   let used=false;
   for(const p of e.changedTouches){
     const i=dropLane(p.target||e.target,p);
     if(i<0)continue;
     used=true;activateDrop(i,'touch');
   }
   if(used&&e.cancelable)e.preventDefault();
   return;
 }
 if(e.type==='pointerdown'&&e.pointerType==='mouse'&&e.button!==0)return;
 const i=dropLane(e.target,e);
 if(i<0)return;
 if(e.type==='click'){
   activateDrop(i,e.detail===0&&!e.pointerType?'keyboard':'click');
 }else activateDrop(i,'pointer');
}
for(let i=0;i<3;i++){
 const b=document.createElement('button');b.type='button';b.dataset.lane=String(i);
 b.setAttribute('aria-label','Drop '+names[i+1]);
 $('dispensers').append(b);
}
$('game').addEventListener('touchstart',handleDrop,{capture:true,passive:false});
$('game').addEventListener('pointerdown',handleDrop,true);
$('game').addEventListener('click',handleDrop,true);
window.visualViewport?.addEventListener('resize',resize);
window.addEventListener('resize',resize);resize();
function rushText(){
 return run.gauntlet?'Rush '+(run.world+1)+'/5':run.practice?'Practice':run.mode==='rush'?Math.ceil(run.rushLeft)+' s':run.mode==='adventure'?(run.boss?'Boss ':'Level ')+run.level:run.mode==='daily'?'Daily':modes[run.mode];
}
function hud(){
 feedbackHUD();
 const quest=run.challenge>=0?experiments[run.challenge]:null;
 const part=quest?progress(run.challenge,run.history):0;
 const key=run.mode+'-'+run.level+'-'+run.challenge+'-'+part+'-'+run.wave+'-'+run.done.join()+'-'+run.capacity;
 if(key!==layoutKey){
   layoutKey=key;
   $('scenery').dataset.world=run.world;
   const unique=[...new Set(run.targets)];
   if(quest){
     const c=quest.sequence[part];
     $('targets').innerHTML='<div class="quest">'+sticker(run.challenge+4)+'<div>'+names[c]+' · '+(part+1)+' / '+quest.sequence.length+'<div class="ingredients">'+recipes[c].split('').map(d=>dot(+d)).join(' + ')+'</div></div>'+btn('exit','Exit')+'</div>';
   }else $('targets').innerHTML=run.mode==='free'?btn('size','Drops per flask · '+run.capacity):unique.map(c=>{
     const remaining=run.targets.filter((t,i)=>t===c&&!run.done[i]).length;
     return '<div class="target '+(remaining?'':'done')+'"><span>'+dot(c)+names[c]+(remaining>1?'<b class="count">×'+remaining+'</b>':'')+'</span><div class="ingredients">'+(remaining?recipe(c,run.capacity).map(dot).join(' + '):'✓ Done')+'</div></div>';
   }).join('');
 }
 const text=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value};
 text('score',run.score.toLocaleString()+' pts');
 text('levelNo',rushText());
 text('life',run.training||run.mode==='rush'?'':'♥'.repeat(run.lives));
 const fever=run.hot;
 if($('game').className!==(fever?'hot':''))$('game').className=fever?'hot':'';
 text('feverText',fever?'FEVER ×2 · '+Math.ceil(run.fever-run.time)+'s':(run.combo>1?'×'+run.combo+' · ':'')+'Fever '+run.perfect+'/5');
 $('charge').style.width=(fever?(run.fever-run.time)*100/run.feverDuration:run.perfect*20)+'%';
 text('powerNum','Power '+run.charge);
 if(run.boss)return;
 const power=Object.keys(run.effects).filter(k=>run.active(k)).slice(-2).map(k=>powers[k][0]+' '+Math.ceil(run.effects[k]-run.time)+'s').join(' · ');
 const level=run.level;
 let hint='Match the dots in one flask';
 if(quest)hint='Experiment '+(run.challenge+1)+' · Mix '+names[quest.sequence[part]].toLowerCase()+' in one flask';
 else if(run.mode==='free')hint='Tap the count to change flask size';
 else if(run.world>0)hint=descriptions[run.world];
 else if(run.mode==='adventure'&&level<=2)hint=level===1?'Tap red on a bright line · Make 3 red flasks':'Make two yellows and one blue';
 else if(level===5)hint='Watch out for the mouse!';
 else if(level===9)hint='Speedy darts between flasks';
 else if(run.capacity===1)hint='Tap when the line lights up';
 if(run.world===3&&run.flipAt-run.time<=2)hint='Reversing in '+Math.ceil(run.flipAt-run.time)+'s';
 text('hint',power||hint);
}
$('targets').onclick=e=>{
 if(!run||paused||run.mode!=='free'||run.revealed!=null)return;
 if(run.challenge>=0){if(e?.target.closest('button')){home();notebook()}return}
 run.freeCapacity=run.capacity%3+1;run.order();flush();
};
function start(l,mode='adventure'){
 unlock();saveScore();dismiss();run=new Run(l,mode,save.slow,dayKey(),save);$('reward').hidden=true;beat=0;finishAt=0;arcs=[];ripples=[];particles=[];flashes=[];layoutKey='';
 if(!run.practice){save.played[mode]=true;persist()}
 $('duel').hidden=!run.boss;$('hint').hidden=run.boss;
 $('game').hidden=false;$('pause').hidden=false;$('help').hidden=true;$('home').hidden=true;
 document.activeElement?.blur();last=0;$('banner').textContent='';noticeUntil=0;resize();flush();
 if(run.boss)banner(rivals[run.world].call);
}
function fire(i){
 if(run&&!paused&&run.revealed==null&&run.fire(i)){
   flashes[i]=run.time+.13;
   if(i===0)note(196,.26,.13,0,.48,'triangle');
   else if(i===1){note(784,.4,.06);note(1568,.22,.025,.02)}
   else note(392,.31,.09,0,1.5);
 }
}
function turbo(on){
 if(run)run.turbo=on;
 $('turbo').className=on?'pressed':'';
}
$('turbo').onpointerdown=e=>{e.currentTarget.setPointerCapture?.(e.pointerId);turbo(true)};
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>$('turbo').addEventListener(ev,()=>turbo(false)));
document.onkeyup=e=>{if(e.code==='Space')turbo(false)};
document.onkeydown=e=>{
 if(e.repeat)return;
 const key=e.key.toLowerCase();
 if(key==='escape'||key==='p'){
  if(dialog)closePanel();else if(run)pause();return;
 }
 if(dialog==='rail'){
   const lane=({'1':1,'2':2,'3':3,arrowleft:1,arrowdown:2,arrowup:2,arrowright:3})[key];
   if(lane){e.preventDefault();unlock();railDrop(lane)}
   return;
 }
 if(dialog==='rescue'&&rescue){
   const lane=({'1':1,'2':2,'3':3,arrowleft:1,arrowdown:2,arrowup:2,arrowright:3})[key];
   if(lane||rescue.id===0&&e.code==='Space'){e.preventDefault();unlock();rescuePress(lane||1)}
   return;
 }
 if(dialog)return;
 if(!run){if(key==='enter'&&document.activeElement===document.body)playAdventure();return}
 if(e.code==='Space'&&(!document.activeElement?.matches?.('button:focus-visible')||document.activeElement===$('turbo'))){e.preventDefault();turbo(true);return}
 if(key==='e')return powerMenu();
 const i={'1':0,'2':1,'3':2,arrowleft:0,arrowdown:1,arrowup:1,arrowright:2}[key];
 if(i!==undefined){e.preventDefault();unlock();fire(i)}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog==='rail')railPause();else if(document.hidden&&run&&!dialog)pause()});
window.addEventListener('blur',()=>{if(dialog==='rail')railPause();else if(run&&!dialog)pause()});
function paint(fill,stroke,lw=2){
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}
}
function rect(x,y,w,h,r,fill,b,lw){
 ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);paint(fill,b,lw);
}
function ball(x,y,r,fill,b,lw){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);paint(fill,b,lw);
}
function grad(y,h,...colors){
 const g=ctx.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function label(t,x,y,size,color='#fff',edge='#230b41'){
 ctx.font=size+'px Lilita, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.lineWidth=size*.18;ctx.strokeStyle=edge;ctx.strokeText(t,x,y+1);ctx.fillStyle=color;ctx.fillText(t,x,y);
}
function local(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s/100,s/100)}
const ink='#1c0c3d',ice='#ccfbff',metal=()=>grad(72,20,'#ede7ff','#aa89eb','#6247a4','#372360');
const rims=['#ceefff','#ffdf61','#50ffed','#ff78d0'];
function dispenser(i){
 const x=W*lanes[i],col=paints[i+1],aim=run.aim(i),lit=aim.useful;
 const active=flashes[i]>run.time,ready=lit&&aim.perfect;
 const targetX=aim.v?W*run.x(aim.v):x;
 const radius=Math.min(17,W*.023);
 ctx.save();ctx.setLineDash([5,8]);ctx.lineDashOffset=-run.time*26;
 ctx.lineWidth=lit?3.5:2;ctx.strokeStyle=lit?'#94fff6':aim.mouse?'#ff8b93':'#fff5';
 ctx.beginPath();ctx.moveTo(x,nozzle);ctx.lineTo(x,mouth-radius);ctx.stroke();ctx.restore();
 if(lit){
   ball(x,mouth-radius,radius*.45,'#7bfff4',ice,2);
   ball(x,mouth-radius,radius,null,ready?'#ffe046':'#7bfbee99',ready?3:2);
   ball(targetX,mouth,jar*.092,ready?'#ffd82e':'#55f9de',ice,2);
 }
 local(x,dispY+(active?4:0),S);
 if(lit){ctx.shadowBlur=21;ctx.shadowColor=ready?'#ffe151':'#69ffff'}
 rect(-42,0,84,86,save.kit===2?10:24,grad(0,86,rims[save.kit],'#9575ea','#5731ac'),lit?ready?'#fff46e':'#6cffee':ink,4);
 ctx.shadowBlur=0;
 rect(-36,6,72,72,20,grad(5,73,'#4e396d','#211435'),ink,2);
 rect(-33,9,66,66,18,grad(9,65,'#ffffff',col,col,col,'#3b0a6588'),col,2);
 rect(-24,14,24,6,4,'#fff9');ball(22,27,5,'#fff6');ball(26,39,2.4,'#fffa');
 label(names[i+1],0,43,20);
 rect(-12,93,24,17,5,col,ink,3);rect(-20,83,40,16,5,grad(83,16,rims[save.kit],'#7653aa','#50397b'),ink,3);
 rect(-8,97,5,9,2,'#fff9');
 if(W>780&&H>520&&W/H>1.1){ball(36,6,12,'#391965','#c9a7ff',1.8);label(i+1,36,6,16)}
 ctx.restore();
}
const bottles=['M-23 10V25Q-23 30-34 40C-58 65-42 102 0 102S58 65 34 40Q23 30 23 25V10Z','M-23 10V31L-43 80Q-50 102-30 102H30Q50 102 43 80L23 31V10Z','M-24 10V24Q-24 29-34 33Q-41 37-41 47V85Q-41 102-23 102H23Q41 102 41 85V47Q41 37 34 33Q24 29 24 24V10Z'].map(d=>new Path2D(d));
function liquid(v,age,n,cap){
 const t=run.time;
 const strength=reduced?0:Math.exp(-5.3*age);
 const oldLevel=v.prevFill||0;
 const filled=reduced?n:n-(n-oldLevel)*Math.exp(-19*age);
 const y=95-62*filled/cap;
 const slant=reduced?0:Math.min(11,Math.max(-11,run.tilt));
 const wave=x=>y+slant*x/45+(reduced?0:1.55*Math.sin(x*.076+5*t)+strength*(
    8*Math.sin(x*.11-24*age+v.impulse*3)+
    7*Math.cos(x*.17+18*age)*Math.exp(-Math.abs(x)/38)-
    12*Math.exp(-Math.pow((x-v.impulse*13)/9,2))*Math.sin(age*32)));
 const surface=()=>{
   ctx.beginPath();ctx.moveTo(-50,wave(-50));
   for(let j=-48;j<=50;j+=2)ctx.lineTo(j,wave(j));
 };
 surface();ctx.lineTo(50,112);ctx.lineTo(-50,112);ctx.closePath();
 const col=paints[v.color];
 paint(grad(y-4,Math.max(28,108-y),col,col,col,ink));
 ctx.save();ctx.clip();
 if(strength>.02&&v.old>=0){
   const alpha=ctx.globalAlpha;
   for(let k=0;k<4;k++){
     const phase=k*Math.PI/2+age*12;
     ctx.lineWidth=3+9*strength;
     ctx.strokeStyle=k%2?paints[v.old]:paints[v.drops[n-1]];
     ctx.globalAlpha=alpha*strength;
     ctx.beginPath();
     for(let q=0;q<44;q++){
       const a=q*.14+phase;
       const px=Math.cos(a)*(33-q*.46),py=y+8+q*.95+5*Math.sin(a);
       if(!q)ctx.moveTo(px,py);else ctx.lineTo(px,py);
     }
     ctx.stroke();
   }
   ctx.globalAlpha=alpha;
 }
 for(let j=0;j<10;j++){
   const tt=reduced?0:t;
   const by=101-mod(tt*(17+j*1.1)+13*j,Math.max(5,101-y));
   ball(27*Math.sin(j*12+tt*.4),by,1+j%4,'#ffffff27','#ffffff8c',.75);
 }
 ctx.restore();
 surface();paint(null,'#ffffffa8',2.4);
}
function reactions(){
 const time=run.time;
 ripples=ripples.filter(r=>time-r.at<.46);
 for(const r of ripples){
   const u=(time-r.at)/.46,x=r.x*W;
   ctx.save();ctx.globalAlpha=(1-u)**1.45;
   const scale=Math.min(1.35,jar/92);
   for(let k=-3;k<=3;k++){
     const vx=k*29*scale;
     const vy=-(121+31*Math.cos(k*11))*scale;
     const px=x+vx*u,py=mouth+vy*u+182*u*u*scale;
     ball(px,py,Math.max(.7,(6-.5*Math.abs(k))*scale*(1-.46*u)),r.col,'#fff9',1.25);
   }
   ctx.beginPath();ctx.ellipse(x,mouth+3,jar*(.19+u*.44),jar*(.06+.1*u),0,0,Math.PI*2);
   paint(null,r.col,4*(1-u)+.2);
   ctx.restore();
 }
 arcs=arcs.filter(a=>time-a.at<.68);
 for(const a of arcs){
   const u=(time-a.at)/.68,h=Math.max(26,Math.min(146,(mouth-nozzle)*.74));
   const x0=a.from*W,x1=a.x*W;
   const point=f=>[x0+(x1-x0)*f+(Math.abs(x1-x0)<50?Math.sin(2*Math.PI*f)*jar*.64:0),mouth-4*h*f*(1-f)];
   ctx.save();
   if(!reduced){
     ctx.globalAlpha=Math.min(1,1.65*(1-u));
     const end=Math.min(1,u*2.7),start=Math.max(0,2*u-1);
     const g=ctx.createLinearGradient(x0,mouth,x1,mouth-h);
     g.addColorStop(0,'#08e1ff');g.addColorStop(.52,'#d76bff');g.addColorStop(1,'#ffec76');
     ctx.beginPath();ctx.moveTo(...point(start));
     for(let f=start;f<end;f+=.025)ctx.lineTo(...point(f));
     ctx.lineTo(...point(end));
     paint(null,g,Math.min(9,jar*.085));paint(null,'#fffadd',2);
     ball(...point(end),6,'#fff5b4','#ffcb44',2);
     for(let k=1;k<=8;k++){
       const f=k/9;if(f>end||f<start)continue;
       const [x,y]=point(f);ball(x+9*Math.sin(k*13),y-23*u,2,'#fffa8a');
     }
   }
   ctx.globalAlpha=Math.min(1,(1-u)*2);
   label('Chain +'+a.bonus,Math.max(62,Math.min(W-62,(x0+x1)/2)),mouth-h-12,Math.min(26,Math.max(15,W*.024)),'#ffec61');
   ctx.restore();
 }
 if(run.reactionUntil>time&&!reduced){
   const u=1-(run.reactionUntil-time)/2.35;
   const tones=['#7aff58','#e8ff31','#b8a3ff','#ffdb51','#71edff'];
   ctx.save();ctx.globalAlpha=.88*Math.sin(Math.PI*u);
   for(let j=0;j<22;j++){
     const a=j*2.4+u*3,r=(.12+u*.48)*(1+j%3*.25);
     const x=W*(.5+Math.cos(a)*r),y=H*(.55+Math.sin(a)*r*.63);
     const c=run.reaction===3?paints[j%6+1]:tones[run.reaction];
     if(run.reaction<=1)ball(x,y,2+j%7,c,'#fff8',1);
     else label('✦',x,y,10+j%16,c);
   }
   ctx.restore();
 }
}

function vessel(v){
 const x=W*run.x(v),n=v.drops.length,cap=run.capacity;
 const age=run.time-v.changed,burst=v.busy&&!reduced?Math.min(1,age/.35):0;
 local(x,mouth-burst*jar*.24,jar*(1+.18*Math.sin(burst*Math.PI)));
 ctx.globalAlpha=1-burst*burst;
 const path=bottles[v.id%3];
 ctx.lineWidth=8;ctx.strokeStyle=ink;ctx.stroke(path);ctx.fillStyle=grad(10,92,'#93e4ffaa','#91ccff55','#7060cd88');ctx.fill(path);
 ctx.save();ctx.clip(path);
 if(n)liquid(v,age,n,cap);
 ctx.restore();ctx.save();ctx.clip(path);
 rect(-36,43,6,31,3,'#fff9');rect(29,60,4,23,2,'#fff6');ctx.restore();
 ctx.lineWidth=3.5;ctx.strokeStyle=rims[save.kit];ctx.stroke(path);
 rect(-30,1,60,12,6,grad(1,12,'#fff','#7ca2ce',rims[save.kit]),ink,2.8);
 rect(-23,4,46,3.8,2,'#4a4482');
 if(v.vine){
   for(const a of [-1,1]){
     ctx.beginPath();ctx.moveTo(-39,59+a*20);ctx.bezierCurveTo(-15,59-a*40,22,59+a*42,39,59-a*20);
     ctx.lineWidth=13;ctx.strokeStyle='#18402a';ctx.stroke();ctx.lineWidth=7;ctx.strokeStyle='#8cfa35';ctx.stroke();
   }
   ball(0,59,15,'#2cb438','#d9ff93',3);label('×',0,59,23);
 }
 else if(v.ice){ctx.fillStyle='#98edff99';ctx.fill(path);label('❄',0,62,47)}
 else if(n===cap)label(run.mode==='free'||run.targets.includes(v.color)?'✓':'×',0,62,31);
 else{
   const gap=cap>3?15:18;
   for(let i=0;i<cap;i++)ball((i-(cap-1)/2)*gap,64,6.6,i<n?paints[v.drops[i]]:'#2c124c','#fff',1.8);
   if(v.leaf&&!n)label('×2',0,35,22,'#acff65');
   if(n&&run.mode!=='free'){
     const options=run.targets.filter((c,i)=>!run.done[i]&&fits(v.drops,c,cap));
     const next=[1,2,3].filter(d=>options.some(c=>fits([...v.drops,d],c,cap)));
     if(!next.length)label('×',0,32,28,'#ff8480');
     else if(next.length===1){ball(0,-12,10,paints[next[0]],'#fff',2.8);ball(-3,-16,2.4,'#fff9')}
   }
 }
 ctx.restore();
}
function mouse(m){
 const size=Math.min(jar*.92,W*.092);
 const laugh=run.laughUntil>run.time&&m.type!==3;
 const airborne=run.reaction===4&&run.reactionUntil>run.time;
 const panic=run.hot&&!run.active('cheese');
 const jump=reduced?0:Math.abs(Math.sin(run.time*(panic?21:laugh?15:6)))*size*(panic?.26:laugh?.18:.025);
 local(W*run.x(m),ground-size*.95-jump-(airborne?size*.42:0),size);
 if(airborne){
   ctx.beginPath();ctx.moveTo(-2,52);ctx.bezierCurveTo(-55,52,-41,94,-84,91);ctx.lineTo(-28,105);ctx.lineTo(10,65);ctx.closePath();paint('#fd3859',ink,3);
 }
 if(panic)label('!',0,-10,28,'#ffde40');
 if(run.active('cheese')){ctx.globalAlpha=.5;label('Z',19,-12,28,'#ffdf41')}
 const fur=['#fff5ff','#ffbf89','#9295b6','#8cffbd','#85caff','#ffd2f8'][m.type];
 ctx.lineWidth=4;ctx.strokeStyle='#ff84ae';ctx.beginPath();ctx.moveTo(-16,77);ctx.bezierCurveTo(-68,94,-57,46,-46,60);ctx.stroke();
 ball(-4,68,27,fur,ink,3);
 for(let a of [-1,1]){ball(a*23,26,19,fur,ink,3);ball(a*23,26,13,'#ff85b4');ball(a*17,91,7,'#ff99b8',ink,2)}
 ball(3,47,30,grad(16,60,fur,'#cfbcee'),ink,3);
 if(run.active('cheese')){
   ctx.globalAlpha=1;
   ctx.beginPath();ctx.moveTo(-26,85);ctx.lineTo(17,61);ctx.lineTo(21,86);ctx.closePath();paint('#ffe22d',ink,2);
   ball(10,78,4,'#ec9023');ball(1,81,2,'#ec9023');
 }
 if(m.type===2)rect(-32,27,68,31,12,ink);
 if(m.type===4)rect(-30,19,67,48,8,'#748eab',ink,4);
 const blink=m.hit>run.time||mod(run.time+m.p,3)<.09;
 for(let a of [-1,1]){
   ball(7+a*13,43,11,m.type===5?'#ffbd10':'#4ce7ff',ink,4);
   if(laugh){ctx.beginPath();ctx.arc(7+a*13,45,6,Math.PI,2*Math.PI);paint(null,ink,3)}
   else if(blink)rect(1+a*13,42,12,3,2,ink);
   else if(panic){ball(6+a*13,42,8,'#fff');ball(6+a*13,39,2.4,ink)}
   else{ball(9+a*13,44,5,ink);ball(11+a*13,41,2,'white')}
 }
 ball(10,57,5,'#fe6795',ink,1.8);
 if(laugh){ctx.beginPath();ctx.arc(7,60,8,0,Math.PI);paint(ink);ball(6,65,3,'#ff88bd')}
 else if(panic)ball(6,65,4,ink);
 if(!reduced)for(const d of [-1,1])ball(d*24,laugh||panic?51+Math.sin(run.time*23)*10:74,6,fur,ink,2);
 label(['','»','!','+','ϟ','X'][m.type],0,80,23,'white');
 if(save.kit===1||m.type===5){
   ctx.beginPath();ctx.moveTo(-15,20);ctx.lineTo(-20,-8);ctx.lineTo(-7,1);ctx.lineTo(0,-12);ctx.lineTo(9,1);ctx.lineTo(20,-8);ctx.lineTo(17,20);ctx.closePath();paint('#ffe155',ink,3);
 }else if(save.kit===2)rect(-29,27,65,10,5,'#17fbea',ink,2);
 else if(save.kit===3){rect(-16,-11,32,28,5,ink);rect(-24,10,48,9,3,'#ff4794',ink,2)}
 ctx.restore();
}
function conveyor(){
 const step=Math.max(22,(H-ground-dock)*.91);
 rect(0,ground+3,W,H-ground,0,grad(ground,step,'#987bc5','#30175b','#180b35'),ink,4);
 for(let x=-step+mod(run.offset*W,step);x<W+step;x+=step){
   rect(x,ground,step-2,7,3,'#9b8bea',ink,2);
   ball(x,ground+step*.58,step*.32,'#7355ac',ink,2);
   ball(x,ground+step*.58,step*.19,'#392357','#bc9ef9',2);
 }
}
function banner(msg){
 if(!run||!run.boss&&run.reactionUntil>run.time)return;
 const b=$('banner');b.textContent=msg;b.className='';void b.offsetWidth;b.className='show';
 noticeUntil=run.time+1.14;
}
function flush(){
 let changed=false,payout=0;
 const before=run.events.length?earned(save):0;
 for(const e of run.events.splice(0)){
   if(!run.practice&&['hit','power','complete','chain'].includes(e.type)){
     const job=advanceJobs(save,dayKey(),e);payout+=job.payout;
     if(job.changed)changed=true;
   }
   const burst=(msg,col,y=mouth)=>particles.push({x:e.x,y,at:run.time,msg,col});
   switch(e.type){
    case 'hit':
     burst((e.perfect?(e.mult>1?'×'+e.mult+' ':'Perfect! '):'')+'+'+e.pts,paints[e.lane+1]);
     plop([236,325,395][e.lane],e.perfect);
     if(e.perfect){buzz(12);react(1,.38)}
     if(!reduced)ripples.push({x:e.x,at:run.time,col:paints[e.lane+1],lane:e.lane});
     note(musicRoots[run.world]*[2,2.5,3,4,5,6,8][(e.combo-1)%7],.29,.085,0,1.04);
     if(e.perfect)note(1240,.19,.027,.06,1.3);
     if(!run.practice&&e.combo>save.peak){save.peak=e.combo;changed=true}break;
    case 'miss':react(2,.52);run.laughUntil=run.time+.66;burst('Miss','#ef95bf',ground);note(170,.15,.06,0,.4);break;
    case 'notice':burst(e.msg,'#97fff5');note(720,.23,.09,0,1.4);break;
    case 'error':react(2,1.2);buzz([28,44,28]);run.laughUntil=run.time+.85;burst(e.msg,'#ff5d71');note(290,.26,.13,0,.35,'triangle');note(1030,.12,.06,.02,.4);break;
    case 'chain':
     if(!run.practice){save.bestChain=Math.max(save.bestChain,e.count);changed=true}
     arcs.push({...e,at:run.time});react(3,.66);buzz([12,32,14]);
     [1,1.25,1.5].forEach((ratio,i)=>note((280+Math.min(7,e.count)*38)*ratio,.27,.055,.047*i,1.01,'triangle'));
     break;
    case 'discovery':
     if(run.practice)break;
     run.firstFind=!save.discoveries[e.id];save.discoveries[e.id]=true;
     if(e.id===3)save.prism=true;
     if(e.guided)run.revealed=e.id;
     changed=true;bookCount();react(3,2.3);buzz([18,35,18,40,36]);
     $('banner').textContent='';
     [262,330,392,523,659,784,1047].forEach((f,i)=>note(f,.5,.08,i*.065));
     break;
    case 'complete':
     if(!run.hot)react(1,.6);
     burst(names[e.c]+'!',paints[e.c],mouth+jar*.48);
     recipe(e.c,run.mode==='free'?run.capacity:recipes[e.c].length).forEach((c,j)=>note([0,392,494,587][c],.38,.064,.045*j,1,c===1?'triangle':'sine'));
     if(run.practice)break;
     if(e.manual)manufacture(factory);
     save.mixes++;save.found[e.c]=true;changed=true;
     if(kits.some(k=>k[2]===save.mixes))banner('New style unlocked!');
     break;
    case 'fever':react(3,1.6);buzz([15,40,35]);if(!run.practice){save.fevers++;changed=true}banner('CHEMICAL FEVER!');[392,494,587,784,988].forEach((f,i)=>note(f,.35,.095,i*.055));break;
    case 'assist':
     burst(e.msg,'#fff484');react(3,.6);plop(720,true);buzz(18);break;
    case 'rivalCleared':
     if(e.count>save.rushBest){save.rushBest=e.count;payout+=2}
     save.best.gauntlet=Math.max(save.best.gauntlet||0,run.score);changed=true;
     if(e.count<5){beat=0;banner('Next · '+rivals[e.count].name);buzz([20,30,20])}
     break;
    case 'warning':
     note(310,.22,.07,0,.7,'triangle');note(310,.22,.07,.23,.7,'triangle');break;
    case 'counter':
     banner('Blocked! +150');buzz([12,36,12]);
     [660,880,1320].forEach((f,i)=>note(f,.32,.065,i*.065,1.08));break;
    case 'strike':
     banner(rivals[e.move].move+'!');buzz(22);
     note([240,460,890,160,590][e.move],.48,.10,0,e.move===0?2.2:.41,'triangle');break;
    case 'wave':banner(run.boss?'Final round!':'Wave '+run.wave);break;
    case 'reverse':banner('Reverse!');note(250,.3,.06,0,2);break;
    case 'power':banner(powers[e.key][0]);note(660,.33,.09,0,1.75);break;
   }
 }
 if(changed)persist();
 if(payout){pingHQ('+'+payout+' cheese · Mouse HQ');unlockNotice(before)}
 hud();
}
function drawEffects(){
 if(run.hot||save.kit){
   for(let j=0;j<(run.hot?28:12);j++){
     const x=(j*173.7)%W,y=mod(j*113-(reduced?0:run.time*32),H);
     ctx.globalAlpha=.38;label(['✦','★','◎','♦'][save.kit],x,y,12+j%11,run.hot?paints[1+j%6]:rims[save.kit]);
     ctx.globalAlpha=1;
   }
 }
}
function frame(t){
 if(story)storyFrame(t);
 const elapsed=last?Math.max(0,(t-last)/1000):0;last=t;
 if(rescue&&dialog==='rescue')trialFrame(elapsed);
 if(railRun||railDemo)railFrame(elapsed);
 if(run&&!paused){
   let dt=run.mode==='rush'?Math.min(run.rushLeft,elapsed):Math.min(.12,elapsed);
   while(dt>0&&!run.reason){const step=Math.min(.025,dt);run.step(step);dt-=step}
   if(run.events.length||!run.reason)flush();
   if(noticeUntil&&run.time>noticeUntil){$('banner').textContent='';noticeUntil=0}
   ctx.clearRect(0,0,W,H);ctx.lineJoin='round';
   drawEffects();conveyor();lanes.forEach((_,i)=>dispenser(i));run.vessels.forEach(vessel);run.mice.forEach(mouse);
   for(const s of run.shots){
     const u=Math.min(1,(run.time-s.start)/(s.at-s.start));
     const x=lanes[s.lane];
     const target=s.v||s.mouse;
     const end=target?run.x(target,s.at-run.time):x;
     const dx=(end-x)*W,dy=mouth-nozzle;
     if(!reduced){
       for(let j=1;j<=3;j++){
         const v=Math.max(0,u-j*.077);
         ball(x*W+dx*v*v,nozzle+dy*v*(.5+.5*v),Math.max(2,S*.038)*(1-j*.2),paints[s.lane+1]+'97');
       }
     }
     local(x*W+dx*u*u,nozzle+dy*u*(.5+.5*u),Math.max(33,S*.38));
     ctx.rotate(-Math.atan2(2*dx*u,dy*(.5+u)));
     if(!reduced)ctx.scale(1.08-u*.22,.83+u*.38);
     ctx.beginPath();ctx.moveTo(0,-39);ctx.bezierCurveTo(-78,56,78,56,0,-39);paint(paints[s.lane+1],ice,4);
     ball(-10,3,6,'#fffb');ctx.restore();
   }
   reactions();
   particles=particles.filter(p=>run.time-p.at<.72);
   for(const p of particles){
     const u=(run.time-p.at)/.72,x=Math.max(45,Math.min(W-45,p.x*W));
     ctx.globalAlpha=1-u*u;
     if(!reduced)for(let j=0;j<6;j++)ball(x+Math.sin(j*24)*70*u,p.y-150*u*(.5+.55*Math.cos(j*11))+120*u*u,5*(1-u),p.col,'#fffa',1);
     label(p.msg,x,p.y-28-(reduced?0:49*u),Math.max(16,Math.min(29,W*.037)),p.col==='#ff5d71'?'#ff97a8':'#fff9b8');
     ctx.globalAlpha=1;
   }
   if(run.revealed!=null&&run.time>=run.reactionUntil)showExperiment();
   if(run.reason){
     if(!finishAt){finishAt=t+420;run.shots=[]}
     if(t>=finishAt){finishAt=0;result()}
     else run.time+=run.mode==='rush'?0:Math.min(.04,elapsed);
   }
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
