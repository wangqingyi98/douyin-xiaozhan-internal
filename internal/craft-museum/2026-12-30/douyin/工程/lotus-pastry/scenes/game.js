export function createGame(api){
 const {ctx:c,images:I,W,H,box:B,text:T,disc:D,sfx:fx,buzz}=api;
 const P=Math.PI,A=P*2,{sin,cos,hypot,abs,min,max,sqrt,round,floor,pow,atan2,exp}=Math;
 const clamp=(n,a=0,b=1)=>max(a,min(b,n)),lerp=(a,b,t)=>a+(b-a)*t;
 function grad(g,st){st.forEach((s,i)=>typeof s==='string'?g.addColorStop(i/(st.length-1),s):g.addColorStop(s[0],s[1]));return g}
 const linear=(x,y,u,v,...st)=>grad(c.createLinearGradient(x,y,u,v),st);
 const radial=(x,y,r,...st)=>grad(c.createRadialGradient(x,y,0,x,y,r),st);
 function line(a,color,w=2){c.beginPath();for(let j=0;j<a.length;j++){let [x,y]=a[j];if(j)c.lineTo(x,y);else c.moveTo(x,y)}c.strokeStyle=color;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()}
 function oval(x,y,w,h,fill,stroke,l=1){if(w<=0||h<=0)return;c.save();c.translate(x,y);c.scale(1,h/w);D(0,0,w,fill,stroke,l);c.restore()}
 function shadow(x,y,w,h,opacity=.4){if(w<=0||h<=0)return;c.save();c.translate(x,y);c.scale(1,h/w);D(0,0,w,radial(0,0,w,'rgba(20,9,6,'+opacity+')',[.63,'rgba(32,19,8,'+opacity*.67+')'],'rgba(30,14,6,0)'));c.restore()}
 function img(im,x,y,w,h=w,a=0){if(!im)return;c.save();c.translate(x,y);if(a)c.rotate(a);c.drawImage(im,-w/2,-h/2,w,h);c.restore()}
 function bg(){if(I.scene)c.drawImage(I.scene,0,0,W,H);else{c.fillStyle='#c49473';c.fillRect(0,0,W,H)}}
 function rng(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
 function flash(x,y,r,color='#ffffff'){c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y-.08*r,x,y-r*1.35);c.quadraticCurveTo(x,y-.08*r,x+r,y);c.quadraticCurveTo(x,y+.08*r,x,y+r*1.35);c.quadraticCurveTo(x,y+.08*r,x-r,y);c.fillStyle=color;c.fill()}
 function arrow(x,y,a,s=1,color='#fff9d1'){c.save();c.translate(x,y);c.scale(s,s);c.rotate(a);for(let i=0;i<2;i++){let u=i*12;line([[u-6,-8],[u+2,0],[u-6,8]],'#171a2470',6);line([[u-6,-9],[u+2,-1],[u-6,7]],color,3.4)}c.restore()}
 const ink='#321f18',gold='#ffe1a2',paper='#fff9dc';
 const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),smoo=t=>t*t*(3-2*t),dist=(p,q)=>hypot(p[0]-q[0],p[1]-q[1]);
 function tint(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function edge(top,small,low){
  tint(0,56,W,128,linear(0,56,0,184,'#170d09c7','#22120e91','#190d0800'));tint(0,637,W,123,linear(0,637,0,760,'#26120c00','#160b09d1','#180909ec'));
  T(top,210,89,20,paper,760,376);T(small,210,122,14.5,gold,650,376);
  if(low)T(low,210,713,16.5,paper,620,378)
 }
 function chip(x,y,w,caption,on=false,h=50){
  B(x-w/2,y-h/2+3,w,h,13,'#21100a9e');
  B(x-w/2,y-h/2,w,h,13,on?linear(x,y-h/2,x,y+h/2,'#ffebbd','#eab265'):'#311c17ec',on?'#fff3cd':'#c69862',1.15);
  T(caption,x,y+.5,16,on?ink:paper,700,w-12)
 }
 function ring(x,y,r,t,color=gold){
  let a=r+3+sin(t*5)*2.3;D(x,y,a,'#fff1af1e','#29120f90',4);D(x,y,a,'#fff9ad15',color,2.2)
 }
 function ease(v,target,s,dt){return v+(target-v)*(1-exp(-s*dt))}
 function arc(x,y,r,a,b,color,w){c.beginPath();c.arc(x,y,r,a,b);c.lineCap='round';c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 function polygon(points,fill,border,w){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}}
const C=[210,352],flavors=['莲蓉','桂花','豆沙','芝麻','杏仁','椰蓉'];
let n,rank,k,phase,bevel,incisions,base,now,g,miss,info,say,petals,bubbles,hot,lo,hi,duration,elapsed,shape,blossom,warm,visible,flip,open,ending,lift,score,q,success,burn;
function reset(level){
 n=level;rank=floor((n-1)/6);q=rng(n*358);k=(n-1)%6;
 phase=rank>=2?'fold':'score';incisions=[];visible=rank>=2?0:1;base=(n-1)*.267-.5*P;
 now=miss=say=hot=blossom=warm=flip=open=elapsed=ending=burn=0;info='';success=false;g=null;
 petals=rank<2?3:3+((n+rank)%3);
 lo=.64+.12*q();hi=lo+.24-rank*.021;duration=3.25-rank*.21+.24*q();shape=n%4===0||n%5===0?3:2;
 bevel=times(petals,r=>base+P*r/petals+(q()-.5)*.075*rank);
 bubbles=times(144,i=>({a:q()*A,phase:q(),r:1.1+q()*4,v:.66+q()*.89,off:q()*.79}));
 lift=times(2*petals*3,i=>({delta:q()*.13,spin:q()*.15-.075,x:q()*.12-.06}));
}
function tip(){
 if(phase==='score'){let a=bevel[incisions.length];return [210+103*cos(a),352+103*sin(a)]}
 if(phase==='fold')return [210+(flip%2?104:-104),352+flip*26-49];
 return [210,623]
}
function goal(){
 if(phase==='score'){let p=tip();return [420-p[0],704-p[1]]}
 if(phase==='fold'){let a=tip();return [210+(flip%2?-52:52),a[1]]}
 return [210,623]
}
function fail(m){miss++;info=m;say=1.08;fx('bad',.43)}
function input(type,x,y,k){
 if(success||phase==='plate'||phase==='fail')return;
 let v=[x,y];
 if(type==='down'&&!g){
  const p=tip(),b=goal();if(dist(v,p)>(phase==='heat'?74:35)){
   say=.8;info=phase==='heat'?'按住下方的漏勺':'从亮圈那一端开始';return
  }
  g={k,x,y,p,b,f:0,err:0};say=0;
  if(phase==='heat'){fx('hiss',.82);hot=0;elapsed=0}
  else fx('tap',.55);
  return
 }
 if(!g||g.k!==k)return;
 if(type==='cancel'){g=null;if(phase==='heat'){elapsed=hot=0}return}
 const {p,b}=g;
 if(phase!=='heat'){
  let a=b[0]-p[0],d=b[1]-p[1],seg=clamp(((x-p[0])*a+(y-p[1])*d)/(a*a+d*d));
  g.f=seg;g.x=p[0]+seg*a;g.y=p[1]+seg*d;g.err=max(g.err,dist([g.x,g.y],v));
 }
 if(type==='up'){
  let f=g;g=null;
  if(phase==='heat'){
   if(hot>=lo&&hot<=hi){
    phase='plate';success=true;ending=0;fx('splash',.45);buzz();api.finish(miss===0?3:miss<4?2:1,flavors[(n-1)%6]+'荷花酥 · '+2*petals+' 瓣开口')
   }else{
    hot=elapsed=0;fail('花心还没打开，再等一小会儿')
   }
  }else if(f.f<.82||f.err>max(31,59-rank*4)){fail(phase==='fold'?'将外皮推到金色点，收住馅心':'刀线偏了，顺着白线划到底');return}
  else if(phase==='score'){
   incisions.push(bevel[incisions.length]);fx('zip',.81);buzz();
   if(incisions.length===petals){phase='heat';fx('bell',.56);hot=elapsed=0}
  }else if(phase==='fold'){
   flip++;fx('pop',.72);if(flip===2+((n+1)%3)){phase='score';visible=1}
  }
 }
}
function step(dt){
 now+=dt;say=max(0,say-dt);if(success)ending+=dt;
 if(phase==='heat'&&g){
  elapsed+=dt;
  let prev=hot;hot=clamp(elapsed/duration);if(hot>=lo&&prev<lo){fx('bell');buzz()}
  if(hot>=hi){g=null;hot=elapsed=0;burn=.8;fail('花瓣已经上色，听到铃声就提勺')}
 }
 burn=max(0,burn-dt);blossom=ease(blossom,success?1:hot,12,dt);warm=ease(warm,phase==='heat'?1:0,8,dt)
}
function pot(){
 const [x,y]=C;
 shadow(x,y+51,216,184,.83);
 for(let d of [-1,1])B(193+d*184,y-38,36,75,8,linear(x,y-38,x,y+37,'#26171a','#7b6658','#53433a','#1b1110'));
 D(x,y+8,191,'#34221d');D(x,y,191,linear(43,191,373,466,'#473831','#fff7d3','#322620','#a9a094','#f7dd9c','#251b17'),'#130d0d',2);
 D(x,y,184,radial(217,332,180,'#c07724','#d28e2e','#24100a'),'#160907',2);
 D(x,y,170,radial(176,303,216,'#ffd456','#dfa036','#9b460c','#48230e'),'#ffe35b99',1.4);
 for(let j=0;j<16;j++){
  let a=j*2.74+now*.124,r=168-j*.8;arc(x,y,r,a,a+.1+sin(a)*.27,j%4?'#ffffdc52':'#fbf3c08e',1.3)
 }
 let active=phase==='heat'&&g;
 for(let o of bubbles){
  let a=o.a+now*.12,t=(now*o.v+o.phase)%1;
  let r=81+blossom*42+(158-80-blossom*40)*(t*.74+o.off*.28),z=(.44+.56*sin(t*P))*o.r*(active?1.23:.66);
  let u=x+cos(a)*r,v=y+sin(a)*r;
  D(u,v,z,'#fffac42d','#6f34076a',.86);arc(u,v,z,-2.81,-1.2,'#ffffc3bc',1.26)
 }
}
function plate(){
 const [x,y]=C;
 shadow(x,y+28,223,194,.62);
 D(x,y,190,linear(75,180,320,489,'#7f8882','#e7f6ea','#fff9ec','#aebfb6','#728e88'),'#e0c37a',1.6);
 D(x,y,181,null,'#3f7d81',3);D(x,y,176,null,'#e2b76b',1.2);
 D(x,y,157,radial(213,395,186,'#fff9ee','#fffbee','#cad9cc','#698d8b','#fdfef6'));
 for(let i=0;i<36;i++){let a=i*A/36,u=x+166*cos(a),v=y+166*sin(a);c.save();c.translate(u,v);c.rotate(a);oval(0,0,3.1,6.1,'#34666e');c.restore()}
}
function petal(a,d,layer,j){
 let f=lift[j],b=clamp((d-layer*.069-f.delta)*1.26),bend=smoo(b);
 let length=(80+58*bend)*(1-.157*layer),width=(20+25*bend)*(3.7/petals)**.57*(1-.11*layer);
 c.save();c.translate(...C);c.rotate(a+f.spin*bend);c.scale(1+f.x,1);
 c.beginPath();c.moveTo(15,0);c.bezierCurveTo(length*.38,-width,length*.78,-width*1.22,length,-3*bend);
 c.bezierCurveTo(length*.87,width,length*.32,width,15,0);
 let pink=shape===2;
 c.fillStyle=linear(16,-width,length,width,'#8e471d',pink?'#d47064':'#e69432',pink?'#ffd2c2':'#f9df9a',pink?'#fff4d6':'#fff0c3',pink?'#e8907a':'#c47b21');c.fill();c.strokeStyle='#8c412c69';c.lineWidth=1.3;c.stroke();
 for(let i=0;i<8;i++){
  let w=width*(.61+i*.054);
  c.beginPath();c.moveTo(17,1);c.quadraticCurveTo(length*.63,-2*w,length-i*.96,-2);c.strokeStyle=i%2?'#fff3d3c7':'#bd6a5054';c.lineWidth=1;c.stroke()
 }
 c.restore()
}
function pastry(){
 let [x,y]=C,d=success?min(1,blossom+.1):blossom;
 shadow(x+3,y+17,148+d*31,143+d*31,.69);
 if(phase==='fold'){
  D(x,y,126,radial(183,305,172,'#ffe6db','#f4acbc','#b35c55'),'#fff4d3',2);
  D(x,y,64,radial(190,332,79,'#ffd17d','#d17218','#8f3414'));
  const l=2+((n+1)%3);for(let i=0;i<l;i++){
   let f=i<flip?1:i===flip&&g?g.f:0,u=i%2?-1:1;
   oval(x-106*u+u*85*f,y+(i-(l-1)/2)*22,24+48*f,63+6*f,linear(110,y-60,324,y+70,'#fff4e4','#f7bbbe','#c16d5b'),'#fffadc',1.2)
  }
  return
 }
 if(phase==='score'){
  img(I.puff0,x,y,355);
  for(let i=0;i<incisions.length;i++){
   let a=incisions[i],u=124*cos(a),v=124*sin(a);
   for(let [w,col] of [[9,'#fce0d8'],[5.3,'#c27862'],[2.7,'#702b24']])line([[x-u,y-v],[x+u,y+v]],col,w);
  }
  if(g)line([g.p,[g.x,g.y]],'#874033',5.2)
 }else if(d<.13)img(I.puff1,x,y,309);
 else{
  for(let j=0;j<3;j++)for(let i=0;i<2*petals;i++)petal(base+P*(i+.5+.5*j)/petals,d,j,i+2*petals*j);
  D(x,y,35+d*10,radial(x-9,y-11,54,'#ffeb90','#f6be3f','#a65612'),'#edbb52',1);
  if(d>.36||success){
   c.save();c.globalAlpha=success?1:clamp((d-.36)/.35);
   img(I['puff'+shape],x,y,304,304,base+P*.5);c.restore()
  }
 }
}
function draw(){
 bg();tint(0,0,W,H,'#31100927');
 if(phase==='heat')pot();else plate();
 if(success||phase==='heat'){
  c.save();c.translate(0,success?sin(ending*P*1.17)*-8:sin(now*3)*1.6);pastry();
  if(burn>0)D(...C,149,radial(210,352,149,'#5b150326','#85220567','#cb520000'));
  if(g&&phase==='heat'){
   for(let o of bubbles.slice(0,46)){
    let a=o.a+now*.16,f=(now*1.36*o.v+o.off)%1,r=103+blossom*36+sin(a*petals)*10+f*14;
    let x=210+cos(a)*r,y=352+sin(a)*r-f*11,s=(1.15+o.r)*sin(P*f);
    if(s>.1){D(x,y,s,'#fff2c05a','#d485249e',.74);arc(x,y,s*.84,-2.86,-.78,'#fffbdfd9',1.35)}
   }
  }
  c.restore()
 }else pastry();
 const label=phase==='fold'?'往里推酥皮，包住馅心':phase==='score'?'沿亮线划一刀，切开酥层':success?'一盏荷花，层层起酥':!g?'按住漏勺，等酥皮开花':hot>=lo?'现在松手，提勺出锅':'按住别松，花瓣正在展开';
 let subtitle=flavors[k]+'馅　·　'+(phase==='fold'?'包酥 '+flip+' / '+(2+((n+1)%3)):phase==='score'?'切口 '+incisions.length+' / '+petals:success?'荷花酥出锅':'起酥 '+round(hot*100)+'%');
 edge(label,subtitle,say?info:phase==='heat'?'指针进金色区、有铃声时立刻松手':phase==='score'?'从亮圈划到小金点，尽量走直线':phase==='fold'?'把两侧的酥皮向里收':'一口一瓣，趁热看层次');
 if(phase==='heat'){
  B(58,560,304,13,6,'#261509','#ffdc7a');B(58+304*lo,561,304*(hi-lo),11,5,'#ffc34e');D(58+304*hot,566,9,hot>=lo?'#8cf1bc':paper,ink,2);
  chip(210,625,221,!g?'按住漏勺':hot>=lo?'松手捞起':'等一等',true,61)
 }else if(!success){
  let p=tip(),b=goal();c.setLineDash([6,6]);line([p,b],'#5a2227b3',5);line([p,b],paper,2);c.setLineDash([]);
  ring(...p,14,now);D(...b,7,'#ecbe5c','#67270c',2);
  arrow((p[0]+b[0])/2,(p[1]+b[1])/2,atan2(b[1]-p[1],b[0]-p[0]),.74);
  if(phase==='score'){
   c.save();c.translate(g?g.x:210,g?g.y:619);c.rotate(g?-.51:0);
   polygon(g?[[0,0],[53,-20],[89,-17],[89,-1]]:[[-121,-14],[7,-15],[7,15],[-100,11]],linear(0,-18,0,14,'#88847d','#fbf5dd','#a39d96','#fffdf2'),'#553626',1);
   B(g?85:5,-15,g?60:108,21,5,linear(0,-14,0,6,'#733515','#db8a4d','#341907'));c.restore()
  }
 }else chip(210,618,218,shape===2?'胭脂荷花酥':'金莲荷花酥',true)
}
return {input,reset,step,draw,isActive:()=>!!g||incisions.length>0||flip>0,inspect:()=>({n,phase,petals,flip,level:n,held:!!g,miss,tip:tip(),goal:goal(),scored:incisions.length,lo,hi,duration,hot,success})}
}