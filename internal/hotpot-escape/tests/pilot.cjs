/* Dispatches only legal touch destinations. Reads the visible scene and chooses
   a nearby cube, an opening in the divider, or a way out of a marked circle. */
'use strict';
module.exports=function pilot() {
 let goal=null,gate=null,avoid=null,travel=0;
 const {hypot,abs,sin,cos,min}=Math;
 const d=(a,b)=>hypot(a.x-b.x,a.y-b.y),side=p=>p.x>24*sin(p.y/55)?1:-1;
 return function aim(s){
  const b=s.body,a=s.attack,L=s.L,f=s.pads.filter(f=>f.unlocked&&!f.done&&(!L.ordered||f.id===s.count+1));
  goal=f.find(f=>f.id===goal?.id) || f.sort((a,c)=>d(a,b)-d(c,b))[0];
  let target=goal||b;
  if(L.gate&&goal){
   const sign=side(goal);
   if(side(b)!==sign){
    if(gate==null)gate=L.gates.slice().sort((p,q)=>abs(p-b.y)+abs(p-goal.y)-abs(q-b.y)-abs(q-goal.y))[0];
    const x=24*sin(gate/55),ready=abs(b.y-gate)<18;
    target={x:x+(ready?sign*52:-sign*36),y:gate};travel=0
   }
   else if(gate!=null&&abs(b.x-24*sin(gate/55))<34&&travel++<8){
    target={x:24*sin(gate/55)+sign*55,y:gate}
   }else gate=null
  }
  if(a&&!a.fake&&a.lock&&!a.done&&d(b,a)<a.r+9){
   if(!avoid||avoid.id!==s.attackId||d(avoid,b)<15){
    let best=-Infinity;
    for(let i=0;i<48;i++){
     const t=i*Math.PI/24,p={x:b.x+cos(t)*98,y:b.y+sin(t)*98};
     const z=min(1,148/hypot(p.x,p.y));p.x*=z;p.y*=z;
     if(L.gate&&side(p)!==side(b))continue;
     const mid={x:(p.x+b.x)/2,y:(p.y+b.y)/2};
     let quality=min(d(p,a),a.r+26)*2.4+min(d(mid,a),a.r)*1.6-d(p,target)*.32;
     for(const c of s.pads)if(c.unlocked&&!c.done){
      if(d(mid,c)<40)quality-=60;
      if(d(p,c)<42)quality-=30;
     }
     if(quality>best){best=quality;avoid={x:p.x,y:p.y,id:s.attackId}}
    }
   }
   return avoid
  }else if(a&&!a.done&&a.lock&&!a.fake&&d(b,a)>=a.r+9)return b;
  else avoid=null;
  return target
 }
};
