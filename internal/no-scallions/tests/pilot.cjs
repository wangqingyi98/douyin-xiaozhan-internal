/* Select a single legal drag in world coordinates from visible food and
   hands. Also used by the browser suite to produce real timed touch gestures. */
'use strict';
module.exports=function drag(s,defend=true){
 const {abs,hypot}=Math;
 const pending=s.hands.filter(h=>!h.done);
 if(!defend&&pending.length)return null;
 if(defend&&pending.length){
  const h=pending[0],danger=h.delay-h.age;
  if(!s.L.defense&&abs(h.x)<157&&danger>.17)return {a:[h.x,h.y],b:[h.side*195,h.y-7],tag:'hand'};
  if(s.L.lid&&s.lid.cool<=0&&s.lid.alpha<.01&&danger<1.09)return {a:[0,258],b:[0,176],tag:'lid'};
  if(s.L.push&&pending.length===1&&danger<.79&&danger>.17&&abs(s.pan.x)<18&&s.lid.alpha<.2){
   return {a:[h.side*181,0],b:[h.side*42,-20],tag:'push'}
  }
  if(s.L.defense||danger>1)return null
 }
 if(!s.left||s.lid.alpha>.08||abs(s.pan.v)>63||abs(s.pan.x)>40)return null;
 const f=s.food.find(p=>p.mode==='soup'&&p.target);
 if(!f)return null;
 const x=f.x+s.pan.x,y=f.y,d=hypot(f.x,y);
 if(s.L.split)return {a:[x,y],b:[f.type==='o'?-199:199,y*.81],tag:'sort'};
 const k=195/Math.max(d,1);
 return {a:[x,y],b:[d>2?f.x*k:6,d>2?y*k:200],tag:'pick'}
}
