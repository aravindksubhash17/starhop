// Two seats per room. Players share a nickname, a cat and time-stamped inputs.
// Both browsers simulate the course, so no score or position is accepted.
const LIMIT=5400, TTL=30*60*1000;
function rand(){return crypto.getRandomValues(new Uint32Array(1))[0]}
function identity(input,slot){
 const raw=typeof input?.name==='string'?input.name:'';
 const name=Array.from(raw.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu,'').trim().replace(/\s+/gu,' ')).slice(0,12).join('');
 const coat=Number.isInteger(input?.coat)&&input.coat>=0&&input.coat<6?input.coat:slot;
 return {name,coat}
}
function seat(id,now,player,slot){return {id,...identity(player,slot),ready:false,seen:now,through:0,events:[],done:false,again:false,left:false}}
function result(data,status=200){return Response.json(data,{status,headers:{'cache-control':'no-store'}})}
function problem(message,status=400){return result({error:message},status)}
function view(r,me,code){
 return result({code,me,now:Date.now(),seed:r.seed,round:r.round,start:r.start,players:r.players.map(({id,...p})=>p)})
}
async function processRoom(db,body){
 const {id,action,code}=body,now=Date.now();
 if(!/^[a-z0-9-]{32,42}$/i.test(id)||typeof id!=='string')return problem('INVALID PLAYER');
 if(action==='create'){
   await db.prepare('DELETE FROM rooms WHERE code IN (SELECT code FROM rooms WHERE expires < ? ORDER BY expires LIMIT 80)').bind(now).run();
   const room={seed:rand(),round:1,start:0,players:[seat(id,now,body.profile,0)]};
   for(let k=0;k<5;k++){
     const num=String(100000+rand()%900000);
     const change=await db.prepare('INSERT OR IGNORE INTO rooms(code,revision,expires,state) VALUES (?,0,?,?)').bind(num,now+TTL,JSON.stringify(room)).run();
     if(change.meta.changes)return view(room,0,num)
   }
   return problem('TRY AGAIN',503)
 }
 if(typeof code!=='string'||!/^\d{6}$/.test(code))return problem('ENTER SIX DIGITS');
 for(let tries=0;tries<5;tries++){
  const row=await db.prepare('SELECT revision,state FROM rooms WHERE code=? AND expires>?').bind(code,now).first();
  if(!row)return problem('ROOM NOT FOUND',404);
  const r=JSON.parse(row.state);
  let me=r.players.findIndex(p=>p.id===id);
  if(action==='join'&&me<0){
    if(r.players[0].left||now-r.players[0].seen>125000)return problem('HOST HAS LEFT',410);
    if(r.players.length>1)return problem('ROOM IS FULL',409);
    r.players.push(seat(id,now,body.profile,1));me=1;
  }
  if(me<0)return problem('NEW ROOM NEEDED',403);
  const p=r.players[me];
  if(p.left)return problem('ROOM CLOSED',410);
  if(action==='leave')p.left=true;
  else if(action==='sync'&&body.round===r.round){
    if(!r.start){
      if(!p.ready&&body.profile)Object.assign(p,identity(body.profile,me));
      if(body.ready===true)p.ready=true;
      if(r.players.length===2&&r.players.every(v=>v.ready&&!v.left))r.start=now+4100
    }else if(now>=r.start){
      if(!p.done&&Number.isInteger(body.through)&&body.through>p.through){
        const end=Math.min(LIMIT,body.through,Math.floor((now-r.start)*.12)+90);
        const steps=body.events;
        if(!Array.isArray(steps)||steps.length>600)return problem('INVALID INPUT');
        for(const n of steps){
          if(!Number.isInteger(n)||n<0)return problem('INVALID INPUT');
          if(n>=p.through&&n<end&&n>(p.events.at(-1)??-1)&&p.events.length<600)p.events.push(n)
        }
        p.through=Math.max(p.through,end);
      }
      if((body.done&&p.through>=body.through)||p.through===LIMIT)p.done=true;
      if(body.again&&r.players.every(x=>x.done))p.again=true;
      if(r.players.every(x=>x.again&&!x.left)){
        r.round++;r.seed=rand();r.start=now+4300;
        r.players=r.players.map((x,i)=>({...seat(x.id,now,x,i),ready:true}))
      }
    }
  }
  if(now-p.seen>3500)p.seen=now;
  const next=JSON.stringify(r);
  if(row.state===next)return view(r,me,code);
  const changed=await db.prepare('UPDATE rooms SET state=?,revision=revision+1,expires=? WHERE code=? AND revision=?').bind(next,now+TTL,code,row.revision).run();
  if(changed.meta.changes)return view(r,me,code);
 }
 return problem('TRY AGAIN',503)
}
export default {
 async fetch(req,env){
   const u=new URL(req.url);
   if(u.pathname==='/api/race'&&req.method==='POST'){
     if(req.headers.get('sec-fetch-site')==='cross-site')return problem('ACCESS DENIED',403);
     if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>10000)return problem('INVALID REQUEST');
     let body;
     try{const raw=await req.text();if(raw.length>10000)return problem('INVALID REQUEST');body=JSON.parse(raw)}catch{return problem('INVALID REQUEST')}
     if(!body||typeof body!=='object')return problem('INVALID REQUEST');
     try{return await processRoom(env.DB,body)}catch(e){console.error('Room operation failed',e.message);return problem('ROOM UNAVAILABLE',503)}
   }
   if(req.method!=='GET'&&req.method!=='HEAD')return new Response(null,{status:405});
   if(u.pathname!=='/'&&u.pathname!=='/index.html')return new Response(null,{status:404});
   return new Response(req.method==='GET'?PAGE:null,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-cache','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}})
 }
};
