import {C,box,fill,txt,panel,action,zone,topIcon,title,icon,gradient} from './ui.js';
import {Sim} from './engine.js';
export function showHome(app,g,feed=false){
 const {user:u,session:s}=app,{top,bottom,span}=app.layout;
 const gap=12, cap=Math.min(1.12,Math.max(.77,span/1250)),th=feed?88:Math.min(96,span*.079);
 const choiceH=Math.max(88,cap*104),ctaH=Math.max(99,cap*110);
 const ctaY=bottom-(feed?25:6)-ctaH;
 const caption=Math.max(47,cap*64),gridY=ctaY-caption-choiceH*2-gap-12;
 const headingY=gridY-th-6;
 const space=headingY-top;
 const headerH=feed&&space<524?0:th;
 const posterY=top+headerH;
 const room=headingY-posterY;
 if(headerH){
   const b=app.band(top,top+th,3);
   let x=b.x+7;
   const lv=Sim.lev(u.xp);
   const go=feed?0:th*2;
   const profileW=Math.min(b.w-th-go-6,256);
   if(!feed)zone(app,'records',0,b.x,top,profileW,th);
   txt(g,'LV.'+lv,x,top+th*.45,27,C.gold,'left',profileW*.31,true,true);
   txt(g,Sim.ranks[lv-1],x+profileW*.32,top+th*.46,24,C.paper,'left',profileW*.64);
   const a=Sim.thresholds[lv-1],z=Sim.thresholds[lv],pct=z?(u.xp-a)/(z-a):1;
   box(g,x,top+th*.74,profileW*.84,6,'#28416b');box(g,x,top+th*.74,profileW*.84*pct,6,C.gold);
   if(!feed){
    topIcon(app,g,'records',b.right-th*3,top,th,'cup');
    topIcon(app,g,'help',b.right-th*2,top,th,'help');
   }
   topIcon(app,g,'audio',b.right-th,top,th,u.sound?'sound':'mute');
 }
 const m=app.band(posterY,posterY+Math.max(80,Math.min(room*.49,173)),0);
 const pw=Math.min(720,Math.max(300,m.w*1.015));
 const ph=Math.min(pw,Math.max(10,room));
 const py=posterY+Math.max(0,(room-ph)*.32);
 // Keep the inked title and faces together; the native cover is square.
 const iw=app.cover.width,ih=app.cover.height;
 g.drawImage(app.cover,0,0,iw,ih*ph/pw,360-pw/2,py,pw,ph);
 fill(g,[360-pw/2,py+ph-13,300,py+ph-6,233,py+ph,360+pw/2,py+ph-28,360+pw/2,py+ph+2,360-pw/2,py+ph+2],'#0c1f40');
 const hb=app.band(headingY,headingY+th,8);
 const mid=headingY+th/2;
 title(g,'选择赛制',hb.x+3,mid,Math.min(40,hb.w*.074),hb.w*.51);
 const page=['help','records'].includes(s.page)?s.previous:s.page;
 const locked=!!u.resume||page==='match'||page==='pause'||page==='quit'||page==='report'||page==='replay';
 const keepW=Math.min(185,hb.w*.4);
 zone(app,'keep',0,hb.right-keepW,headingY,keepW,th,!locked);
 txt(g,u.keep?'进球续攻':'轮流进攻',hb.right-(locked?4:38),mid,24,locked?C.dim:C.ice,'right',keepW-38);
 if(!locked)icon(g,'switch',hb.right-17,mid,29,C.ice);
 const band=app.band(gridY,gridY+2*choiceH+gap,9);
 const bw=(band.w-gap*2)/3;
 for(let i=0;i<6;i++){
   let n=Sim.rules[i],x=band.x+(i%3)*(bw+gap),y=gridY+(i<3?0:choiceH+gap);
   let on=n===u.rule;
   const pressed=zone(app,'rule',n,x,y,bw,choiceH,!locked);
   panel(g,x+1,y+2,bw-2,choiceH-8,on?'on':false,pressed);
   const size=Math.min(63,bw*.397,choiceH*.62);
   const c=n===21&&!on?C.hot:C.paper;
   txt(g,n,x+bw*.41,y+choiceH*.45,size,c,'center',bw*.55,true,true);
   txt(g,n===21?'分':'球',x+bw*(n>9?.735:.67),y+choiceH*.52,size*.55,c,'center',bw*.28,true);
   if(on){
     fill(g,[x+bw-45,y+2,x+bw-1,y+2,x+bw-10,y+36],C.gold);
     icon(g,'check',x+bw-18,y+14,18,C.ink);
   }
 }
 const note=app.band(ctaY-caption,ctaY,9);
 let desc=u.rule===21?'两分、三分分别计分，先到 21 分获胜':'每次进球记 1 球，先进 '+u.rule+' 球获胜';
 if(u.resume)desc='上场比分　你 '+u.resume.score[0]+'  ∶  '+u.resume.score[1]+' 詹姆斯';
 else if((page==='report'||page==='replay')&&s.game)desc='终场比分　你 '+s.game.m.score[0]+'  ∶  '+s.game.m.score[1]+' 詹姆斯';
 txt(g,desc,360,ctaY-caption*.48,24,C.paper,'center',note.w);
 const cb=app.band(ctaY,ctaY+ctaH,7);
 const label=locked?(u.resume&&u.resume.winner<0?'继续比赛':'查看战报'):'球员加点';
 action(app,g,'join',0,label,cb.x,ctaY,cb.w,ctaH,true,'bolt',45);
}
export function homeAction(app,key,n){
 const {user:u,sfx}=app;
 if(key==='rule'){
    u.rule=n;app.save('rule');sfx.play('choose');return true;
 }
 if(key==='keep'){u.keep=!u.keep;app.save('keep');sfx.play('tick');return true}
 if(key==='audio'){sfx.toggle();app.save('sound');return true}
 return false;
}
