// Shared clock and deterministic input playback. One step is 1/120 s.
const multiModes=['multi','code','busy','lobby','local','race','result','error','pick'];
const roomInput=document.querySelector('#room'), limit=5400;
const liveBase='https://starhop-starlit-paws.aravindksubhash.chatgpt.site/';
let race=null,quiet=false,notice='',copyAt=-10,busyID=0;
roomInput.addEventListener('input',()=>{roomInput.value=roomInput.value.replace(/\D/g,'').slice(0,6);notice=''});
function onlineLink(action){
 if(location.protocol!=='file:')return false;
 location.href=liveBase+'?play='+action;return true
}
function openMulti(){
 roomInput.hidden=true;notice='';change('multi');chime([440,659]);
 if(location.protocol!=='file:'&&location.search)history.replaceState(null,'',location.pathname)
}
function enterCode(code=''){
 if(onlineLink('join'))return;
 notice='';roomInput.value=code;change('code');roomInput.hidden=false
}
function join(){
 if(mode!=='code')return;
 if(roomInput.value.length!==6){notice='ENTER SIX DIGITS';return}
 const code=roomInput.value;roomInput.hidden=true;chooseOnline('join',code)
}
function closeRace(){
 const r=race;race=null;busyID++;roomInput.hidden=true;
 if(r&&!r.local&&r.code)requestRace({action:'leave',code:r.code,id:r.id}).catch(()=>{});
 if(location.protocol!=='file:'&&location.search)history.replaceState(null,'',location.pathname);
 change('home')
}
function errorScreen(message){
 race=null;roomInput.hidden=true;notice=message;change('error');say(message)
}
async function requestRace(payload){
 const controller=new AbortController(),stop=setTimeout(()=>controller.abort(),6500);
 try{
   const res=await fetch('/api/race',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),cache:'no-store',signal:controller.signal});
   const data=await res.json();
   if(!res.ok||data.error)throw Object.assign(new Error(data.error||'ROOM UNAVAILABLE'),{permanent:res.status<500});
   return data
 }finally{clearTimeout(stop)}
}
async function connect(action,code){
 if(onlineLink('create'))return;
 let seq=++busyID;roomInput.hidden=true;change('busy');notice='';
 const id=crypto.randomUUID(),begin=performance.now();
 try{
   const data=await requestRace({action,code,id,profile:players[0]});if(seq!==busyID)return;
   const end=performance.now();
   race={...data,id,identity:players[0],local:false,offset:data.now-(begin+end)*.5,best:end-begin,last:end,ready:false,again:false,exit:false,active:false,copy:false};
   if(location.search)history.replaceState(null,'',location.pathname);
   change('lobby');say('Room '+data.code);chime([523,784]);sync(race)
 }catch(e){if(seq===busyID)errorScreen(e.permanent?e.message:'CONNECTION FAILED')}
}
function kickSync(){if(!race||race.local)return;clearTimeout(race.timer);if(!race.pending)sync(race)}
async function sync(r){
 if(r!==race||r.pending||r.local)return;
 if(mode!=='race'&&t-changedAt>900){errorScreen('ROOM EXPIRED');return}
 r.pending=true;
 const begin=performance.now(),g=r.runs?.[0];
 const req={action:'sync',code:r.code,id:r.id,round:r.round,ready:r.ready,again:r.again};
 if(!r.active)req.profile=r.identity;
 if(g&&r.active)Object.assign(req,{through:g.step,events:g.events.slice(r.players[r.me].events.length),done:g.done});
 try{
   const data=await requestRace(req);if(race!==r)return;
   const end=performance.now(),diff=end-begin;
   r.last=end;r.slow=false;
   if(diff<r.best&&!r.active){r.best=diff;r.offset=data.now-(begin+end)/2}
   if(data.players.length>r.players.length)chime([587,880]);
   r.players=data.players;
   const other=data.players[1-r.me];
   if(other&&(other.left||data.now-other.seen>(r.active&&mode==='race'?20000:125000))){
     if(mode==='result'){r.gone=true;return}
     errorScreen('FRIEND LEFT THE ROOM');return
   }
   if(data.start&&(data.round!==r.round||!r.active)){
     r.start=data.start;r.seed=data.seed;r.round=data.round;beginRace(r)
   }
 }catch(e){
   if(race!==r)return;
   if(e.permanent||performance.now()-r.last>20000){errorScreen(e.permanent?e.message:'CONNECTION LOST');return}
   r.slow=true
 }finally{
   r.pending=false;
   if(r===race&&!r.gone)r.timer=setTimeout(()=>sync(r),r.slow?920:mode==='race'?300:r.again||r.ready&&mode==='lobby'?485:930)
 }
}
async function inviteFriend(){
 const r=race;
 const url=location.origin+location.pathname+'?room='+r.code;
 try{
   if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'Starhop',text:'Race me in Starhop!',url});
   else{await navigator.clipboard.writeText(url);copyAt=t}
 }catch(e){
   if(e.name!=='AbortError')prompt('Copy this invite link',url)
 }
}
function localRace(){
 race={local:true,players:players.slice(),me:0,offset:0,start:performance.now()+3100,seed:floor(Math.random()*2147483647)};
 beginRace(race)
}
function beginRace(r){
 r.exit=false;r.active=true;r.again=false;r.started=false;r.count=5;
 r.runs=[makeRun(r.seed),makeRun(r.seed)];
 r.runs.forEach((g,i)=>{
   g.slot=i?1-r.me:r.me;g.player=profile(r.players[g.slot],g.slot)
 });
 change('race');say('Race starts in 3. Highest score wins.');beat=0;noteAt=0
}
function withPlayer(g,silent,fn){
 let old=fx;quiet=silent;fx=g.fx;fn();g.fx=fx;fx=old;quiet=false
}
function raceJump(index){
 let r=race;if(!r||!r.started||r.exit)return;
 let g=r.runs[index];
 if(g.done||g.recover>0||g.events.length>=600||g.events.at(-1)===g.step)return;
 audioOn();g.events.push(g.step);
 withPlayer(g,false,()=>{if(!jump(g))g.buffer=.115})
}
function simulate(g,until,opponent){
 withPlayer(g,!!opponent,()=>{
   while(!g.done&&g.step<until){
     if(opponent&&opponent.events[g.cursor]===g.step){
       if(!jump(g))g.buffer=.115;
       g.cursor++
     }
     if(g.recover>0)g.recover--;else physics(g,1/120);g.step++;
     if(g.step>=limit)g.done=true
   }
 })
}
function updateRace(){
 const r=race,now=performance.now()+r.offset,delta=now-r.start;
 r.elapsed=delta;
 if(delta<0){
   let count=ceil(-delta/1000);
   if(count!==r.count){tone(523,523,.16);r.count=count}return
 }
 if(!r.started){
   r.started=true;chime([659,988]);
   r.runs.forEach((g,i)=>withPlayer(g,i===1,()=>jump(g)))
 }
 const tick=min(limit,floor(delta*.12)),[a,b]=r.runs;
 const peer=!r.local&&r.players[1-r.me];
 simulate(a,tick,null);
 if(r.local)simulate(b,tick,null);
 else{
   const end=peer.done?peer.through:min(peer.through,max(0,tick-86));
   simulate(b,end,peer);
   if(peer.done&&b.step>=peer.through)b.done=true
 }
 if(!a.done)music();
 if(a.done&&b.done&&(r.local||r.players.every(p=>p.done))){
   const high=r.local?max(a.score,b.score):a.score;
   if(high>record){record=high;save('best',record)}
   r.exit=false;change('result');say('Race complete. '+tag(a.player,a.slot)+' '+a.score+' to '+tag(b.player,b.slot)+' '+b.score);
   chime(a.score>=b.score?[523,659,784,1047]:[587,494,392])
 }
}
function raceView(){
 const r=race,full=H,top=TOP,bottom=BOT,mid=(full+TOP-BOT)/2;
 const size=clamp(unit*30,36,52),k=size/20;
 for(let i=0;i<2;i++){
    const g=r.runs[i],y=i?mid:top;
    c.save();c.translate(0,y);H=(full-top-bottom)*.5;TOP=0;BOT=0;
    c.beginPath();c.rect(0,0,W,H);c.clip();
    if(i)rect('rgba(47,25,110,.27)',0,0,W,H);
    const old=fx;fx=g.fx;stage(g,true);fx=old;
    const name=tag(g.player,g.slot),shade=laneColor(g.slot);
    nameText(name,EDGE+size*.45,size*.55,k*.98,shade,W-2*EDGE-size*3.45,'left');
    label(String(g.score).padStart(4,'0'),EDGE+size*.45,size*1.13,k*1.18,cream,'left',true);
    if(g.done)label(g.step>=limit?'TIME UP':'FINISHED',W*.5,H*.45,3.1*unit,cream,'center',true);
    else if(g.recover>0)label('FELL!  -10',W*.5,H*.35,2.7*unit,pink,'center',true);
    else if(r.local&&r.elapsed<2300)label(i?'UP OR TAP HERE':'SPACE OR TAP HERE',W*.5,H*.31,2.24*unit,cream,'center',true);
    c.restore()
 }
 H=full;TOP=top;BOT=bottom;
 rect(ink,0,mid-2*k,W,4*k);rect('#a77bd9',0,mid-k,W,k);
 let text=r.slow?'RECONNECTING':r.elapsed<0?(r.count>3?'GET READY':String(r.count)):r.elapsed<550?'GO!':(ceil(max(0,45000-r.elapsed)/1000)+' S');
 const width=max(90,text.length*18)*unit;
 pixelPanel((W-width)/2,mid-17*unit,width,34*unit,3*unit,ink);
 label(text,W*.5,mid,2.65*unit,cream,'center',true,0);
 let right=W-EDGE-size*.88;
 button('mute',sound?'Mute sound':'Turn sound on',right-size*1.3,top+size*.83,size,size,toggle,'blue',sound?'sound':'mute');
 button('quitRace','Exit race',right,top+size*.83,size,size,()=>{r.exit=true},'blue','home');
 if(r.exit){
   rect('rgba(21,12,47,.74)',0,0,W,H);
   label('LEAVE THIS RACE?',W*.5,mid-68*unit,2.55*unit,cream,'center',true);
   button('stay','Keep racing',W*.5,mid,209*unit,43*unit,()=>r.exit=false);
   button('leave','Leave',W*.5,mid+58*unit,209*unit,43*unit,closeRace,'blue')
 }
}
function multiScreen(){
 if(mode==='pick'){drawPicker();return}
 if(mode==='race'){raceView();return}
 const q=min((H-TOP-BOT)/410,(W-EDGE*2)/355,1.72),m=W*.5,y=TOP+(H-TOP-BOT)*.5;
 const a=m-160*q,d=y-172*q;
 rect('rgba(22,8,68,.42)',0,0,W,H);
 pixelPanel(a,d+4*q,320*q,344*q,4*q,deep,3);
 pixelPanel(a,d,320*q,344*q,4*q,ink,3);
 pixelPanel(a+3*q,d+3*q,314*q,338*q,4*q,'#ad87f3',3);
 pixelPanel(a+6*q,d+6*q,308*q,332*q,3*q,'#312069',3);
 function row(txt,x,col=cream,size=1.92,b=false){
   label(txt,m,d+x*q,min(size,276/(txt.length*(b?7:6)))*q,col,'center',b)
 }
 function title(txt){
   row(txt,42,gold,min(3.65,32/txt.length),true);
   for(let i of [-1,1])sparkle(m+i*133*q,d+42*q,(6+sin(anim*3))*q)
 }
 function btn(id,name,sy,fn,alt=false){
  button(id,name,m,d+sy*q,242*q,42*q,fn,alt?'blue':'pink','',2.12*q)
 }
 function back(name='Back',fn=closeRace){
   target('back',name,m,d+312*q,182*q,33*q,fn);row(name,312,'#efe0ff',1.88)
 }
 const r=race;
 if(mode==='multi'){
  title('2 PLAYERS');row('FALL AND LOSE 10 POINTS',82);
  btn('create','Create room',130,()=>chooseOnline('create'));
  btn('join','Join room',187,()=>enterCode(),true);
  btn('local','Same device',255,()=>chooseLocal(),true);back()
 }else if(mode==='local'){
  title('SPLIT SCREEN');
  showPair(players,-1,m,d+125*q,q,i=>i?'BOTTOM / UP':'TOP / SPACE');
  row('TAP YOUR HALF TO JUMP',197);
  row('45 SECONDS. MOST POINTS WINS.',223,'#ffdced',1.62);
  btn('begin','Start race',265,localRace);back('Edit players',()=>chooseLocal());
 }else if(mode==='code'){
  title('JOIN ROOM');row('ENTER THE SIX DIGIT CODE',99);
  const style='left:'+(m-105*q)+'px;top:'+(d+131*q)+'px;width:'+210*q+'px;height:'+48*q+'px;font-size:'+22*q+'px';
  if(roomInput.dataset.layout!==style){roomInput.style.cssText=style;roomInput.dataset.layout=style}
  if(notice)row(notice,209,pink);
  btn('enter','Join race',254,join);back('Back',openMulti)
 }else if(mode==='busy'||mode==='error'){
  title(mode==='busy'?'CONNECTING':'ROOM CLOSED');
  if(mode==='error'){row(notice,144);btn('retry','Try again',231,openMulti)}
  else coin(m,d+165*q,54*q,anim*4);
  back('Main menu')
 }else if(mode==='lobby'){
  row('ROOM CODE',28,gold,2.15,true);row(r.code,61,cream,3.75,true);
  let pair=r.players.slice();pair[r.me]={...r.identity,ready:r.ready};
  showPair(pair,r.me,m,d+137*q,q,(i,p,own)=>!p?'FOR A FRIEND':(own?'YOU':'RIVAL')+(p.ready?' / READY':''));
  if(r.slow)row('RECONNECTING',213,pink);
  else if(!pair[1-r.me])btn('invite',t-copyAt<2?'Link copied!':'Invite friend',213,inviteFriend,true);
  else row('45 SECONDS. FALLS COST 10.',212,cream,1.65);
  if(!r.ready){
    button('editSeat','Edit player',m-67*q,d+265*q,144*q,40*q,editSeat,'blue','',1.7*q);
    button('readyUp','Ready',m+81*q,d+265*q,116*q,40*q,()=>{r.ready=true;kickSync()},'pink','',2.15*q)
  }else row('YOU ARE READY',262,'#95ffe1',2.2,true);
  back('Leave room')
 }else if(mode==='result'){
  const [g,h]=r.runs;
  const winner=g.score>h.score?g:h;
  if(g.score===h.score)title('A TIE!');
  else nameText(tag(winner.player,winner.slot)+' wins!',m,d+38*q,3.35*q,gold,275*q);
  for(let i=0;i<2;i++){
    let x=m+(i?72:-72)*q,u=r.runs[i];
    cat(x,d+121*q,1.45*q,anim,'sit',u.stars>=10,0,u.player.coat);
    nameText(tag(u.player,u.slot),x,d+145*q,2*q,laneColor(u.slot),132*q);
    label(u.score,x,d+176*q,3.1*q,cream,'center',true)
  }
  if(r.gone)row('FRIEND LEFT THE ROOM',240,pink);
  else if(r.again)row('REMATCH REQUESTED',247,pink);
  else{
    if(!r.local&&r.players[1-r.me].again)row('FRIEND WANTS A REMATCH',215,pink,1.7);
    btn('again','Rematch',257,()=>{if(r.local)localRace();else{r.again=true;kickSync()}})
  }
  back('Main menu')
 }
}
if(location.protocol!=='file:'){
 const query=new URLSearchParams(location.search);
 if(/^\d{6}$/.test(query.get('room')))enterCode(query.get('room'));
 else if(query.get('play')==='join')enterCode();
 else if(query.get('play')==='create')openMulti()
}
