import {C,txt,box,fill,panel,action,title,zone,icon,header,gradient} from './ui.js';
import {Sim} from './engine.js';
import {Players} from './players.js';
import {statIcon,effects,special} from './copy.js';
export const base=()=>[4,4,4,4,4];
export function prep(app){
 const s=app.session;
 s.page='setup';s.points=app.user.last?.slice()||base();s.selected=false;
 s.game=null;app.sfx.ambience(false);
}
export const remaining=app=>Sim.bank(app.user.xp)+20-Sim.sum(app.session.points);
export function helmet(g,k,x,y,d){
 g.save();g.translate(x+(k?-1:1)*.03*d,y+.03*d);
 g.scale((k?-1:1)*d/66,d/66);
 Players.helmet(g,Players.palette[k],k,-.08,false,.23,0);g.restore();
}
export function versus(g,k,x,y,w,h){
 const l=k?x+w:x,sign=k?-1:1;
 const q=(a,t)=>[l+sign*a,y+t];
 const c=k?'#e64814':'#1468ed',shade=k?'#7c241b':'#0b2c73';
 fill(g,[...q(0,0),...q(w,0),...q(w-.138*w,h),...q(0,h)],gradient(g,l,y,l+sign*w,y+h,c,shade));
 for(let d=8;d<w-h*.4;d+=20)fill(g,[...q(d,0),...q(d+7,0),...q(d+7+h*.27,h),...q(d+h*.27,h)],'#ffffff09');
}
export function setup(app,g){
 const {session:s,user:u}=app,a=s.points,boss=u.hard?Sim.peak:Sim.rival;
 const y=header(app,g,'球员加点','home','help'),h=app.layout.bottom-y;
 const t=remaining(app),total=Sim.bank(u.xp),k=Math.min(1.15,h/1110);
 const fy=y+h*.012,fh=h*.113;
 const arena=app.band(fy,fy+fh,7),fw=arena.w*.48;
 for(let i=0;i<2;i++){
   const X=i?arena.right-fw:arena.x;
   versus(g,i,X,fy,fw,fh);
   const head=Math.min(fw*.39,fh*.94);
   helmet(g,i,X+(i?.796:.205)*fw,fy+fh*.5,head);
   const pos=X+fw*(i?.33:.63);
   const type=i?(u.hard?'巅峰':'标准'):Sim.role(a);
   const f=Math.min(23,fw*.089);
   txt(g,type,pos-(i?9:0),fy+fh*.327,f,i?'#fff0b3':'#d6e9ff','center',fw*.405);
   if(i)icon(g,'switch',pos+f*1.1,fy+fh*.327,20,C.paper);
   txt(g,i?'詹姆斯':'你',pos,fy+fh*.665,Math.min(39,fh*.34),C.paper,'center',fw*.45,true);
   if(i)zone(app,'difficulty',0,X,fy,fw,fh);
 }
 txt(g,'VS',360,fy+fh*.53,Math.min(57,fh*.53),C.gold,'center',66,true,true,C.ink);
 const r1=y+h*.133,r2=y+h*.207,b1=app.band(r1,r2,8),mid=(r1+r2)/2;
 title(g,'剩余点数',b1.x,mid,Math.min(37,b1.w*.081),230);
 txt(g,t,b1.x+235,mid,47,C.gold,'center',75,true,true);
 icon(g,'reset',b1.right-85,mid,28,C.ice);
 txt(g,'重置',b1.right-4,mid,24,C.dim,'right');
 zone(app,'reset',0,b1.right-125,r1,125,r2-r1);
 const row=h*.091,st=app.band(r2,r2+row*5,6);
 for(let i=0;i<5;i++){
   const v=a[i],cy=r2+row*(i+.5),b=Math.min(row*.90,78,st.w*.149),dx=st.right-b*2;
   box(g,st.x,cy+row*.5-1,st.w,2,'#243c60');
   const size=Math.min(34,row*.37,st.w*.065);
   icon(g,statIcon[i],st.x+23,cy,Math.min(43,row*.51),C.ice);
   const tx=st.x+55,ty=cy-row*.142,bw=dx-76-tx;
   txt(g,Sim.names[i],tx,ty,size,C.paper,'left',size*2.15,true);
   txt(g,v>=8?special[i]:effects[i],tx+size*2.36,ty,Math.min(22,row*.255),v>=8?C.gold:'#bedaff','left',Math.max(55,bw-size*2.22));
   const by=cy+row*.14,T=bw/10,bh=Math.min(14,row*.15);
   for(let j=0;j<10;j++){
     const x=tx+j*T;
     fill(g,[x+4,by,x+T-1,by,x+T-5,by+bh,x,by+bh],j<v?(j<4?'#60c6ff':C.gold):'#223f67');
   }
   const mark=tx+boss[i]*T-2;
   fill(g,[mark,by-5,mark+5,by-5,mark,by+bh+5,mark-5,by+bh+5],C.hot);
   txt(g,v,dx-39,cy,Math.min(row*.52,46),v>4?C.gold:C.paper,'center',50,true,true);
   for(let plus=0;plus<=1;plus++){
      const id=plus?'plus':'minus',enabled=plus?!!t&&v<10:v>4;
      const X=dx+b*plus,tall=Math.min(row*.81,b*.95);
      const pressed=zone(app,id,i,X,cy-row*.5,b,row,enabled);
      g.globalAlpha=enabled?1:.36;
      fill(g,[X+11,cy-tall/2,X+b-3,cy-tall/2,X+b-11,cy+tall/2,X+3,cy+tall/2],
        gradient(g,X,cy-tall/2,X+b*.8,cy+tall/2,plus?'#228aff':'#2b4875',plus?'#0d45c3':'#152a4d'));
      icon(g,id,X+b*.5,cy+(pressed?4:0),tall*.61,pressed?C.gold:C.paper);
      g.globalAlpha=1;
   }
 }
 const legend=y+h*.692,vb=app.band(legend-21,legend+21,9);
 fill(g,[vb.x+4,legend-8,vb.x+21,legend-8,vb.x+17,legend+8,vb.x,legend+8],'#61c6ff');
 txt(g,'你的能力',vb.x+27,legend,21,C.dim,'left',88);
 box(g,vb.x+133,legend-11,5,22,C.hot);txt(g,'对手能力',vb.x+148,legend,21,C.dim,'left',88);
 txt(g,'Lv.'+Sim.lev(u.xp)+' · 共 '+total+' 点',vb.right,legend,21,C.paper,'right',vb.w-253);
 const py=y+h*.759,ph=h*.079,pb=app.band(py,py+ph,5);
 txt(g,'一键加点',pb.x+4,y+h*.735,Math.min(25,h*.024),C.paper,'left');
 const gap=12,w=(pb.w-2*gap)/3;
 for(let i=0;i<3;i++){
   const x=pb.x+i*(w+gap),chosen=Sim.fill(base(),total,i).every((n,j)=>n===a[j]);
   const pressed=zone(app,'preset',i,x,py,w,ph);
   panel(g,x+2,py+3,w-4,ph-8,chosen?'selected':false,pressed);
   const textColor=chosen?C.gold:C.paper;
   icon(g,['shot','power','defend'][i],x+w*.18,py+ph*.49,Math.min(32,w*.19),chosen?C.gold:C.ice);
   txt(g,Sim.preset[i].title,x+w*.61,py+ph*.49,Math.min(26,w*.157),textColor,'center',w*.63);
 }
 const ay=y+h*.851,ah=h*.088,ab=app.band(ay,ay+ah,4);
 action(app,g,'start',0,'上场单挑',ab.x,ay,ab.w,ah,true,'ball',Math.min(43,ah*.47));
 const sy=ay+ah,sh=app.layout.bottom-sy,sb=app.band(sy,sy+sh,7);
 txt(g,t?'未用点数自动补齐':Sim.rulestr(u.rule)+' · '+(u.keep?'进球续攻':'轮流进攻'),sb.x,sy+sh*.5,22,C.dim,'left',sb.w*.55);
 control(app,g,sb.right-Math.min(sb.w*.44,208),sy,Math.min(sb.w*.44,208),sh);
}
export function control(app,g,x,y,w,h){
 const a=app.user.auto,cy=y+h*.5;
 const pressed=zone(app,'control',0,x,y,w,h),col=pressed?C.gold:C.ice;
 icon(g,a?'auto':'hand',x+w*.12,cy,28,col);
 txt(g,a?'自动比赛':'手动战术',x+w*.52,cy,23,col,'center',w*.55);
 icon(g,'switch',x+w*.91,cy,24,col);
}
