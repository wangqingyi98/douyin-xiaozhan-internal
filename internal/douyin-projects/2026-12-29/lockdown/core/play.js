import {Art} from './court.js';
import {Players} from './players.js';
/* Timelines for movement, physical shot paths, contact poses, and replays. */
const Play=(()=>{
 const {PI,TAU,sin,cos,ink,paper,yellow,clamp,lerp,smooth,rng,path,line,oval,rect,grad,label,at,dist,shift,segment,trace}=Art;
 const {palette}=Players;
 const norm=(t,a,b)=>clamp((t-a)/(b-a)),step=(t,a,b)=>smooth(norm(t,a,b)),bump=x=>4*clamp(x)*(1-clamp(x));
 function plan(e,phase=e.readout?.phase??.5) {
   const dunk=e.kind==='dunk',pull=e.move===1,post=e.move===2,block=e.result==='block',steal=e.result==='steal',miss=e.result==='miss';
   const speed=e.stats[e.off][0],power=e.stats[e.off][1],vert=e.stats[e.off][3];
   const plant=(pull?1.06:post?1.52:1.29)*(1.18-.029*speed);
   const leap=dunk?1.02+.043*(vert-4):pull?.32+.045*(vert-4):post?.44+.036*(vert-4):.54+.042*(vert-4);
   const hang=Math.sqrt(8*leap/10.5);
   const release=plant+hang*(dunk?.525:post?.49:.455);
   const travel=dunk?.074:pull?(e.three?.862:.697):post?.57:.474;
   const gather=plant-(pull?.22:post?.24:.21);
   const hit=steal?plant*.647:block?release+.027:release+travel;
   const mark=steal||block?hit:hit+(miss?0:.026);
   const end=mark+(steal?.92:miss?.94:block?.90:dunk?1.03:.88);
   const cycles=Math.max(1,Math.round(gather*(2.33+speed*.06)+phase-.5))+.5-phase;
   const juke=(e.seed%3)*.5;
   const cues=[];
   for(let i=Math.ceil(phase);i<phase+cycles;i++){
     const tm=(i-phase)*gather/cycles;
     if(tm<mark-.1&&tm>.03)cues.push([tm,'bounce']);
   }
   cues.push([plant*.22,'shoe']);
   if(!steal){
     cues.push([plant-.07,'shoe'],[plant+.04,'whoosh']);
     if(pull||post)cues.push([release,'toss']);
   }
   cues.push([hit,steal?'steal':block?'block':miss?'rim':dunk?'slam':'swish']);
   if(e.result==='make')cues.push([hit+.06,'cheer']);
   if(!steal&&!block)cues.push([hit+(miss?.728:.566),'bounce']);
   return {e,plant,leap,hang,release,gather,travel,hit,mark,end,cycles,phase,juke,cues:cues.sort((a,b)=>a[0]-b[0]),
     dunk,pull,post,block,steal,miss,adv:e.move===e.guard?-1:e.effect>.08?1:0};
 }
 // The scouting cue is all the player can observe. A crossover may still
 // turn into a jumper. Only body language, never the actual choice, is shown.
 const attackStarts=[[2.00,6.18],[2.42,6.61],[1.94,5.94]];
 const defenseStarts=[[-.86,4.10],[-.13,5.16],[-.46,4.36]];
 function stance(e,isAtk){
   if(e.readout&&(isAtk?e.off:1-e.off)===1)return (isAtk?attackStarts:defenseStarts)[e.readout.hint];
   return isAtk?[2.13,6.25]:[-.57,4.63];
 }
 function idlePose(e,isAtk,clock){
   const who=isAtk?e.off:1-e.off,a=e.stats[who];
   const face=isAtk?-e.side:e.side;
   const [x,z]=stance(e,isAtk);
   const p={team:who,x:e.side*x,z,y:0,face,power:a[1],
      bend:.55+.095*sin(clock*6+who),lean:isAtk?8:6,look:isAtk?.035:-.07,
      feet:[{x:16,y:0},{x:-16,y:0,angle:-.01}],
      arms:isAtk?[{x:39,y:-52,open:true},{x:23,y:-47}]:[{x:44,y:-61,open:true,turn:-.41},{x:-24,y:-43,open:true,turn:.3}],
      energy:.24};
   const wave=sin(clock*5.3);
   if(who&&e.readout){
     const h=e.readout.hint;
     if(isAtk){
       p.bend=[1.02,.22,.68][h]+.075*wave;
       p.lean=[15,-2,-11][h]+wave*1.6;
       p.look=[.09,-.25,.16][h];
       p.arms[0]=[{x:47,y:-44,turn:-.21},{x:27,y:-66,turn:-.86},{x:32,y:-62,turn:-.68}][h];
       p.arms[0].open=true;
     }else{
       p.bend=[.88,.32,.99][h]+.065*wave;p.lean=[3,10,13][h]+1.2*wave;
       p.arms[0]=[{x:46,y:-58},{x:37,y:-95},{x:40,y:-63}][h];p.arms[0].open=true;
       p.arms[0].turn=[-.15,-1.41,-.64][h];
       p.arms[1]=[{x:-30,y:-58},{x:-12,y:-50},{x:31,y:-53}][h];p.arms[1].open=true;
     }
   }
   if(!isAtk){p.arms[0].y+=3*wave;p.arms[1].x+=2*wave}
   return p;
 }
 // Solve the defender's plant from the actual world-space release. In a wide
 // or narrow viewport the ball and the palm still have to meet on the same frame.
 function contestTarget(c,v){
   if(v.geometry===c)return v.goal;
   const t=v.hit,n=v.e.side;
   const a=posture(c,v,t,true);
   const tip=v.steal?heldBall(c,a,{x:dribble(.5,t,5).x,y:-43},0):projectile(c,v,t-.0001,releasePos(c,v));
   const z=a.z-(v.steal?.17:.06),floor=c.project(0,z);
   const offset=v.steal?55:47;
   const x=((tip.x-c.cx)*n-offset*floor.s/50)/(c.sx*floor.k);
   const jump=v.steal?0:clamp((floor.y-tip.y)/floor.s-2.10,.23,1.35);
   const duration=Math.sqrt(8*jump/10.5);
   v.goal={x,z,jump,duration,at:t-duration*.5,tip};v.geometry=c;
   return v.goal;
 }
 function jumpWindow(c,v,att){
   if(v.steal)return {height:0,lift:v.hit+.52,duration:0};
   if(att)return {height:v.leap,lift:v.plant,duration:v.hang};
   if(v.block){const target=contestTarget(c,v);return {height:target.jump,lift:target.at,duration:target.duration}}
   const d=v.e.stats[v.e.def];
   const height=(.34+(d[3]-4)*.049)*(v.adv===-1?1.16:.83);
   const duration=Math.sqrt(8*height/10.5);
   return {height,duration,lift:v.release-duration*.51+(10-d[4])*.015+(v.adv===1?.095:.018)};
 }
 function tracking(c,v,t,att){
   const {e,plant:T,hang,release:R,leap,post,pull,dunk,steal,block,miss,hit,adv}=v;
   let q=clamp(t/T), h=clamp((t-T)/hang), release=step(t,T-.08,R+.1),relax=step(t,R+.03,R+.59);
   const n=e.side;
   let x=2.13,z=6.25,y=0;
   const contest=e.guard===1;
   const close=block||adv===-1;
   if(att) {
     y=leap*bump(h);
     if(steal){
       x+=.38*sin(PI*step(q,0,.58))-.78*step(q,.3,.75)+.52*step(t,hit,hit+.49);
       z-=1.30*step(q,.22,.74);y=0;
     }else if(pull){
       const deep=e.three,away=deep?.72:.49;
       x-=(.51+.18*v.juke)*step(q,.1,.56);x+=(away+.18*v.juke)*step(q,.58,1)+.13*h;
       z-=(deep?.61:1.91)*step(q,.05,.57);z+=(deep?1.32:.65)*step(q,.56,1)+.20*h;
     }else if(post){
       x+=.32*step(q,0,.28)-.89*step(q,.25,.6)-.29*step(q,.63,.90)+.13*v.juke*sin(PI*4*q);
       z-=3.56*step(q,.02,.62)+.79*step(q,.67,1);
       if(dunk){x-=.14*release-.08*h;z-=1.38*release+.18*h}
       else {x+=(e.kind==='fade'?.52:-.12)*step(t,T-.11,T+hang);z+=e.kind==='fade'?.64*h:-.83*h}
     }else{
       x+=.48*step(q,0,.2)-1.29*step(q,.22,.86)-.11*release+.09*h-.88*v.juke*bump(norm(q,.17,.69));
       z-=.25*step(q,0,.24)+3.93*step(q,.22,1)+(dunk?1.59:1.13)*release+.28*h;
     }
   }else{
     let drift=step(q,.06,.45);
     if(steal){
       x=-.57+1.04*step(q,.11,.62)+.12*step(t,hit,hit+.38);
       z=4.63+.36*step(q,.12,.57)+.94*step(t,hit,hit+.63);
     }else if(pull){
       x=-.57+(contest?.66:-.14)*drift+(block?.98:contest?.83:.58)*step(q,.49,1);
       z=4.63+(contest?.5:-.54)*drift+(e.three?1.05:-.70)*step(q,.56,1);
       if(block){z=lerp(z,e.three?6.70:4.8,step(q,.68,1));x=lerp(x,e.three?1.34:.97,step(q,.74,1))}
     }else{
       x=-.57+(contest?.65:.24)*drift-(adv===1?.98:.63)*step(q,.45,1);
       z=4.63+(contest?.45:-.44)*drift-(contest?3.22:2.84)*step(q,.28,1);
       let endX=block?(post&&!dunk?.37:-.42):post&&!dunk?(close?-.21:-.50):-.88;
       let endZ=block?(post&&!dunk?1.9:.37):post&&!dunk?1.41:.86;
       x=lerp(x,endX,step(t,T-.22,R));z=lerp(z,endZ,step(t,T-.22,R));
     }
     if(!steal){
       const jump=jumpWindow(c,v,false);
       y=jump.height*bump((t-jump.lift)/jump.duration);
       if(!block&&pull)x+=.22*step(t,jump.lift,jump.lift+jump.duration);
       if(post&&!pull)x+=.08*step(q,.37,.64)*sin(q*27);
     }
     // Leave a shoulder-width gap in the broadcast projection, including on landing.
     const lead=tracking(c,v,t,true);
     const space=(steal?1.42:block?1.46:1.56+(adv===1?.17:0))*c.sy/c.sx;
     const limit=lead.x*n*(1-.041*z)/(1-.041*lead.z)-space;
     x=Math.min(limit,x);
     if(steal||block){
       const goal=contestTarget(c,v);
       const k=step(t,steal?.05:Math.max(.08,goal.at-.42),steal?hit:goal.at+.16);
       x=lerp(x,goal.x,k);z=lerp(z,goal.z,k);
       if(steal){x-=.52*step(t,hit+.02,hit+.52);z+=.45*step(t,hit+.07,hit+.51)}
       // Approach the tip without crossing the shooter's cylinder.
       const stopGap=lerp(1.59,1.31,step(t,hit-.23,hit));
       x=Math.min(x,lead.x*n*(1-.041*z)/(1-.041*lead.z)-stopGap*c.sy/c.sx);
     }
   }
   if(e.readout&&t<T*.47){
     const [sx,sz]=stance(e,att),weight=1-step(t,0,T*.47);
     x+=weight*(sx-(att?2.13:-.57));
     z+=weight*(sz-(att?6.25:4.63));
   }
   return {x:x*n,z,y};
 }
 function feet(c,v,t,p,isAtk) {
   const {plant:T,steal,hit,hang,e}=v;
   const jump=jumpWindow(c,v,isAtk),duration=jump.lift;
   const descending=!steal&&t>=duration+jump.duration*.5;
   const count=steal?6:v.pull?7:v.post?8:8;
   const prog=clamp(t/duration)*count,stepId=Math.floor(prog),f=prog-stepId;
   const now=c.project(p.x,p.z),unit=now.s/50,air=clamp(p.y/Math.max(.1,jump.height*.64));
   // During each support interval the shoe has a fixed court-space anchor.
   function anchor(j,index){
     const pos=j<=0?0:j>=count-1?1:(j+.5)/count;
     const n=tracking(c,v,descending?duration+jump.duration:pos*duration,isAtk),q=c.project(n.x,n.z);
     const spread=pos===0?16:pos===1?14:8;
     return {x:q.x+p.face*(index===0?1:-1)*spread*(q.s/50),y:q.y};
   }
   return [0,1].map(i=>{
     const swing=(stepId+(isAtk?0:1))%2===i;
     let a=swing?at(anchor(stepId-1,i),anchor(stepId+1,i),smooth(f)):anchor(stepId,i);
     if(prog>=count-.0001)a=anchor(count,i);
     let h=swing?sin(f*PI):0;
     let fx=(a.x-now.x)*p.face/unit,fy=(a.y-now.y)/unit-h*10;
     const land=step(t,T,T+hang);
     let xJump=i?(v.pull?-13:-19):v.pull?16:16;
     let yJump=i?(v.pull?-5:-17):v.pull?-6:-9;
     return {x:lerp(fx,xJump,air),y:lerp(fy,yJump,air),planted:(!swing||prog===count)&&p.y<.00001,angle:lerp(.26*h,(i?-.65:.24)*(1-land*.4),air)};
   });
 }
 function posture(c,v,t,att) {
   const {e,release:R,plant:T,hang,post,pull,steal,block,hit,dunk}=v;
   const p=idlePose(e,att,t);Object.assign(p,tracking(c,v,t,att));
   let j=clamp(p.y/.42),go=step(t,0,T*.25),relax=step(t,hit+.08,hit+.63),land=step(t,R,R+hang*.59);
   const run=go*(1-step(t,T-.2,T+.03)),squat=(1-step(t,T-.04,T+.04))*step(t,T-.16,T-.055);
   p.bend=clamp((att?.55:.61)+run*(.15*sin(t/T*PI*12)+.10)+.39*squat-j*.69-.23*relax,0,1);
   p.lean=lerp(att?8:6,(att?14:5),run);
   if(att&&post&&!steal)p.lean-=20*step(t,T*.26,T*.44)*(1-step(t,T*.58,T*.84));
   p.lean=lerp(p.lean,att?(pull||e.kind==='fade'?-5:4):6,j);p.lean*=1-.39*relax;
   p.look=lerp(.04,-.34,step(t,T*.63,R)) + .12*relax;
   if(!att&&t>hit&&e.result==='make')p.look+=.40*step(t,hit+.12,hit+.68);
   p.feet=feet(c,v,t,p,att);
   if(p.y<.18){
     p.feet.forEach((f,i)=>{
       let rise=Math.sqrt(Math.max(0,43*43-(f.x-(i?-6:6))**2));
       p.bend=clamp(Math.max(p.bend,(36+f.y-rise)/10),0,1.25);
     });
   }
   p.energy=run*.79+j*.70;
   const steer=att?step(t,T-.14,R):step(t,T-.17,R+.03);
   const arms=p.arms;
   if(att){
     arms[0]={x:37+5*run,y:-53+run*sin(t*13)*9-17*steer,open:true,turn:-.22};
     arms[1]={x:12+10*run,y:-41-6*j};
     if(!steal){
       const done=step(t,R+.05,R+.49);
       const aim=pull||e.kind==='fade'?18:dunk?24:26;
       arms[1]={x:lerp(aim,11,done),y:lerp(-100,-42,done),open:true,turn:lerp(.65,1,done),bend:.47};
       arms[0]={x:lerp(arms[0].x,24,steer),y:lerp(arms[0].y,pull?-91:-56,steer)+done*(pull?41:11),open:true};
     }
   }else{
     const bar=e.guard===0?1:0,hand=e.guard===1?1:0;
     arms[0]={x:lerp(40,26,steer),y:lerp(-57+4*bar-17*hand,-96,steer)+relax*38,open:true,turn:-1.03};
     arms[1]={x:lerp(-21,18,steer),y:lerp(-46-11*bar,-95,steer)+relax*52,open:true,turn:-1.68,bend:-.75};
     if(steal){arms[0]={x:37,y:-54,open:true};arms[1]={x:23,y:-40,open:true}}
   }
   if(t>hit&&!steal){
     const reaction=step(t,hit+.18,hit+.51);
     const winning=att===!!e.score;
     p.lean+=reaction*(winning?-6:3);
     if(winning){
       p.arms[1]=at(p.arms[1],{x:15,y:-77},reaction);
       p.arms[0]=at(p.arms[0],{x:39,y:-46},reaction);
     }
   }
   if(t<.21&&e.readout){
     const start=idlePose(e,att,e.readout.clock+t),fade=step(t,0,.21);
     for(const key of ['lean','look','bend','energy'])p[key]=lerp(start[key],p[key],fade);
     for(let h=0;h<2;h++){
       for(const key of ['x','y','turn'])p.arms[h][key]=lerp(start.arms[h][key]??0,p.arms[h][key]??0,fade);
     }
   }
   return p;
 }
 function dribble(phase,clock,offset=0){
   const f=phase-Math.floor(phase);
   return {x:22+4.5*sin(clock*5)+offset,y:-10.7-32*bump(f)};
 }
 function readingBall(e,phase,clock){
   const b=dribble(phase,clock);
   if(e.off===1&&e.readout){
     const h=e.readout.hint;
     b.x+=[9,-6,-45][h];
     b.y=-10.7+(b.y+10.7)*[.68,1.23,.92][h];
   }
   return b;
 }
 function liveDribble(v,t){
   const q=t/v.gather;
   const angle=v.phase+t*v.cycles/v.gather;
   const b=dribble(angle,t,4.5*sin(PI*q));
   // Swing the dribble to the outside hip when shielding a back-down.
   if(!v.steal){
     const xover=step(q,.18,.38)*(1-step(q,.65,.93));
     const jab=step(q,.11,.31)*(1-step(q,.37,.7));
     if(v.post)b.x-=51*xover;
     else if(!v.pull)b.x-=(26+18*v.juke)*jab;
     else if(v.juke>.2)b.x-=30*xover;
   }
   if(t<.25&&v.e.readout)return at(readingBall(v.e,angle,v.e.readout.clock+t),b,step(t,0,.25));
   return b;
 }
 function grip(c,p,b,hand,turn=0,open=true,bend=.65){
   const d=Players.poseData(c,p);
   const to={x:(b.x-d.q.x)*p.face/d.s,y:(b.y-d.q.y)/d.s};
   const root=shift(d.sh,hand?-9.5:8,2);
   const len=dist(root,to),point=at(root,to,clamp((len-8.2)/Math.max(1,len),0,43.6/Math.max(1,len)));
   p.arms[hand]={x:point.x,y:point.y,turn,open,bend};
 }
 function heldBall(c,p,q,t){
   let b=Players.world(c,p,q),s=c.project(p.x,p.z).s;
   b.r=s*.212;b.spin=t;b.z=p.z;
   const palm=shift(b,0,0);palm.y=Math.min(palm.y,c.project(p.x,p.z,p.y).y-s*.57);
   grip(c,p,palm,1,q.y<-63?-1.15:.9,true,q.y<-67?.45:.8);
   if(q.y<-57)grip(c,p,shift(b,p.face*7,2),0,-1.12,true,-.68);
   return b;
 }
 function tossPoint(c,v,t,p){
   const {e,gather:G,release:R,plant:T,post,pull,dunk}=v;
   const start=dribble(v.phase+G*v.cycles/G,G);
   const first=at(start,{x:33,y:-71},step(t,G,T+.04));
   const high=pull?{x:25,y:-122}:post&&!dunk?{x:32,y:-119}:{x:35,y:-116};
   const q=at(first,high,step(t,T,R));
   if(dunk){
     const {q:base,s}=Players.poseData(c,p);
     const fx=clamp((c.cx-base.x)*p.face/s-4,12,44),fy=clamp((c.ry-12*c.unit-base.y)/s,-115,-78);
     return at(q,{x:fx,y:fy},step(t,T+.12,R));
   }
   return q;
 }
 function releasePos(c,v){
   const p=posture(c,v,v.release,true);
   const q=tossPoint(c,v,v.release,p);
   return heldBall(c,p,q,0);
 }
 function projectile(c,v,t,src,gate){
   const {e,hit,release:R,travel,dunk,pull,miss,block,steal}=v;
   const dt=Math.max(0,t-hit),u=c.unit,sign=e.side;
   const target={x:c.cx+(miss?16.5*sign*u:0),y:c.ry-(miss?7.8:0)*u};
   const top=(dunk?0:pull?(e.three?79:59):e.move===2?48:29)*u;
   const k=norm(t,R,R+travel);
   const b=at(src,target,k);b.y-=top*bump(k);b.r=lerp(src.r,10.6*u,k);b.z=lerp(src.z,0,k);b.spin=6.2*k;
   if(t<hit)return b;
   if(block||steal){
     const src2=gate||b,tot=steal?.52:.61,f=clamp(dt/tot);
     let end=c.project(sign*(steal?-.72:3.22),steal?5.4:3.6,.212);
     const pos=at(src2,end,f);pos.y-=(steal?9:32)*u*bump(f);
     if(dt>tot){
       let z=clamp((dt-tot)/.51);
       pos.x+=sign*(steal?.45:.85)*end.s*z;
       pos.y-=bump(z)*end.s*(steal?.56:.91);
     }
     return {...pos,r:lerp(src2.r,end.s*.212,f),spin:10*dt+1,z:3.2};
   }
   if(miss){
     const f=clamp(dt/.728),end=c.project(sign*(dunk?2.2:2.95),2.31,.212);
     const pos=at(target,end,f);pos.y-=u*88*bump(f);
     if(dt>.728){let z=norm(dt,.728,1.26);pos.x+=sign*end.s*.76*z;pos.y-=bump(z)*end.s*1.12}
     return {...pos,r:lerp(10.6*u,end.s*.212,f),spin:9+dt*15,z:2*f};
   }
   const f=clamp(dt/.566),floor=c.project(0,.56,.212);
   let pos=at(target,floor,.28*f+.72*f*f);
   if(dt>.566){
     const z=norm(dt,.566,1.1);pos.y-=bump(z)*.95*floor.s;pos.x+=sign*.46*floor.s*z;
   }
   return {...pos,r:10.6*u,spin:6.2+dt*7,z:f*.56};
 }

 function frame(c,v,t){
   const {e,gather:G,plant:T,hit,release:R,steal,block,dunk,miss}=v;
   const a=posture(c,v,t,true),d=posture(c,v,t,false);
   let b,contact;
   if(steal){
     const p=posture(c,v,hit,true),q=dribble(.5,hit,5);q.y=-43;
     const tip=heldBall(c,p,q,0);contact=tip;
     if(t<=hit){
       const local=at(liveDribble(v,t),q,step(t,hit-.17,hit));
       b=heldBall(c,a,local,v.phase*PI+t*6);
     }else {
       b=projectile(c,v,t,tip,tip);
       const secure=step(t,hit+.47,hit+.79);
       const grab=Players.world(c,d,{x:27,y:-52});
       Object.assign(b,at(b,grab,secure));
       if(t>hit+.48){
         grip(c,d,b,1,.65,true);grip(c,d,b,0,-.5,true,-.75);
       }
     }
     if(t>hit-.24&&t<hit+.19){
       const toward=at(Players.world(c,d,{x:32,y:-59}),tip,step(t,hit-.24,hit)*(1-step(t,hit+.018,hit+.19)));
       grip(c,d,toward,0,.2);
     }
   }else{
     if(t<G){
       b=heldBall(c,a,liveDribble(v,t),v.phase*PI+t*8);
     }else if(t<=R){
       b=heldBall(c,a,tossPoint(c,v,t,a),4.5);
     }else{
       const src=releasePos(c,v);
       const gate=block?projectile(c,v,hit-.0001,src):null;
       b=projectile(c,v,t,src,gate);
     }
     if(block){
       contact=projectile(c,v,hit-.0001,releasePos(c,v));
       if(t>R-.31&&t<hit+.27){
         const tip=at(Players.world(c,d,{x:24,y:-81}),contact,step(t,R-.31,hit)*(1-step(t,hit+.05,hit+.27)));
         grip(c,d,tip,0,-.86,true,.47);
       }
     }else{
       contact={x:c.cx+(miss?16*c.unit*e.side:0),y:c.ry};
       if(dunk&&t>R-.10&&t<hit+.24){
         const hoop={x:c.cx+e.side*11*c.unit,y:c.ry};
         let h=at(Players.world(c,a,a.arms[1]),hoop,step(t,R-.10,hit)*(1-step(t,hit+.07,hit+.24)));
         grip(c,a,h,1,-.15,true,.38);
       }
     }
   }
   return {a,d,b,contact};
 }
 function standby(c,e,clock,phase){
   const a=idlePose(e,true,clock),d=idlePose(e,false,clock);
   const b=heldBall(c,a,readingBall(e,phase,clock),phase*PI);
   return {a,d,b};
 }
 function impact(g,x,y,u,f,color,mag){
   const rnd=rng(494);
   g.save();g.translate(x,y);g.scale(u*mag,u*mag);g.globalAlpha=1-smooth(f);
   for(let i=0;i<17;i++){
     g.rotate(TAU/17);
     let r=7+26*f,l=(14+rnd()*29)*Math.sin(PI*Math.sqrt(f));
     path(g,[r,-1-rnd()*2,r+l,0,r,2],i%3?color:paper);
   }
   oval(g,0,0,8+f*23,8+f*23,null,paper,2.6*(1-f));
   g.restore();
 }
 function trail(g,b,prev,u,color) {
   g.save();g.lineCap='round';
   const a=at(prev,b,.24),len=dist(prev,b);
   if(len>9*u){
     line(g,[prev.x,prev.y,b.x,b.y],grad(g,prev.x,prev.y,b.x,b.y,color+'00',color+'ca'),b.r*1.49);
     segment(g,a,b,'#fff2b9d9',2.8*u);
   }
   g.restore();
 }
 function speedLines(g,c,f,team){
   if(f<.04)return;
   let rnd=rng(43);g.save();g.globalAlpha=.78*f;
   const {w,h}=c;
   for(let i=0;i<36;i++){
     const dir=i%2?1:-1,x=dir===1?0:w,y=rnd()*h;
     const length=(.04+rnd()*.24)*w*f;
     path(g,[x,y-2.9,x+dir*length,lerp(y,h*.52,length/w),x,y+2],i%3?paper:palette[team].hot);
   }g.restore();
 }
 function locator(g,c,p,clock){
   const q=c.project(p.x,p.z,p.y),s=q.s/50;
   const y=q.y+21*s+1.6*sin(clock*5);
   g.save();g.translate(q.x,Math.min(c.h-13*c.unit,y));
   g.scale(c.unit,c.unit);
   if(p.team===0){
     path(g,[-17,1,-5,1,0,-4,5,1,17,1,14,18,-19,18],'#0a45c7',ink,1.8);
     label(g,'你',-.6,10,12,paper);
   }
   g.restore();
 }
 function confetti(g,c,f){
   let r=rng(399);
   g.save();
   for(let i=0;i<86;i++){
     let dir=i%2?1:-1;
     let x=c.cx+dir*(.5*c.w-(.17+.6*r())*c.w*f);
     let y=c.h*(.90-r()*.33-(1.5+r()*1.45)*f+2.04*f*f);
     g.save();g.translate(x,y);g.rotate(f*13+8*r());rect(g,0,0,7,3.4,[yellow,'#ff6121',paper,'#4b9aff'][i%4]);g.restore();
   }g.restore();
 }
 function create(canvas,sky){
   let c,g,cache,ratio,lastW,lastH,quiet=false;
   const resize=(cw,ch,dpr=1,force=false)=>{
     if(cw<=0 || ch<=0)return;
     const scale=Math.min(2,dpr,2048/Math.max(cw,ch));
     const pw=Math.max(1,Math.round(cw*scale)),ph=Math.max(1,Math.round(ch*scale));
     if(!force&&pw===lastW&&ph===lastH&&c)return;
     lastW=pw; lastH=ph;
     const w=Math.max(432,Math.min(1030,472*cw/ch));
     const h=w*ch/cw;
     c=Art.geometry(w,h);ratio=pw/w;
     if(!g || canvas.width!==pw || canvas.height!==ph){
       canvas.width=pw;canvas.height=ph;g=canvas.getContext('2d');
     }
     g.setTransform(ratio,0,0,ph/h,0,0);
     if(!cache)cache=document.createElement('canvas');
     if(cache.width!==pw)cache.width=pw;
     if(cache.height!==ph)cache.height=ph;
     const bg=cache.getContext('2d');
     bg.setTransform(ratio,0,0,ph/h,0,0);
     Art.background(bg,c,sky);
   };
   function render(v,t,clock,preview=null,phase=0){
     if(!c)return;
     const {w,h,cx,ry,unit:u}=c;
     const live=!!v;
     const {a,d,b,contact}=live?frame(c,v,t):standby(c,preview,clock,phase);
     const delta=live?t-v.hit:-2;
     const focus=live&&!quiet?step(t,v.plant*.27,v.hit-.12)*(1-step(delta,.12,.83)):0;
     const zoom=1+focus*(v?.pull?.038:.146);
     const shake=live&&!quiet&&delta>0?Math.exp(-delta*14)*(v.block||v.dunk?4.1:1.8)*u:0;
     const pan=live?(v.pull?0:v.e.side)*u*12*focus:0;
     g.save();g.translate((1-zoom)*cx+pan+shake*sin(t*82),(1-zoom)*h*.39+shake*cos(t*96));g.scale(zoom,zoom);
     g.lineCap='round';g.lineJoin='round';
     g.drawImage(cache,0,0,w,h);
     const kick=live&&!v.block&&!v.steal&&delta>0?sin(delta*39)*Math.exp(-delta*8)*(v.dunk?1.4:v.miss?.7:.16):0;
     const pull=live&&v.e.score&&delta>0?bump(delta/.34):0;
     Art.board(g,c,kick);Art.hoop(g,c,kick,pull,false);
     if(!live||t<v.release-.08||delta>.55){
       const floor=c.project(0,b.z).y;
       oval(g,b.x,floor,b.r*.83,b.r*.215,'#280f3273');
     }
     Players.shadow(g,c,a,true);Players.shadow(g,c,d,false);
     const front=live&&!v.block&&b.y<ry+u*24&&Math.abs(b.x-cx)<24*u&&t>=v.release-.085;
     if(!front)Art.hoop(g,c,kick,pull,true);
     const list=[a,d].sort((p,q)=>p.z-q.z);
     for(let p of list)Players.draw(g,c,p,clock);
     if(live&&t>v.release&&delta<.22&&!v.steal){
       let prev=frame(c,v,Math.max(v.release,t-.096)).b;
       trail(g,b,prev,u,v.e.result==='block'&&delta>0?palette[v.e.def].hot:'#ff7223');
     }
     Players.ball(g,b.x,b.y,b.r,b.spin);
     if(front)Art.hoop(g,c,kick,pull,true);
     if(!live||t<v.plant*.63)locator(g,c,a.team===0?a:d,clock);
     if(delta>0&&delta<.4)impact(g,contact.x,contact.y,u,delta/.4,v.e.score?yellow:palette[d.team].hot,v.dunk||v.block?1.62:1.04);
     if(live&&!quiet){speedLines(g,c,bump((t-v.hit+.139)/.42)*(v.dunk||v.block?.94:.37),v.e.score?v.e.off:v.e.def)}
     g.restore();
     if(live&&v.e.finish&&v.e.score&&v.e.off===0&&delta>0)confetti(g,c,Math.min(1,delta));
   }
   return {resize,render,calm:b=>quiet=b};
 }
 return {create,plan,frame,standby};
})();

export {Play};
