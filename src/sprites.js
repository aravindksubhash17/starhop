function block(col,x,y,w,h,p,k=2){pixelPanel(x,y,w,h,p,col,k)}
// Pip's frames are assembled on a 52 by 47 pixel grid.
const frames=new Map();
const cats=[
 ['Pip','#ff9c43','#ffc967','#e9662f','#ec2d56','#ff8b7d'],
 ['Sky','#7ccfff','#acf7ff','#447bdb','#555aea','#bcaaff'],
 ['Luna','#514778','#8276b0','#302953','#9254e5','#d9a8ff'],
 ['Mochi','#fff5d6','#fffef3','#ee913f','#159884','#6bffc8'],
 ['Rosie','#ff98b6','#ffcee0','#ed567e','#cb236f','#ff8dcb'],
 ['Mint','#59ddb0','#c3f999','#189783','#ff7c36','#ffe755']
];
function kitten(pose,n,blink,royal,coat){
  const key=pose+n+blink+royal+coat;if(frames.has(key))return frames.get(key);
  const [,fur,sun,rust,ribbon,trim]=cats[coat],white='#fff5d6',dark='#351635';
  let a=sprite(52,47,()=>{
    // Curled striped tail
    for(let pass=0;pass<2;pass++)for(let j=0;j<18;j++){
      const u=j/17;
      let x=19-round(u*15),y=38-round(u*(pose==='sit'?9:6)+sin(u*5+n*PI/4)*u*3);
      if(pose==='sit')x+=round(4*u**5);
      if(!pass)rect(dark,x-1,y-1,7,7);
      else{rect(j>=14?white:j%6<2?rust:fur,x,y,5,5);rect(j>=14?'#fffbe4':sun,x+1,y,3,1)}
    }
    const sit=pose==='sit',leap=pose==='air';
    block(dark,14,29,23,15,1,3);
    block(fur,15,30,21,13,1,3);
    block(rust,15,35,19,8,1,3);
    block(white,22,31,13,12,1,2);
    if(sit){
      block(dark,14,38,11,7,1,2);block(fur,15,37,10,6,1,2);
      rect(rust,16,39,3,2);rect(sun,16,38,5,1);
      rect(white,22,36,11,5);
      for(let x of [20,28]){block(dark,x,39,8,6,1);block(white,x+1,38,6,6,1);rect('#ffca94',x+1,43,6,1)}
      rect('#ffcc91',26,37,2,3);
    }else{
      const stride=leap?5:round(4*cos(n*PI/4));
      for(let k of [0,1]){
        const x=k?29+stride:16-stride,y=leap?36:38+round(sin(n*PI/4)*(k?1:-1));
        block(dark,x,y,10,6,1);block(k?white:fur,x+1,y,8,5,1);
        block(white,x+3,y+1,6,4,1)
      }
    }
    let lift=sit?(n===3||n===4?1:0):leap?-1:round(sin(n*PI/2));
    c.save();c.translate(sit?0:3,lift);
    // Scarf and ribbons
    for(let j=0;j<17;j++){
      const y=30+round(sin(j/3-n*.79)*j/12)-round(j*.13);
      rect(ink,19-j,y,1,5);rect(ribbon,19-j,y+1,1,3);rect(trim,19-j,y+1,1,1)
    }
    block(ink,15,28,23,8,1,2);block(ribbon,16,29,21,6,1,2);
    rect(trim,18,33,14,1);rect('#fff0b5',18,33,6,1);
    block('#8d2732',28,33,5,5,1,1);rect('#ffca37',29,34,3,3);rect(white,29,34,2,1);
    // Ears
    for(let side=0;side<2;side++){
      let x=side?30:14;
      for(let i=0;i<11;i++){
        let w=min(11,i+3),xx=x+(side?11-w:0);
        rect(dark,xx,8+i,w,1);
        if(i>0)rect(coat===3?(side?'#564457':rust):sun,xx+1,8+i,w-2,1);
        if(i>2)rect('#ff7971',xx+2,8+i,w-4,1)
      }
    }
    // Round face
    const rows=[6,9,11,12,13,13,14,14,14,14,14,14,13,12,11,9,6];
    rows.forEach((w,j)=>{
      rect(dark,27-w,15+j,1+2*w,1);
      if(j>0&&j<16)rect(j<2?sun:j<10?fur:white,28-w,15+j,2*w-1,1)
    });
    for(let x of [21,26,31])rect(rust,x,x===26?16:17,3,x===26?4:2);
    rect(sun,17,19,3,1);rect(sun,16,20,2,2);rect(sun,35,18,2,1);
    rect(rust,14,22,3,2);rect(rust,38,22,3,2);
    if(coat===3){
      block(rust,17,17,9,7,1);rect(rust,15,20,6,4);
      block('#564457',31,17,6,5,1);rect('#564457',35,19,4,5);rect('#564457',38,22,3,2)
    }
    if(coat===2){
      bits(['.gggg.','gg....','gg....','gg...g','.gggg.'],{g:'#ffea6d'},25,17)
    }
    rect(white,24,24,9,4);rect(white,26,23,5,2);
    for(let x of [20,33]){
      if(blink){rect(dark,x,24,4,1);rect(dark,x+1,23,2,1)}
      else{block(dark,x,21,4,5,1,1);rect('#fffdf2',x+1,21,2,2);rect(coat===2?gold:'#985066',x+2,24,1,1)}
    }
    rect('#ff9194',16,26,4,1);rect('#ff9194',37,26,3,1);
    rect('#a03a42',27,25,3,1);rect(dark,28,26,1,1);
    rect(dark,26,27,2,1);rect(dark,29,27,2,1);rect(dark,25,26,1,1);rect(dark,31,26,1,1);
    rect('#70304c',12,25,4,1);rect('#70304c',13,28,4,1);
    rect('#70304c',40,25,4,1);rect('#70304c',39,28,4,1);
    if(coat===4)bits(['.kkk...kkk.','kpppkkkpppk','kwpppypappk','kppkyyykppk','kpakkykkapk','.kkk...kkk.'],{k:'#802048',p:'#fa2265',a:'#be134f',y:gold,w:white},32,13);
    if(coat===5)bits(['.....kkk','....kgwk','...kgwgk','kk.kggk.','kwkkgk..','kggkk...','.kkk....'],{g:'#80d64c',w:'#e8fd6a',k:'#175862'},33,10);
    if(coat===1)bits(['..w..','.www.','wwyww','.www.','..w..'],{w:'#ffffff',y:gold},34,15);
    if(royal){
      bits(['......k......','k....kwk....k','kyk..kyk..kyk','kwykkyyykkywk','kyyyywygyyyyk','.kyygypygyyk.','.kgggggggggk.','.kyyyyyyyyyk.','..kkkkkkkkk..'],{k:dark,y:'#ffd934',g:'#ff8e23',w:white,p:'#f74983'},21,3)
    }
    c.restore()
  });
  a=outline(a,ink,1);
  frames.set(key,a);return a;
}
function cat(x,y,p,time,pose,royal,squash=0,coat=0){
 let n=floor(time*(pose==='sit'?4:15))%8;
 let art=kitten(pose,n,(time%3.8)<.145,royal,coat);
 let sw=p*(1+squash*.9),sh=p*(1-squash);
 stamp(art,x-27*sw,y-46*sh,52*sw,47*sh)
}
function shadow(x,y,w){
  c.globalAlpha=.35;block('#1a0f45',x-w/2,y-w*.045,w,w*.115,w*.023,2);c.globalAlpha=1
}
// Each rock is generated once. Its collision surface is at row 13.
function island(width,seed,hero=false){
  let w=ceil(width),r=rng(seed),depth=hero?22:14+floor(r()*7);
  let a=sprite(w+8,depth+36,()=>{
    c.translate(4,13);
    // Stepped rock wall and mineral seams
    let ylist=[];
    for(let j=0;j<w;j+=2){
      const edge=min(j,w-2-j),q=sin((j+1)/w*PI);
      const h=floor(4+depth*q*.8+4*sin(j*.23+seed)*q+4*r());
      ylist.push(h);
      rect('#382056',j,0,2,h);
      if(edge>0)rect('#5a3381',j,3,2,h-6);
    }
    for(let j=2;j<w-2;){
      let b=min(w-1-j,3+floor(r()*6)),h=min(...ylist.slice(floor(j/2),ceil((j+b)/2)))-3;
      let start=4+floor(r()*4);
      rect('#452371',j,4,b,h-4);
      rect(r()>.5?'#76499e':'#694092',j,start,b-1,max(1,h-start-2));
      rect('#9160ae',j,start,b-2,2);rect('#58317c',j+b-2,start+1,1,h-start-1);
      if(h>13)rect('#64378c',j+1,h-2,b-3,3);
      j+=b
    }
    for(let j=3;j<w-3;j+=3){
      let h=4+floor(r()*4);
      rect('#2e285a',j,1,3,h+1);rect('#216274',j,2,3,h-1);
      if(r()>.4)rect('#238487',j,4,1,2);
      if(r()>.85)rect('#b67bbc',j,h+3,2,1)
    }
    // Trailing vines
    for(let i=0;i<ceil(w/17);i++){
      let x=4+floor((w-9)*(i+r())/ceil(w/17)),h=8+floor(r()*depth);
      for(let j=1;j<h;j++){
        let x0=x+round(sin(i+j*.47));
        rect('#263555',x0,3+j,2,2);rect('#28938d',x0,3+j,1,1);
        if(j%4===1){
          let xs=x0+(j%8===1?-2:1);
          rect('#244567',xs,j+2,3,3);rect('#26ad96',xs,j+2,2,2);
          rect('#83e67c',xs,j+2,1,1)
        }
      }
    }
    // Luminous grassy lip
    block('#184360',-1,-1,w+2,7,1,2);
    block('#27a68c',0,0,w,5,1);
    rect('#71dc78',1,0,w-2,3);rect('#c9f789',2,-1,w-4,2);
    for(let x=2;x<w-4;x+=2){
      let y=floor(r()*3);
      rect(r()>.42?'#43c98a':'#99eb6d',x,y,2+floor(r()*2),2);
      if(r()>.7)rect('#f5ff9b',x,-1,2,1);
      if(r()>.6){rect('#58d780',x,2,1,3);rect('#32c59b',x,5,1,1)}
    }
    // Meadow silhouettes and flowers
    for(let j=0;j<w;j+=1+floor(r()*3)){
      if(hero&&abs(j-w/2)<w*.25)continue;
      let h=1+floor(r()*4);
      rect('#268975',j,-h,1,h+1);rect('#94ee6c',j+1,-h-1,1,h);
      if(r()<.55){rect('#29b08e',j-1,-2,2,2);rect('#b7f879',j-2,-3,2,1)}
    }
    let flowers=hero?[5,12,19,w-20,w-12,w-6]:[5+floor(r()*4),w-10];
    flowers.forEach((x,i)=>{
      let y=-4-floor(r()*5);
      rect('#24856d',x,y+1,1,-y);
      rect('#63c759',x-2,y+3,2,1);
      const petal=['#ff8aaf','#fff9d4','#ffb25b'][i%3];
      rect('#a33775',x-1,y-1,3,4);rect(petal,x-2,y,5,1);rect(petal,x,y-2,1,5);
      rect(petal,x-1,y-1,3,3);rect('#fffbc7',x-1,y-1,1,1);rect('#ffbe3c',x,y,1,1)
    });
  });
  return a
}
function rock(a,x,y,w){
  let p=w/(a.width-8);stamp(a,x-4*p,y-13*p,p*a.width)
}
