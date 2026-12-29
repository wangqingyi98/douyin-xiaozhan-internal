import {C,header,title,box,fill,txt,icon,circle,zone,action,panel,topIcon,gradient} from './ui.js';
import {Sim} from './engine.js';
import {helmet} from './setup.js';

function stats(app,g,m,y,h){
 const b=app.band(y,y+h,10),rh=h/8;
 const fmt=p=>[p.hits+' / '+p.tries,(p.tries?Math.round(100*p.hits/p.tries):0)+'%',p.triples,p.dunks,p.blocks,p.steals,p.maxRun];
 const a=fmt(m.player[0]),z=fmt(m.player[1]);
 const keys=['进球 / 出手','命中率','三分球','扣篮','盖帽','抢断','连续命中'];
 box(g,b.x,y,b.w,rh,'#1a365f');
 const size=Math.min(rh*.68,28);
 for(let i=-1;i<7;i++){
    const mid=y+(i+1.5)*rh;
    const paint=k=>{
       if(i<0)return k?C.hot:C.ice;
       const lead=parseInt(k?z[i]:a[i])>parseInt(k?a[i]:z[i]);
       return lead?C.gold:C.paper;
    };
    txt(g,i<0?'你':a[i],b.x+b.w*.17,mid,size,paint(0),'center',b.w*.32,false,i>=0);
    txt(g,i<0?'技术统计':keys[i],360,mid,size*.92,i<0?C.paper:C.dim,'center',b.w*.34);
    txt(g,i<0?'詹姆斯':z[i],b.right-b.w*.17,mid,size,paint(1),'center',b.w*.32,false,i>=0);
    box(g,b.x,mid+rh*.5,b.w,1,'#31517d');
 }
}
function twin(app,g,y,h,a,b){
 const band=app.band(y,y+h,5),w=(band.w-16)*.456;
 action(app,g,a[0],0,a[1],band.x,y,w,h,false,'',33);
 action(app,g,b[0],0,b[1],band.x+w+16,y,band.w-w-16,h,true,'',37);
}
function progress(app,g,y,h,gain=0,bonus=0){
 const u=app.user,lv=Sim.lev(u.xp),x=Sim.thresholds[lv-1],z=Sim.thresholds[lv];
 const frac=z?(u.xp-x)/(z-x):1;
 const b=app.band(y,y+h,9),m=Math.min(28,h*.36);
 const label='Lv.'+lv+'  '+Sim.ranks[lv-1]+(gain?'    +'+gain+' 经验':'');
 const end=bonus?'开局点数 +'+bonus:(z?u.xp+' / '+z+' 经验':'等级已满');
 txt(g,label,b.x,y+h*.34,m,C.paper,'left',b.w*.624);
 txt(g,end,b.right,y+h*.34,m*.96,C.gold,'right',b.w*.362,true);
 const line=Math.min(15,h*.14);
 box(g,b.x,y+h*.72,b.w,line,'#203963');
 box(g,b.x,y+h*.72,b.w*frac,line,gradient(g,b.x,y,b.right,y,'#1888ff','#85ecff'));
}
export function report(app,g){
 const {m,report:r}=app.session.game;
 const y=header(app,g,'终场战报','home','records','cup'),h=app.layout.bottom-y;
 const b=app.band(y,y+h*.234,12);
 const col=r.won?C.gold:C.paper;
 for(let i=0;i<9;i++){
   const x=360+(i-4)*b.w*.097,hh=h*.207;
   fill(g,[x+35,y+12,x+62,y+12,x-14,y+hh,x-38,y+hh],i%2?'#1966ed28':'#1966ed19');
 }
 txt(g,Sim.rulestr(m.rule)+'　·　'+(m.hard?'巅峰':'标准')+'　·　'+m.turn+' 回合',360,y+h*.041,Math.min(25,h*.027),C.paper,'center',b.w);
 txt(g,r.won?'单挑获胜！':'下场赢回来！',360,y+h*.105,Math.min(72,h*.064),col,'center',b.w,true,false,C.ink);
 txt(g,m.score[0]+' : '+m.score[1],360,y+h*.183,Math.min(79,h*.068),C.paper,'center',b.w,true,true,C.ink);
 progress(app,g,y+h*.237,h*.081,r.gain,r.bonus);
 stats(app,g,m,y+h*.33,h*.357);
 const e=r.highlight;
 if(e){
   const a=y+h*.706,H=h*.098,p=app.band(a,a+H,7);
   const down=zone(app,'replay',0,p.x,a,p.w,H);
   panel(g,p.x,a,p.w,H,false,down);
   const q=p.x+H*.52;
   circle(g,q,a+H*.5,Math.min(34,H*.33),C.gold);
   icon(g,'play',q,a+H*.5,Math.min(35,H*.37),C.ink);
   txt(g,'精彩回放',p.x+H,a+H*.29,Math.min(23,H*.26),C.ice,'left');
   txt(g,'第 '+e.turn+' 回合 · '+((e.score?e.off:e.def)?'对手':'你')+'的'+Sim.headline(e),p.x+H,a+H*.669,Math.min(29,H*.331),C.paper,'left',p.w-H-62,true);
   icon(g,'next',p.right-41,a+H*.5,35,C.paper);
 }
 const c=app.band(y+h*.818,y+h*.893,12),parts=r.advice.split('。');
 for(let i=0;i<2;i++)if(parts[i])txt(g,parts[i]+'。',c.x,y+h*(.837+.033*i),Math.min(25,h*.026),i?C.dim:C.paper,'left',c.w);
 twin(app,g,y+h*.902,h*.094,['redo','重新加点'],['again','再来一场']);
}
export function intermission(app,g){
 const s=app.session,v=s.game,restore=s.page==='resume',quit=s.page==='quit';
 const m=restore||!v?app.user.resume:(v.phase==='live'&&!v.marked?v.pre:v.m);
 const y=header(app,g,restore?'上场比赛':quit?'结束比赛？':'比赛暂停',restore?'home':!v?'resume':'continue','audio',app.user.sound?'sound':'mute'),h=app.layout.bottom-y;
 const b=app.band(y,y+h*.185,8);
 const d=Math.min(h*.147,b.w*.206);
 helmet(g,0,b.x+b.w*.14,y+h*.102,d);
 helmet(g,1,b.right-b.w*.14,y+h*.102,d);
 txt(g,Sim.rulestr(m.rule)+'　·　'+(m.hard?'巅峰':'标准'),360,y+h*.048,27,C.ice,'center',b.w*.49);
 txt(g,m.score[0]+' : '+m.score[1],360,y+h*.126,Math.min(86,h*.085),C.paper,'center',b.w*.5,true,true);
 stats(app,g,m,y+h*.2,h*.39);
 const a=app.band(y+h*.612,y+h*.8,11);
 title(g,'最近回合',a.x,y+h*.637,Math.min(31,h*.03));
 const events=m.history.slice(-3).reverse();
 if(!events.length)txt(g,'等待首个回合',a.x,y+h*.724,27,C.dim,'left');
 events.forEach((e,i)=>{
    const cy=y+h*(.689+.045*i),who=e.score?e.off:e.def;
    txt(g,'第 '+e.turn+' 回合',a.x,cy,25,C.dim,'left',a.w*.25);
    txt(g,(who?'詹姆斯':'你')+' · '+Sim.headline(e),360,cy,26,who?C.hot:C.ice,'center',a.w*.49);
    txt(g,e.after.join(' : '),a.right,cy,27,C.paper,'right',a.w*.21,false,true);
 });
 const bb=app.band(y+h*.81,y+h*.88,12);
 txt(g,quit?'本场进度将清除，不计入战绩。':restore?'继续上次的进度，或重新选赛制。':'已完成 '+m.turn+' 回合　·　'+(m.keep?'进球续攻':'轮流进攻'),360,y+h*.848,26,quit?C.hot:C.dim,'center',bb.w);
 twin(app,g,y+h*.89,h*.101,[quit?'abandon':'quit',quit?'确认结束':restore?'新开一场':'结束比赛'],[restore||!v?'load':'continue','继续比赛']);
}
export function records(app,g){
 const u=app.user;
 const y=header(app,g,'我的战绩','back','audio',u.sound?'sound':'mute'),h=app.layout.bottom-y;
 progress(app,g,y+h*.025,h*.09);
 const b=app.band(y+h*.123,y+h*.27,10);
 const values=[u.games,u.wins,u.games?Math.round(100*u.wins/u.games)+'%':'—',u.record];
 ['总场次','胜场','胜率','最长连胜'].forEach((label,i)=>{
   const x=b.x+b.w*(i+.5)/4;
   txt(g,values[i],x,y+h*.166,Math.min(58,h*.056),i%2?C.gold:C.paper,'center',b.w*.21,true,true);
   txt(g,label,x,y+h*.232,24,C.dim,'center',b.w*.223);
 });
 title(g,'最近比赛',b.x,y+h*.31,Math.min(37,h*.031));
 if(!u.history.length){
   icon(g,'cup',360,y+h*.517,97,C.gold);
   txt(g,'打完第一场，就能在这里看战绩',360,y+h*.632,29,C.dim,'center',b.w);
 }else u.history.slice().reverse().forEach((a,i)=>{
   const rh=h*.052,r=y+h*.367+rh*i,d=app.band(r,r+rh,7),win=a.a>a.b;
   box(g,d.x,r,d.w,rh-3,i%2?'#11294e':'#1b3861');
   txt(g,win?'胜':'负',d.x+d.w*.071,r+rh*.49,29,win?C.gold:C.hot,'center',d.w*.094,true);
   txt(g,Sim.rulestr(a.rule),d.x+d.w*.31,r+rh*.49,26,C.paper,'center',d.w*.252);
   txt(g,a.hard?'巅峰':'标准',d.x+d.w*.58,r+rh*.49,24,C.dim);
   txt(g,a.a+' : '+a.b,d.right-d.w*.074,r+rh*.49,29,C.paper,'right',d.w*.276,true,true);
 });
}
const tips=[
 ['ball','选赛制','抢球每进一球算一球。抢 21 分时，','中近投计 2 分，外线投篮计 3 分。'],
 ['plus','分配能力','点加减号分配能力，达到 8 解锁特长。','橙线代表对手。点对手头像切换难度。'],
 ['defend','你先防守','观察对手重心，猜是突破、跳投或背打。','猜对招式会降低对手的命中率。'],
 ['drive','换你进攻','对手退得深时试试跳投，贴近时可突破。','反复用同一招，容易被识破。'],
 ['auto','手动或自动','自动模式会在倒计时结束时选择战术。','点左下角切换手动，右下角可变速或暂停。'],
 ['cup','成长与回放','每打完 4 回合可临时加点，最多 3 次。','完赛赚经验，升级有机会获得更多开局点数。']
];
export function help(app,g){
 const y=header(app,g,'单挑指南','back','audio',app.user.sound?'sound':'mute'),h=app.layout.bottom-y;
 const rh=h*.145;
 for(const [i,[key,head,l1,l2]] of tips.entries()){
    const t=y+rh*i+h*.012,b=app.band(t,t+rh,8);
    const x=b.x+Math.min(72,b.w*.126),w=b.right-x;
    icon(g,key,b.x+Math.min(28,b.w*.058),t+rh*.228,40,C.gold);
    txt(g,head,x,t+rh*.228,Math.min(33,rh*.222),C.ice,'left',w,true);
    txt(g,l1,x,t+rh*.514,Math.min(26,rh*.182),C.paper,'left',w);
    txt(g,l2,x,t+rh*.755,Math.min(26,rh*.182),C.paper,'left',w);
    box(g,b.x,t+rh-1,b.w,1,C.edge);
 }
 const t=y+h*.895,b=app.band(t,y+h,6);
 action(app,g,'back',0,'知道了',b.x,t,b.w,h*.095,true);
}
