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
const maps=[[[[[16,"#d48e2e"]],[[7,"#cd882a"],[16,"#d99430"]],[[4,"#ce8326"],[13,"#de962d"],[16,"#bd863b"]]],[[[16,"#c08738"]],[[5,"#bb7b2b"],[16,"#c28c3f"]],[[3,"#ab8134"],[12,"#d6892c"],[16,"#a0855a"]]],[[[16,"#b76834"]],[[7,"#bf400e"],[16,"#af8752"]],[[3,"#c67324"],[12,"#b85628"],[16,"#a78a5a"]]],[[[16,"#cb5b1b"]],[[6,"#c12f0c"],[16,"#d27426"]],[[6,"#c12f0c"],[12,"#c55b1f"],[16,"#e59b33"]]],[[[16,"#c56120"]],[[5,"#b13b10"],[16,"#cd7429"]],[[5,"#b13b10"],[9,"#be4820"],[16,"#d78d2d"]]],[[[16,"#c0621d"]],[[5,"#b26e27"],[16,"#c85c19"]],[[5,"#b26e27"],[13,"#c74c14"],[16,"#c9832b"]]],[[[16,"#c76f22"]],[[6,"#c88e2f"],[16,"#c65d1b"]],[[3,"#ba8932"],[13,"#c35c1c"],[16,"#dd9229"]]],[[[16,"#d38f2b"]],[[5,"#e79928"],[16,"#c9892c"]],[[5,"#e79928"],[11,"#c3872d"],[16,"#cf8d2e"]]]],[[[[16,"#909976"]],[[7,"#6a866d"],[16,"#aca77c"]],[[3,"#899271"],[13,"#869576"],[16,"#b4aa7e"]]],[[[16,"#73886d"]],[[6,"#aea277"],[16,"#507765"]],[[6,"#aea277"],[10,"#64826b"],[16,"#416f60"]]],[[[16,"#919876"]],[[8,"#a19e79"],[16,"#829274"]],[[4,"#5c7863"],[13,"#9da07c"],[16,"#b2ab80"]]],[[[16,"#7e8f71"]],[[11,"#829071"],[16,"#758b6f"]],[[3,"#3b6c5d"],[11,"#9d9d79"],[16,"#758b6f"]]],[[[16,"#6e866d"]],[[11,"#4b7563"],[16,"#b8aa7e"]],[[3,"#567b65"],[11,"#467262"],[16,"#b8aa7e"]]],[[[16,"#9f9f7a"]],[[5,"#baac7d"],[16,"#919775"]],[[5,"#baac7d"],[12,"#afa67d"],[16,"#5a7865"]]],[[[16,"#818f71"]],[[5,"#61826a"],[16,"#8f9573"]],[[5,"#61826a"],[9,"#d7bb87"],[16,"#627b63"]]],[[[16,"#778d70"]],[[9,"#507966"],[16,"#aba87d"]],[[4,"#386f60"],[9,"#61826a"],[16,"#aba87d"]]]],[[[[16,"#b09a6a"]],[[11,"#be9c6d"],[16,"#8f9662"]],[[5,"#ada16f"],[11,"#cd986c"],[16,"#8f9662"]]],[[[16,"#c2995e"]],[[11,"#d49a5f"],[16,"#9c975f"]],[[4,"#b39c63"],[11,"#e6985b"],[16,"#9c975f"]]],[[[16,"#c09866"]],[[7,"#ac9463"],[16,"#cf9d69"]],[[3,"#88895b"],[10,"#d4a06e"],[16,"#c59866"]]],[[[16,"#a29564"]],[[11,"#858859"],[16,"#deac78"]],[[5,"#7c8555"],[11,"#8d8c5b"],[16,"#deac78"]]],[[[16,"#aa965d"]],[[11,"#ab8d52"],[16,"#a7aa74"]],[[6,"#9a9a5c"],[11,"#be7d46"],[16,"#a7aa74"]]],[[[16,"#b09d63"]],[[6,"#afa86c"],[16,"#b1965e"]],[[6,"#afa86c"],[10,"#da8c49"],[16,"#929d6a"]]],[[[16,"#a19764"]],[[10,"#bea265"],[16,"#6c7f5d"]],[[3,"#bdaa6c"],[12,"#b49e63"],[16,"#59745a"]]],[[[16,"#8e996b"]],[[9,"#9ca775"],[16,"#79885d"]],[[5,"#98a472"],[9,"#a0ab7a"],[16,"#79885d"]]]],[[[[16,"#614e47"]],[[10,"#594a45"],[16,"#6e5549"]],[[7,"#564643"],[10,"#5e5248"],[16,"#6e5549"]]],[[[16,"#946f48"]],[[11,"#846241"],[16,"#b88b57"]],[[4,"#4d4447"],[11,"#a3743e"],[16,"#b88b57"]]],[[[16,"#a77a43"]],[[8,"#c58035"],[16,"#897151"]],[[6,"#c78433"],[11,"#8a6745"],[16,"#9e7f55"]]],[[[16,"#866140"]],[[6,"#775f46"],[16,"#90603d"]],[[3,"#826545"],[13,"#9d693b"],[16,"#3d3d48"]]],[[[16,"#896742"]],[[9,"#69584b"],[16,"#b37837"]],[[7,"#66584c"],[9,"#715a45"],[16,"#b37837"]]],[[[16,"#a5663b"]],[[11,"#a05d3b"],[16,"#b07638"]],[[7,"#b55b35"],[11,"#796147"],[16,"#b07638"]]],[[[16,"#ab6a3d"]],[[7,"#c0663d"],[16,"#9a6d3d"]],[[7,"#c0663d"],[13,"#986a3f"],[16,"#9e7039"]]],[[[16,"#6d5b48"]],[[11,"#63594c"],[16,"#826342"]],[[6,"#6d614d"],[11,"#574d4a"],[16,"#826342"]]]]];
const names=['山茶蛱蝶','双鹤祥云','荷塘金鲤','金凤牡丹'],letters=['甲','乙','丙'];
let level,rank,kind,t,phase,bands,traces,j,index,held,selected,miss,memo,shout,beater,finished,combo;
const L=63,TOP=204,S=294,DY=S/8,R=L+S,slot=i=>[90+120*i,617];
function reset(n){
 level=n;rank=floor((n-1)/6);kind=(n-1+floor((n-1)/12))%4;t=miss=shout=index=j=beater=combo=0;memo='';finished=false;
 held=null;phase='send';selected=-1;bands=[];traces=[];
 const q=rng(n*157);
 let size=min(8,3+floor(rank/1.5)+(n-1)%3),order=n%2===1?1:-1;
 for(let a=0;a<size;a++){
  let row=size-1-a,g=rank===0&&a<2?1:rank<2?1+(a+n)%2:rank<4?2:2+(n+a)%2;
  let u=0,list=maps[kind][row][g-1].map(([v,col],z)=>{
   const p={a:L+u*S/16,b:L+v*S/16,color:col,row,dir:order,y:TOP+DY*(row+.5)};u=v;return p
  });
  if(order<0)list.reverse();
  let palette=[...list.map(v=>v.color)];while(palette.length<3)palette.push(['#a3282c','#fae1a9','#23506a','#518873','#d7833c'][(n+a+palette.length)%5]);
  let offset=floor(q()*3);if(n===1&&a===0)offset=0;
  list.forEach((v,i)=>{v.pick=(i+offset)%3;v.start=v.dir>0?v.a:v.b;v.goal=v.dir>0?v.b:v.a});
  bands.push({list,palette:times(3,i=>palette[(i-offset+3)%3]),row});order*=-1
 }
 if(n<7)selected=bands[0].list[0].pick;
}
const task=()=>bands[j]?.list[index];
function wrong(msg){shout=1.22;memo=msg;miss++;fx('bad',.44)}
function finishRow(){
 j++;index=0;phase='send';held=null;selected=-1;beater=0;
 if(j===bands.length){finished=true;phase='done';fx('bell');api.finish(miss===0?3:miss<=3?2:1,names[kind]+' · '+traces.length+' 段纬线');return}
 if(rank===0)selected=task().pick
}
function input(type,x,y,k){
 if(finished)return;
 let b=task();
 if(type==='down'&&!held){
  if(phase==='beat'){
   if(abs(y-(b.y-34))<38&&x>34&&x<386){held={k,x,y};fx('tap',.38)}return
  }
  let i=[0,1,2].find(i=>dist([x,y],slot(i))<=53);
  if(i!=null){if(i===b.pick){selected=i;fx('tick');shout=0}else wrong('看好线轴上的字，换一把梭子');return}
  if(selected!==b.pick){memo='先点下方「'+letters[b.pick]+'」梭';shout=.94;return}
  if(hypot(x-b.start,y-b.y)>35){memo='从亮圈这一头开始送梭';shout=.94;return}
  held={k,x:b.start,y:b.y};shout=0;fx('slide',.5);return
 }
 if(held?.k!==k)return;
 if(type==='cancel'){held=null;beater=0;return}
 if(phase==='beat'){
  beater=clamp((y-held.y)/54);
  if(type==='up'){
   held=null;
   if(beater<.64){wrong('把木筘往下压到织线边');beater=0}else{fx('hit',.69);buzz();finishRow()}
  }return
 }
 held.x=clamp(x,b.a,b.b);held.y=y;
 if(type==='up'){
  held=null;
  let tolerance=min(26,(b.b-b.a)*.44);
  if(abs(y-b.y)>49||abs(x-b.goal)>tolerance){wrong('在小金钉处停，别越过换色处');return}
  traces.push(b);fx('zip',.7);buzz();selected=-1;combo++;
  if(index+1<bands[j].list.length){index++;if(rank===0)selected=task().pick}
  else if(j===bands.length-1||rank>=2&&j%2===1)phase='beat';
  else finishRow()
 }
}
function step(dt){t+=dt;shout=max(0,shout-dt)}
function weave(x,y,w,h){
 if(w<=.01||h<=.01)return;
 let a=I['motif'+kind],f=a.width/S,q=a.height/S;
 c.drawImage(a,(x-L)*f,(y-TOP)*q,w*f,h*q,x,y,w+.34,h+.32)
}
function roll(y){
 const q=rng(57);
 shadow(210,y+5,192,19);B(25,y-15,370,30,13,linear(0,y-15,0,y+15,'#5e2710','#d99b57','#ffca7d','#9b592b','#622e16','#431e10'),'#522b13',1.3);
 for(let k=0;k<20;k++){let x=36+q()*75,u=y-11+q()*23;line([[x,u],[210,u+q()*1.7],[376-q()*45,u+q()]],'#50261442',q()*1.1)}
 for(let x of [36,384])B(x-5,y-18,10,36,4,linear(0,y-17,0,y+18,'#764a23','#ffd77a','#7b502b','#a37a3c'),'#531d0f')
}
function shuttle(x,y,col,text,sel){
 c.save();c.translate(x,y);shadow(2,9,60,20,.6);
 if(sel){B(-54,-23,108,46,20,'#fee0a011','#fff0ae',2)}
 c.beginPath();c.moveTo(-52,0);c.bezierCurveTo(-34,-19,33,-24,52,0);c.bezierCurveTo(38,19,-32,22,-52,0);c.fillStyle=linear(0,-16,0,16,'#6c371d','#ffcf93','#bb743f','#632d15');c.fill();c.strokeStyle='#5c2b17';c.lineWidth=1.4;c.stroke();
 B(-31,-9,62,18,9,'#412113','#e9bd7c');B(-25,-8,50,16,4,col);
 for(let k=-23;k<25;k+=2.5)line([[k,-7],[k+1,7]],'#fff6da4d',.7);
 B(-24,-7,48,14,3,linear(0,-7,0,7,'#11122133','#ffffff52','#18061699'));D(39,0,2.9,'#2b1913','#ffe1a5');c.restore();
 if(text)T(text,x,y+40,15,paper)
}
function draw(){
 bg();tint(0,0,W,H,'#21152049');let b=task(),n=names[kind],beating=phase==='beat';
 let step=finished?'通经断纬，花鸟入绢':beating?'向下推木筘，压紧新织的纬线':selected<0?'先点下方「'+letters[b.pick]+'」梭':'按住亮圈，沿纬线送到金钉';
 edge(step,n+'　·　'+min(bands.length,j+1)+' / '+bands.length+' 道　·　'+traces.length+' 段',shout?memo:finished?'花纹织好了':beating?'从横木中间往下推':selected<0?'一种色换一把梭，只织自己的那一段':'停在金钉处松手，换色时再换梭');
 shadow(214,397,220,244,.67);
 B(42,171,336,364,16,'#352514','#c69757',1);
 for(let x of [40,358]){
  B(x,150,22,406,8,linear(x,210,x+22,210,'#693214','#efb46d','#aa5e2d','#3a1b0a'),'#361a0a',1);
  for(let y of [206,501])D(x+11,y,5,radial(x+10,y-2,7,'#fff5af','#b47f3e','#452005'),'#432214');
 }
 c.save();c.globalAlpha=.48;weave(L,TOP,S,S);c.restore();
 for(let i=0;i<119;i++){
  const x=L+i*(S/118);line([[x,186],[x,521]],i%2?'#f1d4a17d':'#4e2b189e',i%2?.84:1.3)
 }
 const start=TOP+bands.length*DY;
 weave(L,start,S,TOP+S-start);
 for(let p of traces)weave(p.a,TOP+p.row*DY,p.b-p.a,DY);
 if(!finished&&held&&!beating)weave(min(b.start,held.x),TOP+b.row*DY,abs(b.start-held.x),DY);
 for(let i=0;i<S;i+=3.5)line([[L,TOP+i],[R,TOP+i]],i%7===0?'#35181928':'#ffe8aa33',.61);
 roll(184);roll(519);
 for(let x=L;x<R;x+=6.5)line([[x,497],[x,504]],'#f5d49799',1.15);
 if(!finished){
  if(beating){
   let y=b.y-34+beater*54;
   for(let x=78;x<=340;x+=6)line([[x,y],[x,y+14]],'#c69759',2.7);
   B(55,y-12,310,23,8,linear(0,y-12,0,y+11,'#f4be7c','#bb6b39','#65311b'),'#fdd79e');
   arrow(210,y+3,P/2,.82);
  }else{
   const z=b.dir,p=b.y;
   line([[b.start,p],[b.goal,p]],'#23190999',16);
   line([[b.start,p],[b.goal,p]],b.color,10);line([[b.start,p-3],[b.goal,p-3]],'#ffffff80',1.8);
   D(b.goal,p,8,radial(b.goal-2,p-4,11,'#fff7bd','#e4ad48','#78460c'),'#ffedab',1);
   D(b.start,p,10,b.color,paper,2);
   if(held){shuttle(held.x,p,b.color,'',false)}
   else{
    ring(b.start,p,14,t);arrow((b.start+b.goal)*.5-z*4,p,z>0?0:P,min(.85,(b.b-b.a)/105));
    if(selected<0){D(b.start,p,12,ink,gold,1);T(letters[b.pick],b.start,p,14,paper)}
   }
  }
  B(24,574,372,102,20,'#321b11c9','#cf9967a6');
  bands[j].palette.forEach((v,i)=>shuttle(...slot(i),v,letters[i]+(i===selected?' · 已选':''),selected===i||selected<0&&i===b.pick&&rank<2))
 }else{
  for(let j=0;j<12;j++)flash(65+j*26,350+128*sin(j*5.7),max(0,4.5*sin(t*6+j)));
  chip(210,620,200,'缂丝 · '+n,true)
 }
}
return {reset,draw,step,input,isActive:()=>!!held||traces.length>0||miss>0,inspect:()=>({rank,kind,phase,held:!!held,finished,selected,total:bands.length,j,index,miss,count:traces.length,current:task()?{...task()}:null})}
}