'use strict';
const $=id=>document.getElementById(id);
const drawings={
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
let save={scores:{},stars:{},open:1,music:true,fx:true,mute:false,slow:false};
try{Object.assign(save,JSON.parse(localStorage.getItem('xlab-v2')||'{}'))}catch{}
const persist=()=>{try{localStorage.setItem('xlab-v2',JSON.stringify(save))}catch{}};
let audio,beat=0,run=null,paused=false,dialog='',page=0,lastFocus;
function unlock(){
 if(!window.AudioContext)return;
 if(!audio)audio=new AudioContext();
 if(audio.state==='suspended')audio.resume().catch(()=>{});
}
function note(freq,dur=.15,vol=.09,delay=0,slide=1,type='sine',music=false){
 if(!audio||save.mute||(!music&&!save.fx)||document.hidden)return;
 const t=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(freq*slide,t+dur);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
 osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+dur+.02);
}
setInterval(()=>{
 if(!run||paused||!save.music||save.mute||document.hidden)return;
 const j=beat++%32,base=[196,164.81,130.81,146.83][j>>3];
 if(j%4===0)note(base,.65,.045,0,1,'triangle',true);
 const mel=[2,0,3,0,4,0,2.5,3][j%8];
 if(mel)note(base*mel,.32,.022,0,1,'sine',true);
},260);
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
 dialog=type;paused=true;
 $('overlay').hidden=false;$('app').inert=true;
 $('panel').innerHTML=(close?btn('close','<i>'+icon('close')+'</i>','round close'):'')+'<h1 id="heading">'+title+'</h1>'+html;
 const x=$('panel').querySelector('.close');if(x)x.setAttribute('aria-label','Close');
 $('panel').scrollTop=0;
 ($('panel').querySelector('.gold')||$('panel').querySelector('button:enabled')).focus({preventScroll:true});
}
function dismiss(){
 $('app').inert=false;$('overlay').hidden=true;dialog='';paused=false;
 if(lastFocus)lastFocus.focus({preventScroll:true});
}
function closePanel(){
 if(dialog==='result')return home();
 if(dialog==='guide'&&run)return pause();
 dismiss();
}
function choose(n){
 page=Math.max(0,Math.min(4,n));
 let s='';
 for(let l=page*10+1;l<=page*10+10;l++){
   s+=l<=save.open?btn('l'+l,l+(save.stars[l]?'<small>'+'★'.repeat(save.stars[l])+'</small>':''),l===save.open&&!save.stars[l]?'gold':''):'<button disabled aria-label="Level '+l+' locked"><i>'+icon('lock')+'</i></button>';
 }
 modal('levels','Levels','<small>Best total · '+total().toLocaleString()+' points</small><div class="grid">'+s+'</div><div class="pager"><button data-action="prev" '+(!page?'disabled':'')+'>Back</button>'+(page+1)+' / 5<button data-action="more" '+(page===4?'disabled':'')+'>Next</button></div>');
}
function guide(){
 modal('guide','How to play','<p>Tap a dispenser when its dotted line lights up. The drop will land in a moving flask.</p><div class="example">'+dot(2)+' + '+dot(3)+' = '+dot(4)+'</div><p>Make each target in a separate flask. The small dots show the recipe. A flask locks when all its slots are full.</p><p>Watch your supply and avoid the mice! Consecutive catches earn bonus points.</p><small>Use 1, 2, 3 or the arrow keys. Press P to pause.</small>'+btn(run?'pause':'play',run?'Got it':'Play','gold'));
}
function pause(){
 if(!run||run.reason)return;
 const setting=(k,t)=>'<div class="row">'+t+'<button data-action="'+k+'" aria-pressed="'+save[k]+'">'+(save[k]?'On':'Off')+'</button></div>';
 modal('pause','Paused',setting('music','Music')+setting('fx','Sound effects')+setting('slow','Slow belt')+btn('resume','Resume','gold')+'<div class="actions">'+btn('retry','Retry')+btn('guide','Help')+btn('home','Home')+'</div>');
}
function result(){
 const win=run.reason==='win',l=run.level,stars=run.misses===0?3:run.misses<=3?2:1;
 if(win){
   save.open=Math.max(save.open,Math.min(50,l+1));save.scores[l]=Math.max(save.scores[l]||0,run.score);save.stars[l]=Math.max(save.stars[l]||0,stars);persist();
   [523,659,784,1047].forEach((f,i)=>note(f,.45,.11,.105*i));
 }else{note(320,.44,.09,0,.4);note(220,.45,.09,.16,.5)}
 const why={mouse:'A mouse caught the drop! Wait for a clear flask.',mix:'The recipes no longer fit. Use a separate flask for each target.',empty:'Too few drops left to finish. Wait for the dotted line to light up.'};
 modal('result',win?(l===50?'Lab mastered!':'Level complete!'):'Try again!',(win?'<div class="stars">'+'★'.repeat(stars)+'<span style="color:#80609d">'+'★'.repeat(3-stars)+'</span></div><p>Level '+l+' · '+run.score+' points · '+run.misses+' missed<br>Best total · '+total().toLocaleString()+'</p>':'<p>'+why[run.reason]+'</p>')+btn(win?(l<50?'next':'levels'):'retry',win?(l<50?'Next level':'Levels'):'Retry','gold')+'<div class="actions">'+(win?btn('retry','Replay'):'')+btn('home','Home')+'</div>',false);
}
$('panel').onclick=e=>{
 const a=e.target.closest('button')?.dataset.action;if(!a)return;
 if(/^l\d+$/.test(a))return start(+a.slice(1));
 if(['music','fx','slow'].includes(a)){
   save[a]=!save[a];persist();
   if(a==='slow'){run.offset=(run.offset+1.2)%1.2;run.speed=levels[run.level-1][2]/1136*(save.slow?.65:1);run.origin=run.offset-run.time*run.speed}
   pause();$('panel').querySelector('[data-action='+a+']').focus();return;
 }
 const act={close:closePanel,play:()=>start(save.open),prev:()=>choose(page-1),more:()=>choose(page+1),resume:dismiss,home,retry:()=>start(run.level),next:()=>start(run.level+1),levels:()=>{home();choose(4)},guide,pause};
 act[a]?.();
};
$('overlay').onclick=e=>{if(e.target===$('overlay')&&dialog!=='result')closePanel()};
$('help').onclick=guide;$('levels').onclick=()=>choose(Math.floor((save.open-1)/10));$('pause').onclick=pause;
$('play').onclick=()=>start(save.open);
function home(){run=null;dismiss();$('game').hidden=true;$('pause').hidden=true;$('home').hidden=false;$('play').focus()}
const canvas=$('board'),ctx=canvas.getContext('2d');
let W,H,S,mouth,nozzle,ground,dispY,jar,particles=[],flashes=[],last=0;
function resize(){
 W=innerWidth;H=innerHeight;const d=Math.min(2,devicePixelRatio||1);
 canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0,0);
 const tall=W/H<=1.1;
 S=Math.min(W*.21,H*.22);
 jar=Math.min(W*.165,H*.212);
 ground=H-Math.max(34,Math.min(H*.1,85));
 mouth=ground-jar*1.03;
 dispY=H*(tall?.34:.29);
 nozzle=dispY+S*1.12;
 [...$('dispensers').children].forEach((b,i)=>Object.assign(b.style,{left:lanes[i]*100+'%',width:Math.max(S,54)+'px',height:(S*1.18)+'px',top:dispY+'px'}));
}
for(let i=0;i<3;i++){
 const b=document.createElement('button');b.setAttribute('aria-label','Drop '+names[i+1]);
 b.onpointerdown=e=>{if(e.button===0){unlock();fire(i)}};
 b.onclick=e=>{if(!e.detail)fire(i)};
 $('dispensers').append(b);
}
window.addEventListener('resize',resize);resize();
function hud(){
 $('score').textContent=run.score.toLocaleString()+' pts';
 $('targets').innerHTML=run.targets.map((c,i)=>'<div class="target '+(run.done[i]?'done':'')+'"><span>'+dot(c)+names[c]+'</span><div class="ingredients">'+(run.done[i]?'✓ Done':recipe(c,run.capacity).map(dot).join(' + '))+'</div></div>').join('');
 $('hint').textContent=run.level<=2?'Tap '+names[run.targets[0]].toLowerCase()+' when its line lights up':run.level===3?'One color per flask':run.level===4?'Two matching drops per flask':run.level===6?'Mix yellow and blue in one flask':run.mice.length?'Keep drops away from the mice!':'Match the dots in each recipe';
}
function start(l){
 unlock();dismiss();run=new Run(l,save.slow);beat=0;particles=[];flashes=[];
 $('game').hidden=false;$('pause').hidden=false;$('home').hidden=true;document.activeElement?.blur();
 $('levelNo').textContent='Level '+l;hud();resize();
}
function fire(i){
 if(run&&!paused&&run.fire(i)){
   flashes[i]=run.time+.13;
   note([440,554,659][i],.19,.095,0,.52);
 }
}
document.onkeydown=e=>{
 if(e.repeat)return;
 const key=e.key.toLowerCase();
 if(key==='escape'||key==='p'){
  if(dialog)closePanel();else if(run)pause();return;
 }
 if(dialog)return;
 if(!run){if(key==='enter'&&document.activeElement===document.body)start(save.open);return}
 const i={'1':0,'2':1,'3':2,arrowleft:0,arrowdown:1,arrowup:1,arrowright:2}[key];
 if(i!==undefined){e.preventDefault();unlock();fire(i)}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run&&!dialog)pause()});
window.addEventListener('blur',()=>{if(run&&!dialog)pause()});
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
function dispenser(i){
 const x=W*lanes[i],col=paints[i+1],aim=run.aim(i),lit=aim&&aim!=='mouse'&&run.stock[i];
 const active=flashes[i]>run.time;
 ctx.save();ctx.setLineDash([4,8]);ctx.lineWidth=lit?4:2;ctx.strokeStyle=lit?ice:aim==='mouse'?'#ff808c':'#fff6';
 ctx.beginPath();ctx.moveTo(x,nozzle);ctx.lineTo(x,mouth);ctx.stroke();ctx.restore();
 if(lit){ball(x,mouth,8,'#75ffe8',ice,2);ball(x,mouth,16,null,'#7bfbee99',2)}
 local(x,dispY+(active?4:0),S);
 if(lit){ctx.shadowBlur=23;ctx.shadowColor='#69ffff'}
 rect(-42,0,84,86,24,grad(0,86,'#fcfaff','#a08fef','#5731ac'),lit?'#6cffee':ink,4);
 ctx.shadowBlur=0;
 rect(-36,6,72,72,20,grad(5,73,'#4e396d','#211435'),ink,2);
 if(run.stock[i])rect(-33,9,66,66,18,grad(9,65,'#ffffff',col,col,col,'#3b0a6588'),col,2);
 rect(-24,14,24,6,4,'#fff9');ball(22,27,5,'#fff6');ball(26,39,2.4,'#fffa');
 label(names[i+1],0,35,19);label(run.stock[i],0,58,25);
 rect(-12,93,24,17,5,col,ink,3);rect(-20,83,40,16,5,grad(83,16,'#fcfaff','#7653aa','#50397b'),ink,3);
 rect(-8,97,5,9,2,'#fff9');
 if(W>780&&H>520&&W/H>1.1){ball(36,6,12,'#391965','#c9a7ff',1.8);label(i+1,36,6,16)}
 ctx.restore();
}
function vessel(v){
 const x=W*run.x(v.p),n=v.drops.length,cap=run.capacity;
 local(x,mouth,jar);
 const shapes=['M-23 10V25Q-23 30-34 40C-58 65-42 102 0 102S58 65 34 40Q23 30 23 25V10Z','M-23 10V31L-43 80Q-50 102-30 102H30Q50 102 43 80L23 31V10Z','M-24 10V24Q-24 29-34 33Q-41 37-41 47V85Q-41 102-23 102H23Q41 102 41 85V47Q41 37 34 33Q24 29 24 24V10Z'];
 const path=new Path2D(shapes[v.id]);
 ctx.lineWidth=8;ctx.strokeStyle=ink;ctx.stroke(path);ctx.fillStyle=grad(10,92,'#93e4ff88','#91ccff44','#7060cd88');ctx.fill(path);
 ctx.save();ctx.clip(path);
 if(n){
   const y=96-62*n/cap;
   ctx.fillStyle=paints[v.color];ctx.fillRect(-50,y,100,100);
   ctx.beginPath();ctx.ellipse(0,y,43,4,0,0,Math.PI*2);paint(paints[v.color],'#fff9',1.6);
   ctx.fillStyle='#fff3';ctx.fill();
   for(let j=0;j<5;j++)ball(25*Math.sin(j*12),98-((run.time*17+13*j)%(94-y)),2+j%3,'#fff7');
 }
 rect(-36,43,6,31,3,'#fff9');rect(29,60,4,23,2,'#fff6');ctx.restore();
 ctx.lineWidth=3.5;ctx.strokeStyle=ice;ctx.stroke(path);
 rect(-30,1,60,12,6,grad(1,12,'#fff','#7ca2ce','#cbefff'),ink,2.8);
 rect(-23,4,46,3.8,2,'#4a4482');
 if(n===cap)label('✓',0,62,28);
 else {
   const gap=cap>3?15:18;
   for(let i=0;i<cap;i++)ball((i-(cap-1)/2)*gap,64,6.6,i<n?paints[v.drops[i]]:'#2c124c','#fff',1.7);
 }
 ctx.restore();
}
function mouse(p){
 local(W*run.x(p),ground-Math.min(jar*.85,W*.106)+Math.sin(run.time*13)*2,Math.min(jar*.89,W*.11));
 ctx.lineWidth=4;ctx.strokeStyle='#ff84ae';ctx.beginPath();ctx.moveTo(-16,77);ctx.bezierCurveTo(-68,94,-57,46,-46,60);ctx.stroke();
 ball(-4,68,27,'#c7afed',ink,3);
 for(let a of [-1,1]){ball(a*23,26,19,'#fff3ff',ink,3);ball(a*23,26,13,'#ff85b4');ball(a*17,91,7,'#ff99b8',ink,2)}
 ball(3,47,30,grad(16,60,'#fff','#e3d6fa'),ink,3);
 for(let a of [-1,1]){ball(7+a*13,43,11,'#4ce7ff',ink,4);ball(9+a*13,44,5,ink);ball(11+a*13,41,2,'white')}
 ball(10,57,5,'#fe6795',ink,1.8);ctx.restore();
}
function conveyor(){
 const step=Math.max(32,(H-ground)*.91);
 rect(0,ground+3,W,H-ground,0,grad(ground,step,'#987bc5','#30175b','#180b35'),ink,4);
 for(let x=-step+(run.offset*W)%step;x<W+step;x+=step){
   rect(x,ground,step-2,9,3,'#9b8bea',ink,2);
   ball(x,ground+step*.58,step*.32,'#7355ac',ink,3);
   ball(x,ground+step*.58,step*.19,'#392357','#bc9ef9',2);
 }
}
function splash(i,pts,v){
 const x=lanes[i]*W,y=pts?mouth:ground;
 particles.push({x,y,at:run.time,pts,col:paints[i+1],combo:run.combo});
 if(pts){note(440*2**(Math.min(12,run.combo*2)/12),.36,.1,0,1.2);note(950,.13,.042,.08,1.5)}
 else note(186,.18,.07,0,.4,'triangle');
}
function frame(t){
 const dt=Math.max(0,Math.min(.08,(t-last)/1000));last=t;
 if(run&&!paused){
   const count=run.shots.length;
   run.step(dt,splash);
   if(run.shots.length!==count)hud();
   ctx.clearRect(0,0,W,H);ctx.lineJoin='round';
   conveyor();lanes.forEach((_,i)=>dispenser(i));run.vessels.forEach(vessel);run.mice.forEach(mouse);
   for(const s of run.shots){
     const u=1-(s.at-run.time)/run.delay;
     local(lanes[s.lane]*W,nozzle+(mouth-nozzle)*u*(.5+.5*u),Math.max(33,S*.38));
     ctx.beginPath();ctx.moveTo(0,-39);ctx.bezierCurveTo(-78,56,78,56,0,-39);paint(paints[s.lane+1],ice,4);
     ball(-10,3,6,'#fffb');ctx.restore();
   }
   particles=particles.filter(p=>run.time-p.at<.75);
   for(const p of particles){
     const u=(run.time-p.at)/.75;
     ctx.globalAlpha=1-u*u;
     for(let j=0;j<9;j++)ball(p.x+Math.sin(j*24)*55*u,p.y-130*u*(.5+.55*Math.cos(j*11))+120*u*u,4*(1-u),p.col);
     label(p.pts?'+'+p.pts+(p.combo>1?'  ×'+p.combo:''):'Miss',p.x,p.y-25-48*u,Math.max(18,Math.min(32,W*.036)),p.pts?'#ffe75c':'#ffb5ce');
     ctx.globalAlpha=1;
   }
   if(run.reason)result();
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
