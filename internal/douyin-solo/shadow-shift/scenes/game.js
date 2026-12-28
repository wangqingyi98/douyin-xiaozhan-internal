export const art={"evening":"detail/assets/evening.jpg","glass":"detail/assets/glass.jpg","morning":"detail/assets/morning.jpg"};
export const sounds={"ambient":"detail/assets/ambient.mp3","click":"detail/assets/click.mp3","hint":"detail/assets/hint.mp3","lightOff":"detail/assets/lightOff.mp3","lightOn":"detail/assets/lightOn.mp3","lock":"detail/assets/lock.mp3","review":"detail/assets/review.mp3","start":"detail/assets/start.mp3","tick":"detail/assets/tick.mp3","win":"detail/assets/win.mp3","wrong":"detail/assets/wrong.mp3"};
export function create(host){
const root={};const {canvas,ctx,W,H,dpr,images}=host;
/* Orthographic toy plaza. Units match logical pixels along X. Y lies on
   the pavement towards the viewer, Z points up. The same primitives feed
   the lit mesh, the projected outline and the input hit test. */
(function(root){
'use strict';
const {sin,cos,sqrt,abs,min,max,PI}=Math;
const W=420,H=436,V=.623,U=sqrt(1-V*V),TAU=PI*2;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>sqrt(dot(a,a)),norm=a=>mul(a,1/max(.000001,len(a)));
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],eye=[0,U,V];
function project(p,lamp){
 if(!lamp)return [p[0],p[1]*V-p[2]*U];
 if(lamp.d)return [p[0]-p[2]*lamp.d[0],V*(p[1]-p[2]*lamp.d[1])];
 const q=lamp.at,t=q[2]/max(.1,q[2]-p[2]);
 return [q[0]+(p[0]-q[0])*t,V*(q[1]+(p[1]-q[1])*t)]
}
const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function hull(pts){
 pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const poly=[];
 for(const p of pts){
  while(poly.length>1&&orient(poly[poly.length-2],poly[poly.length-1],p)<=0)poly.pop();poly.push(p)
 }
 const k=poly.length;
 for(let i=pts.length-2;i>=0;i--){
  const p=pts[i];while(poly.length>k&&orient(poly[poly.length-2],poly[poly.length-1],p)<=0)poly.pop();poly.push(p)
 }
 poly.pop();return poly
}
function bounds(a){
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(const p of a){x0=min(x0,p[0]);x1=max(x1,p[0]);y0=min(y0,p[1]);y1=max(y1,p[1])}
 return {poly:a,x0,x1,y0,y1}
}
function xyz(shape,a,b,c){
 const {p,u,v,w}=shape;
 return [p[0]+u[0]*a+v[0]*b+w[0]*c,p[1]+u[1]*a+v[1]*b+w[1]*c,p[2]+u[2]*a+v[2]*b+w[2]*c]
}
const orbit=Array.from({length:18},(_,i)=>[cos(TAU*i/18),sin(TAU*i/18)]);
function outline(shape,lamp){
 const pts=[];
 if(shape.kind==='box'){
  for(let i=0;i<8;i++)pts.push(project(xyz(shape,i&1?1:-1,i&2?1:-1,i&4?1:-1),lamp));
  return bounds(hull(pts))
 }
 // Solve the tangent circle on a unit sphere B^-1(P-C). At a point
 // lamp the circle plane is dot(q,B^-1(L-C))=1. Its directional-light
 // limit passes through the centre. Map the circle back to the ellipsoid.
 const {p,u,v,w}=shape;
 const ray=!lamp?eye:lamp.d||sub(lamp.at,p);
 const a1=cross(v,w),a2=cross(w,u),a3=cross(u,v),inv=1/dot(a1,u);
 const e=[dot(ray,a1)*inv,dot(ray,a2)*inv,dot(ray,a3)*inv];
 const n=norm(e),distance=lamp&&lamp.at?min(.9999,1/len(e)):0;
 const center=mul(n,distance),r=sqrt(1-distance*distance);
 const a=mul(norm(cross(abs(n[2])>.93?X:Z,n)),r),b=cross(n,a);
 for(const [c,s] of orbit){
  pts.push(project(xyz(shape,center[0]+c*a[0]+s*b[0],center[1]+c*a[1]+s*b[1],center[2]+c*a[2]+s*b[2]),lamp))
 }
 if(orient(pts[0],pts[5],pts[10])<0)pts.reverse();
 return bounds(pts)
}
function trace(forms,lamp){
 const shapes=[];let x0=9999,x1=-9999,y0=9999,y1=-9999;
 for(const q of forms){
  if(lamp&&!q.cast)continue;
  const h=outline(q,lamp);
  h.shape=q;shapes.push(h);
  x0=min(h.x0,x0);y0=min(h.y0,y0);x1=max(h.x1,x1);y1=max(h.y1,y1)
 }
 return {shapes,x0,x1,y0,y1}
}
function inBox(h,x,y,pad=0){
 return x>=h.x0-pad&&x<=h.x1+pad&&y>=h.y0-pad&&y<=h.y1+pad
}
function contains(h,x,y,margin=0){
 if(!inBox(h,x,y,margin))return false;
 const q=h.poly,n=q.length;
 for(let i=0;i<n;i++){
  const a=q[i],b=q[(i+1)%n];
  const dx=b[0]-a[0],dy=b[1]-a[1];
  if(dx*(y-a[1])-dy*(x-a[0]) < -margin*sqrt(dx*dx+dy*dy))return false
 }
 return n>=3
}
function occupied(group,x,y,margin=0){
 if(!inBox(group,x,y,margin))return false;
 for(const h of group.shapes)if(contains(h,x,y,margin))return true;
 return false
}
function translated(forms,x,y,z=0){
 const d=[x,y,z];
 return forms.map(q=>({...q,p:add(q.p,d)}))
}
root.ShiftSpace={W,H,U,V,TAU,clamp,smooth,X,Y,Z,add,sub,mul,dot,cross,len,norm,project,trace,occupied,contains,bounds,hull,translated};
})(root);

;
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
})(root);

;
(function(root){
'use strict';
const chapters=[
 ['早八广场','拖动太阳，留意谁的影子突然弯了膝盖。'],
 ['路灯亮了','点亮一盏路灯，再调灯高。两盏灯会投出两道不同的影子。'],
 ['车灯交错','拖动车灯让车停下，也能分别开关两辆车的灯。'],
 ['早高峰','影子挤成了一团。调光让它们分开，再顺着脚尖找人。'],
 ['玻璃长廊','墙上的玻璃会把光反射回来。试试单独观察蓝色反光。'],
 ['提前打卡','留意那些正在摸鱼、打盹甚至自己溜走的影子。']
].map(([name,tip])=>({name,tip}));
const levels=[];
const actions={owner:'点影子坐下的那个人',shadow:'点出坐下的影子',link:'先点坐下的影子，再点主人',circle:'把坐影的脑袋移进白圈',exit:'点出谁的影子提前下班'};
const poses={rest:'支开折叠凳',coffee:'坐着喝咖啡',phone:'坐下看手机',book:'坐着敲电脑',sleep:'靠在椅背打盹'};
function add(name,light,task,clue,actor,pose,points,extra={}){
 const id=levels.length+1,chapter=Math.floor((id-1)/6);
 const k=points.length<4?1.26:points.length===4?1.15:points.length<=5?1.05:.96;
 const people=points.map(([x,y,who,d=0,step=0],i)=>({x,y,id:who,k,yaw:d*.34,walk:step,turn:i%2?1.31:-1.31}));
 const target=people.findIndex(p=>p.id===actor);
 if(target===-1)throw Error('Missing commuter '+id);
 const L={id,chapter,name,task,light,pose,clue,people,target,props:[],angle:.18,mask:light==='lamp'?0:light==='car'||light==='mirror'?3:1,
  side:id%2?1:-1,day:light==='sun'?'morning':light==='mirror'?'glass':'evening',...extra};
 L.props=L.props.map(([type,x,y,k])=>({type,x,y,k}));levels.push(L)
}
// Morning. First separate a clean silhouette, then learn to follow a moving
// shadow to its shoes and align its head with a pavement mark.
add('迟到一分钟','sun','owner','有人站得笔直，影子却掏出了小板凳。',2,'rest',[[103,128,0,-1],[294,128,1,1],[182,288,2,-1]]);
add('咖啡要趁热','sun','shadow','杯子一直举在手里，只有一道影子端杯坐下。',1,'coffee',[[90,148,1,-1],[296,120,7,1],[250,285,6,1]]);
add('第一封邮件','sun','owner','留意影子膝盖上方展开的电脑。',4,'book',[[69,136,2,-1],[209,103,4,1],[351,147,5],[173,295,3,0,4]]);
add('地上的白圈','sun','circle','调节日照，让坐下的影子把头伸进粉笔圈。',3,'rest',[[84,140,0],[271,137,3,1],[202,300,6,-1]],{goal:.84});
add('谁在看手机','sun','link','先认出弯腿举手机的影子，再循着影子找人。',7,'phone',[[128,116,4,-1],[306,135,5,1],[94,294,7,-1],[275,278,0,1]]);
add('树下补个觉','sun','link','树荫会盖住椅背。把太阳拉到另一边。',0,'sleep',[[74,117,6,-1],[220,124,2],[341,161,3,1],[148,291,0],[291,322,5]],{props:[['tree',53,259,.88]]});
// The movable maintenance lift carries two lamps. A single lamp isolates a
// cast, while both lamps let the player compare the same pose from two sides.
add('最后一盏灯','lamp','owner','先点左灯。路灯升得越高，地上的影子就越短。',6,'rest',[[110,134,6,-1],[307,146,1,1],[174,288,2]],{angle:.54});
add('站台等车','lamp','shadow','别把路牌当成椅子，找能看出膝盖的那道。',0,'phone',[[90,119,5],[293,124,0],[126,268,4],[309,292,3,1]],{props:[['sign',220,221,.81]],angle:.66});
add('另一侧的书','lamp','circle','换一盏灯，把低头读邮件的影子送进白圈。',4,'book',[[110,162,1],[261,112,4],[76,319,7],[301,283,2]],{goal:.41,goalMask:2,angle:.84});
add('两盏一起亮','lamp','link','灯太多会重影。关掉一盏，再确认手里的咖啡。',1,'coffee',[[85,139,3],[269,131,1,1],[157,266,6],[338,285,7]],{angle:.45,mask:3});
add('错过末班车','lamp','owner','有人靠着虚构的椅背打盹，别被地上的长椅骗了。',5,'sleep',[[88,125,5],[293,111,2],[207,242,3],[64,321,4],[358,295,0]],{props:[['bench',331,217,.83]],angle:.31});
add('柜台的灯','lamp','link','同一双鞋会带出两道影子。先认准折叠凳。',2,'rest',[[71,135,0],[199,122,5],[331,129,3],[122,270,7],[278,259,2]],{props:[['pot',205,328,.85]],angle:.72,mask:1});
// Cars on opposite streets project two intersecting moving beams.
add('小黄车来了','car','shadow','拖动车灯暂停扫光。找到坐着喝咖啡的那道。',1,'coffee',[[111,157,1],[301,150,2],[194,311,6]],{mask:1});
add('两道远光','car','owner','黄车和蓝车从两边照来。关一盏灯看看。',3,'phone',[[109,119,0],[289,132,5],[125,271,1],[309,273,3]]);
add('送件路上','car','circle','让车灯扫到包裹旁边，等影子低头再对准白圈。',7,'book',[[68,144,6],[199,139,7],[338,142,3],[140,281,4],[301,293,0]],{goalMask:1,goal:.33});
add('一闪而过','car','link','先截住路边快要溜走的影子，再认出主人。',2,'rest',[[83,121,4],[283,115,6],[181,225,2],[73,311,3],[327,318,5]],{speed:1.41});
add('车窗里的光','car','shadow','两边的灯会错开。先把车停在树旁。',6,'sleep',[[98,121,5],[289,128,0],[151,241,6],[295,292,4]],{props:[['tree',48,258,.78]],speed:1.29});
add('路口碰头','car','link','找那道影子放下的电脑。它可能正好压在另一双鞋上。',4,'book',[[71,107,3],[190,138,2],[334,117,6],[82,279,7],[226,257,4],[350,310,1]],{speed:1.55});
// Queues, neighbouring shadows, street furniture and alternate sun paths.
add('排队买面包','sun','owner','队伍里只有一个人坐下了。注意挨得最近的两双鞋。',0,'rest',[[70,141,4],[146,146,0],[220,140,7],[292,145,1],[360,143,6],[189,300,2]],{angle:.89});
add('错位的手提袋','sun','shadow','手提袋是方的，凳腿却有交叉的斜线。',7,'coffee',[[81,118,2],[211,108,5],[323,137,6],[119,237,3],[235,251,7],[349,298,0]],{props:[['pot',57,325,.75]]});
add('长椅满员','lamp','link','真长椅不会随着人的膝盖移动，折叠凳才会。',1,'phone',[[101,127,3],[258,106,1],[340,173,7],[77,281,6],[173,300,4],[315,287,0]],{props:[['bench',172,202,.82]],mask:3});
add('路牌背后','sun','circle','让折叠凳上的脑袋绕过路牌，落到粉笔圈里。',5,'sleep',[[82,104,7],[190,112,3],[340,116,5],[67,242,6],[170,290,2],[315,264,0]],{props:[['sign',239,226]],goal:.91});
add('七人电梯','sun','link','后排的头影可能撞上前排的脚。把日照推到两侧。',2,'book',[[71,106,6],[194,101,1],[320,117,0],[126,216,2],[261,208,7],[73,309,5],[338,317,3]],{angle:.51});
add('门口等外卖','car','owner','看清是谁的影子坐下喝饮料，注意闪过的蓝车。',4,'coffee',[[70,118,7],[207,129,5],[344,103,1],[102,235,6],[269,225,4],[161,321,3],[347,320,2]],{props:[['pot',46,338,.79]],speed:1.35});
// For a mirror the reflected point source is its geometrical image across
// the side wall. Only that image catches the culprit lowering the stool.
add('玻璃会告密','mirror','owner','暖色直射里每个人都站着。关掉直射，看玻璃送回的蓝光。',3,'rest',[[104,124,0],[289,137,3],[217,284,1]],{side:1});
add('倒过来的信','mirror','shadow','左边玻璃把光弹到右边。坐下读信的是哪道？',4,'book',[[98,124,4],[293,126,6],[128,273,5],[318,278,7]],{side:-1});
add('一束反光','mirror','circle','沿玻璃反回来的光，把打盹的脑袋放到白圈。',2,'sleep',[[87,152,6],[287,119,2],[140,296,3],[317,266,5]],{side:1,goal:.64,goalMask:2});
add('两个世界','mirror','link','同一个人，直射影子还站着，反光里的影子已经在喝咖啡。',0,'coffee',[[86,119,1],[206,144,5],[336,133,6],[134,246,0],[288,272,2]],{side:-1});
add('影子传纸条','mirror','owner','看看玻璃那边谁坐下刷手机。关掉直射更清楚。',5,'phone',[[76,117,1],[211,123,0],[322,185,5],[111,261,6],[236,284,7]],{props:[['pot',331,325,.84]],side:1});
add('窗边会议','mirror','link','先跟住蓝色影子，再看哪双脚同时连着暖色影子。',7,'book',[[89,115,2],[226,125,0],[342,135,3],[90,257,5],[191,260,7],[333,274,1]],{side:-1});
// Finale: more than one kind of evidence and an actual walking shadow.
add('打卡机坏了','lamp','circle','抬高路灯，让低头看手机的头影落进圈中。',6,'phone',[[68,129,5],[188,110,3],[309,132,6],[115,232,0],[254,264,7],[353,314,4]],{mask:3,goal:.68,goalMask:2});
add('影子帮我加班','mirror','link','两束光里的动作对不上。找出偷偷打盹的那位。',1,'sleep',[[92,111,2],[215,136,7],[324,113,4],[116,260,5],[267,233,1],[347,337,6]],{props:[['sign',205,310,.79]],side:1});
add('夜班末班车','car','link','把移动的车灯截停，别把树荫当成弯腰的影子。',3,'book',[[70,113,7],[172,147,6],[280,115,5],[351,194,4],[97,266,3],[204,275,2],[306,316,0]],{props:[['tree',39,195,.67]],speed:1.68});
add('只剩一杯咖啡','sun','link','穿过人群找到杯口和弯曲的膝盖，再认准脚尖。',5,'coffee',[[69,106,6],[160,118,1],[260,104,0],[351,118,4],[86,269,7],[179,271,5],[286,265,3],[357,326,2]],{angle:.85,day:'glass'});
add('大楼熄灯前','mirror','shadow','最后一扇玻璃还亮着。点那道靠椅背的蓝影。',0,'sleep',[[87,108,1],[221,126,7],[339,110,3],[114,226,0],[245,245,4],[340,276,5],[159,330,2]],{day:'evening',side:-1});
add('谁先下班了','sun','exit','把太阳拖到傍晚。有人还在上班，影子却先走了。',2,'rest',[[66,106,4],[180,107,7],[287,119,5],[353,186,3],[97,251,0],[208,217,2],[285,302,1],[75,348,6]],{day:'glass',angle:.13});
root.ShiftLevels={chapters,levels,actions,poses};
})(root);

;
(function(root){
'use strict';
const S=root.ShiftSpace,{W,H,V,clamp,project,contains,bounds,hull}=S;
const {sin,PI}=Math;
const names={sun:['太阳'],lamp:['左灯','右灯'],car:['黄车','蓝车'],mirror:['直射','反光']};
const rowTitle={sun:'拖动太阳',lamp:'调节灯高',car:'拦停车灯',mirror:'移动光源'};
const yellow='#ffdb7d',cool='#89e1ff';
function sources(L,u,mask){
 const lights=[];
 if(L.light==='sun'){
  const d=2*u-1;
  lights.push({id:0,kind:'sun',d:[1.19*d,-1.57+.49*d*d,1],color:yellow,tint:'#3c3045'});
  return lights
 }
 for(let i=0;i<2;i++){
  if(!(mask&(1<<i)))continue;
  const left=i===0,q=left?1:-1;
  const lamp={id:i,kind:L.light,color:left?yellow:cool,tint:left?'#322347':'#222f50'};
  if(L.light==='lamp'){
   // The lift changes elevation. Off-axis point lights cause a different
   // magnification for each commuter and a visibly broader shadow fan.
   lamp.at=[left?-237:657,-230,329+u*377];
   lamp.marker=[left?27:W-27,14]
  }else if(L.light==='car'){
   // Collimated headlight, clipped by the two sides of its moving beam.
   const y=33+301*(left?u:1-u),x=left?-21:W+21;
   const slope=.215+.114*sin(2*PI*u+.79*i+L.id*.27);
   const beamY=t=>y+t*slope;
   lamp.d=[-q*1.36,-slope*1.36/V,1];
   lamp.marker=[left?5:415,y];lamp.vehicle=true;
   lamp.beam=bounds(hull([[x,beamY(0)-23],[x,beamY(0)+23],[x+q*476,beamY(476)+125],[x+q*476,beamY(476)-125]]))
  }else{
   // Reflect the lamp across the vertical pane. Endpoints of the mirror
   // bound the rays that can actually reach a point on the pavement.
   const wall=L.side>0?398:22;
   const physical=[L.side>0?43:377,-200+534*u,410+.16*(u-.5)*250];
   lamp.at=left?physical:[2*wall-physical[0],physical[1],physical[2]];
   lamp.marker=[physical[0],physical[1]*V];
   if(!left){
    lamp.reflected=true;lamp.wall=wall;lamp.physical=physical;
    const edge=L.side>0?-6:426,ny=lamp.at[1]*V;
    const far=y=>ny+(y-ny)*(edge-lamp.at[0])/(wall-lamp.at[0]);
    lamp.beam=bounds(hull([[wall,5],[wall,H-24],[edge,far(5)],[edge,far(H-24)]]))
   }
  }
  lights.push(lamp)
 }
 return lights
}
function lit(lamp,x,y,pad=0){
 return x>=3&&x<=W-3&&y>=2&&y<=H-2&&(!lamp.beam||contains(lamp.beam,x,y,pad))
}
function mirrorPath(lamp,point){
 const q=lamp.at,mu=(lamp.wall-q[0])/(point[0]-q[0]);
 return [lamp.wall,(q[1]+(point[1]-q[1])*mu)*V,q[2]+(point[2]-q[2])*mu]
}
function relevant(L,lamp){
 return L.light!=='mirror'||lamp.reflected
}
root.ShiftLights={sources,lit,relevant,mirrorPath,names,rowTitle};
})(root);

;
(function(root){
'use strict';
const {levels,poses,actions}=root.ShiftLevels;
const G=root.ShiftSpace,M=root.ShiftModels,Lamp=root.ShiftLights;
const {H,W,clamp,smooth,occupied,project,trace,translated,V}=G;
const {min,max,abs,hypot,cos,sin}=Math;
const decoys={
 case:'脚边那块方影来自公文包，腿还是直的。',
 cup:'这位端着杯子站得很稳。看看另一双膝盖。',
 bag:'提袋也会投出方影，但下面没有交叉的凳腿。',
 phones:'耳边有一副耳机。把目光移到影子的膝盖。',
 book:'手上那本书没动。找坐在小凳子上的身影。',
 umbrella:'那根长线是收起的伞，和凳腿不一样。',
 cap:'帽檐翘起来了，双腿却没有弯。',
 parcel:'胸前的是一只纸箱，留意膝盖旁的凳子。'
};
function renderItem(p,i){
 const body=M.human(p);
 return {i,person:p,who:M.cast[p.id],body,face:body.eye,front:trace(body.forms,null)}
}
function furniture(item){
 const model=M.prop(item);
 return {item,model,front:trace(model.forms,null)}
}
function create(event=()=>{}){
 const s={};
 let target,rest,hidden,version='',elapsedPose=0;
 function phase(name){s.phase=name;s.age=0}
 function note(value,time=2){s.message=value;s.messageTime=time}
 function sideways(lamp,seat){
  if(!lamp||seat<.001)return s.actors[s.L.target].body;
  // The illicit shadow turns its stool sideways to the main light. Its
  // ankles remain at the commuter's shoes. The whole body is then cast
  // through every active light with a single shared articulated posture.
  const point=project([target.x,target.y/V,61*target.k],lamp);
  const dx=point[0]-target.x,dy=point[1]-target.y;
  const sign=lamp.kind==='sun'?(target.x<210?-1:1):Math.sign(dx)||1;
  let turn=Math.atan2(-dy*sign,-dx*sign/V);
  turn=target.yaw+Math.atan2(sin(turn-target.yaw),cos(turn-target.yaw));
  return M.human({...target,turn},seat,s.L.pose)
 }
 function reset(id=1){
  const L=levels[clamp(id|0,1,36)-1];
  target=L.people[L.target];rest=M.human(target,1,L.pose);
  const actors=L.people.map(renderItem),props=L.props.map(furniture);
  elapsedPose=0;version='';hidden=null;
  Object.assign(s,{id:L.id,level:L.id,L,actors,props,angle:L.angle,mask:L.mask,phase:'ready',time:0,age:0,
   seconds:0,switched:false,seat:0,exit:0,started:false,seen:false,locked:false,
   auto:L.light==='car',autoT:0,mistakes:0,hints:0,stars:0,selected:-1,wrong:-1,shake:0,replay:0,
   flashes:0,missSpot:null,lockPoint:null,focus:null,goal:null,goalTime:0,prompt:'',message:'',
   messageTime:0,lights:[],passes:[],evidence:[],hintPulse:0,answer:null});
  if(L.task==='circle'){
   const lamp=Lamp.sources(L,L.goal,L.goalMask||1)[0];
   s.goal=project(sideways(lamp,1).head,lamp)
  }
  geometry();return s
 }
 function bodyAt(x,y,pad=0){
  let index=-1,best=-999;
  for(const a of s.actors){
   if(a.person.y>best&&occupied(a.front,x,y,pad)){index=a.i;best=a.person.y}
  }
  for(const f of s.props)if(f.item.y>best&&occupied(f.front,x,y,pad))return -2;
  return index
 }
 function shadowAt(x,y,pad=0){
  const result=[];
  for(const pass of s.passes){
   if(!Lamp.lit(pass.light,x,y,2))continue;
   if(pass.obstacles.some(h=>occupied(h,x,y)))continue;
   for(const q of pass.shadows){
    if(occupied(q.region,x,y,pad))result.push(q)
   }
  }
  return result
 }
 function canSee(q){
  const h=q.head;
  if(!Lamp.lit(q.light,h[0],h[1],-1))return null;
  const candidates=[h,[h[0]+8,h[1]],[h[0]-8,h[1]],[h[0],h[1]+7],[h[0],h[1]-7],q.hip,q.knee];
  for(const spot of candidates){
   const [x,y]=spot;
   if(!Lamp.lit(q.light,x,y,-1)||bodyAt(x,y,1)!==-1)continue;
   const hits=shadowAt(x,y,0);
   if(hits.length&&hits.some(a=>a===q)&&hits.every(a=>a.i===q.i))return spot
  }
  return null
 }
 function pose(){
  const L=s.L,seat=s.seat;
  if(!seat)return s.actors[L.target].body;
  if(L.task==='exit'&&s.exit>.02){
   const d=s.exit;
   const body=M.human({...target,walk:9*sin(d*18)},seat*(1-smooth(d*4)),'rest');
   const dx=d*99,dy=(-33*d-5.9*abs(sin(d*16)))/V;
   const shift=p=>[p[0]+dx,p[1]+dy,p[2]];
   return {forms:translated(body.forms,dx,dy),head:shift(body.head),hip:shift(body.hip),knee:shift(body.knee),foot:shift(body.foot)}
  }
  return sideways(s.lights.find(l=>Lamp.relevant(L,l)),seat)
 }
 function geometry(){
  const {L}=s;
  const newVersion=[s.angle.toFixed(5),s.mask,s.seat.toFixed(3),s.exit.toFixed(3)].join('/');
  if(newVersion===version)return;
  version=newVersion;
  s.lights=Lamp.sources(L,s.angle,s.mask);hidden=pose();
  s.passes=s.lights.map(light=>{
   const shadows=s.actors.map((a,i)=>{
    const special=i===L.target&&Lamp.relevant(L,light);
    const obj=special?hidden:a.body;
    return {i,light,special,region:trace(obj.forms,light),head:project(obj.head,light),hip:project(obj.hip,light),
     knee:project(obj.knee,light),foot:project(obj.foot,light)}
   });
   return {light,shadows,obstacles:s.props.map(o=>trace(o.model.forms,light))}
  });
  s.evidence=[];
  if(s.seat>.75&&(L.task!=='exit'||s.exit>.5)){
   for(const pass of s.passes){
    const q=pass.shadows[L.target];if(!q.special)continue;
    const spot=canSee(q);if(spot)s.evidence.push({q,spot})
   }
  }
  if(s.evidence.length)s.seen=true;
  s.revision=(s.revision||0)+1
 }
 function begin(){
  if(s.phase==='ready'){phase('play');event('start')}
  return s.phase==='play'&&!s.locked
 }
 function adjust(u){
  if(!Number.isFinite(u)||!begin())return;
  const d=abs(s.angle-u);
  s.auto=false;s.angle=clamp(u);
  if(d>.005)s.switched=true;
  geometry()
 }
 function toggle(index){
  if(s.L.light==='sun'||!begin()||!(index===0||index===1))return;
  s.mask^=1<<index;s.switched=true;
  if(!s.mask||s.L.light==='mirror'&&!(s.mask&2)){s.seat=0;elapsedPose=0}
  event(s.mask&(1<<index)?'lightOn':'lightOff',index);
  s.messageTime=0;geometry()
 }
 function traffic(){
  if(s.L.light!=='car'||!begin())return;
  s.auto=!s.auto;s.switched=true;
  if(s.auto)s.autoT=Math.asin(clamp((s.angle-.5)/.48,-1,1));
  event('click');geometry()
 }
 function win(q){
  s.stars=max(1,3-s.mistakes-s.hints);
  s.auto=false;s.selected=s.L.target;
  s.answer=q||s.evidence[0]?.q||s.passes.find(p=>Lamp.relevant(s.L,p.light))?.shadows[s.L.target];
  s.messageTime=0;s.shake=0;phase('win');event('win')
 }
 function mistake(index,x,y){
  s.mistakes++;s.wrong=index;s.shake=.52;s.flashes=2.25;s.missSpot=[x,y];
  const a=s.actors[index];
  note(a?decoys[a.who.prop]:'换一个角度，沿着鞋尖再看一次。',2.68);
  if(s.mistakes>=3){s.auto=false;phase('review');event('review')}
  else event('wrong')
 }
 function inaccessible(){
  if(!s.mask)return '先点亮一盏灯，看看地上的影子。';
  if(s.L.light==='mirror'&&!(s.mask&2))return '打开反光。玻璃那侧才看得出动作。';
  if(!s.switched)return s.L.light==='sun'?'先左右拖一拖太阳，看谁的腿弯了。':'先换个角度，或者切换一盏灯。';
  if(s.seat<.75)return '再等一瞬，看看影子会不会动。';
  if(s.L.task==='exit'&&s.exit<.5)return '把太阳再往右推，看看谁先离开原地。';
  return s.L.light==='car'?'移动光束，让影子露出来。':'影子被挡住了，换个方向照。'
 }
 function guard(){
  if(s.locked)return true;
  if(!s.switched||!s.mask||!s.evidence.length){
   note(inaccessible(),1.91);event('hint');return false
  }
  return true
 }
 function tap(x,y){
  if(!Number.isFinite(x+y)||!['ready','play'].includes(s.phase))return;
  if(s.L.task==='circle'){
   note('拖动光源，让坐下的头影在白圈里停一会儿。');return
  }
  if(!guard())return;
  const body=bodyAt(x,y,8);
  const owner=s.locked||s.L.task==='owner'||s.L.task==='exit';
  const hits=shadowAt(x,y,0);
  if(owner){
   if(body<0){
    note(hits.length?'顺着这道影子找鞋尖，点它的主人。':'点人物的脸或衣服。');return
   }
   if(body===s.L.target)win();
   else mistake(body,x,y);
   return
  }
  if(bodyAt(x,y,1)>=0){note('这一步请点地上的影子。');return}
  const found=hits.length?hits:shadowAt(x,y,7);
  if(!found.length){note('点地上的人影，试试头影或弯曲的膝盖。');return}
  const q=found.find(h=>h.special);
  if(found.some(h=>h.i!==found[0].i)){
   note('这里有重影。把光源错开，点没有重叠的部分。');return
  }
  if(!q){
   if(found[0].i===s.L.target){note('这是直射的影子。看蓝色的反光。');return}
   mistake(found[0].i,x,y);return
  }
  if(s.L.task==='link'){
   s.lockPoint=[x,y];s.locked=true;s.messageTime=0;s.auto=false;
   event('lock')
  }else win(q)
 }
 function hint(){
  if(!['ready','play'].includes(s.phase))return;
  s.hints+=1;s.hintPulse=3.5;event('hint');
  if(s.locked){note('从标记处往回找，点影子脚边的上班族。',3.5);return}
  if(s.hints===1){
   if(s.switched&&s.seat>.6&&s.L.task!=='circle'&&s.L.task!=='exit')s.replay=.45;
   note(s.L.clue,4.65);return
  }
  if(s.L.task==='exit'){note('让太阳滑到最右端，看看哪双鞋下空了。',4.5);return}
  if(s.L.task==='circle'){
   const at=s.L.goal<.33?'左边':s.L.goal>.66?'右边':'中段';
   const lamp=s.L.goalMask?Lamp.names[s.L.light][s.L.goalMask===2?1:0]:'太阳';
   note('用'+lamp+'，把滑块向'+at+'挪一挪。',4);return
  }
  const group=target.y<180?'上方':target.y<278?'中间':'下方';
  note('留意广场'+group+'那排人的膝盖。',4.2)
 }
 function tick(delta){
  if(!Number.isFinite(delta)||delta<0)return;
  const dt=min(.22,delta),L=s.L;
  s.time+=dt;s.age+=dt;s.flashes=max(0,s.flashes-dt);s.shake=max(0,s.shake-dt);
  s.hintPulse=max(0,s.hintPulse-dt);s.messageTime=max(0,s.messageTime-dt);
  if(s.phase==='review'&&s.age>1.83)phase('lose');
  if(!['play','ready'].includes(s.phase))return;
  if(s.auto&&!s.locked){
   s.autoT+=dt*(L.speed||.85);
   s.angle=.5+.48*sin(s.autoT);
   if(s.time>.66){begin();s.switched=true}
  }
  if(s.phase==='play')s.seconds+=dt;
  if(s.switched&&s.mask&&(s.L.light!=='mirror'||s.mask&2)&&(!s.locked||s.seat<1)){
   if(s.replay>0){s.replay=max(0,s.replay-dt);elapsedPose=max(0,elapsedPose-dt*1.91)}
   else elapsedPose=min(.66,elapsedPose+dt);
   s.seat=smooth(elapsedPose/.66)
  }
  if(L.task==='exit')s.exit+=clamp(smooth((s.angle-.73)/.23)-s.exit,-dt*1.48,dt*1.26);
  geometry();
  if(L.task==='circle'){
   const p=s.evidence.find(({q})=>hypot(q.head[0]-s.goal[0],q.head[1]-s.goal[1])<17.4);
   s.goalTime=p?s.goalTime+dt:0;
   if(s.goalTime>=.37)win(p.q)
  }
 }
 function instruction(){
  if(s.phase==='win')return s.L.task==='exit'?'下班铃还没响，影子已经走了。':M.cast[target.id].label+'的影子'+poses[s.L.pose]+'了。';
  if(s.phase==='review'||s.phase==='lose')return s.message;
  if(s.messageTime>0)return s.message;
  if(s.locked)return '沿这道影子找到脚尖，点它的主人。';
  if(!s.mask)return '先点亮一盏路灯，再看看谁偷偷坐下。';
  if(s.L.light==='mirror'&&!(s.mask&2))return '试试打开反光。玻璃能照出另一面。';
  if(s.L.task==='exit')return '拖到傍晚，点出谁的影子提前下班。';
  if(s.L.task==='circle')return '把坐下的头影移进白圈，停一下。';
  if(!s.switched&&s.L.light==='sun'){
   if(s.L.task==='owner')return '先拖动太阳观察影子\n谁坐下了？点一下本人';
   if(s.L.task==='link')return '拖动太阳，先点坐影，再找主人。';
   return '拖动太阳，点一下坐下的影子。'
  }
  if(!s.switched&&s.L.light==='mirror')return '切换灯光，注意蓝色反光里的坐姿。';
  if(s.L.task==='link')return '先点坐下的影子，再找它的主人。';
  if(s.L.task==='shadow')return '点一下坐在小凳上的影子。';
  return '谁的影子坐下了？点一下本人。'
 }
 reset(1);
 return {s,reset,adjust,toggle,traffic,tap,hint,tick,instruction,bodyAt,shadowAt}
}
root.ShiftGame={create};
})(root);

;
/* Geometry is instanced in two batches. The camera here is the same one
   in space.js. The software path uses projected outlines if WebGL is absent. */
(function(root){
'use strict';
const {W,H,V,U,dot,clamp}=root.ShiftSpace;
function paintPoly(c,poly){
 c.moveTo(poly[0][0],poly[0][1]);
 for(let i=1;i<poly.length;i++)c.lineTo(poly[i][0],poly[i][1]);c.closePath()
}
function software(c,s){
 const style=(a,k)=>'rgb('+a.map(v=>Math.round(clamp(v*k)*255)).join(',')+')';
 const eye=[0,U,V];
 for(const item of [...s.actors,...s.props].sort((a,b)=>(a.person||a.item).y-(b.person||b.item).y)){
  const pieces=item.front.shapes.map(h=>{
   const q=h.shape;
   const d=dot(q.p,eye)+.63*Math.hypot(dot(q.u,eye),dot(q.v,eye),dot(q.w,eye));
   return {d,q,h}
  }).sort((a,b)=>a.d-b.d);
  for(const {h,q} of pieces){
   const w=h.x1-h.x0,d=h.y1-h.y0,r=Math.max(.15,.64*Math.hypot(w,d));
   const g=c.createRadialGradient(h.x0+.32*w,h.y0+.26*d,.01,h.x0+.48*w,h.y0+.47*d,r);
   g.addColorStop(0,style(q.color,1.23));g.addColorStop(.49,style(q.color,1));g.addColorStop(1,style(q.color,.63));
   c.beginPath();paintPoly(c,h.poly);c.fillStyle=g;c.fill()
  }
 }
}
function create(ratio){
 const snap=document.createElement('canvas');
 const k=clamp(ratio,1.5,2.2);
 snap.width=Math.round(W*k);snap.height=Math.round(H*k);
 const c=snap.getContext('2d');c.scale(snap.width/W,snap.height/H);
 let key=-1;
 function frame(ctx,s){
 const token=s.level;
 if(token!==key){
   c.clearRect(0,0,W,H);
   software(c,s);key=token
  }
  ctx.drawImage(snap,0,0,W,H)
 }
 return {frame,lost:()=>true}
}
root.ShiftActors={create,paintPoly};
})(root);

;
(function(root){
'use strict';
const {W,H,U,V,clamp,project}=root.ShiftSpace;
const {paintPoly}=root.ShiftActors;
const {cos,sin,max,min,PI,hypot}=Math,TAU=PI*2;
const cuts={morning:[485,1434],evening:[462,1460],glass:[459,1393]};
function disc(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()
}
function ellipse(c,x,y,w,h,color){
 c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=color;c.fill()
}
function round(c,x,y,w,h,r,k){
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=k;c.fill()
}
function radial(c,x,y,r,a,b){
 const g=c.createRadialGradient(x,y,.01,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g
}
function arc(c,x,y,r,t,color,width){
 c.beginPath();c.arc(x,y,r,-PI/2,t*TAU-PI/2);
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function line(c,x,y,a,b,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
function poly(c,group,beam){
 if(!beam){for(const h of group.shapes)paintPoly(c,h.poly);return}
 const q=beam.poly;
 for(const h of group.shapes){
  if(h.x1<beam.x0||h.x0>beam.x1||h.y1<beam.y0||h.y0>beam.y1)continue;
  let p=h.poly;
  for(let i=0;i<q.length&&p.length>=3;i++){
   const a=q[i],b=q[(i+1)%q.length],x=a[0],y=a[1],u=b[0]-x,v=b[1]-y;
   const lo=u*((u>0?h.y0:h.y1)-y)-v*((v>0?h.x1:h.x0)-x);
   if(lo>=0)continue;
   const hi=u*((u>0?h.y1:h.y0)-y)-v*((v>0?h.x0:h.x1)-x);
   if(hi<0){p=[];break}
   const next=[];
   let from=p[p.length-1],d0=u*(from[1]-y)-v*(from[0]-x);
   for(const to of p){
    const d1=u*(to[1]-y)-v*(to[0]-x);
    if((d0<0)!==(d1<0)){
     const f=d0/(d0-d1);
     next.push([from[0]+f*(to[0]-from[0]),from[1]+f*(to[1]-from[1])])
    }
    if(d1>=0)next.push(to);
    from=to;d0=d1
   }
   p=next
  }
  if(p.length>=3)paintPoly(c,p)
 }
}
function dashes(c,x,y,u,v,color,width){
 const d=Math.hypot(u-x,v-y);
 if(!d)return;
 const dx=(u-x)/d,dy=(v-y)/d;
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();
 for(let i=0;i<d;i+=8){
  const t=Math.min(d,i+3.94);c.moveTo(x+dx*i,y+dy*i);c.lineTo(x+dx*t,y+dy*t)
 }
 c.stroke()
}
function halo(c,x,y,r,color,bank){
 let img=bank[color];
 if(!img){
  img=bank[color]=document.createElement('canvas');img.width=img.height=128;
  const t=img.getContext('2d');
  t.fillStyle=radial(t,64,64,64,color,color.slice(0,7)+'00');t.fillRect(0,0,128,128)
 }
 c.drawImage(img,x-r,y-r,r*2,r*2)
}
function create(canvas,img,dpr){
 const board=document.createElement('canvas'),c=board.getContext('2d');const glowTiles={};const carGradients=[];
 const bg=document.createElement('canvas'),back=bg.getContext('2d');
 const actors=root.ShiftActors.create(dpr);
 const glow=(c,x,y,r,color)=>halo(c,x,y,r,color,glowTiles);
 const shadows=document.createElement('canvas'),shade=shadows.getContext('2d');
 let h=890,y=209,k=dpr,key='',passKey=-1;
 function resize(height,top,ratio){
  h=height;y=top;k=ratio;
  bg.width=board.width=shadows.width=Math.ceil(k*W);
  bg.height=Math.ceil(k*h);board.height=shadows.height=Math.ceil(k*H);
  key='';passKey=-1
 }
 function backdrop(s){
  const id=s.L.day,im=img[id],[sy,by]=cuts[id];
  back.setTransform(k,0,0,k,0,0);back.imageSmoothingQuality='high';
  back.drawImage(im,0,0,941,sy+1,0,0,W,y+1);
  back.drawImage(im,0,sy,941,by-sy,0,y,W,H+.55);
  back.drawImage(im,0,by-1,941,1673-by,0,y+H-.36,W,h-y-H+2);
  const dark=back.createLinearGradient(0,0,0,y);
  dark.addColorStop(0,'#1e223b63');dark.addColorStop(.69,'#25203325');dark.addColorStop(1,'#16152a00');
  back.fillStyle=dark;back.fillRect(0,0,W,y);
  key=id
 }
 function lightmap(s){
  if(s.revision===passKey)return;
  passKey=s.revision;
  shade.setTransform(k,0,0,k,0,0);shade.clearRect(0,0,W,H);
  const night=s.L.day==='evening',many=s.passes.length>1;
  
  for(const pass of s.passes){
   const l=pass.light;
   shade.save();
   function wash(){if(!l.beam){shade.fillRect(0,0,W,H);return}shade.beginPath();paintPoly(shade,l.beam.poly);shade.fill()}
   if(l.kind==='sun'){
    const x=s.angle*W;
    shade.fillStyle=radial(shade,x,-25,474,'#fff9cb47','#ffcf6000');
    shade.fillRect(0,0,W,H)
   }else if(l.kind==='lamp'){
    const x=l.id?391:29;
    shade.fillStyle=radial(shade,x,51,360+s.angle*235,l.color+'95',l.color+'13');
    shade.fillRect(0,0,W,H)
   }else if(l.kind==='car'){
    let g=carGradients[l.id];if(!g){g=carGradients[l.id]=shade.createLinearGradient(l.id?W:0,0,l.id?0:W,0);
    g.addColorStop(0,l.color+'ed');g.addColorStop(.2,l.color+'a1');g.addColorStop(1,l.color+'5d')}
    shade.fillStyle=g;wash()
   }else{
    const x=l.reflected?l.wall:l.at[0],y=l.at[1]*V;
    shade.fillStyle=radial(shade,x,y,621,l.color+'74',l.color+'0d');wash()
   }
   // A single mask per light produces a union. Two silhouettes crossing
   // under the same light do not darken each other artificially.
   shade.beginPath();
   for(const q of pass.shadows)poly(shade,q.region,l.beam);
   for(const q of pass.obstacles)poly(shade,q,l.beam);
   shade.fillStyle=l.tint;
   shade.globalAlpha=night?(many?.62:.79):many?.55:.7;
   
   shade.fill();shade.restore()
  }
  for(const a of s.actors){
   const {x,y,k:r}=a.person;
   shade.save();shade.translate(x,y+1);shade.scale(1,.39);
   ellipse(shade,0,0,26*r,26*r,radial(shade,0,0,26*r,'#4224218a','#41202000'));
   shade.restore()
  }
  for(const a of s.props){
   const {x,y}=a.item;
   shade.save();shade.translate(x,y);shade.scale(1,.38);
   ellipse(shade,0,0,31,31,radial(shade,0,0,31,'#2b1a2595','#42212200'));
   shade.restore()
  }
 }
 function hardware(s){
  const L=s.L;
  if(L.light==='lamp'){
   for(let i=0;i<2;i++){
    const x=i?394:26,y=16,lit=s.mask&(1<<i),k=i?'#81e5ff':'#ffcf61';
    if(lit)glow(c,x,y,59,k+'af');
    round(c,x-4,-3,8,21,4,'#263c52');round(c,x-11,y-6,22,21,6,'#17374d');
    round(c,x-8,y-3,16,15,4,lit?'#fffeca':'#71808e');
    round(c,x-14,y-7,28,8,4,'#294359');
    if(lit)glow(c,x,y+5,24,k+'cc')
   }
  }
  if(L.light==='car'){
   for(const lamp of s.lights){
    const [x,y]=lamp.marker;
    c.save();c.translate(x,y);if(lamp.id)c.scale(-1,1);
    round(c,-24,-19,43,39,10,'#34253c55');round(c,-25,-21,43,38,10,lamp.id?'#4475b2':'#f6b841');
    round(c,-15,-18,17,31,6,'#173857');round(c,5,-16,10,28,5,lamp.id?'#5586bf':'#ffd461');
    for(const u of [-13,10]){
     glow(c,17,u,26,lamp.color+'bc');ellipse(c,16,u,3,5,'#fffad8')
    }
    c.restore()
   }
  }
  if(L.light==='mirror'){
   const x=L.side>0?398:22,lit=s.mask&2;
   c.save();c.translate(x,0);c.scale(L.side,1);
   round(c,-2,3,21,H-22,8,'#244358');round(c,.5,6,15.5,H-28,6,lit?'#75cde2':'#5d8088');
   c.save();
   for(let j=0;j<10;j++){
    const y=61*j-34+31*s.angle;if(y>8&&y+38<H-25){line(c,3,y+29,13,y+9,'#efffffaf',5);line(c,3,y+36,14,y+16,'#fffef978',1.9)}
   }
   c.restore();
   if(lit){
    for(let j=0;j<3;j++){
     const y=(j+.5)*128-21+s.angle*54;
     glow(c,1,y,34,'#ceffffa2');line(c,0,y-5,-7,y,'#eeffff',2);line(c,-7,y,0,y+5,'#eeffff',2)
    }
   }
   c.restore()
  }
 }
 function marker(x,y,r,color){
  c.save();c.lineWidth=5;c.strokeStyle='#19264996';
  c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
  arc(c,x,y,r,1,color,3.1);c.restore()
 }
 function evidence(s){
  const L=s.L;
  if(s.goal){
   const [x,y]=s.goal;
   c.save();for(let i=0;i<16;i++){const a=i*TAU/16;c.beginPath();c.arc(x,y,23,a,a+.22);c.strokeStyle='#23304d9c';c.lineWidth=5.7;c.stroke();c.strokeStyle='#fff';c.lineWidth=3.1;c.stroke()}
   arc(c,x,y,24,clamp(s.goalTime/.37),'#64e7b7',5);
   if(s.goalTime>0)glow(c,x,y,21,'#a6ffd779');c.restore()
  }
  if(s.locked&&s.lockPoint&&s.phase==='play'){
   const [x,y]=s.lockPoint;marker(x,y,14+sin(s.time*3),'#ffef93');disc(c,x,y,3,'#ffd149')
  }
  if(s.flashes>0&&s.wrong>=0&&s.phase!=='review'){
   const a=s.actors[s.wrong],p=a.face;
   c.save();c.globalAlpha=min(1,s.flashes*1.6);
   marker(p[0],p[1],25*a.person.k,'#f2624f');
   for(const pass of s.passes){
    const q=pass.shadows[s.wrong];
    if(!root.ShiftLights.lit(pass.light,...q.head))continue;
    dashes(c,...q.foot,...q.head,'#b03037',1.89)
   }
   c.restore()
  }
  if(s.phase==='win'||s.phase==='review'||s.phase==='lose'){
   const a=s.actors[L.target],who=a.face;
   const pass=s.answer||s.evidence[0]?.q;
   const k=s.phase==='win'?'#90ffac':'#fff078';
   marker(who[0],who[1],25*a.person.k,k);
   if(pass){
    c.save();dashes(c,a.person.x,a.person.y,...pass.hip,k,2.1);dashes(c,...pass.hip,...pass.head,k,2.1);
    c.restore();marker(pass.head[0],pass.head[1],18,k)
   }
  }
 }
 function confetti(s){
  if(s.phase!=='win')return;
  const t=s.age,x=s.actors[s.L.target].person.x,y=s.actors[s.L.target].face[1];
  for(let i=0;i<37;i++){
   const a=i*2.4,u=(73+31*cos(i*8))*t,k=min(1,2-t);
   if(k<=0)return;
   c.save();c.globalAlpha=k;c.translate(x+u*cos(a),y+u*sin(a)-82*t+94*t*t);
   c.rotate(i+8*t);round(c,-2,-4,4,8,1,['#ff755c','#ffd059','#fffee8','#72caca'][i%4]);c.restore()
  }
 }
 function frame(s){
  if(key!==s.L.day)backdrop(s);
  ctx.setTransform(1,0,0,1,0,0);host.drawWorld(ctx,bg,0,0);
  c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,W,H);c.save();c.lineJoin='round';c.lineCap='round';
  if(s.shake>.16)c.translate(2.25*sin(s.shake*66)*s.shake,0);
  if(s.L.day==='evening'){c.fillStyle=s.lights.length?'#202a6247':'#15214d91';c.fillRect(0,0,W,H)}
  lightmap(s);c.drawImage(shadows,0,0,W,H);
  hardware(s);actors.frame(c,s);evidence(s);confetti(s);c.restore();ctx.drawImage(board,0,y*k)
 }
 return {resize,frame,hardware:!actors.lost()}
}
root.ShiftScene={create};
})(root);

;return (function controls(host,root,canvas,c,W,H,dpr,images){
 const {levels,chapters}=root.ShiftLevels,{clamp}=root.ShiftSpace;
 const {names,rowTitle}=root.ShiftLights;
 const {sin,cos,max,min,hypot,PI}=Math,TAU=PI*2;
 const top=clamp((H-436)*.5-16,106,249),base=top+436,rest=H-base;
 const scene=root.ShiftScene.create(canvas,images,dpr);
 scene.resize(H,top,dpr);
 const game=root.ShiftGame.create(name=>{
  host.fx(name,1);
  if(name==='lock'||name==='wrong'||name==='review')host.buzz()
 }),s=game.s;
 let drag=null,last=-1,detent=-1;
 const navy='#262845',cream='#fffdf0',gold='#ffcf49';
 const tags={sun:['早晨','傍晚'],lamp:['低','高'],car:['街头','街尾'],mirror:['近端','远端']};
 const fmt=n=>n<10?'0'+n:String(n);
 const lo=55,hi=365,travel=hi-lo;
 function dimensions(){
  const solar=s.L.light==='sun',short=rest<212;
  const count=solar?0:s.L.light==='car'?3:2;
  const h=min(rest-10,solar?197:220),y=base+(rest-h)*.42;
  const info=solar?min(72,h*.367):min(74,h*.32);
  const split=y+info;
  const switches=solar?0:min(62,h*.28);
  const pathStart=split+switches;
  const slider=pathStart+(h-info-switches)*.38;
  const cap=y+h-min(31,(h-info-switches)*.188);
  return {solar,short,count,h,y,info,split,switches,pathStart,slider,cap}
 }
 let layout=dimensions();
 function circle(x,y,r,fill,edge,line=1){
  c.beginPath();c.arc(x,y,r,0,TAU);
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}
 }
 function stroke(path,width,color){
  c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.lineWidth=width;
  c.beginPath();c.moveTo(path[0],path[1]);
  for(let i=2;i<path.length;i+=2)c.lineTo(path[i],path[i+1]);
  c.stroke()
 }
 function logo(name,x,y,size,width,color,border,strokeWidth,shadow,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);
  size=min(size,width/name.length);
  c.font='bold '+size+'px '+host.font;c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';
  c.strokeStyle=shadow;c.lineWidth=strokeWidth;c.strokeText(name,0,size*.068);
  c.strokeStyle=border;c.strokeText(name,0,0);c.fillStyle=color;c.fillText(name,0,0);c.restore()
 }

 function heading(){
  const first=s.level===1;
  const sub=first?'我的影子':chapters[s.L.chapter].name;
  const name=first?'不想上班！':s.L.name;
  const center=(top+61)*.5;
  if(top<153){
   if(first){
    const k=min(1,(top-61)/55);
    logo(sub,210-86*k,center,28*k,136,cream,navy,6,'#4b2e22',-.042);
    logo(name,210+66*k,center,36*k,191,gold,navy,7,'#4b2e22',-.042)
   }else logo(name,210,center,min(42,(top-61)*.66),332,gold,navy,7,'#4b2e22',-.048)
  }else{
   const zoom=min(1,(top-61)/121),subSize=first?33:20,sz=first?54:45;
   const sy=center-(sz*.54+4)*zoom;
   logo(sub,210,sy,subSize*zoom,295,cream,navy,8*zoom,'#4b2e22',-.049);
   for(const d of [-1,1]){
    const x=210+d*(sub.length*subSize*.54*zoom+9);
    stroke([x,sy+1,x+17*d,sy-3],10,navy);stroke([x,sy+1,x+17*d,sy-3],4,gold)
   }
   logo(name,210+(first?6:0),center+(subSize*.54+5)*zoom,sz*zoom,341,gold,navy,10*zoom,'#4b2e22',-.049)
  }
 }
 function life(x,y,full){
  c.save();c.translate(x,y);c.beginPath();c.moveTo(0,6);
  c.bezierCurveTo(-10,-6,-3,-7,0,-3);c.bezierCurveTo(3,-7,10,-6,0,6);
  c.fillStyle=full?'#e65439':'#cbb393';c.fill();c.restore()
 }
 function message(line){
  const lines=line.split('\n');
  if(lines.length===1&&line.length>13){
   const m=Math.ceil(line.length*.5);
   let i=m;
   for(let n=0;n<4;n++){
    const a=m-n,b=m+n;
    if('，。！？；'.includes(line[a-1])){i=a;break}
    if('，。！？；'.includes(line[b-1])){i=b;break}
   }
   lines[0]=line.slice(0,i);lines.push(line.slice(i))
  }
  const size=layout.info<49?13.9:16;
  const cy=layout.y+layout.info*.52;
  const color=s.flashes>0?'#bb372a':navy;
  const off=lines.length===1?0:size*.6;
  for(let i=0;i<lines.length;i++)host.text(lines[i],210,cy-off+2*i*off,size,color,800,232)
 }
 function bulb(x,y){
  const h=min(45,layout.info-6),live=s.hintPulse>0;
  host.box(x-23,y-h/2+3,46,h,14,'#c78734');
  host.box(x-23,y-h/2,46,h,14,live?'#ffbb39':'#ffe396','#ffad32',1.1);
  const tone='#613510';
  circle(x,y-7.5,5.7,live?'#fff4af':null,tone,1.85);
  stroke([x-2,y,x+2,y],1.6,tone);
  host.text('提示',x,y+9,11.5,tone,900,38)
 }
 function ticket(){
  const {solar,short,count,h,y,info,split,switches,pathStart,slider,cap}=layout;
  const source=s.L.light,locked=s.locked;
  host.box(13,y+6,394,h,24,'#724633');
  host.box(13,y+3,394,h,24,'#ffd48a');
  host.box(13,y,394,h,24,'#fff4d1','#fffef2',2.4);
  host.box(15,y+2,390,info,21,'#fff9e3');
  for(let x=33;x<388;x+=10)stroke([x,split,x+5,split],1.7,'#e5c18a');
  for(const x of [14,406])circle(x,split,7,'#614747');
  const cy=y+info*.5;
  for(let i=0;i<3;i++)life(44+i*13,cy,i<3-s.mistakes);
  message(game.instruction());bulb(361,cy);
  if(!solar){
   const w=336/count,btnY=split+switches*.5;
   const bh=min(40,switches-5);
   const dims=locked?.63:1;
   c.save();c.globalAlpha=dims;
   for(let j=0;j<count;j++){
    const x=42+w*(j+.5),on=!!(s.mask&(1<<j)),action=j===2;
    host.box(x-w*.5+5,btnY-bh*.5+2,w-10,bh,12,on?'#1c1e37':'#aa723b');
    host.box(x-w*.5+5,btnY-bh*.5,w-10,bh,12,on?'#414663':'#fff0c5',on?'#262744':'#bf833a',1.2);
    if(!action)circle(x-23,btnY,5.36,on?(j?'#81ecff':'#ffdc74'):'#393753',on?cream:'#897862',1);
    host.text(action?(s.auto?'停车':'放行'):names[source][j],x+(action?0:8),btnY,14.2,on?cream:navy,800,w-38)
   }
   c.restore()
  }
  const ranges=solar?['#425879','#9fb2ac','#e1b05f','#ffd172','#f39c51','#ac6445','#74395d']:
   source==='car'?['#ffc768','#e9c581','#e4d4b4','#8ba7bc','#4394b8']:
   ['#478ab6','#8dc5cf','#7adabc','#f1ca76','#ea9543'];
  host.box(lo-1,slider-7,travel+2,14,7,'#c19160');
  const width=travel/ranges.length;
  for(let j=0;j<ranges.length;j++)host.box(lo+j*width,slider-6,width+.75,12,j&&j<ranges.length-1?1:5,ranges[j]);
  for(let j=1;j<20;j++){
   const x=lo+travel*j/20;
   stroke([x,slider-5,x,slider+5],1.4,'rgba(255,255,248,.75)')
  }
  const knob=lo+travel*s.angle;
  const r=min(solar?26:22,(h-info-switches)*.307);
  const ink=solar?'#fffed8':'#ffdc75';
  circle(knob,slider+3,r+1,solar?'#96502e':'#101532');
  circle(knob,slider,r,solar?'#ff9a2a':'#343955',cream,2.7);
  if(!solar&&source==='car'){
   host.box(knob-10,slider-5,20,12,4,null,ink,2);
   stroke([knob-9,slider-5,knob-6,slider-10,knob+6,slider-10,knob+9,slider-5],1.8,ink);
   for(const a of [-1,1]){circle(knob+6*a,slider+1,1.7,ink);circle(knob+7*a,slider+8,2,ink)}
  }else{
   circle(knob,slider,r*.37,ink);
   for(let i=0;i<8;i++){
    const a=i*PI*.25,ux=cos(a)*r,uy=sin(a)*r;
    stroke([knob+ux*.53,slider+uy*.53,knob+ux*.73,slider+uy*.73],2,ink)
   }
  }
  const minutes=Math.round(480+s.angle*600);
  host.text(solar?fmt(Math.floor(minutes/60))+':'+fmt(minutes%60):locked?'现场已锁定':rowTitle[source],210,cap,solar?18.7:13.8,navy,900,204);
  for(const i of [0,1])host.text(tags[source][i],i?348:72,cap,13,'#754730',800,66)
 }
 function adjust(u){
  game.adjust(u);
  const n=Math.floor(s.angle*14);
  if(detent!==-1&&n!==detent)host.fx('tick',1);
  detent=n
 }
 function pick(x,y){
  const {count,split,pathStart,slider}=layout;
  if(x>329&&x<396&&y<=split+3)return 3;
  if(count&&y>=split&&y<pathStart&&x>=42&&x<=378)return min(count-1,Math.floor((x-42)*count/336));
  if(y>=pathStart-1&&Math.abs(y-slider)<32)return 4;
  return -1
 }
 function input(type,x,y,key){
  if(type==='cancel'){if(drag&&drag.key===key)drag=null;return}
  if(s.phase!=='ready'&&s.phase!=='play'){drag=null;return}
  if(type==='down'){
   if(drag)return;
   const choice=y>=base?pick(x,y):y>=top-4?5:-1;
   if(choice<0)return;
   drag={x,y,key,choice,u:s.angle,moved:false};
   if(choice===4)adjust((x-lo)/travel)
  }else if(drag&&drag.key===key){
   const d=drag;
   if(d.choice===4)adjust((x-lo)/travel);
   else if(d.choice===5){
    if(hypot(x-d.x,y-d.y)>8)d.moved=true;
    if(d.moved)adjust(d.u+(x-d.x)/293);
    if(type==='up'&&!d.moved){
     const local=y-top;
     if(s.L.light==='lamp'&&local<44&&(x<57||x>363))game.toggle(x<210?0:1);
     else game.tap(x,local)
    }
   }else if(type==='up'&&pick(x,y)===d.choice){
    if(d.choice===3)game.hint();
    else if(d.choice===2)game.traffic();
    else game.toggle(d.choice)
   }
   if(type==='up')drag=null
  }
 }
 return {
  reset(n){drag=null;detent=-1;last=-1;game.reset(n);layout=dimensions()},
  tick(dt){
   game.tick(dt);
   if(s.time-last>.11){
    const cars=s.L.light==='car'&&s.auto;
    const weight=cars?1-min(1,Math.abs(.5-s.angle)*1.85):.041;
    host.loop('ambient',.16+.29*weight,.97+.05*weight);last=s.time
   }
  },
  draw(){c.save();scene.frame(s);c.restore();c.save();heading();ticket();c.restore()},
  input,suspend(){host.loop('ambient',0);drag=null;last=-1},resume(){last=-1},
  phase(){return s.phase==='review'?'play':s.phase},
  stars(){return s.stars||0},
  summary(){
   return s.phase==='win'?'用时 '+s.seconds.toFixed(1)+' 秒　误判 '+s.mistakes+' 次　提示 '+s.hints+' 次':
    '线索在'+s.actors[s.L.target].who.label+'的脚边'
  },
  levelName(n){return levels[n-1].name},chapterName(i){return chapters[i].name}
 }
})(host,root,canvas,ctx,W,H,dpr,images);
}
