import {C,txt,box,fill,panel,action,zone,icon,topIcon,gradient} from './ui.js';
import {Sim} from './engine.js';
import {Play} from './play.js';
import {helmet,versus,control} from './setup.js';
import {special,statIcon} from './copy.js';

export function court(sky){
 const surface=document.createElement('canvas'),scene=Play.create(surface,sky);
 function draw(app,g,v,y,h){
   const m=v.m,e=v.seq?.e;
   scene.resize(720,h,app.scale);
   if(e)scene.render(v.seq,v.age,(e.readout?.clock??1)+v.age);
   else scene.render(null,0,v.clock,{off:m.off,stats:m.stats,side:m.deck?.side??(m.last?-m.last.side:1),readout:m.deck},v.phaseBounce);
   g.drawImage(surface,0,y,720,h);
   if(e&&v.age>.08&&v.age<v.seq.hit-.025){
     const b=app.band(y+5,y+79,9);
     const skill=(k,a)=>{
        const w=Math.min(207,b.w*.47),x=k?b.right-w:b.x,t=y+14;
        fill(g,[x+10,t,x+w,t,x+w-10,t+58,x,t+58],k?'#b93214ed':'#1151c6ef',k?'#ff9442':'#74d7ff');
        icon(g,statIcon[a],x+w*.17,t+29,31,C.gold);
        txt(g,special[a],x+w*.59,t+29,28,C.paper,'center',w*.62,true);
     };
     if(e.elite)skill(e.off,[0,2,1][e.move]);
     if(e.lockdown)skill(e.def,4);
     else if(e.move!==1&&e.stats[e.def][3]>=8)skill(e.def,3);
   }
   if(e&&v.marked){
     const d=v.age-v.seq.mark,k=e.score?e.off:e.def;
     const cy=y+h*.835+Math.max(0,.13-d)*155;
     const b=app.band(cy-52,cy+52,4);
     const w=Math.min(b.w,447),hh=Math.min(104,h*.166);
     const bonus=e.score?'  +'+e.score:'';
     g.save();g.translate(360,cy);g.rotate(-.047);
     const z=Math.min(1,d*8);g.scale(.92+.08*z,1);
     const x=-w/2;
     fill(g,[x+20,-hh*.45,w*.5+14,-hh*.55,w*.5-14,hh*.42,x-6,hh*.52],k?'#b93218f1':'#0a49ccf7',C.ink,5);
     txt(g,Sim.headline(e)+bonus,0,0,hh*.66,k?C.paper:C.gold,'center',w*.86,true,false,C.ink);
     g.restore();
   }
   const delta=(v.clock-v.wipe)*8;
   if(v.wipe>=0&&Math.abs(delta)<1&&app.user.speed!==3){
     const x=delta*935;
     fill(g,[x-45,y,x+900,y,x+758,y+h,x-195,y+h],'#102c65');
     fill(g,[x+836,y,x+858,y,x+716,y+h,x+694,y+h],C.gold);
   }
 }
 return draw;
}
function scoreboard(app,g,v,y,h){
 const m=v.m,e=v.seq?.e,score=e?(v.marked?e.after:e.before):m.score;
 const off=e?.off??m.off,turn=e?.turn??m.turn+1;
 const b=app.band(y,y+h,1),w=b.w*.386;
 box(g,0,y,720,h,C.ink);
 for(let i=0;i<2;i++){
   const X=i?b.right-w:b.x;
   versus(g,i,X,y,w,h);
   const d=Math.min(w*.275,h*.76);
   helmet(g,i,X+w*(i?.856:.144),y+h*.49,d);
   const x=X+w*(i?.52:.458);
   txt(g,i?'詹姆斯':'你',x,y+h*.376,Math.min(33,w*.13),C.paper,'center',w*.35,true);
   txt(g,off===i?'进攻':'防守',x,y+h*.677,Math.min(25,h*.198),off===i?'#ffec86':'#d9ebff','center',w*.28,true);
   txt(g,score[i],X+w*(i?.196:.793),y+h*.492,Math.min(85,h*.64),C.paper,'center',w*.274,false,true,C.ink);
 }
 txt(g,Sim.rulestr(m.rule),360,y+h*.37,Math.min(29,h*.24),C.paper,'center',b.w*.225,true);
 txt(g,'回合 '+String(turn).padStart(2,'0'),360,y+h*.662,Math.min(23,h*.203),C.dim,'center',b.w*.194);
}
function coaching(app,g,v,y,h){
 const u=app.user,m=v.m,r=v.phase==='replay';
 const top=y+h*.25,bottom=y+h*.733;
 box(g,0,y,720,app.h-y,gradient(g,0,y,0,y+h,'#112e5c','#040f24'));
 const b=app.band(y,top,9);
 const size=Math.min(37,h*.119);
 const left=Math.min(b.w*.314,size*(v.call.length+.59));
 txt(g,v.call,b.x,y+h*.126,size,C.gold,'left',left-10,true);
 txt(g,v.hint,b.x+left,y+h*.129,Math.min(24,h*.083),C.paper,'left',b.w-left);
 if(r){
   const f=app.band(top,bottom,10);
   const pct=v.age/v.seq.end;
   txt(g,'精彩回放',360,top+h*.085,size,C.gold,'center',f.w,true);
   box(g,f.x,top+h*.196,f.w,7,C.edge);box(g,f.x,top+h*.196,f.w*pct,7,C.gold);
   const bb=app.band(top+h*.267,y+h*.955,10);
   action(app,g,'stopclip',0,'返回战报',bb.x,top+h*.267,bb.w,h*.416,false,'back');
   return;
 }
 const d=app.band(top,bottom,6),upgrade=v.phase==='upgrade',waiting=!v.seq;
 const n=v.options.length,gap=Math.min(16,d.w*.022),w=(d.w-gap*(n-1))/n;
 if(u.auto&&waiting){
   const p=Math.max(0,1-v.age/v.total);
   box(g,d.x,top-7,d.w,4,C.edge);box(g,d.x,top-7,d.w*p,4,C.ice);
 }
 const icons=upgrade?statIcon:(v.seq?.e.off??m.off)?['cut','press','brace']:['drive','jumper','post'];
 for(let i=0;i<n;i++){
   const x=d.x+i*(w+gap),H=bottom-top,cy=top+H*.5,locked=upgrade&&m.stats[0][i]===10;
   const lit=waiting?v.hot===i:v.choice===i;
   const pressed=zone(app,'pick',i,x,top,w,H,waiting&&!locked);
   g.globalAlpha=locked?.46:waiting||lit?1:.50;
   panel(g,x+2,top+6,w-4,H-11,lit?'on':false,pressed);
   const col=lit?C.paper:C.ice;
   icon(g,icons[i],x+w*.5,cy-H*.155,Math.min(48,H*.319,w*.36),col);
   txt(g,v.options[i],x+w*.48,cy+H*.204,Math.min(upgrade?28:35,H*.25),C.paper,'center',w*.81,true);
   if(lit||upgrade){
     const badge=lit?(waiting?'推荐':'已选'):locked?'已满':String(m.stats[0][i]);
     const tw=Math.min(64,w*.63),hh=Math.min(H*.19,30);
     fill(g,[x+w-tw+4,top,x+w,top,x+w-6,top+hh,x+w-tw,top+hh],lit?C.gold:C.dim);
     txt(g,badge,x+w-tw*.5,top+hh*.49,Math.min(20,hh*.78),C.ink,'center',tw*.84,true);
   }
   g.globalAlpha=1;
 }
 const fy=bottom+6,fh=y+h-fy,foot=app.band(fy,y+h,6),s=Math.min(86,fh,foot.w*.145);
 control(app,g,foot.x,fy,Math.min(219,foot.w*.392),fh);
 const cy=fy+fh*.51,mx=foot.right-2*s;
 const pressed=zone(app,'speed',0,mx-104,fy,104,fh);
 icon(g,'next',mx-82,cy,27,C.paper);
 txt(g,u.speed+'×',mx-37,cy,31,pressed||u.speed>1?C.gold:C.paper,'center',52,true);
 topIcon(app,g,'audio',mx,cy-s/2,s,u.sound?'sound':'mute');
 topIcon(app,g,'pause',mx+s,cy-s/2,s,'pause');
}
export function live(app,g,drawCourt){
 const {top,bottom,span}=app.layout;
 const scoreH=Math.min(147,span*.109),coachH=Math.min(365,Math.max(252,span*.249));
 const y=top+scoreH,h=bottom-coachH-y;
 const v=app.session.game;
 drawCourt(app,g,v,y,h);
 scoreboard(app,g,v,top,scoreH);
 coaching(app,g,v,bottom-coachH,coachH);
}
