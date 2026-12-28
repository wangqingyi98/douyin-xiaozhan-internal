(function(root){
'use strict';
const {clamp,peek}=BleepDesk,PI=Math.PI,TAU=PI*2,{sin,cos,abs}=Math;
const col={cream:'#fff6d9',gold:'#ffce64',rose:'#c32643',ink:'#320e20',cool:'#68fcd2',red:'#ff3851'};
function layout(H,dpr,t,b){
 const top=t+17,bottom=b+18,span=H-top-bottom,short=span<750;
 return {H,dpr,top,bottom,span,short,head:top+43,deck:top+Math.round(span*.604),live:top+Math.round(span*.535),unit:clamp(span/840,.73,1.14)}
}
function tile(w,h){const can=document.createElement('canvas');can.width=Math.round(w);can.height=Math.round(h);return can}
function ramp(g,colors){colors.forEach((x,j)=>g.addColorStop(j/(colors.length-1),x));return g}
function disk(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()}
function egg(c,x,y,w,h,color,rot=0){c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);c.fillStyle=color;c.fill()}
function glow(c,x,y,w,h,color){
 if(w<.05||h<.05)return;
 c.save();c.translate(x,y);c.scale(w,h);
 disk(c,0,0,1,ramp(c.createRadialGradient(0,0,0,0,0,1),[color,color.slice(0,7)+'00']));
 c.restore()
}
function ring(c,x,y,r,f,l,d,k){c.beginPath();c.arc(x,y,r,f,l);c.strokeStyle=k;c.lineWidth=d;c.stroke()}
function rect(c,x,y,w,h,r,fill,edge,d=1){
 const p=new Path2D();r=Math.min(r,h/2,w/2);
 p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();
 if(fill){c.fillStyle=fill;c.fill(p)}if(edge){c.lineWidth=d;c.strokeStyle=edge;c.stroke(p)}return p
}
function path(c,d,paint,edge=0){const p=typeof d==='string'?new Path2D(d):d;
 if(edge){c.lineWidth=edge;c.strokeStyle=paint;c.stroke(p)}
 else{c.fillStyle=paint;c.fill(p)}
}
function text(c,label,x,y,size,ink,bold=700,shadow){
 c.font=bold==='banner'?'400 '+size+'px Party,"Microsoft YaHei",sans-serif':bold+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
 c.textAlign='center';c.textBaseline='middle';
 if(shadow){c.strokeStyle=shadow[0];c.lineWidth=shadow[1];c.strokeText(label,x,y)}
 c.fillStyle=ink;c.fillText(label,x,y)
}
function sparkle(c,x,y,r,ink,a=0,five=false){
 c.save();c.translate(x,y);c.rotate(a);
 const p=new Path2D(),n=five?5:4;
 for(let i=0;i<2*n;i++){
  const q=PI*i/n-PI/2,rad=r*(i%2?(five?.54:.25):1);
  if(!i)p.moveTo(cos(q)*rad,sin(q)*rad);else p.lineTo(cos(q)*rad,sin(q)*rad)
 }
 p.closePath();if(five)path(c,p,'#b06b24',2);path(c,p,ink);c.restore()
}

function vgrad(c,y,h,colors){return ramp(c.createLinearGradient(0,y,0,y+h),colors)}
function big(c,str,y,size,st=1){
 const paint=vgrad(c,y-size*.54,size,st?['#fff7de','#ffffec','#ffd675','#ffa838']:['#fffbea','#ffe7a7','#ffd47f']);
 c.shadowColor='#53132388';c.shadowBlur=13;
 text(c,str,210,y+6,size,'#ac122b','banner',['#710b29',10]);
 c.shadowBlur=0;text(c,str,210,y+4,size,'#ae1927','banner',['#ae1927',7]);
 text(c,str,210,y-1,size,paint,'banner',['#fff0b2',1.6])
}
function mic(c,x,y,scale,off=false,color='#fff6d7'){
 c.save();c.translate(x,y);c.scale(scale,scale);
 rect(c,-6,-17,12,21,6,color);
 path(c,'M-11 -6V-2A11 11 0 0 0 11 -2V-6M0 9V16M-6 16H6',color,3);
 if(off){path(c,'M-15 -15L15 15','#9d0a2c',6.9);path(c,'M-15 -15L15 15',color,3.4)}
 c.restore()
}
function stand(c,x,y,r,t){
 c.save();c.translate(x,y);c.scale(r,r);c.rotate(-.146+sin(t*6)*.017);
 rect(c,-6,16,12,119,5,vgrad(c,12,73,['#280b11','#595160','#4d3d47']));
 rect(c,-8,34,16,8,3,'#e5a44a');
 rect(c,-21,-34,42,63,20,ramp(c.createLinearGradient(-22,0,22,0),['#683121','#ffca57','#ffeaa1','#ce752a','#934724','#ffa761']),'#54252b',1.4);
 for(let j=0;j<6;j++){
  const w=j===0?12:j<2?15:17;
  rect(c,-w,-27+7.8*j,w*2,4,2.45,'#54252b');
  rect(c,-w+4,-23+7.8*j,w*2-9,1.1,.55,'#fff1c2ab')
 }
 path(c,'M-27 -1V7Q-27 34 0 34T27 7V-1','#672231',7);
 path(c,'M-27 -1V7Q-27 34 0 34T27 7V-1','#ed9045',4.8);
 path(c,'M-27 -1V7Q-27 31 0 32T26 7V-1','#ffe39e',1.4);
 for(const d of [-1,1]){
  disk(c,d*24,-4,5,'#7e2730');disk(c,d*24,-4,3.65,'#ffdf81')
 }
 c.restore()
}
function back(pics,G){
 const w=420,H=G.H,d=G.dpr;
 const bg=tile(w*d,H*d),c=bg.getContext('2d',{alpha:false});c.scale(d,d);
 let h=Math.max(H*.87,630),b=h*2/3;
 c.fillStyle='#771931';c.fillRect(0,0,w,H);
 c.drawImage(pics.stage,0,0,w,h);
 c.fillStyle=vgrad(c,0,172,['#420518a8','#630d1629','#67122400']);c.fillRect(0,0,w,172);
 return bg
}
// Illustrated portraits only provide the unvoiced pose. Visemes are drawn at
// the measured 40 Hz speech envelope, independently for the two tracks.
const face=[
 [0,511,145,925,257,544],[513,512,144,925,772,551],[1034,502,195,925,1293,596]
];
function doll(c,atlas,i,x,y,h,t,vis=0,turn=0,level=0){
 const [sx,sw,sy,bottom,mx,my]=face[i],sh=bottom-sy;
 const a=h/sh,bob=sin(t*2.9+i*2)*.009+vis*.014;
 c.save();c.translate(x,y+2);c.rotate(turn+sin(t*2+i)*.016+sin(t*10)*vis*.018);
 c.scale(a,a*(1+bob));c.translate(-mx,-bottom);
 c.drawImage(atlas,sx,sy,sw,sh,sx,sy,sw,sh);
 c.translate(mx,my);
 if(vis>.012){
  if(i===2){
   const y=vis*30;
   egg(c,0,-8,33,9+y*.58,'#ae481f');
   path(c,'M-37 -16Q0 15 37 -16Q25 '+(y+14)+' 0 '+(y+9)+'Q-25 '+(y+9)+' -37 -16','#d86522');
   path(c,'M-33 -18Q0 6 33 -18Q22 '+(y+4)+' 0 '+(y+3)+'Q-25 '+(y+6)+' -33 -18','#59232e');
   egg(c,0,-1+y*.7,13,5+vis*4,'#fa8c82')
  }else{
   c.scale(1+vis*.155,1);const o=7+vis*38;
   let p=new Path2D();
   p.moveTo(-31,-4);p.quadraticCurveTo(-2,13-16*vis,31,-4);
   p.bezierCurveTo(30,o*1.12,-16,o*1.46,-31,-4);p.closePath();
   path(c,p,'#863118',5);path(c,p,'#5c1c25');c.save();c.clip(p);
   egg(c,5,1+o,27,15*vis+7,'#ff7878');
   if(vis>.44)egg(c,-3,-3,30,8.4,'#fffbe6');c.restore()
  }
 }
 c.restore()
}
function heart(c,x,y,r,on){
 c.save();c.translate(x,y);c.scale(r/10,r/10);const d='M0 9Q-11 2 -10 -5Q-7 -13 0 -7Q8 -13 10 -5Q11 1 0 9Z';
 path(c,d,on?'#ffdc9e':'#f0d2b173',1.9);path(c,d,on?'#ff5460':'#763141');
 if(on)egg(c,-5.5,-4.8,1.3,2.3,'#fff7de',.5);c.restore()
}
function confetti(c,s,G,win){
 const t=s.time;
 for(let i=0;i<(win?50:17);i++){
  const x=212+Math.cos(i*19.6)*196+Math.cos(t*1.8+i)*15;
  const y=(i*49+(win?140:21)*t)%(G.deck+46)-24;
  if(!win&&x>65&&x<361)continue;
  const color=['#fff3bb','#ffc53e','#ff8991','#fff3ed','#ffe095'][i%5];
  if(i%3===0)sparkle(c,x,y,4.6+sin(3*t+i)*1.9,color,i+.4*t);
  else{c.save();c.translate(x,y);c.rotate(t*2+i*3);c.fillStyle=color;c.fillRect(-2,-5,4,10);c.restore()}
 }
}
function lineup(c,atlas,G,s,base,ready){
 const h0=base-G.head,H=h0*(ready?.655:.67),t=s.time;
 const rdy=s.phase==='ready';
 c.save();
 const guide=G.head+h0*(G.short?.193:.195);
 if(rdy&&s.level===1){
  c.save();c.translate(210,guide);c.rotate(-.067);c.translate(-210,0);
  big(c,'婚礼直播',-h0*.079,clamp(h0*.125,34,51),0);
  big(c,'消音师',h0*.063,clamp(h0*.208,58,80));
  sparkle(c,63,5,10,'#fff1a8',.26);sparkle(c,354,-13,9,'#ffeb85',.2);
  c.restore()
 }else{
  const win=s.phase==='win',head=rdy?s.L.name:win?(s.level===36?'完美收官':'完美救场'):'直播翻车';
  const sub=rdy?s.L.clue:win?'拦住 '+s.secrets+' 句口误  ·  最多连中 '+s.longest+' 句':s.fail;
  big(c,head,guide-h0*.066,Math.min(335/head.length,clamp(h0*.145,38,64)));
  let size=Math.min(16.5,353/sub.length);
  const w=Math.min(396,size*sub.length+28),y=guide+h0*.069;
  rect(c,(420-w)/2,y-16,w,32,16,'#4f0a22dc','#ffbf735e');
  text(c,sub,210,y+.5,size,'#fff5cd',800)
 }
 const a=H;
 glow(c,210,base-113,212,215,'#ffdc8d7b');
 doll(c,atlas,1,101,base+11,a*.873,t,0,-.155);
 doll(c,atlas,2,324,base+3,a*.783,t,0,.149);
 doll(c,atlas,0,210,base+27,a*1.035,t,s.phase==='win'?.54+.23*sin(t*6):.085*(1+sin(t*4)),-.018);
 stand(c,210,base-a*.153,clamp(G.unit*.96,.72,1),t);
 c.restore()
}
function concert(c,atlas,G,s,base,info){
 const {L,time:t,elapsed:e}=s;
 const H=base-G.head-70;
 const y=G.head+34;
 rect(c,20,y-19,380,41,20,'#43091bd9','#ffe3b458');
 disk(c,42,y+1,5+sin(t*6)*.8,'#ff3d46');
 text(c,'直播中',76,y+2,15,'#ffecd6',900);
 const x=345-(L.tries-1)*12.5;
 for(let i=0;i<L.tries;i++)heart(c,x+i*25,y+2,9.2,i<s.hearts);
 rect(c,119,y-3,154,8,4,'#fff9dd34');
 rect(c,119,y-3,Math.max(3,154*e/L.length),8,4,'#ffbf44');
 const ready=info[0]?.q||s.track.at(-1);
 if(L.duet){
  const h=Math.min(H,312);
  for(let i=0;i<2;i++){
   const inf=info[i],x=105+210*i;
   const body=inf&&inf.wait<.042;
   if(body)glow(c,x,base-h*.52,132,h*.72,inf.red?'#ffc0a8ae':'#fffbbb9f');
   doll(c,atlas,1+i,x,base+13,h*(i?.94:1),t,inf?.mouth||0,i?.054:-.054);
   stand(c,x+(i?-14:14),base-28,.72,t)
  }
 }else{
  const i=ready.actor,h=Math.min(H+7,373);
  const mode=info[0];
  const f=mode&&mode.wait>0?clamp((mode.wait-.25)/.33):0;
  const left=i===1?1:-1;
  if(L.chapter>=2)doll(c,atlas,3-i,210-left*147,base+16,h*.49,t,0,-left*.12);
  glow(c,210,base-h*.43,188,h*.69,'#ffeaa580');
  doll(c,atlas,i,210+(L.chapter>=2?left*24:0),base+16,h*(i===1?1:.963)*(1-.053*f),t,mode?.mouth||0,-left*.023);
  stand(c,210+(L.chapter>=2?left*21:0),base-38,.97,t);
  if(mode&&mode.wait<0&&mode.red&&!s.buttons[0]){
   c.save();c.translate(102,base-h*.76);c.rotate(-.19);
   text(c,'!',0,0,37,'#ffe96b',900,['#7a1938',5]);c.restore()
  }
 }
 for(let i=0;i<(L.duet?2:1);i++){
  const q=s.time-s.flashAt[i],msg=s.reaction[i];
  if(q>.64||!msg)continue;
  const x=L.duet?105+210*i:68,yy=base-26-q*56;
  c.save();c.globalAlpha=clamp(1-(q-.42)/.22);
  rect(c,x-39,yy-15,78,30,15,msg==='误消'||msg==='漏了'?'#9a1239':'#0e6d5c','#fff5c994');
  text(c,msg,x,yy+1,15,'#fff5d8');c.restore()
 }
}

function desk(c,s,G,base){
 const H=G.H-base;
 rect(c,-4,base,428,H+45,24,vgrad(c,base,H,['#c53946','#a72133','#65152c','#380e22']),'#501324',3);
 rect(c,-3,base+1,426,63,26,vgrad(c,base,33,['#fff7ba','#e39649','#8b2433','#ab2237']));
 rect(c,0,base+9,420,H+45,23,vgrad(c,base+5,H,['#7a1935','#561631','#341629','#240f23']),'#571329',2);
 rect(c,8,base+16,404,H+38,18,null,'#ffe6c237',1.2);
 for(const x of [21,399]){
  disk(c,x,base+29,5.2,'#240f21');disk(c,x,base+28,4.3,'#9f7061');
  c.save();c.translate(x,base+28);c.rotate(x>210?.5:-.35);rect(c,-3,-.83,6,1.73,.8,'#3e1928');c.restore()
 }
}
function meter(c,x,y,h,t,hot=0){
 rect(c,x-12,y,24,h,10,'#210f1e','#ffe0a848');
 const n=11,w=14,a=(h-15)/n;
 const lit=Math.floor((.56+.22*cos(t*7+x)+.14*sin(t*17+x)+hot*.13)*n);
 for(let i=0;i<n;i++){
  const color=i<7?'#56e2bf':i<9?'#ffcb5b':'#ff5365';
  rect(c,x-w*.5,y+h-8-(i+1)*a,w,Math.min(a*.66,9),2,i<lit?color:'#542937');
 }
}
function button(c,x,y,w,h,pushed,t,label,small=false){
 c.save();
 const rx=h*.45,oy=pushed?7:sin(t*4)*.5+1;
 rect(c,x-w*.5-4,y-h*.5-4,w+8,h+19,rx+5,'#220d1b','#c57b686b',1.5);
 rect(c,x-w*.5,y-h*.5+9,w,h,rx,vgrad(c,y-h/2,h,['#de4151','#9a1226','#720c23']),'#521122',2.1);
 c.translate(0,oy);
 const fill=pushed?['#ab1f37','#9a1230','#790a24']:['#ff8367','#fc3b41','#df1229'];
 rect(c,x-w*.5,y-h*.5,w,h,rx,vgrad(c,y-h*.5,h,fill),'#ffc967',2);
 rect(c,x-w*.5+4,y-h*.5+3,w-8,h-7,rx-3,null,'#ffeadc83',1.5);
 rect(c,x-w*.5+9,y-h*.5+5,w-18,h*.42,rx-6,vgrad(c,y-h*.5,h*.42,['#fff8dd30','#ff978500']));
 if(small){
  mic(c,x-w*.31,y-1,.65,pushed);text(c,label,x+w*.083,y+1,19,'#fff7e4',900,['#9b113349',3])
 }else{
  mic(c,x-w*.296,y-1,1.03,pushed||label==='按住消音');
  text(c,label,x+w*.083,y+1,27,'#fff8e7',900,['#a3243197',3])
 }
 c.restore()
}
function cue(c,s,G,info,lane,x,y,w,h){
 const small=s.L.duet,btn=s.buttons[lane];
 rect(c,x,y,w,h,15,'#240c1a','#854059',1.5);
 if(!info){text(c,'收麦',x+w*.5,y+h/2,21,'#ffcf7d');return}
 const {q,pending,wait,f,red}=info,flash=pending&&q.lock-s.elapsed<.65;
 const ink=red?'#ff8d85':'#71ffdb',back=red?'#68192e':'#164649';
 const top=wait>.02;
 const fill=red?'#ff5b66':'#57d6ad';
 const inset=5;
 rect(c,x+inset,y+inset,w-10,h-10,11,back,ink,wait<=0?1.8:.9);
 const name=q.actor===1?'阿姨':'鹦鹉';
 const title=pending?'将改词':red?(btn?'消音中':'按住消音'):(btn?'快松手':'放行');
 const font=small?14:15;
 const sub=top?wait.toFixed(1)+' 秒':f>.98?'完毕':'发言中';
 const cx=x+w/2,cy=y+h*.24;
 if(!small){
  const next=info.next,text2=next?'下一句  '+BleepLines[next][0]:'最后一句';
  text(c,text2,cx,y+h+14,15,next&&BleepBook.isRed(next)?'#ffada3':'#bfeee0');
 }
 const l0=small?x+29:x+48,r0=small?x+w-33:x+w-49;
 text(c,small?name:name+' 说',l0,cy,font,'#ffe9c7',700);
 text(c,title,cx+(small?-3:0),cy,small?14:18,flash?'#fff4ad':ink,800);
 text(c,sub,r0,cy,font,'#fff6ce');
 if(small){
  const next=info.next,edit=s.track.find(k=>k.lane===lane&&k.i>q.i);
  const subtitle=!next?'最后一句':!edit.flip?'待改  '+BleepLines[next][0]:'下句  '+BleepLines[next][0];
  const color=!next?'#ebd6ba':!edit.flip?'#e4b6ff':BleepBook.isRed(next)?'#ffaba5':'#a6f1dc';
  text(c,subtitle,cx,y+h+14,Math.min(14.4,(w-4)/subtitle.length),color)
 }
 const msg=info.text;
 const size=Math.min(small?24:32,(w-24)/msg.length,h*.31);
 c.save();
 const flip=q.prev?clamp(abs(s.elapsed-q.lock)*11.5,.1,1):1;
 c.translate(cx,y+h*.558);c.scale(1,flip);
 text(c,msg,0,0,size,'#fff9e6',900);
 c.restore();
 const xx=x+15,yy=y+h*.822;
 rect(c,xx,yy,w-30,6,3,'#151025a6');
 const v=top?1-clamp(wait/s.L.lead):1-f;
 rect(c,xx,yy,Math.max(3,(w-30)*v),6,3,top?'#ffd77f':fill);
 if(pending)rect(c,x+9,y+4,w-18,3,2,'#dfb8ff')
}
function booth(c,s,G,base,info){
 desk(c,s,G,base);
 const t=s.time,h=G.H-base-G.bottom;
 if(s.phase==='ready'){
   const by=base+h*.64;
  for(let side of [39,381])meter(c,side,base+.21*h,h*.56,t);
  const y=base+h*.14,H=.22*h;
  rect(c,65,y,290,H,15,'#180f20','#eb98587a',1.6);
  if(!s.L.duet){
   rect(c,72,y+7,135,H-14,9,'#61172c');
   rect(c,212,y+7,136,H-14,9,'#174343');
   text(c,'按住消音',140,y+H*.5+1,18,'#ff9994',900);text(c,'松手放行',280,y+H*.5+1,18,'#78ffe0',900);
  }else{
   text(c,'左麦  阿姨     |     右麦  鹦鹉',210,y+H*.5,18,'#eaffc6')
  }
  button(c,210,by,255,Math.min(h*.337,102),false,t,'开始直播');
  text(c,s.L.duet?'左右滑动，拦住红色那一路':'别让婚礼上的悄悄话播出去',210,base+h*.952,15,'#ffdbb1');
 }else if(s.phase==='play'){
  const live=s.L.duet;
  const cardH=Math.min(141,h*.362);
  const top=base+(G.short?30:36);
  const y=base+h*.721+(live?0:4),bh=Math.min(h*.242,90);
  for(let k=0;k<(live?2:1);k++){
   const x=live?112+196*k:210,w=live?185:364;
   const inf=info[k];
   cue(c,s,G,inf,k,x-w/2,top,w,cardH);
   const on=s.buttons[k];
   if(!live)for(let cx of [46,374])meter(c,cx,y-bh*.48,bh+9,t,on?1:0);
   if(on)glow(c,x,y,w*.63,bh*.91,'#f8415639');
   button(c,x,y,live?166:258,bh,on,t,on?'哔——':live?(k?'右麦消音':'左麦消音'):'按住消音',live)
  }
  text(c,(s.combo>=2?s.combo+' 连中  ·  ':'')+'已拦 '+s.secrets+' / '+s.L.red+' 句'+(live?'    只按红色那边':''),210,base+h*.938,16,'#ffe6c3');
 }else{
  const stars=s.phase==='win';
  const rate=stars?(s.damage?'婚礼顺利收官':'祝福都送到啦'):'拦住红句，也要留下绿句';
  if(h>260){
   const yy=base+50;
   text(c,rate,210,yy,19,'#ffe299');
   for(let j of [-1,1]){sparkle(c,210+147*j,yy,7,'#f9cd65',.05);sparkle(c,210+124*j,yy,4,'#ffe6af',.22)}
  }
 }
}
function create(pics){
 let cache,last;
 function render(c,s,G){
  if(last!==G){cache=back(pics,G);last=G}
  c.save();c.lineJoin='round';c.lineCap='round';
  c.drawImage(cache,0,0,420,G.H);
  const ready=s.phase==='ready',live=s.phase==='play',win=s.phase==='win';
  const base=live?G.live:G.deck;
  if(!live)confetti(c,s,G,win);
  const info=live?[peek(s,0),s.L.duet?peek(s,1):null]:[null,null];
  if(live)concert(c,pics.cast,G,s,base,info);else lineup(c,pics.cast,G,s,base,ready);
  booth(c,s,G,base,info);
  c.restore()
 }
 return {render}
}
root.WeddingStage={layout,create}
})(globalThis);
