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
const glyphs=[["人","51-54-38-19","54-78-99"],["十","15-95","51-59"],["二","23-83","18-98"],["川","21-26-19","51-58","81-89"],["上","51-59","54-84","19-99"],["下","11-91","51-59","54-86"],["口","22-28","22-82-88","28-88"],["山","51-59","24-29-89","84-89"],["工","22-82","52-58","18-98"],["土","24-84","51-59","19-99"],["大","14-94","51-54-37-19","54-77-99"],["小","51-59-48","34-16","74-96"],["日","21-29","21-81-89","25-85","29-89"],["中","23-27","23-83-87","27-87","51-59"],["井","13-93","16-96","31-36-29","71-79"],["王","21-81","25-85","51-59","19-99"],["木","14-94","51-59","54-37-18","54-77-98"],["水","14-34-26-18","51-59-48","54-77-99","83-65"],["月","31-36-19","31-81-89-79","34-84","36-86"],["云","21-81","14-94","44-28-88","76-99"],["天","21-81","14-94","51-54-37-19","54-77-99"],["文","51-52","13-93","33-45-67-99","73-65-47-19"],["心","24-16","43-47-58-88-97","51-63","84-96"],["火","23-34","83-74","51-55-37-19","55-77-99"],["白","41-33","23-29","23-83-89","26-86","29-89"],["田","22-29","22-82-89","25-85","52-59","29-89"],["目","31-39","31-71-79","34-74","36-76","39-79"],["生","31-14","23-83","26-86","51-59","19-99"],["玉","21-81","25-85","51-59","76-87","19-99"],["本","13-93","51-59","53-36-18","53-76-98","37-77"],["石","11-91","41-35-17","35-39","35-85-89","39-89"],["百","11-91","51-43","23-29","23-83-89","26-86","29-89"],["平","11-91","23-34","83-74","51-59","16-96"],["吉","12-92","51-55","25-85","27-29","27-87-89","29-89"],["米","22-33","82-73","15-95","51-59","55-37-19","55-77-99"],["安","51-52","23-24","23-83-84","44-37-79","16-96","76-58-29"]];
let n,name,strokes,current,point,held,dust,inked,stage,t,miss,alerts,msg,style,heat,active,packed,life,pen,allow;
const mid=[210,350],imprint=[210,368],inkpot=[109,603],size=29;
function reset(level){
 n=level;let [key,...data]=glyphs[n-1];name=key;
 strokes=data.map(line=>line.split('-').map(id=>[210+(5-Number(id[0]))*size,350+(Number(id[1])-5)*size]));
 current=point=t=miss=alerts=heat=life=0;held=pen=null;dust=[];stage='carve';inked=false;active=false;packed=false;style=(n-1)%4;allow=33-floor((n-1)/6)*2.5
}
function saw(a,b,p){
 let x=b[0]-a[0],y=b[1]-a[1],time=clamp(((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y));
 return [a[0]+x*time,a[1]+y*time]
}
function wrong(s){msg=s;miss++;alerts=1;fx('bad',.42)}
function chips(p){
 let q=rng(n*3+current*235+round(t*189));
 for(let i=0;i<4;i++)dust.push({x:p[0],y:p[1],dx:q()*82-41,dy:-30-q()*50,age:q()*.19,s:1+q()*2.1})
}
function step(dt){
 t+=dt;alerts=max(0,alerts-dt);life+=dt;
 dust=dust.filter(d=>{d.age+=dt;d.dy+=280*dt;d.x+=d.dx*dt;d.y+=dt*d.dy;return d.age<.81});
 if(held&&stage==='print')heat=clamp(heat+dt/(.48+n*.009),0,1.08)
}
function input(type,x,y,k){
 if(packed)return;
 let p=[x,y],path=strokes[current];
 if(type==='down'&&!held){
  active=true;alerts=0;
  if(stage==='carve'){
   if(dist(p,path[point])>32){alerts=.9;msg='从发亮的刀口起笔';return}
   held={k,p:path[point].slice()};pen=path[point].slice();fx('tap',.48)
  }else if(stage==='ink'){
   if(dist(p,inkpot)>73){msg='先在左下角印泥上按一下';alerts=.8;return}
   inked=true;stage='print';life=0;fx('drop');buzz()
  }else if(stage==='print'){
   if(dist(p,imprint)>132){msg='按住纸中央的印框';alerts=.8;return}
   held={k,p};heat=0;fx('tap')
  }
  return
 }
 if(!held||held.k!==k)return;
 if(type==='cancel'){held=pen=null;heat=0;return}
 if(stage==='carve'){
  let a=path[point],b=path[point+1],z=saw(a,b,p),remain=dist(p,b),length=dist(a,b);
  if(dist(z,p)>allow*1.14&&remain>allow){
   held=pen=null;wrong('刀尖离开印稿，回到亮点再刻');return
  }
  if(dist(z,held.p)>8){chips(z);held.p=z;fx('tick',.12)}
  pen=z;
  let radius=min(allow*.66,length*.31);
  if(remain<radius){
   point++;pen=b.slice();fx('hit',.43);chips(b);buzz();
   if(point===path.length-1){
    point=0;current++;held=pen=null;
    if(current===strokes.length){stage='ink';fx('bell',.63);life=0}
    return
   }
  }
  if(type==='up'){held=pen=null}
 }else if(stage==='print'&&type==='up'){
  held=null;
  if(heat<.64){heat=0;wrong('印泥还没着实，等金圈亮起');return}
  packed=true;stage='reveal';life=0;fx('stamp');buzz();api.finish(miss<1?3:miss<=3?2:1,'白文印「'+name+'」 · '+strokes.length+' 笔')
 }
}
function knife(x,y,a){
 c.save();c.translate(x,y);c.rotate(a);
 polygon([[1,0],[-42,12],[-49,-7],[-3,-8]],linear(-28,7,-28,-8,'#423725','#fff6d9','#adaba0','#fff6cc','#716b63'),'#50392b',.7);
 B(-125,-10,91,21,5,linear(-73,-11,-73,11,'#421811','#a64e32','#e09e69','#6e251b','#331412'),'#44150e',1);
 for(let k=0;k<7;k++)B(-40-k*3.8,-10.5,3.5,22,1.7,linear(-53,-11,-53,11,'#903e11','#f1bb6b','#fff8cf','#a9652f','#412111'));
 c.restore()
}
function mark(points,width=14){
 if(points.length<2)return;
 line(points.map(([x,y])=>[x,y+2.2]),'#fff4c6',width+2.4);
 line(points,style===1?'#1c3f34':'#61260d',width+1);
 line(points.map(([x,y])=>[x+1.5,y]),style===1?'#648670':'#a8612a',width-3.1);
 line(points.map(([x,y])=>[x+2.6,y]),'#ffe5a078',width*.33)
}
function drawStone(){
 shadow(208,427,216,193,.78);B(52,221,316,304,20,linear(57,217,315,520,'#c28d56','#5f361c','#a17344'),'#401e10',1.1);
 img(I['jade'+style],210,350,371);
 B(70,210,280,280,5,null,'#fff0a681',1.2);B(72,212,276,276,5,null,'#7e412c62',1);
 for(let i=0;i<strokes.length;i++){
  let a=strokes[i];
  if(i<current)mark(a);
  else{
    line(a,'#5c190d42',14);line(a,'#921f1a9c',1.65)
  }
 }
 if(stage==='carve'){
   let q=strokes[current],p=q[point],v=q[point+1];
   if(point||pen)mark([...q.slice(0,point+1),...(pen?[pen]:[])]);
   c.setLineDash([4,5]);line(q.slice(point),'#501a13',3.7);c.setLineDash([]);
   let a=atan2(v[1]-p[1],v[0]-p[0]);if(dist(p,v)>45)arrow((p[0]+v[0])/2-5*cos(a),(p[1]+v[1])/2-5*sin(a),a,.7);
   D(...v,7,'#6d1d12','#fffad7',2);D(...v,2,paper);
   let hand=pen??p;knife(...hand,hand[0]<203?-2.35:-.75);ring(...hand,13,t);D(...hand,4,'#fff3ad','#4e1c13',1);
 }
 for(let z of dust){c.save();c.globalAlpha=clamp(1-z.age);polygon([[z.x,z.y],[z.x+z.s,z.y-z.s],[z.x+z.s*2,z.y+z.s*.75]],paper,'#9b6b36',.5);c.restore()}
}
function stamp(){
 const q=rng(17+n);
 shadow(214,442,216,229,.67);
 B(37,171,346,398,5,linear(39,180,390,547,'#faefd2','#fff5da','#edd5a4'));
 for(let i=0;i<421;i++){let x=q()*326+42,y=q()*388+178;line([[x,y],[x+q()*8,y+q()*2]],'#7a401217',.9)}
 let [x,y]=imprint;
 B(x-136,y-136,272,272,5,null,'#8c462094',1.8);
 if(!packed){
  c.setLineDash([4,4]);line([[x-130,y],[x+130,y]],'#aa483783',1.1);line([[x,y-130],[x,y+130]],'#aa483783',1.1);c.setLineDash([]);
  let pressed=min(1,heat);
  if(held){let side=100-24*pressed;shadow(x+8,y+16,148,109,.51);
   B(x-side,y-side,2*side,2*side,14,linear(144,290,240,436,'#ab5125','#fdc36e','#7f361c'),'#502312');
   img(I['jade'+style],x,y-5,side*2.26)
  }else T('按住',x,y,21,'#913422',800);
  arc(x,y,112,-P/2,P*1.5,'#80311544',7);arc(x,y,112,-P/2,-P/2+max(.001,pressed*A),heat>=.64?'#25947d':'#bc5023',7)
 }else{
  c.save();c.translate(x,y);c.rotate(.011*sin(n*13));let base='#b62919';B(-127,-127,254,254,5,linear(-127,-114,119,128,'#ae2819','#ca3322','#a52015'));
  B(-122,-122,244,244,5,null,'#ffeaca',3);
  for(let j=0;j<760;j++){let x=q()*253-126,y=q()*253-126;D(x,y,.32+q()*1.6,'#fff6d83c')}
  for(let p of strokes)line(p.map(([x,y])=>[(210-x)*.84,(y-350)*.84]),'#fff0ce',13);
  c.restore();T('白文 · '+name,x,535,17,'#782415')
 }
}
function draw(){
 bg();tint(0,0,W,H,'#2a110722');
 const title=stage==='carve'?'从亮点顺着印稿刻到朱点':stage==='ink'?'轻点左下角，蘸上印泥':packed?'揭印见字':heat>=.64?'印泥着实，松手揭印':'按住纸心，等圆环变绿';
 edge(title,'白文「'+name+'」　·　'+(stage==='carve'?'反刻 '+(current+1)+' / '+strokes.length:packed?'印成':inked?'正印':'上色'),alerts>0?msg:stage==='carve'?'转弯时可松手，从亮点接着刻':stage==='ink'?'在印泥上蘸匀再落纸':packed?'石上反刻，纸上正读':'一次按稳，别急着提起');
 if(!inked)drawStone();else stamp();
 if(!inked){
  shadow(112,628,72,46);img(I.red,...inkpot,129);
  if(stage==='ink')ring(...inkpot,52,t);
  else{c.save();c.globalAlpha=.55;D(...inkpot,52,'#260e0844');c.restore()}
  B(225,562,132,82,5,'#fcf0ce','#c69f72',1);
  T('印稿',263,603,15,'#7a4027',650);
  B(290,578,50,50,3,'#b63322');for(let p of strokes)line(p.map(([x,y])=>[315+(210-x)*.17,603+(y-350)*.17]),'#ffefcf',2.8)
 }else if(!packed){chip(210,620,183,heat>=.64?'松手揭印':'钤印',true)}
}
return {reset,input,step,draw,isActive:()=>active,inspect:()=>({n,name,current,point,paths:strokes.map(r=>r.map(v=>v.slice())),stage,packed,inked,held:!!held,heat,miss})}
}