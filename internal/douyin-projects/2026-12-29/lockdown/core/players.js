import {Art} from './court.js';
/* Original training avatars. All limbs are jointed; no real-person footage or sprites. */
const Players=(()=>{
 const {PI,TAU,sin,cos,ink,paper,yellow,clamp,lerp,path,line,oval,rect,box,grad,label,at,dist,shift,segment,trace}=Art;
 const palette=[
  {jersey:'#1761ee',base:'#07308a',trim:'#77e3ff',edge:'#e9faff',dark:'#172958',hot:'#25dbff',head:'#1857d9',shoe:'#e9efff',id:'07'},
  {jersey:'#f44715',base:'#9f2216',trim:'#ffab28',edge:'#fff2bc',dark:'#4d2132',hot:'#ffcb35',head:'#fa5921',shoe:'#ffebd0',id:'00'}
 ];
 const graphite='#17264a', steel='#394d71', steelLight='#96b6cf';
 function ik(a,b,r,bend){
   const dx=b.x-a.x,dy=b.y-a.y,n=Math.max(.1,Math.hypot(dx,dy)),mid=at(a,b,.5);
   const side=Math.sqrt(Math.max(.55,r*r-n*n*.25))*bend;
   return shift(mid,-dy/n*side,dx/n*side);
 }
 function cylinder(g,a,b,w0,w1,c,lit,outline=2) {
   const d=Math.atan2(b.y-a.y,b.x-a.x),l=dist(a,b);
   g.save();g.translate(a.x,a.y);g.rotate(d);
   path(g,[-1,-w0,l-1,-w1,l+1,0,l-1,w1,-1,w0,-3,0],c,ink,outline);
   path(g,[1,-w0+.65,l-2,-w1+.7,l*.76,-w1*.38,2,-w0*.3],lit);
   g.restore();
 }
 function sneaker(g,f,a){
   g.save();g.translate(f.x,f.y);g.rotate(f.angle||0);
   // pivot around the outside of the sole
   path(g,[-7,-3,-6,-13,1,-14,6,-9,13,-6,15,-2,10,0,-5,0],a.jersey,ink,2.25);
   path(g,[-5,-12,1,-12,7,-6,1,-4,-4,-5],a.shoe);
   path(g,[-7,-5,-2,-3,8,-4,13,-6,16,-3,15,-1,9,0,-6,0],paper,ink,1.55);
   path(g,[-5,-4,-2,-4,3,-3,-1,-1,-5,-1],a.base);
   path(g,[0,-8,3,-9,1,-6,-1,-6],a.dark);
   line(g,[5,-10,2,-8],ink,1);line(g,[8,-8,5,-6],ink,1);
   g.restore();
 }
 function leg(g,root,f,a,far,power){
   const ankle=shift(f,0,-9),knee=ik(root,ankle,21.8,-.97);
   const thick=1+(power-5)*.019;
   cylinder(g,knee,ankle,5.8*thick,3.7,graphite,steelLight);
   cylinder(g,at(knee,ankle,.48),ankle,4.75,4.3,paper,a.trim,1.6);
   segment(g,at(knee,ankle,.58),at(knee,ankle,.68),a.base,8);
   cylinder(g,root,knee,7*thick,5.7,far?graphite:steel,far?steel:steelLight);
   oval(g,knee.x,knee.y,6*thick,5.35,graphite,ink,1.7);
   oval(g,knee.x+1.8,knee.y-1.1,3.8,3.4,far?steel:steelLight);
   line(g,[knee.x+1,knee.y-3,knee.x+4,knee.y-2],paper,1.15);
   sneaker(g,f,a);
   const end=at(root,knee,.66);
   const d=Math.atan2(end.y-root.y,end.x-root.x)-PI/2;
   g.save();g.translate(root.x,root.y);g.rotate(d);let l=dist(root,end)+2;
   path(g,[-8.7,-5,7.9,-5,9,l-1,-2,l+1,-10,l-1],far?a.base:a.jersey,ink,2.2);
   path(g,[-8,-3,-3,-4,-4,l-2,-8,l-3],a.base);
   line(g,[-8,l-3,1,l-2,8,l-4],a.edge,1.75);
   line(g,[-6,-1,-7,l-4],a.trim,1.4);
   g.restore();
 }
 function palm(g,p,a,dir,open,near){
   g.save();g.translate(p.x,p.y);g.rotate(dir);
   if(open){
     for(let i=0;i<3;i++){
       line(g,[.5,i*2.65-2.5,6-i*.45,i*3-3,8.2-i*.64,i*3.35-3.5],ink,3.7);
       line(g,[1,i*2.65-2.5,7-i*.64,i*3.35-3.5],near?a.edge:steelLight,1.7);
     }
     line(g,[-1,0,2,4.3,4,5],ink,3.7);line(g,[0,0,3,4.4],steelLight,2);
   }
   oval(g,0,0,4.8,4.4,near?steelLight:steel,ink,1.5);
   path(g,[-2,-2,1,-3,3,-.7,1,1,-2,1],near?paper:a.trim);
   g.restore();
 }
 function arm(g,root,t,a,near,power){
   const end={x:t.x,y:t.y}, elbow=ik(root,end,19.6,t.bend==null?.86:t.bend);
   const thick=(near?1:.95)*(1+(power-5)*.025);
   oval(g,root.x,root.y,6.9*thick,6.6*thick,steel,ink,2.25);
   cylinder(g,root,elbow,5.9*thick,4.35*thick,near?steel:graphite,near?steelLight:steel,2.2);
   cylinder(g,at(root,elbow,.11),at(root,elbow,.36),6.45*thick,6.2*thick,a.jersey,a.trim,1.4);
   oval(g,elbow.x,elbow.y,4.8*thick,4.7*thick,graphite,ink,1.9);
   const wrist=at(elbow,end,.91);
   cylinder(g,elbow,wrist,5.4*thick,3.1*thick,near?steel:graphite,near?steelLight:steel,2);
   cylinder(g,at(elbow,end,.59),wrist,4.6,4.15,a.jersey,a.edge,1.45);
   palm(g,t,a,t.turn??Math.atan2(end.y-elbow.y,end.x-elbow.x),t.open,near);
 }
 function shirt(g,hip,sh,a,dir,power){
   g.save();g.translate(hip.x,hip.y);
   const len=dist(hip,sh),tilt=Math.atan2(sh.x-hip.x,hip.y-sh.y);
   g.rotate(tilt);g.scale(1+.021*(power-5),len/28);
   path(g,[-9,-27,-6,-35,4,-35,10,-26],steel,ink,2.4);
   path(g,[-13,-26,-7,-32,1,-28,6,-29,11,-32,15,-25,14,-14,11,-7,14,-2,12,2,-14,2,-12,-4,-14,-8,-12,-18],a.jersey,ink,2.5);
   path(g,[-12,-24,-7,-20,-5,-8,4,-5,-8,-6,-5,-3,-12,-2,-10,-7,-12,-9],a.base);
   path(g,[7,-26,13,-25,12,-16,10,-14,10,-21],a.trim);
   line(g,[-10,-27,-7,-13,-10,-4],a.trim,2.9);
   line(g,[-10,-27,-7,-13,-10,-4],paper,1);
   line(g,[-5,-30,3,-25,8,-28],a.edge,2.7);
   line(g,[-11,-1,0,-.2,12,-1],ink,2);
   line(g,[-10,0,11,0],a.edge,1.2);
   g.save();g.translate(3,-14);g.scale(dir*.89,1.12);label(g,a.id,0,0,12,paper,a.base,1.9,'center',true);g.restore();
   g.restore();
 }
 function helmet(g,a,team,angle,blink,energy,t){
   g.save();g.rotate(angle);
   // A helmet, twin luminous eyes, ear modules, and a team-specific crest
   if(!team){
     const wave=sin(t*7)*2.3;
     path(g,[-14,-5,-30,-6+wave,-36,-1+wave,-27,-2+wave,-19,2],paper,ink,1.9);
     path(g,[-14,-4,-26,6+wave,-34,7+wave,-29,1+wave,-21,-5],a.trim,ink,1.6);
   }else{
     path(g,[-16,-11,-23,-21,-26,-19,-26,-25,-14,-29,-7,-26,-2,-15],graphite,ink,2.3);
     line(g,[-23,-23,-16,-26,-10,-24],a.trim,1.7);
   }
   oval(g,-.8,-1.5,21.3,18.95,a.head,ink,2.85);
   path(g,[-20,-5,-19,6,-11,14,-5,15,-5,-5],a.base);
   if(!team){
     path(g,[-21,-6,-24,-15,-18,-14,-24,-22,-11,-20,-14,-28,-2,-23,8,-28,7,-24,20,-23,14,-18,23,-17,17,-9,-1,-7],graphite,ink,2.2);
     path(g,[-19,-18,-8,-18,-10,-23,-2,-19,5,-21,3,-18,16,-21,6,-15,-11,-14],steel);
     path(g,[-20,-10,-7,-14,18,-12,21,-6,1,-7,-21,-3],paper,ink,2);
     path(g,[5,-12,11,-12,8,-8,13,-8,8,-5,3,-6,7,-10,3,-10],a.jersey);
   }else{
     path(g,[-18,-8,-15,-16,-12,-22,-10,-16,-1,-26,0,-20,10,-23,9,-19,20,-20,16,-16,22,-12,15,-10,-3,-12],a.base,ink,2.4);
     path(g,[-11,-14,-3,-21,-4,-16,5,-19,1,-14,15,-17,9,-13],a.trim);
     path(g,[-19,-7,-4,-13,18,-11,21,-6,4,-8,-20,-3],a.trim,ink,1.8);
     line(g,[-15,-8,-5,-11,12,-10],paper,1.15);
   }
   // Deep visor with a specular blue highlight
   path(g,[-12,-3,-3,-7,15,-7,21,-5,22,2,18,10,10,14,0,12,-7,8],ink,ink,2);
   path(g,[-10,-2,-2,-5,17,-5,20,-2,15,-2,3,-1,-3,4,-7,4],graphite);
   path(g,[-5,-3,3,-5,-2,1,-8,2],steel);
   if(blink){
     line(g,[-1,3,6,4],a.hot,2);line(g,[14,3,18,2],a.hot,2);
   }else{
     path(g,[-1,-1,7,2,6.4,7,3,7,.4,4],a.hot);
     path(g,[13.5,2,19,-.9,18,5,15,7,13.5,6],a.hot);
     line(g,[2,2,5,3],paper,1.65);line(g,[15,2,17,1],paper,1.3);
     if(energy>.1){
       const alpha=g.globalAlpha;
       g.globalAlpha*=energy;
       path(g,[5,3,-6,2,-22,-1,1,1],a.hot);g.globalAlpha=alpha;
     }
   }
   path(g,[-8,9,4,12,12,12,17,10,14,15,5,18,-4,15],a.edge,ink,1.65);
   line(g,[3,14,9,15,13,13],a.base,1.5);
   oval(g,-14,2,7.9,8.5,graphite,ink,2);
   oval(g,-14,2,5.8,6.4,a.jersey,a.edge,1.25);
   path(g,[-13,-3,-17,3,-14,3,-15,7,-10,.6,-13,.6],a.edge);
   g.restore();
 }
 function poseData(c,p) {
   const q=c.project(p.x,p.z,p.y||0),s=q.s/50;
   const lean=p.lean||0, hip={x:0,y:-45+(p.bend||0)*10};
   const sh={x:lean,y:hip.y-Math.sqrt(Math.max(80,29*29-lean*lean))};
   return {q,s,hip,sh};
 }
 function world(c,p,local){
   const {q,s}=poseData(c,p);
   return shift(q,p.face*local.x*s,local.y*s);
 }
 function shadow(g,c,p,focus){
   const q=c.project(p.x,p.z),s=q.s/50;
   g.save();g.translate(q.x,q.y);g.scale(s,s);
   if(focus){
     oval(g,0,0,37,11,'#06163326','#07153473',3);
     oval(g,0,0,37,11,null,palette[p.team].hot,1.55);
     path(g,[-4,13,0,16,4,13],palette[p.team].hot);
   }
   const size=1-(p.y||0)*.20;
   oval(g,0,4,30*size,6.8*size,'#0a113377');
   oval(g,p.x*3,12,21*size,7*size,'#0c184437',null,0,p.x*.07);
   if(p.y<.06)for(const f of p.feet)if(f.y>-3)oval(g,f.x*p.face+3*p.face,0,10.8,2.8,'#050e2dbd');
   g.restore();
 }
 function draw(g,c,p,t){
   let {q,s,hip,sh}=poseData(c,p);
   let a=palette[p.team],mass=p.power;
   g.save();g.translate(q.x,q.y);g.scale(s*p.face,s);g.lineCap='round';g.lineJoin='round';
   const roots=[shift(sh,8,2),shift(sh,-9.5,1)];
   arm(g,roots[0],p.arms[0],a,false,mass);
   leg(g,shift(hip,6,0),p.feet[0],a,true,mass);
   leg(g,shift(hip,-6,0),p.feet[1],a,false,mass);
   shirt(g,hip,sh,a,p.face,mass);
   g.save();g.translate(sh.x+2.8,sh.y-21);
   helmet(g,a,p.team,p.look||0,(t+p.team*1.68)%3.35<.087,p.energy||0,t);g.restore();
   arm(g,roots[1],p.arms[1],a,true,mass);
   g.restore();
 }
 function ball(g,x,y,r,angle){
   g.save();g.translate(x,y);g.scale(r/11,r/11);
   const shine=g.createRadialGradient(-4,-5,.3,1.8,1.6,12);
   shine.addColorStop(0,'#ffde76');shine.addColorStop(.33,'#ff9220');shine.addColorStop(.76,'#fa510b');shine.addColorStop(1,'#a6220f');
   oval(g,0,0,11,11,shine,ink,2.1);
   g.save();g.rotate(angle);g.strokeStyle='#421d1c';g.lineWidth=1.2;
   g.beginPath();g.moveTo(-10.7,0);g.quadraticCurveTo(.7,1,10.7,0);
   g.moveTo(0,-10.7);g.quadraticCurveTo(3.7,0,0,10.7);
   g.moveTo(-7.6,-7.7);g.bezierCurveTo(-1.5,-4,-2.7,5,-7.4,7.5);
   g.moveTo(7.4,-7.6);g.bezierCurveTo(5.8,-4,5,4,7.5,7.5);g.stroke();g.restore();
   oval(g,-4.3,-6.8,3,1.1,'#fff6b7bc',null,1,-.55);g.restore();
 }
 return {palette,poseData,world,shadow,draw,ball,helmet};
})();

export {Players};
