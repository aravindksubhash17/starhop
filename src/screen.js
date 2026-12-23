const homeRock=island(94,370,true),leftRock=island(64,19),rightRock=island(68,171);
const symbols={
 paw:['..##..##..','..##..##..','..........','##......##','##..##..##','...####...','..######..','.########.','.########.','..##..##..'],
 play:['##.......','####.....','######...','########.','#########','########.','######...','####.....','##.......'],
 sound:['....##...#..','...###....#.','..####.#..#.','######..#..#','######..#..#','######..#..#','######..#..#','..####.#..#.','...###....#.','....##...#..'],
 mute:['....##......','...###......','..####.#...#','######..#.#.','######...#..','######...#..','######..#.#.','..####.#...#','...###......','....##......'],
 help:['..#####..','.#######.','###...###','......###','.....###.','...####..','...##....','.........','...##....','...##....'],
 pause:['###..###','###..###','###..###','###..###','###..###','###..###','###..###','###..###','###..###'],
 home:['.....#.....','....###....','...#####...','..#######..','.#########.','###########','.###...###.','.###...###.','.###...###.','.###...###.']
};
function icon(key,x,y,s,col=cream){
 const m=symbols[key];c.save();c.translate(x-s*m[0].length/2,y-s*m.length/2);c.scale(s,s);
 bits(m,{'#':ink},0,1);bits(m,{'#':col});c.restore()
}
function button(key,name,x,y,w,h,action,theme='pink',ico='',fs=0){
 const b=target(key,name,x,y,w,max(h,42),action);
 const p=h/22;
 y+=p*(b.down?1.1:b.hot?-1:0);
 const a=x-w/2,d=y-h/2;
 let cols=theme==='pink'?['#b43369','#ed4771','#ff6586','#ff94a1','#ffd3c4']:theme==='yellow'?['#aa4f4a','#ff934e','#ffc04e','#ffe691','#fff4ca']:['#261958','#392785','#4e37a3','#7454c6','#9375e2'];
 pixelPanel(a,d+p,w,h+p,p,deep,3);
 pixelPanel(a,d,w,h,p,deep,3);
 pixelPanel(a+p,d+p,w-2*p,h-2*p,p,cols[0]);
 pixelPanel(a+p,d+p,w-2*p,h-4*p,p,cols[1]);
 pixelPanel(a+1.8*p,d+p,w-3.6*p,h-6*p,p,cols[b.hot?3:2]);
 pixelPanel(a+2*p,d+p,w-4*p,h*.26,p,cols[3]);
 rect(cols[4],a+3*p,d+p,w-6*p,p);rect(cols[4],a+2*p,d+2*p,p,p);
 if(theme!=='blue'){rect('#ffe3c7',a+4*p,d+3*p,2.5*p,p);rect('#ffe3c7',a+3*p,d+4*p,p,p)}
 if(w>h*1.4){
   let q=min(fs||100,min(h*.061,(w*.83-(ico?14*p:0))/(name.length*7)));
   label(name,x+(ico?7*q:0),y-1.5*p,q,cream,'center',true);
   if(ico)icon(ico,x-(name.length*3.5+2)*q,y-p,q*.9)
 }else icon(ico,x,y-p,p*.92)
}
function hud(){
 const s=clamp(32*unit,39,62),m=max(12,min(H,W)*.036),y=m+TOP+s*.48,x=W-m-EDGE-s*.5;
 const q=s/20;
 if(mode==='home'||mode==='run'){
   const play=mode==='run';
   const l=EDGE+m;
   if(!play){
     button('wardrobe','Name and cat',x-s*2.52,y,s,s,myCat,'blue','paw');
     stamp(trophy,l-q,y-s*.47,s*1.02);
     label('BEST',l+s*1.18,y-s*.255,q*.69,'#eadcff','left',true,2);
     label(String(record).padStart(4,'0'),l+s*1.18,y+s*.185,q*1.13,cream,'left',true);
   }else{
     label(String(game.score).padStart(4,'0'),l,y,q*1.23,cream,'left',true);
     const z=s*(.84+game.hit*.52);
     stamp(star,W*.5-z*.5-s*.37,y-z*.5,z);
     label(game.stars,W*.5+s*.17,y,q,cream,'left',true);
   }
   button('mute',sound?'Mute sound':'Turn sound on',x-s*1.26,y,s,s,toggle,'blue',sound?'sound':'mute');
   button(play?'pause':'help',play?'Pause':'How to play',x,y,s,s,play?pause:()=>{change('help');chime([523,659])},'blue',play?'pause':'help')
 }
}
function home(){
 const h=H-TOP-BOT,w=W-EDGE*2,m=W*.5;
 let logo=min(w*(small?.93:W/H<1.31?.69:.526),h*.943);
 let ly=TOP+h*(small?.294:.232)+sin(anim*1.85)*h*.005;
 let lh=logo*titleArt.height/titleArt.width;
 stamp(titleArt,m-logo/2,ly-lh/2,logo);
 for(let i of [-1,1]){
   sparkle(m+logo*.49*i,ly-lh*(i<0?.245:.18),logo*(.023+.006*sin(anim*3+i)));
   sparkle(m+logo*.45*i,ly-lh*(i<0?.385:.34),logo*.011,'#ffc5da');
   sparkle(m+logo*.41*i,ly+lh*.4,logo*(.014+.005*sin(anim*2-i)),'#ffedba')
 }
 let gy=TOP+h*(small?.586:.584)+sin(anim*1.75)*h*.006;
 let gw=min(h*.394,w*(small?.604:.48)),p=gw/78;
 if(w/h>1.12||small){
   const ww=small?w*.31:min(h*.25,W*.157);
   for(let i of [-1,1]){
     let x=m+i*w*(small?.495:.367);
     let y=TOP+h*(small?(i<0?.683:.468):(i<0?.681:.54))+sin(anim*1.36+i*1.8)*h*.012;
     let sw=ww*(i===1?.94:1);
     rock(i<0?leftRock:rightRock,x-sw/2,y,sw);
     let sz=sw*.262;
     coin(x-i*sw*.14,y-sw*.274+sin(anim*2.8+i)*sz*.16,sz,anim*2+i);
   }
 }
 rock(homeRock,m-gw/2,gy,gw);shadow(m,gy+2*p,p*34);
 const z=t-petAt;
 cat(m,gy+p,p,anim,'sit',royal,z<.45?.085*sin(z*PI/.225):0,players[0].coat);
 const heartY=gy-p*32;
 if(z<1.2){
   c.globalAlpha=clamp((1.2-z)*3,0,1);stamp(heart,m+p*(16+3*sin(z*6)),heartY-p*(7+z*13),p*9);c.globalAlpha=1
 }
 target('cat','Pet '+cats[players[0].coat][0],m,gy-17*p,39*p,37*p,pet);
 let bh=min(h*.102,w*.155),bw=bh*3.18;
 let by=TOP+h*(small?.793:.812);
 let one=min(bw*.83,w*.36),two=min(bw*1.16,w*.49),gap=bh*.245;
 button('play','Play',m-(two+gap)/2,by,one,bh,tap,'pink','play',bh*.054);
 button('multi','2 Players',m+(one+gap)/2,by,two,bh,openMulti,'blue','',bh*.048);
 let q=min(bh*.031,w/146);
 const prompt=small?'TAP TO JUMP':'SPACE OR TAP TO JUMP';
 label(prompt,m,by+bh*.985+(small?h*.015:0),q,cream,'center',false,1);
}
function stage(g=game,duo=false){
 const S=min((H-TOP-BOT)/465,(W-EDGE*2)/448),px=EDGE+(W-2*EDGE)*(small?.218:.239),py=TOP+(H-TOP-BOT)*(small?.613:.671);
 const X=x=>px+(x-g.x)*S,Y=y=>py+y*S;
 for(const p of g.items){
   if(X(p.x+p.w)<-80||X(p.x)>W+300)continue;
   rock(p.art,X(p.x),Y(p.y),p.w*S);
   for(const a of (p.gems||[])){
     if(!a.got&&X(a.x)>-30&&X(a.x)<W+30)coin(X(a.x),Y(a.y+sin(g.clock*3+a.x)*3),31*S,g.clock*4+a.x)
   }
 }
 if(g.stand)shadow(px,py+(g.y+1)*S,47*S);
 for(let i=0;i<g.trail.length;i+=2){
   const f=g.trail[i],q=1-(g.clock-f.time)/.29;
   c.globalAlpha=q*.86;
   for(let j=0;j<3;j++){
     rect(['#ff86a4','#ffeb8a','#79f4cf'][j],X(f.x),Y(f.y+(j-1)*q*5),6*S,5*q*S)
   }
 }
 c.globalAlpha=1;
 for(const a of fx){
   c.globalAlpha=clamp(a.life*4,0,1);
   let d=a.size*sqrt(a.life/a.span)*S;
   if(a.kind==='dust')rect(a.color,X(a.x),Y(a.y),d,d);
   else sparkle(X(a.x),Y(a.y),d*1.55,a.color)
 }
 c.globalAlpha=1;
 const bob=g.stand?sin(g.clock*22)*1.4:0;
 if(g.y<252)cat(px,Y(g.y+bob),S*1.45,g.clock,g.stand?'run':'air',duo?g.stars>=10:royal,g.stand?.13*max(0,1-g.age*8):0,g.player?.coat??0);
 if(duo||mode!=='run')return;
 const elapsed=g.clock-g.unlock,mid=TOP+(H-TOP-BOT)*.235;
 if(elapsed<2.1){
   label('CROWN UNLOCKED!',W*.5,mid,3.4*unit,gold,'center',true);
 }else if(g.clock<4.55){
   c.globalAlpha=min(1,(4.55-g.clock)*2);
   label(small?'TAP TO JUMP':'SPACE OR TAP TO JUMP',W*.5,mid,2.77*unit,cream,'center',true);
   label('JUMP AGAIN IN MIDAIR',W*.5,mid+unit*29,1.94*unit);
   c.globalAlpha=1;
 }else if(first!==null){
   label('BEAT '+first,W*.5,mid,2.25*unit,gold,'center',true);
 }
}
function modal(){
 const q=min((H-TOP-BOT)/395,(W-EDGE*2)/351,1.72),m=W*.5,y=TOP+(H-TOP-BOT)*.5;
 let big=mode==='over'||mode==='help',h=(big?322:248)*q;
 const a=m-158*q,d=y-h/2;
 rect('rgba(22,8,68,.56)',0,0,W,H);
 pixelPanel(a,d+4*q,316*q,h,4*q,deep,3);
 pixelPanel(a,d,316*q,h,4*q,ink,3);
 pixelPanel(a+3*q,d+3*q,310*q,h-6*q,4*q,'#ad87f3',3);
 pixelPanel(a+6*q,d+6*q,304*q,h-12*q,3*q,'#513994',3);
 pixelPanel(a+8*q,d+9*q,300*q,h-19*q,3*q,'#312069',3);
 function title(txt){
  label(txt,m,d+42*q,min(3.9,32/txt.length)*q,gold,'center',true);
  for(let i of [-1,1])sparkle(m+i*130*q,d+42*q,(6+sin(anim*3))*q)
 }
 function row(txt,x,col=cream,size=1.91){label(txt,m,d+x*q,size*q,col)}
 function btn(key,name,offset,action,alt=false){button(key,name,m,d+offset*q,226*q,43*q,action,alt?'blue':'pink','',q*(alt?1.9:2.22))}
 const back=()=>change('home');
 if(mode==='help'){
   title('HOW TO PLAY');
   row('YOUR CAT RUNS ON ITS OWN.',82,cream,1.72);
   row('SPACE OR TAP TO JUMP.',108);row('JUMP AGAIN IN MIDAIR.',131);
   row('LAND ON A NEW ISLAND  +10',170,'#abffe6',1.78);
   row('CATCH A STAR  +5',193,gold);
   row('10 STARS IN ONE RUN',224,pink);
   row('UNLOCK A CROWN!',244,pink);
   btn('ok','Got it',283,back)
 }else if(mode==='pause'){
   title('PAUSED');row('SCORE '+game.score,88);
   btn('resume','Resume',143,tap);
   btn('quit','Main menu',199,back,true)
 }else if(mode==='ready'){
   const next=1-game.slot;
   nameText(tag(players[next],next),m,d+42*q,3.22*q,laneColor(next),265*q);
   row('PASS THE GAME TO A FRIEND',85,cream,1.72);
   row('BEAT '+game.score+' POINTS',111,gold);
   btn('go','Start run',161,tap);
   target('cancel','Cancel challenge',m,d+214*q,118*q,32*q,()=>change('over'));
   row('CANCEL',214,'#e7d9ff',1.78)
 }else if(mode==='over'){
   const duel=first!==null;
   if(duel&&game.score!==first){
     const winner=game.score>first?game.player:game.challenger;
     nameText(tag(winner,winner.slot)+' wins!',m,d+42*q,3.29*q,gold,275*q)
   }else title(duel?'A TIE!':bestUp?'NEW BEST!':'GAME OVER');
   if(duel){
     [game.challenger,game.player].forEach((p,i)=>nameText(tag(p,p.slot),m+(i?75:-75)*q,d+86*q,2*q,laneColor(p.slot),128*q));
     label(first,m-75*q,d+119*q,3.5*q,cream,'center',true);label(game.score,m+75*q,d+119*q,3.5*q,cream,'center',true);
   }else{
     label(String(game.score).padStart(4,'0'),m,d+95*q,5.7*q,cream,'center',true);
     row('BEST '+record+'   STARS '+game.stars,135,gold)
   }
   if(duel)row('BEST '+record,152,gold);
   btn('replay','Play again',195,tap);
   btn('duel',duel?'Pass it on':'Challenge a friend',250,()=>pickPlayer(1-game.slot,'NEXT PLAYER','Continue',()=>change('ready'),()=>change('over')),true);
   target('home','Main menu',m,d+294*q,148*q,32*q,back);
   row('MAIN MENU',294,'#ecdcff',1.82)
 }
}
let last=0,acc=0;
function tick(ms){
 let dt=last?min(.065,(ms-last)/1000):0;
 last=ms;t+=dt;
 if(mode!=='pause')anim+=dt;
 if(mode==='race')updateRace();
 if(mode==='run'){
    acc+=dt;
    while(acc>=1/120&&mode==='run'){physics(game,1/120);acc-=1/120}
    music()
 }else acc=0;
 for(const b of buttons.values())b.keep=false;
 background();
 if(multiModes.includes(mode))multiScreen();
 else if(mode==='home')home();
 else if(game&&['run','over','pause','ready'].includes(mode))stage();
 hud();if(!multiModes.includes(mode)&&mode!=='home'&&mode!=='run')modal();
 for(const [id,b] of buttons)if(!b.keep){b.remove();buttons.delete(id)}
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick);
