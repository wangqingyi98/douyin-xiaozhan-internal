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
  while(poly.length>1&&orient(poly.at(-2),poly.at(-1),p)<=0)poly.pop();poly.push(p)
 }
 const k=poly.length;
 for(let i=pts.length-2;i>=0;i--){
  const p=pts[i];while(poly.length>k&&orient(poly.at(-2),poly.at(-1),p)<=0)poly.pop();poly.push(p)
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
})(globalThis);
