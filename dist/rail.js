'use strict';
// The locomotive is drawn in local wheel coordinates. Wheel rotation, ties and
// connecting rods share one travelled distance, including when steam runs low.
function drawTrain(board,t,still=false,trim=0){
 const c=board.getContext('2d');
 const w=board.clientWidth||720,h=board.clientHeight||260,d=Math.min(2,devicePixelRatio||1);
 if(board.width!==Math.round(w*d)||board.height!==Math.round(h*d)){
   board.width=Math.round(w*d);board.height=Math.round(h*d);
 }
 const s=Math.min(w/418,h/201),width=w/s,height=h/s;
 c.setTransform(s*d,0,0,s*d,0,0);c.clearRect(0,0,width,height);
 const ink='#281031',gold='#ffd163',light='#fff9b3';
 c.lineJoin='round';c.lineCap='round';
 function finish(fill,edge=ink,weight=3){
   if(fill){c.fillStyle=fill;c.fill()}
   if(edge){c.lineWidth=weight;c.strokeStyle=edge;c.stroke()}
 }
 function box(x,y,a,b,r,col,edge=ink,n){
   c.beginPath();if(c.roundRect)c.roundRect(x,y,a,b,r);else c.rect(x,y,a,b);finish(col,edge,n);
 }
 function circle(x,y,r,col,edge=ink,n){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);finish(col,edge,n);
 }
 function line(x,y,a,b,col,n){
   c.beginPath();c.moveTo(x,y);c.lineTo(a,b);finish(null,col,n);
 }
 function shade(y,h,...colors){
   const g=c.createLinearGradient(0,y,0,y+h);
   colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
 }
 const distance=still?0:t.distance,phase=distance/20;
 const floor=height-21;
 c.save();c.translate(0,floor);
 box(-4,1,width+8,26,0,'#392149',null);
 for(let x=-distance%32;x<width;x+=32)box(x,3,21,15,2,'#ac6446',ink,2);
 box(-5,-1,width+10,7,1,shade(-1,7,'#fff1c8','#915669'),ink,2);
 const start=(width-351)*.5+(still?0:Math.min(19,t.index*1.1)-8);
 c.translate(start,0);
 const brass=shade(-113,47,'#ffb034','#ffe46c','#ee7941');
 const body=[['#ff6d58','#db153f','#780e40'],['#83ffed','#0ab8bc','#055980'],['#f5a1ff','#a345e5','#5f1c99'],['#fffda0','#ffaf17','#b83a21']][trim];
 const paint=shade(-99,50,...body);
 const bounce=still?0:Math.sin(phase*2)*.9;
 // Cab and freight car
 c.save();c.translate(0,bounce);
 line(88,-29,135,-29,ink,9);
 for(let j=0;j<3;j++){
   const x=17+j*31,v=t.deck[Math.min(t.deck.length-1,t.index+j)];
   box(x-6,-99,12,20,3,'#a4eeff');
   circle(x,-76,14,paints[v],'#efffff',3);
   circle(x-5,-81,3,'#fffe',null);box(x-9,-102,18,6,2,gold);
 }
 box(0,-72,100,43,9,shade(-72,43,'#38d3bd','#067085'));
 box(-4,-76,108,10,4,gold);
 for(let x of [6,84])box(x,-70,9,42,2,brass,ink,2);
 for(let n=0;n<6;n++)circle(26+n*10,-50,3,n<t.index%6?light:'#512460',ink,1);
 box(115,-127,90,98,8,paint);
 box(127,-119,65,58,8,shade(-117,53,'#190f49','#553073'),gold,4);
 // The engineer leans over the sill.
 c.save();c.translate(159,-85+(still?0:1.6*Math.sin(phase)));
 for(const a of [-1,1]){
   circle(a*18,-8,12,'#fff2e1');circle(a*18,-8,7,'#ff91b9',null);
 }
 circle(0,3,21,'#fff5ea');
 box(-17,-17,33,11,5,'#16488c');box(-13,-12,37,5,2,'#57c6ed',ink,2);
 circle(-1,-12,4,gold,ink,1);
 for(const x of [-5,12]){
   circle(x,3,8,'#34c1eb',ink,2);circle(x+2,3,4,ink,null);circle(x+3,1,1.4,'white',null);
 }
 circle(5,11,4,'#ff5b91',ink,1.7);
 for(const x of [-14,16])circle(x,22,6,'#ffbfd2',ink,2);
 c.restore();
 box(106,-137,106,14,7,shade(-137,14,'#5edffe','#2159a2'));
 box(106,-130,106,5,2,gold,ink,2);
 // Smokestack, boiler, valves, headlight and cowcatcher.
 box(278,-126,24,44,3,'#433758');box(271,-133,38,15,4,'#25214c');
 box(274,-132,32,5,2,gold,null);
 box(220,-112,25,30,10,brass);box(215,-101,35,7,3,gold);
 box(196,-96,124,62,20,paint);
 for(let x of [204,255,293])box(x,-97,9,60,4,brass,ink,2);
 line(215,-85,248,-85,'#fff9',4);
 box(306,-94,18,59,8,'#47325e');
 box(318,-86,17,28,5,gold);
 circle(331,-72,10,light,ink,2);
 circle(232,-63,14,gold,ink,2);circle(232,-63,10,'#152c58',ink,1);
 line(232,-63,232+8*Math.sin((t.pressure-50)*.027),-63-8*Math.cos((t.pressure-50)*.027),'#ff6655',3);
 box(109,-46,222,17,6,'#245175');
 line(122,-41,319,-41,light,3);
 for(let j=0;j<4;j++)line(302+j*8,-30,318+j*9,-6,ink,9);
 for(let j=0;j<4;j++)line(302+j*8,-30,318+j*9,-6,'#ff7c37',5);
 line(313,-6,351,-6,ink,5);
 c.restore();
 // Wheels roll without slipping, with the piston pins 9 units off center.
 function wheel(x,r){
   c.save();c.translate(x,-r);c.rotate(distance/r);
   circle(0,0,r,'#312451');circle(0,0,r-4,'#9b234e',gold,2);
   for(let j=0;j<4;j++){c.rotate(Math.PI/4);line(-r+5,0,r-5,0,'#ff9163',2.8)}
   circle(0,0,r*.3,gold,ink,2);c.restore();
 }
 for(const x of [19,81])wheel(x,16);
 for(const x of [149,209,269])wheel(x,20);
 const dx=9*Math.cos(phase),dy=9*Math.sin(phase)-20;
 line(149+dx,dy,269+dx,dy,ink,9);line(149+dx,dy,269+dx,dy,'#d7f0ff',5);
 for(const x of [149,209,269])circle(x+dx,dy,4,gold,ink,1.6);
 if(!still)for(let j=0;j<7;j++){
   const age=(t.time*.75+j/7)%1;
   c.globalAlpha=(1-age)*.88;
   circle(290-age*(65+t.speed*.37),-138-56*age-9*Math.sin(age*Math.PI),5+17*age,t.boost?'#fff5a6':'#fffdf9',null);
 }
 c.restore();
}

let railRun=null,railDemo=null;
const railMark='<svg aria-hidden="true" viewBox="0 0 56 50"><g stroke="#3d1645" stroke-width="2.7" stroke-linejoin="round"><path fill="#f94164" d="M5 10H25V21H37V10H45V21Q51 21 51 35H5Z"/><rect x="2" y="6" width="26" height="6" rx="3" fill="#ffc545"/><rect x="10" y="16" width="10" height="10" rx="2" fill="#b9ffff"/><path d="M33 8H49V13H33ZM3 31H52V37H3Z" fill="#fff492"/><circle cx="13" cy="39" r="7" fill="#ffd239"/><circle cx="30" cy="39" r="7" fill="#ffd239"/><circle cx="45" cy="40" r="6" fill="#ffd239"/></g><path fill="#fff" d="M26 3Q28-1 35 1Q42-1 42 6Q38 3 35 5Q28 8 26 3"/></svg>';
const railScene='<div id="valley"><canvas id="railCanvas" role="img" aria-label="A mouse engineer driving a steam train loaded with color flasks"></canvas></div>';
const railKeys=()=>['Red','Yellow','Blue'].map((name,i)=>'<button class="colorKey" style="--key:'+paints[i+1]+'" data-action="rail-'+(i+1)+'">'+dot(i+1)+'<span>'+name+'</span></button>').join('');
const coats=['Cherry','Lagoon','Amethyst','Sunrise'];
const railBest=scenic=>(save.best[scenic?'scenic':'express']||0).toLocaleString();
const railButton=()=>btn('rail-open',railMark+'<span>Steam Express<small>18 deliveries · 3 stops</small></span><i>'+icon('play')+'</i>','arena railEntry');

function whistle(){
 for(const f of [523,659]){note(f,.32,.045,0,1.08);note(f*1.08,.48,.055,.23,.96)}
}
function depot(){
 railRun=null;
 railDemo=new Railway(true,()=>.5);
 const rank=save.railStars||0;
 const paint=btn('rail-coat','Paint · '+coats[save.coat],'coat');
 const unlockHint=['Finish either route to unlock Lagoon.','Win Express to unlock Amethyst.','Win Express without mistakes for Sunrise.','All four train colors unlocked!'][rank];
 const text='<p>Match the drops in any order to fuel the train. Four clean deliveries double your next three scores. Earn up to 12 lab gears per trip.</p>';
 const buttons=btn('rail-go','Express<small>Keep steam up · Best '+railBest(false)+'</small>','gold')+btn('rail-easy','Scenic<small>No timer · Best '+railBest(true)+'</small>');
 modal('depot','Steam Express',railScene+'<div class="railIntro">'+text+'<div class="rideChoices">'+buttons+'</div><div class="paintPicker">'+paint+'<small>'+unlockHint+'</small></div></div>');
 railPaint(railDemo);
}
function depart(scenic){
 railDemo=null;railRun=new Railway(scenic);
 railPlay();whistle();
}
function railPlay(){
 const t=railRun;t.halted=false;last=0;
 const gauge='<div class="steamGauge"><span id="steamLabel"></span><div><div id="steamFill"></div></div></div>';
 const order='<div class="ticket"><div id="freight" aria-live="polite"></div><div id="peek"></div></div>';
 const status='<div class="tripHeader"><span id="stopName"></span><span id="tripPoints"></span></div>';
 const deck='<div class="controlDeck">'+gauge+order+'<div id="railHint" role="status"></div><div class="pads">'+railKeys()+'</div></div>';
 modal('rail','Steam Express',btn('rail-pause','<i>'+icon('pause')+'</i>','round close')+'<div class="tracks">'+status+railScene+'<div id="routeDots"></div></div>'+deck,false);
 $('panel').querySelector('.close').setAttribute('aria-label','Pause Steam Express');
 t.viewKey='';railPaint(t);
}
function railPause(){
 const t=railRun;if(!t||t.end)return;
 t.halted=true;
 modal('railPause','Paused','<p>'+stops[t.stop]+' · '+t.index+'/18 delivered<br>'+t.score+' points · '+t.gears+' gears</p><p>Tap the ingredients in any order. Keys 1, 2 and 3 select red, yellow and blue. '+(t.scenic?'There’s no time limit.':'A wrong color costs 12 steam. A delivery adds 14, or 34 at a station.')+'</p>'+btn('rail-resume','Resume','gold')+'<div class="actions">'+btn('rail-retry','Restart')+btn('rail-open','Depot')+btn('rail-home','Home')+'</div>');
}
function railResult(){
 const t=railRun,win=t.end==='win',previous=save.railStars||0;
 bankRoute(save,t);persist();
 t.halted=true;
 const unlocked=previous<save.railStars?'<p>New paint · '+coats.slice(previous+1,save.railStars+1).join(' + ')+'</p>':'';
 const details='<p>'+t.index+' / 18 deliveries · '+t.peak+' best streak<br>'+t.score.toLocaleString()+' pts · Best '+railBest(t.scenic)+'<br>+'+t.gears+' lab gears</p>';
 modal('railEnd',win?'All aboard!':'Out of steam',railScene+'<div class="railIntro">'+details+unlocked+btn('rail-retry','Ride again','gold')+'<div class="actions">'+btn('rail-open','Depot')+btn('rail-lab','Lab Tycoon')+btn('rail-home','Home')+'</div></div>');
 railPaint(t);
 if(win)whistle();else note(245,.58,.09,0,.4,'triangle');
}
function railAction(action){
 if(action==='open')return depot();
 if(action==='coat'){
   if(!save.railStars){$('panel').querySelector('.coat').textContent='Win a trip first';return}
   save.coat=(save.coat+1)%(save.railStars+1);persist();depot();plop(450,true);return;
 }
 if(action==='go'||action==='easy')return depart(action==='easy');
 if(action==='home'||action==='lab'){
   railRun=railDemo=null;dismiss();
   if(action==='lab')openLab();return;
 }
 if(!railRun)return;
 if(action==='pause')return railPause();
 if(action==='resume')return railPlay();
 if(action==='retry')return depart(railRun.scenic);
 if(dialog==='rail')railDrop(+action);
}
function railDrop(n){
 const t=railRun;if(!t)return;
 const event=t.press(n);
 if(event==='ignore')return;
 if(event==='miss'){buzz(35);note(235,.18,.085,0,.46,'triangle')}
 else{
   plop([0,240,311,392][n],event!=='drop');
   if(event==='cargo'||event==='station'){
     buzz(12);note(494*(1+t.streak%4*.25),.24,.05,.05,1.35);
     if(event==='station'){bankRoute(save,t);persist();if(!t.end)whistle()}
   }
 }
 if(t.end)railResult();else railPaint(t);
}
function railPaint(t){
 const scene=$('valley'),board=$('railCanvas');
 const w=board.clientWidth||720,h=board.clientHeight||260;
 const sw=Math.max(w,3.05*h);
 scene.style.backgroundSize=sw+'px '+sw+'px';
 const pan=reduced?.5:.5+.36*Math.sin(t.distance/820);
 scene.style.backgroundPosition=pan*100+'% '+(t.stop*50)+'%';
 drawTrain(board,t,reduced,save.coat);
 if(dialog!=='rail')return;
 const label=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
 label('steamLabel',t.scenic?'Scenic':Math.ceil(t.pressure)+'% steam');
 $('steamFill').style.transform='scaleX('+t.pressure/100+')';
 $('steamFill').className=t.pressure<27?'low':t.boost?'charged':'';
 const hint=!t.begun?'Tap the matching colors to depart':t.until>t.time&&t.signal?t.signal:t.boost?'Double points · '+t.boost+' left':t.pressure<27?'Low steam! Finish a mix':t.streak%4+' / 4 to double points';
 label('railHint',hint);
 const key=t.index+'-'+t.spent.join()+':'+t.streak;
 if(t.viewKey===key)return;
 t.viewKey=key;
 label('stopName',stops[t.stop]+' · '+(t.stop+1)+'/3');
 label('tripPoints',t.score.toLocaleString()+' pts');
 $('routeDots').innerHTML=Array.from({length:6},(_,i)=>'<i class="'+(i<t.index%6?'full':i===t.index%6?'due':'')+'"></i>').join('')+'<span>'+t.index+' / 18</span>';
 const ingredients=t.ingredients.map((n,i)=>'<span class="'+(t.spent.includes(i)?'punched':'')+'">'+dot(n)+'<small>'+names[n]+'</small></span>').join('');
 $('freight').innerHTML='<b>'+dot(t.target)+names[t.target]+'</b><div>'+ingredients+'</div>';
 const next=t.deck[t.index+1];
 $('peek').innerHTML=next==null?'Last stop':'Next'+dot(next)+'<small>'+names[next]+'</small>';
}
function railFrame(dt){
 if(document.hidden)return;
 if(dialog==='depot'&&railDemo){
   railDemo.time+=Math.min(.1,dt);railPaint(railDemo);return;
 }
 if(!railRun||dialog!=='rail')return;
 const t=railRun;
 const beat=Math.floor(t.distance/61);
 t.tick(dt);
 if(t.end)return railResult();
 if(beat!==Math.floor(t.distance/61)){
   note(140,.13,.024,0,.38,'triangle');
   if(save.music)note([196,247,294,392,330,294,247,294][beat%8]*(t.boost?2:1),.29,.033,0,.995,'triangle',true);
 }
 railPaint(t);
}
function clearRail(){
 if(dialog==='rail'){railPause();return}
 if(dialog==='railPause'){railPlay();return}
 railRun=railDemo=null;dismiss();
}
