const get=k=>{try{return localStorage.getItem('starhop.'+k)}catch{return null}};
function save(k,v){try{localStorage.setItem('starhop.'+k,v)}catch{}}
const say=s=>document.querySelector('#status').textContent=s;
let record=Number(get('best'))||0,royal=get('king')==='yes',sound=get('sound')!=='off',audio;
let mode='home',game=null,first=null,bestUp=false,changedAt=0,pausedTime=0;
let fx=[],petAt=-20,noteAt=0,beat=0;
function audioOn(){
 if(!sound)return;
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume()}catch{}
}
function tone(f,f2,d,v=.05,wave='sine',delay=0){
 if(quiet||!audio||!sound||audio.state!=='running')return;
 let at=audio.currentTime+delay,osc=audio.createOscillator(),amp=audio.createGain();
 osc.type=wave;osc.frequency.setValueAtTime(f,at);osc.frequency.exponentialRampToValueAtTime(f2,at+d);
 amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(v,at+.009);amp.gain.exponentialRampToValueAtTime(.0001,at+d);
 osc.connect(amp).connect(audio.destination);osc.start(at);osc.stop(at+d+.02)
}
function chime(pitches,d=.09){pitches.forEach((p,i)=>tone(p,p,.26,.055,'triangle',d*i))}
function music(){
 if(!sound||!audio||audio.currentTime<noteAt||(mode!=='run'&&mode!=='race'))return;
 noteAt=audio.currentTime+.176;
 const chords=[[261.63,329.63,392,493.88],[220,261.63,329.63,392],[174.61,220,261.63,329.63],[196,246.94,293.66,440]];
 const chord=chords[floor(beat/16)%4];
 const i=[0,-1,2,3,-1,2,1,-1,0,2,-1,1,3,-1,2,-1][beat%16];
 if(i>=0)tone(chord[i],chord[i],.39,.018,'triangle');
 if(beat%4===0)tone(chord[0]/2,chord[0]/2,.48,.034);
 beat++;
}
function change(name){
 if(name!=='pick'){document.querySelector('#nickname').hidden=true}
 mode=name;changedAt=t;
 const desc={home:'Starhop. Press Space to play.',help:'Tap or press Space to jump. Tap again in the air for a double jump. Collect ten stars in one run to get a crown.',run:'Jump with Space or tap. Press Escape to pause.',pause:'Paused',ready:'Pass it on. Player two plays the same course.',over:'Run over. Score '+(game?.score||0)+'. Best '+record+'.'};
 say(desc[name]||'')
}
function newRound(seed=floor(Math.random()*2147483647),opponent=null){
  const lastPlayer=game?.player;
  first=opponent;bestUp=false;fx=[];beat=0;noteAt=0;
  game=makeRun(seed);
  game.slot=opponent===null?0:(lastPlayer?.slot===1?0:1);
  game.challenger=lastPlayer;
  game.player={...players[game.slot],slot:game.slot};
  change('run');jump(game)
}
function makeRun(seed){
  const r=rng(seed);
  const initial={x:-400,y:0,w:446,i:0,art:island(165,13)};
  const g={step:0,done:false,fx:[],events:[],cursor:0,seed,r,items:[initial],x:0,y:0,vy:0,stand:initial,jumps:0,grace:0,buffer:0,
    speed:205,clock:0,score:0,stars:0,maxIsland:0,hit:0,unlock:-10,trail:[],age:0};
  populate(g);return g
}
function populate(g){
  const list=g.items;
  while(list.at(-1).x<g.x+2200){
    const prev=list.at(-1),i=prev.i+1,r=g.r,d=min(1,(i-1)/32);
    let width=i===1?244:floor(199+44*r()-50*d);
    const gap=i===1?73:round((205+min(i*3,107))*(.356+r()*.098+d*.14));
    const high=i>3&&i%5===0;
    const y=i===1?-8:round(clamp(prev.y+(r()-.51)*(65+d*28),-66,38));
    const x=prev.x+prev.w+gap;
    const sy=min(prev.y,y)-(high?157:97);
    let gems=[{x:x-gap*.5,y:sy}];
    if(i>1&&i%3!==1)gems.push({x:x+width*.53,y:y-32});
    if(high)gems.push({x:x-gap*.5+49,y:sy+7});
    let art=island(round(width/2.75),floor(r()*1e6));
    list.push({x,y,w:width,i,art,gems});
  }
  while(list[0].x+list[0].w<g.x-1250)list.shift()
}
function burst(x,y,kind,n){
 if(quiet)return;
 for(let i=0;i<n;i++){
   let a=Math.random()*PI*2,v=24+Math.random()*86,life=.25+Math.random()*.35;
   fx.push({x,y,kind,vx:cos(a)*v,vy:-abs(sin(a))*(kind==='dust'?.45:1)*v,life,span:life,size:2+Math.random()*4,color:(kind==='dust'?['#fff4be','#e2ffe7']:['#fff7ad','#ffb73c','#fff','#ff9bc2'])[i% (kind==='dust'?2:4)]})
 }
}
function jump(g){
  if(g.stand||g.grace>0){
    g.jumps=1;g.vy=-462;g.grace=0;g.stand=null;
    tone(270,710,.16,.06,'triangle');burst(g.x,g.y,'dust',7)
  }else if(g.jumps<2&&g.y<125){
    g.jumps=2;g.vy=-420;
    tone(490,1050,.2,.064,'triangle');burst(g.x,g.y,'twinkle',13)
  }else return false;
  g.buffer=0;return true
}
function award(g){
  g.stars++;g.score+=5;g.hit=.25;if(quiet)return;
  let f=[523.25,659.25,784,880,1046.5][(g.stars-1)%5];tone(f,f,.26,.053);tone(f*1.5,f*1.5,.29,.038,'triangle',.064);
  if(g.stars===10){
    g.unlock=g.clock;royal=true;save('king','yes');
    chime([523,659,784,1047,1319],.095);
    burst(g.x,g.y-50,'twinkle',42)
  }
}
function finish(g){
  if(mode==='race'){
    const next=g.items.find(p=>p.x+p.w>=g.x+130);
    g.score=max(0,g.score-10);g.x=max(g.x,next.x+12);g.y=next.y;
    g.vy=0;g.stand=next;g.jumps=0;g.buffer=0;g.grace=0;
    g.maxIsland=next.i;g.trail=[];g.recover=142;
    tone(285,108,.31,.06,'triangle');return
  }
  bestUp=g.score>record;
  if(bestUp){record=g.score;save('best',record);chime([392,523,659,784],.12)}
  else chime([392,329.63,261.63],.13);
  change('over')
}
function physics(g,dt){
  g.clock+=dt;g.speed=min(312,205+g.maxIsland*3);g.x+=dt*g.speed;
  g.grace-=dt;g.buffer-=dt;g.hit=max(0,g.hit-dt);g.age+=dt;
  if(g.stand){
    if(g.x>g.stand.x+g.stand.w+9){g.stand=null;g.grace=.105;g.jumps=1}
  }
  if(!g.stand){
    const before=g.y;
    g.vy+=1200*dt;g.y+=g.vy*dt;
    if(g.vy>0)for(const p of g.items){
      if(before<=p.y&&p.y<=g.y&&g.x+12>=p.x&&g.x-9<=p.x+p.w){
        g.stand=p;g.y=p.y;g.vy=0;g.jumps=0;g.age=0;
        if(p.i>g.maxIsland){g.maxIsland=p.i;g.score+=10}
        burst(g.x,g.y,'dust',7);tone(146,98,.092,.035);
        if(g.buffer>0)jump(g);
        break
      }
    }
  }
  if(g.y>255){finish(g);return}
  populate(g);
  for(const p of g.items){
    if(!p.gems||p.x>g.x+270||p.x+p.w<g.x-50)continue;
    for(const a of p.gems){
      if(!a.got&&abs(a.x-g.x)<33&&abs(a.y-(g.y-28))<42){
        a.got=true;award(g);burst(a.x,a.y,'twinkle',15)
      }
    }
  }
  if(!g.stand&&g.y<60)g.trail.push({x:g.x-18,y:g.y-17,time:g.clock});
  while(g.trail.length&&g.clock-g.trail[0].time>.29)g.trail.shift();
  for(const a of fx){a.life-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=210*dt}
  fx=fx.filter(a=>a.life>0)
}
function tap(){
 audioOn();
 switch(mode){
   case 'home':newRound();break;
   case 'race':raceJump(0);break;
   case 'run':if(!jump(game))game.buffer=.115;break;
   case 'pause':change('run');break;
   case 'help':change('home');break;
   case 'ready':newRound(game.seed,game.score);break;
   case 'over':if(t-changedAt>.38)newRound();break;
 }
}
function pause(){
 if(mode==='pick'){cancelPick();return}
 if(multiModes.includes(mode)){if(mode==='race')race.exit=!race.exit;else closeRace();return}
 if(mode==='run'){change('pause');tone(440,330,.12)}
 else if(mode==='pause')tap();
 else if(mode==='help'||mode==='ready')change(mode==='help'?'home':'over');
 else if(mode==='over')change('home')
}
function toggle(){
 sound=!sound;save('sound',sound?'on':'off');
 if(sound){audioOn();chime([523,784])}else if(audio?.state==='running')audio.suspend().catch(()=>{})
}
function pet(){
 if(t-petAt<.4)return;
 petAt=t;audioOn();tone(550,930,.14,.046,'triangle');tone(920,635,.24,.048,'triangle',.12)
}
function leave(){if(mode==='run')change('pause')}
addEventListener('blur',leave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.target===nickname){
   if(e.isComposing)return;
   if(e.key==='Enter'){e.preventDefault();nickname.blur()}
   if(e.key==='Escape'){e.preventDefault();cancelPick()}
   return
 }
 if(e.target===roomInput){if(e.key==='Enter')join();if(e.key==='Escape')openMulti();return}
 if(mode==='race'&&race?.local&&['KeyW','ArrowUp','Space','Enter'].includes(e.code)){
   e.preventDefault();if(!e.repeat)raceJump(['KeyW','Space'].includes(e.code)?0:1);return
 }
 if(e.code==='KeyM'&&!e.repeat){toggle();return}
 if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)pause();return}
 if(e.code==='KeyR'&&mode==='over'&&!e.repeat){tap();return}
 if(!['Space','Enter','ArrowUp','KeyW'].includes(e.code))return;
 if(e.target.tagName==='BUTTON'&&['Space','Enter'].includes(e.code))return;
 e.preventDefault();if(!e.repeat)tap();
});
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 e.preventDefault();document.activeElement?.blur();
 if(mode==='race'){raceJump(race.local&&e.clientY>H/2?1:0);return}
 if(mode==='run'||mode==='home')tap()
});
document.addEventListener('contextmenu',e=>e.preventDefault());
const overlay=document.querySelector('#controls'),buttons=new Map();
function target(id,name,x,y,w,h,action){
 let b=buttons.get(id);
 if(!b){
   b=document.createElement('button');b.type='button';
   b.addEventListener('click',e=>{e.preventDefault();b.blur();audioOn();b.action()});
   b.onpointerenter=e=>{if(e.pointerType==='mouse')b.hot=true};
   b.onpointerleave=b.onpointercancel=()=>{b.hot=false;b.down=false};
   b.onpointerdown=()=>{b.down=true};b.onpointerup=()=>{b.down=false};
   overlay.append(b);buttons.set(id,b)
 }
 if(b.ariaLabel!==name)b.setAttribute('aria-label',name);
 const style='left:'+round(x-w/2)+'px;top:'+round(y-h/2)+'px;width:'+round(w)+'px;height:'+round(h)+'px';
 if(style!==b.layout){b.style.cssText=style;b.layout=style}
 b.action=action;b.keep=true;return b
}
