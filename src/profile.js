// Cosmetics are independent from movement, jump timing and hit boxes.
const nickname=document.querySelector('#nickname');
function limitName(){
 const name=Array.from(nickname.value.normalize('NFC'));
 if(name.length>12)nickname.value=name.slice(0,12).join('')
}
nickname.addEventListener('input',event=>{if(!event.isComposing)limitName()});
nickname.addEventListener('compositionend',limitName);
const laneColor=i=>i?'#9df4ff':gold;
function shortName(text){
 const name=String(text??'').normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu,'').trim().replace(/\s+/gu,' ');
 return Array.from(name).slice(0,12).join('')
}
function profile(data,i=0){
 const coat=Number.isInteger(data?.coat)&&cats[data.coat]?data.coat:i;
 return {name:shortName(data?.name),coat}
}
function storedPlayer(i){
 try{return profile(JSON.parse(get('player'+i)),i)}catch{return profile(null,i)}
}
const players=[storedPlayer(0),storedPlayer(1)];
function tag(p,i){return p?.name||'Player '+(i+1)}
function nameText(name,x,y,p,color,width,align='center'){
 if(/^[a-z0-9 '!.+-]+$/i.test(name)){
   label(name,x,y,min(p,width/(name.length*7)),color,align,true);return
 }
 c.save();c.textAlign=align;c.textBaseline='middle';c.font='bold '+(p*9)+'px system-ui,sans-serif';
 c.lineWidth=p*1.35;c.strokeStyle=ink;c.lineJoin='round';c.strokeText(name,x,y,width);
 c.fillStyle=color;c.fillText(name,x,y,width);c.restore()
}
let picker=null;
function pickPlayer(slot,title,done,confirm,back,guest=false){
 roomInput.hidden=true;
 const user=players[slot];
 picker={slot,title,done,confirm,back,coat:guest&&!get('player0')?1:user.coat};
 nickname.value=user.name;nickname.hidden=false;nickname.placeholder=slot?'Player 2 name':'Your name';
 change('pick');say(title+'. Enter a name and choose a cat.');
}
function cancelPick(){
 const {back}=picker;nickname.hidden=true;picker=null;back()
}
function savePick(){
 if(mode!=='pick')return;
 const {slot,coat,confirm}=picker;
 const p=profile({name:nickname.value,coat},slot);
 players[slot]=p;save('player'+slot,JSON.stringify(p));
 nickname.hidden=true;picker=null;chime([587,880]);confirm()
}
function drawPicker(){
 const {slot,title,coat,done}=picker;
 const q=min((H-TOP-BOT)/458,(W-EDGE*2)/354,1.68);
 const m=W/2,top=TOP+(H-TOP-BOT-432*q)/2;
 rect('rgba(25,12,67,.49)',0,0,W,H);
 for(const [inset,col] of [[0,deep],[3,'#b89bf7'],[6,'#312069']]){
  pixelPanel(m-(164-inset)*q,top+inset*q,(328-2*inset)*q,(432-2*inset)*q,3*q,col,3)
 }
 label(title,m,top+32*q,3.04*q,gold,'center',true);
 for(let i of [-1,1])sparkle(m+i*126*q,top+32*q,q*(6+sin(anim*3)));
 label('NAME',m-106*q,top+75*q,1.89*q,cream,'center',true);
 const style='left:'+(m-68*q)+'px;top:'+(top+55*q)+'px;width:'+204*q+'px;height:'+40*q+'px;font-size:'+max(16,18*q)+'px';
 if(nickname.dataset.layout!==style){nickname.style.cssText=style;nickname.dataset.layout=style}
 label('CHOOSE YOUR CAT',m,top+122*q,1.86*q,cream,'center',true);
 cats.forEach(([name],i)=>{
  const x=m+96*q*(i%3-1),y=top+q*(183+94*floor(i/3)),active=i===coat;
  const btn=target('coat'+i,name,x,y,87*q,84*q,()=>{
    picker.coat=i;pet();say(name+' selected')
  });
  if(btn.getAttribute('aria-pressed')!==String(active))btn.setAttribute('aria-pressed',String(active));
  const edge=active?gold:btn.hot?'#b69cff':'#6747a4';
  pixelPanel(x-44*q,y-42*q,88*q,84*q,3*q,edge);
  pixelPanel(x-41*q,y-39*q,82*q,78*q,2*q,active?'#623983':'#25174f');
  cat(x,y+13*q+(active?sin(anim*4)*1.5*q:0),q*1.29,anim+i*.53,'sit',false,0,i);
  label(name,x,y+26*q,1.71*q,active?gold:cream,'center',true,0);
  if(active){
    c.save();c.translate(x+26*q,y-36*q);c.scale(q*1.42,q*1.42);
    bits(['......##','.....###','....###.','##.###..','#####...','.###....','..#.....'],{'#':gold});c.restore()
  }
 });
 button('acceptCat',done,m,top+359*q,253*q,43*q,savePick,'pink','',2.18*q);
 label('BACK',m,top+404*q,1.87*q,'#eee3ff');
 target('cancelCat','Back',m,top+404*q,150*q,32*q,cancelPick)
}
function chooseOnline(action,code){
 if(onlineLink(action))return;
 const guest=action==='join';
 pickPlayer(0,'YOUR RACER',guest?'Join race':'Create room',()=>connect(action,code),guest?()=>enterCode(code):openMulti,guest)
}
function chooseLocal(i=0){
 pickPlayer(i,i?'PLAYER 2':'PLAYER 1',i?'Continue':'Next player',i?()=>change('local'):()=>chooseLocal(1),i?()=>chooseLocal(0):openMulti)
}
function myCat(){
 pickPlayer(0,'MY RACER','Save',()=>change('home'),()=>change('home'))
}
function editSeat(){
 const current=race;
 pickPlayer(0,'YOUR RACER','Save',()=>{
   if(race!==current)return;
   current.identity=players[0];change('lobby');kickSync()
 },()=>change('lobby'))
}
function showPair(pair,me,mid,y,q,subtitle){
 for(let i=0;i<2;i++){
   const p=pair[i],x=mid+(i?72:-72)*q;
   if(p){
     cat(x,y,1.32*q,anim+.6*i,'sit',false,0,p.coat??i);
     nameText(tag(p,i),x,y+14*q,1.94*q,laneColor(i),129*q);
   }else{
     label('?',x,y-23*q,4.25*q,'#c4a2f5','center',true);
     label('WAITING',x,y+14*q,1.7*q,'#c4a2f5','center',true)
   }
   const info=subtitle(i,p,i===me);
   label(info,x,y+33*q,min(1.66,130/(info.length*6)),p?.ready?'#98ffdf':cream)
 }
}
