/* Articulated clay commuters. Positions and the three scaled basis vectors
   define a shape in world space. Non-silhouette details need no extra pass. */
(function(root){
'use strict';
const {X,Y,Z,V,add,sub,mul,len,cross,norm,project}=root.ShiftSpace;
const {cos,sin,PI,max}=Math;
const cast=[
 ['小麦','黄外套','ffc549','244267','56312a','ffbe86','9d4a27','case'],
 ['小池','蓝西装','3578c4','1e3657','2f2834','ffcb9e','ff765c','cup'],
 ['桃桃','红裙子','f45d63','8f374d','7c3a28','ffcea7','fdd472','bag'],
 ['阿禾','绿夹克','40a181','334964','282839','cc8258','f4e4c6','phones'],
 ['阿紫','紫开衫','a58ce3','433566','452840','ffd3a9','fbb35a','book'],
 ['小白','白衬衫','f8f4e5','1f354b','533d32','ffc896','c1373d','umbrella'],
 ['小满','青色卫衣','2cd2c4','234861','2c3335','ffc097','ff8743','cap'],
 ['阿栗','棕西服','b87246','513831','863b24','f7b674','349886','parcel']
].map(([name,label,coat,pants,hair,skin,accessory,prop])=>({name,label,coat,pants,hair,skin,accessory,prop}));
const palette={};
function rgb(hex){
 if(!palette[hex]){
  const v=parseInt(hex,16);palette[hex]=[(v>>>16)/255,(v>>>8&255)/255,(v&255)/255]
 }
 return palette[hex]
}
const lerp=(a,b,t)=>a+(b-a)*t;
function factory(x,y,k,yaw){
 const right=[cos(yaw),sin(yaw),0],front=[-sin(yaw),cos(yaw),0],up=Z;
 const origin=[x,y/V,0],forms=[];
 function d(p){return add(add(mul(right,k*p[0]),mul(front,k*p[1])),mul(up,k*p[2]))}
 function w(a,b,c){return add(origin,d([a,b,c]))}
 function primitive(kind,c,u,v,z,color,shadow=true,tags=''){
  const f={kind,p:c,u,v,w:z,color:rgb(color),cast:shadow,tags};
  forms.push(f);return f
 }
 function ball(x,y,z,rx,ry,rz,color,cast=true,tag=''){
  return primitive('orb',w(x,y,z),mul(right,rx*k),mul(front,ry*k),mul(up,rz*k),color,cast,tag)
 }
 function box(x,y,z,rx,ry,rz,color,cast=true,tag=''){
  return primitive('box',w(x,y,z),mul(right,rx*k),mul(front,ry*k),mul(up,rz*k),color,cast,tag)
 }
 function limb(p,q,r,color,cast=true,tag=''){
  const a=w(...p),b=w(...q);
  const z=sub(b,a),l=len(z),t=norm(z);
  if(l<.0001)return ball(...p,r,r,r,color,cast,tag);
  const u=norm(cross(Math.abs(t[2])>.88?front:Z,t)),v=cross(t,u);
  return primitive('orb',mul(add(a,b),.5),mul(u,k*r),mul(v,k*r),mul(t,l*.5+r*k*.79),color,cast,tag)
 }
 return {w,d,ball,box,limb,forms,primitive,right,front,up}
}
function human(person,seat=0,action='rest',motion=0){
 const {x,y,k,id}=person,c=cast[id],{coat,pants,skin,hair,accessory,prop}=c;
 const yaw=lerp(person.yaw,person.turn,seat);
 const scene=factory(x,y,k,yaw);
 const {w,ball,box,limb,forms,primitive,front,right,up}=scene;
 const stride=person.walk||0;
 const hips=34-9.6*seat,forward=-37.8*seat,lean=seat*(action==='sleep'?13:action==='phone'?7:1.7);
 const shoe='392c33',sole='f4e0c2';
 for(const side of [-1,1]){
  const dx=side*lerp(6.25,1.2,seat),step=side*stride*(1-seat);
  const heel=step+side*1.28*seat,kneeY=step*.49+1.2*seat;
  const hip=[dx,forward,hips],knee=[dx+side*1.32*seat,kneeY,18.5+7.4*seat],foot=[dx,heel,6.4];
  limb(hip,knee,5.65-.95*seat,pants,true,'thigh');limb(knee,foot,4.71-.93*seat,pants,true,'shin');
  ball(knee[0],knee[1],knee[2],4.9,4.9,4.68,pants);
  ball(dx,heel+2.7,2.2,5.67,8.42,2.26,sole);
  ball(dx,heel+2.7,4.25,5.69,8.4,3.77,shoe);
  if(prop==='cap'||prop==='phones')ball(dx,heel+5.3,5,5.4,6.4,3.39,'fffbec',false)
 }
 if(seat>.09){
  // Folding stool: bent knees stay attached to the same pavement while a
  // small seat and two separate trestles appear beneath the pelvis.
  const q=seat,b=forward-1.91;
  box(0,b,19.2*q,9.6*q,13.2*q,2.07*q,'ab6834',true,'seat');
  for(const side of [-1,1]){
   limb([2.7*side,b-12,1],[2.7*side,b+8,19*q],1.95*q,'874637',true,'seat');
   limb([2.7*side,b+10,1],[2.7*side,b-9,19*q],1.95*q,'874637',true,'seat')
  }
  for(const side of [-1,1])limb([side*2,b-10.7,18*q],[side*2,b-20,49*q],2.01*q,'995b33',true,'seat');
  box(0,b-19.2,44.8*q,9.1*q,2.14*q,6.11*q,'995b33',true,'back');
 }
 const shoulder=[0,forward+lean*.72,hips+18];
 ball(0,forward,hips,11.9,8.79,6.86,pants);
 if(prop==='bag'||prop==='book')ball(0,forward,hips+.6,14.35,10.31,7.43,coat);
 const chestY=forward+lean*.38;
 ball(0,chestY,hips+10.28,14.13,11.49,16.18,coat,true,'body');
 ball(0,chestY,hips+1.19,13.76,10.67,6.57,coat);
 ball(0,shoulder[1],hips+23,6.87,6.65,7.83,skin);
 const tie=prop==='cup'||prop==='case'||prop==='umbrella'||prop==='parcel';
 if(tie){
  for(const sign of [-1,1])limb([sign*6.21,chestY+6.8,hips+22.6],[sign*1.8,chestY+11.33,hips+15.98],2.26,'fffaed',false);
  limb([0,chestY+11.47,hips+18.51],[0,chestY+11.77,hips+6.3],1.84,prop==='case'?'743736':accessory,false)
 }else{
  for(let i=0;i<3;i++)ball(0,chestY+11.46,hips+5.1+i*5.36,1.22,.97,1.33,'fff7dd',false)
 }
 for(const side of [-1,1]){
  const isCup=prop==='cup'&&side===1;
  const elbow=[side*(15.1-seat*1.6),forward+2.35+seat*10.2,hips+11.54];
  const start=[side*10.45,shoulder[1],hips+19.4];
  const fx=action==='book'?8.8:action==='sleep'?6:14.47;
  let hand=[side*lerp(16.87,fx,seat),lerp(forward+4.49+(isCup?9.8:0),action==='coffee'?-6:1,seat),
   lerp(hips+(isCup?8.5:.9),action==='phone'?45.72:action==='book'?37.42:action==='coffee'&&side>0?46.39:26.31,seat)];
  if(prop==='book'&&side===-1&&seat<.1)hand=[-9,12.77,hips+9.34];
  limb(start,elbow,5.27,coat);
  limb(elbow,hand,4.51,coat);
  ball(...hand,4.18,4.12,4.16,skin);
  if(seat>.52&&side>0){
   if(action==='phone')box(hand[0],hand[1],hand[2]+5,3.48,1.4,7.47,'415462');
   if(action==='coffee')box(hand[0],hand[1],hand[2]+3,4.49,4.45,6.3,'f5d293');
   if(action==='book'){
    box(0,-3.7,35.71,14,10.2,1.4,'d2e1d7');box(0,5.62,43.5,14,1,8.83,'22415a')
   }
  }
  if(seat>.51)continue;
  if(prop==='case'&&side===1){
   limb([17,3,hips-3.74],[17,3,hips+.1],2.26,'633d25');
   box(18,3,hips-11,4.61,10.35,7.8,'914324');box(19,3,hips-7.15,4.99,10.45,2.42,'bd6838');
   box(19,13.36,hips-7.9,1.82,.77,1.84,'ffe88c',false)
  }
  if(prop==='bag'&&side===-1){
   limb([-16,4,hips],[-18,3,hips-7.41],1.03,accessory);box(-18,4,hips-12,5.41,10,8.93,accessory)
  }
  if(isCup){
   box(16.6,16.6,hips+11.5,4.2,4.44,6.15,'ffeed2');
   ball(16.6,16.6,hips+17,5.7,5.7,1.32,'4d302d',false)
  }
  if(prop==='umbrella'&&side===1){
   limb([17,3,2],[17,4,hips],2,'2a4256');limb([17,3,4],[17,4,hips-9],4.7,'3f5365')
  }
  if(prop==='book'&&side===-1){
   box(-5,12.17,hips+12,10.74,1.88,8.59,'39365d');box(-5,14.09,hips+12,9.8,1.1,7.6,'fff1bd',false)
  }
 }
 if(prop==='cap'||prop==='phones')ball(0,chestY-11,hips+13,13,7.7,14.35,accessory);
 if(prop==='parcel'&&seat<.51){
  box(0,chestY+13.44,hips+4.31,13.06,7.21,7.54,'bd7746');
  box(0,chestY+13.44,hips+4.31,2.41,7.52,7.64,'f3ce8e',false)
 }
 const headZ=hips+39.34-(action==='sleep'?6*seat:0);
 const head=w(0,forward+lean,headZ);
 const pitch=.37-seat*(action==='sleep'?.79:action==='phone'?.35:.12);
 const face=add(mul(front,cos(pitch)),mul(up,sin(pitch)));
 const crown=add(mul(front,-sin(pitch)),mul(up,cos(pitch)));
 function bead(x,y,z,rx,ry,rz,c,shadow=false,tag=''){
  const p=add(head,add(mul(right,x*k),add(mul(face,y*k),mul(crown,z*k))));
  return primitive('orb',p,mul(right,k*rx),mul(face,k*ry),mul(crown,k*rz),c,shadow,tag)
 }
 bead(0,0,0,19.51,17.58,19.09,skin,true,'head');
 bead(0,-5.58,4.84,20.45,16.49,18.95,hair,true,'hair');
 for(const side of [-1,1]){
  bead(side*19.02,0,-2.67,3.79,3.12,4.63,skin);
  bead(side*18.07,1,5.39,3.86,8.63,10.31,hair,true,'hair');
  bead(side*7.69,16.21,-1.62,2.75,1.97,3.62,'342029');
  bead(side*7.69-.45,18.02,-.22,.94,.63,1.08,'ffffff');
  bead(side*11.17,13.93,-6.42,3.35,.89,1.83,'fa897d');
  bead(side*7.77,15.7,3.94,2.84,.97,.74,hair);
  if(prop==='phones'){
   bead(side*21.13,1.47,-2.73,4.46,7.36,8.12,'fff7e7',true);
   bead(side*22.11,4,-2.73,4.03,6.44,6.67,'557794')
  }
  if(prop==='cup'||prop==='book'){
   for(let i=0;i<24;i++){
    const a=i*PI/12;
    bead(side*7.72+5.95*cos(a),18.25,-1.74+5.5*sin(a),1.07,1.12,1.04,'27323d')
   }
  }
 }
 if(prop==='cup'||prop==='book')bead(0,18.24,-.8,2.1,.72,.78,'27323d');
 bead(0,16.8,-6.18,2.15,.87,.93,'8d3f37');
 bead(0,17.79,-3.69,1.13,1.55,.98,'f88b64');
 if(prop==='cap'){
  bead(0,-2.1,14.3,21.63,18.51,11.15,accessory,true,'brim');
  bead(1,13.51,10.7,21.88,10.82,2.69,accessory,true,'brim');
  bead(0,14.51,16.6,4.1,1.04,3.41,'fff3c8')
 }else{
  const curls=prop==='parcel'?6:4;
  for(let i=0;i<curls;i++){
   const x=(i-(curls-1)/2)*(curls===4?8.61:5.47);
   const z=13.5+2.4*sin(i*1.64+id);
   bead(x,9.64-.028*x*x,z,8.48,8.15,6.61+(id%2)*2.23,hair,true,'fringe')
  }
 }
 if(prop==='bag'){
  bead(-6,-7.3,23.57,10.91,10.35,9.9,hair,true,'bun');bead(-4,1.1,21.3,9.49,5.45,3.27,'ff8a5a',false)
 }
 if(prop==='book'){
  for(const q of [-1,1])bead(q*15.23,-7.24,-4.4,7.07,11.46,14.2,hair,true,'hair')
 }
 // A shadow can turn paper-thin. Flatten just its side-to-side depth
 // as it turns in profile, preserving the joints and projected light rays.
 if(seat>0){
  const floor=w(0,0,0);
  for(const shape of forms){
   const thin=(z,scale)=>sub(z,mul(right,(z[0]*right[0]+z[1]*right[1])*scale));
   const amount=seat*(shape.tags==='head'||shape.tags==='hair'?.43:.74);
   shape.p=add(floor,thin(sub(shape.p,floor),amount));
   shape.u=thin(shape.u,amount);shape.v=thin(shape.v,amount);shape.w=thin(shape.w,amount)
  }
 }
 return {forms,head,knee:w(6,1.2*seat,18.5+7.4*seat),hip:w(0,forward,hips),foot:w(0,0,0),eye:project(head)}
}
function prop(item){
 const {x,y,type,k=1}=item;
 const {box,ball,limb,forms}=factory(x,y,k,0);
 if(type==='tree'||type==='pot'){
  box(0,0,9.77,16,12,9.72,'b76237');box(0,0,17.9,17.4,13.51,3.4,'db8752');
  if(type==='tree'){
   limb([0,0,16],[0,0,57],4.2,'7b492a');
   ball(-4,0,58,23,22,23,'508155');ball(12,-5,57,17,19,21,'6eaa54');
   ball(-4,1,72,20,17,17,'8bad42')
  }else{
   ball(0,0,26,18,14,12,'40915c');
   for(let i=0;i<6;i++)ball(10*cos(i*1.04),8*sin(i*1.04),35,3.7,3.5,3.1,i%2?'ffd565':'ff897a')
  }
 }else if(type==='sign'){
  box(0,0,3,9,9,3,'566270');box(0,0,32,2.1,2.1,30,'345067');box(0,0,59,18,3.62,13,'245667');
  box(0,4.01,59,15,.56,10,'ffda69',false);
  for(let i=-1;i<=1;i++)box(8*i,5,59,2,.6,4.9,'364259',false)
 }else if(type==='bench'){
  for(const i of [-1,1]){
   box(i*23,0,9,3,8,9,'433a35');box(i*23,-7,17,2.58,2.48,17,'4d4745')
  }
  for(let i=-1;i<=1;i++)box(0,i*6.44,17,31,2.86,1.75,'b47338');
  box(0,-8,29,31,1.51,5.39,'a85c2d')
 }else{
  ball(0,0,3,11,9,3.4,'2a4c60');box(0,0,26,2.3,2.3,24,'365a64');
  ball(0,0,50,10,10,11,'ffe29f');ball(0,0,60,13,11,4.2,'215561')
 }
 return {forms}
}
root.ShiftModels={cast,human,prop};
})(globalThis);
