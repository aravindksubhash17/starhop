const canvas=document.querySelector('#game'), ctx=canvas.getContext('2d',{alpha:false});
let c=ctx,W,H,D,TOP,BOT,EDGE,small,unit,t=0,anim=0;
const ink='#27154a', deep='#201141', cream='#fff8dc', gold='#ffdf62', pink='#ff8da7';
const {sin,cos,PI,floor,ceil,round,min,max,abs,sqrt,pow}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)), mix=(a,b,q)=>a+(b-a)*q;
function rng(seed){
  let s=seed|0;
  return ()=>{s=Math.imul(s,1664525)+1013904223|0;return (s>>>0)/4294967296}
}
function resize(){
  W=canvas.clientWidth; H=canvas.clientHeight;
  D=min(3,devicePixelRatio||1,2400/max(W,H));
  canvas.width=round(W*D);canvas.height=round(H*D);
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.imageSmoothingEnabled=false;
  let s=getComputedStyle(document.querySelector('main'));
  TOP=parseFloat(s.paddingTop)||0;BOT=parseFloat(s.paddingBottom)||0;EDGE=max(parseFloat(s.paddingLeft),parseFloat(s.paddingRight))||0;
  small=W/H<.92;
  unit=min((W-EDGE*2)/375,(H-TOP-BOT)/510,1.85);
}
addEventListener('resize',resize);resize();
function rect(color,x,y,w,h){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
function pixelPanel(x,y,w,h,p,col,k=2){
  rect(col,x+k*p,y,w-2*k*p,h);
  rect(col,x,y+k*p,w,h-2*k*p);
  if(k>1)rect(col,x+p,y+p,w-2*p,h-2*p);
}
function sprite(w,h,draw){
  const a=document.createElement('canvas');a.width=w;a.height=h;let old=c;
  c=a.getContext('2d');draw();c=old;return a;
}
function stamp(a,x,y,w,h=w*a.height/a.width){
  c.drawImage(a,round(x*D)/D,round(y*D)/D,round(w*D)/D,round(h*D)/D)
}
function bits(lines,pal,x=0,y=0){
  lines.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(pal[row[i]])rect(pal[row[i]],x+i,y+j,1,1)})
}
function outline(a,col,r=1,down=0){
  let mask=sprite(a.width,a.height,()=>{
    c.drawImage(a,0,0);c.globalCompositeOperation='source-in';rect(col,0,0,a.width,a.height)
  });
  return sprite(a.width,a.height,()=>{
    for(let y=-r;y<=r+down;y++)for(let x=-r;x<=r;x++)if(abs(x)+max(-y,y-down)<=r+floor(r*.45))c.drawImage(mask,x,y);
    c.drawImage(a,0,0)
  });
}
const font={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'0e04040404040e',J:'0702020202120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e',
 '?':'0e110102040004','!':'04040404040004',':':'00040000040000','.':'00000000000606',',':'00000000060408','/':'01010204081010','-':'0000000e000000','+':'0004041f040400',"'":'04040800000000','<':'02040810080402','>':'08040201020408','=':'00001f001f0000'
};
const cache=new Map();
function label(s,x,y,p,col=cream,align='center',bold=false,style=1){
  s=String(s).toUpperCase();
  const key=[s,col,bold,style].join('|');let a=cache.get(key);
  if(!a){
    let step=bold?7:6;
    a=sprite((s.length*step+5)*2,28,()=>{
      for(let i=0;i<s.length;i++){
        const letter=font[s[i]];if(!letter)continue;
        for(let j=0;j<7;j++){
          let n=parseInt(letter.slice(j*2,j*2+2),16);
          for(let k=0;k<5;k++)if(n&(16>>k))rect(col,2*(3+i*step+k),2*(j+3),bold?3:2,2);
        }
      }
    });
    if(style===1)a=outline(a,ink,2,2);
    if(style===2)a=outline(a,ink,2,0);
    if(cache.size>160)cache.clear();cache.set(key,a);
  }
  p*=.5;
  const left=align==='center'?x-a.width*p/2:align==='left'?x-6*p:x-(a.width-6)*p;
  stamp(a,left,y-13*p,a.width*p);
}
function bigLogo(){
 const glyphs=[
 [ '0111111110','1111111111','1111111111','1111000000','1111000000','0111111110','0011111111','0000001111','0000001111','1111111111','1111111111','0111111110'],
 [ '1111111111','1111111111','1111111111','0001111000','0001111000','0001111000','0001111000','0001111000','0001111000','0001111000','0001111000','0001111000'],
 [ '0011111100','0111111110','1111111111','1111001111','1111001111','1111001111','1111111111','1111111111','1111111111','1111001111','1111001111','1111001111'],
 [ '1111111110','1111111111','1111111111','1111001111','1111001111','1111111111','1111111110','1111111100','1111011110','1111001111','1111001111','1111001111'],
 [ '1111001111','1111001111','1111001111','1111001111','1111001111','1111111111','1111111111','1111111111','1111001111','1111001111','1111001111','1111001111'],
 [ '0011111100','0111111110','1111111111','1111001111','1111001111','1111001111','1111001111','1111001111','1111001111','1111111111','0111111110','0011111100'],
 [ '1111111110','1111111111','1111111111','1111001111','1111001111','1111001111','1111111111','1111111110','1111111100','1111000000','1111000000','1111000000']
 ];
 let a=sprite(166,46,()=>{
  for(let pass=0;pass<=2;pass++)glyphs.forEach((g,i)=>{
    const left=6+22*i+(i>=4?2:0),top=5+[6,3,1,0,0,2,5][i];
    const colors=i<4?['#ffffea','#fff8c2','#ffed87','#ffdb57','#ffbf45','#fb8641','#d65549']:['#fffaf0','#ffe4e1','#ffc8d6','#ffabc1','#ff85a7','#e85788','#bc386d'];
    for(let j=0;j<12;j++)for(let k=0;k<10;k++)if(g[j][k]==='1'){
      let x=left+k*2,y=top+j*2;
      if(pass===0)rect(deep,x-2,y-2,6,10);
      else if(pass===1)rect(colors[6],x,y+3,2,2);
      else{
        rect(colors[j<3?1:j<6?2:j<9?3:4],x,y,2,2);
        if(g[j-1]?.[k]!=='1')rect(colors[0],x,y,2,1);
        if(g[j+1]?.[k]!=='1')rect(colors[5],x,y+1,2,1);
        if(g[j][k-1]!=='1'&&j<6)rect(colors[0],x,y,1,2);
        if((j===1&&k===1)||(j===2&&k===0))rect('#ffffff',x+1,y,1,2);
      }
    }
  })
 });
 return outline(a,'#4b2484',1,1)
}
const titleArt=bigLogo();
const star=sprite(19,19,()=>{
  const g=['........o........','.......oyo.......','.......owo.......','......owwyo......','......owwyo......','.ooooowwwyyooooo.','owwwwwwwwwwwwwwyo','oyywwwwwwwwwwyygo','.ogywwwwwwwwyygo.','..ogywwwwwwyygo..','...oywwwwwyygo...','...oyywwyyyyyo...','...oyyyyyyyygo...','..oyyyygagyyogo..','..oyygo...ogygo..','..ogo.......ogo..','..oo.........oo..'];
  bits(g,{o:'#783548',y:'#ffda35',w:'#fff8a1',g:'#ff9834',a:'#ff9834'},1,1)
});
const trophy=sprite(18,17,()=>{
 bits(['...kkkkkkkkkk...','...kwwwwwwwwk...','kkkkwyyyyyygkkkk','kwykwyyyyyygkyyk','kygkwyyyyyygkgyk','kggkyyyyyyggkggk','.kgkgyyyyyggkgk.','..kkkgyyyggkkk..','.....kggggk.....','......kygk......','......kygk......','....kkyyggkk....','...kyyyyyyggk...','...kggggggggk...','...kkkkkkkkkk...'],{k:ink,w:'#fff7b6',y:'#ffda53',g:'#ff963c'},1,1)
});
const heart=sprite(13,12,()=>bits(['..kkk...kkk..','.kpppk.kpppk.','kpwwppkpppppk','kpwpppppppppk','kpppppppppppk','krppppppppprk','.krppppppprk.','..krppppprk..','...krppprk...','....krprk....','.....krk.....','......k......'],{k:ink,p:'#ff6c93',r:'#de3968',w:'#fff7ce'}));
function sparkle(x,y,r,col='#fff8ac'){
  const q=r/5;
  rect(col,x-q,y-r,q*2,r*2);rect(col,x-4*q,y-q,q*8,q*2);
  rect(col,x-2*q,y-2*q,q*4,q*4);rect('#fff',x-q,y-q,q*2,q*2);
}
function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,235,110,0)');rect(g,x-r,y-r,2*r,2*r)
}
function coin(x,y,w,phase){
  const sh=w*(1+.05*sin(phase));
  glow(x,y,w*1.14,'rgba(255,235,110,.55)');stamp(star,x-sh/2,y-sh/2,sh);
  if(sin(phase*1.5)>.45)sparkle(x+sh*.44,y-sh*.4,w*.17*sin(phase*1.5));
}
const rnd=rng(41), lights=Array.from({length:146},()=>[rnd(),rnd(),rnd(),rnd()*7]);
function background(){
  const bg=small?mobileSky:sky;
  if(bg.naturalWidth){
    let ratio=clamp(W/H,small?.48:1.38,small?.73:2.08);
    const w=max(W,H*ratio),h=max(H,W/ratio);
    c.drawImage(bg,(W-w)*.5,(H-h)*.5,w,h);
  }else rect('#513cca',0,0,W,H);
  const z=min(W,H)/480;
  for(let i=0;i<(small?82:146);i++){
    let [u,v,r,q]=lights[i];
    let s=1+sin(anim*(.85+r*1.8)+q)*.55;
    c.globalAlpha=(.8-.5*v)*s*.78;
    const x=u*W,y=v*H*.87;
    if(r>.86)sparkle(x,y,z*s*(1+3*r),i%2?'#fff8c6':'#ffedff');
    else rect('#fffeee',x,y,z*(1.2+r),z*(1.2+r))
  }
  c.globalAlpha=1;
  let a=anim%6.7;
  if(a<1.35){
    let x=W*(floor(anim/6.7)%2?.72:.34)-a*.29*H,y=H*(.028+a*.16);
    for(let j=0;j<24;j++){
      c.globalAlpha=sin(PI*a/1.35)*(1-j/24)*.84;
      rect('#fff0b9',x+j*4*z,y-j*2*z,5*z,2*z)
    }
    sparkle(x,y,z*4);c.globalAlpha=1;
  }
}
