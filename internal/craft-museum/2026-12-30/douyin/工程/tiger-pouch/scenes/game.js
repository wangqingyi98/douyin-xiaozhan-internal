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
const cloth=['朱红虎','金钱虎','寿桃香包','锦鲤香包'],twines=['#ffc44e','#a3efe0','#ffdca3','#f98080'];
let mode,seed,rank,points,index,swatch,thread,gesture,stuff,need,open,end,t,errors,flashT,text,swell,hold,basket,loose;
const paths=[[[112,364],[108,314],[141,281],[190,295],[228,289],[267,296],[335,287],[330,350],[351,391],[354,439],[333,482],[299,516],[247,507],[212,524],[177,505],[129,512],[105,476],[93,436],[96,397]],[[82,375],[101,338],[109,288],[146,252],[199,276],[239,278],[304,250],[308,319],[330,354],[344,395],[344,441],[323,482],[288,514],[239,506],[202,508],[161,511],[117,499],[84,465],[73,420]],[[113,350],[136,319],[174,313],[203,314],[229,314],[264,312],[301,329],[304,369],[295,404],[272,429],[242,439],[216,441],[192,440],[162,439],[130,422],[111,389]],[[72,362],[95,320],[123,266],[184,253],[248,261],[262,330],[261,377],[261,416],[256,463],[207,466],[172,469],[136,464],[101,445],[77,409]]];
function reset(n){
 seed=n;rank=floor((n-1)/6);swatch=rank===0?(n-1)%2:rank===1?2:n===36?3:rank===2?3:(n+rank*3)%4;
 thread=twines[(n+swatch+3)%4];let q=paths[swatch],start=(n*5+q.length-5)%q.length,sign=n%3===0?-1:1;
 index=stuff=t=errors=flashT=swell=hold=loose=0;gesture=null;mode=0;end=false;need=1+floor(rank/2)+(n%5===0?1:0);
 let size=4+rank+(n-1)%3;points=times(size+1,i=>{let b=q[(start+i*sign+q.length*2)%q.length];return b.slice()});
 open=swatch<2?[210,481]:swatch===2?[217,442]:[173,432];
 basket=[117,612];text='';if(rank>=3)points=points.map(([x,y],j)=>{let r=j%2===0?1:.87;return [210+(x-210)*r,380+(y-380)*r]})
}
function wrong(s){errors++;flashT=1.05;text=s;fx('bad',.44)}
function cotton(x,y,r,key){
 let q=rng(key+201);
 shadow(x+4,y+5,r*1.42,r, .49);
 for(let j=0;j<15;j++){
  const a=q()*A,d=r*(j<9?.67:.38),u=x+cos(a)*d,v=y+sin(a)*d*.74,w=(.36+.31*q())*r;
  D(u,v,w,radial(u-w*.31,v-w*.26,w*1.4,'#fffcf4','#f8ebd7','#caab85'))
 }
 for(let i=0;i<64;i++){let a=q()*A,d=r*q(),u=x+d*cos(a),v=y+sin(a)*d*.74;arc(u,v,q()*8+.7,a,a+2,'#fffcf38f',.98)}
}
function lineOfSilk(p,q,tone,tension=0){
 let a=(p[0]+q[0])/2,b=(p[1]+q[1])/2+tension;
 for(let [d,w,col] of [[2,5.1,'#4f1800a0'],[.4,3.7,tone],[-.4,1.15,'#fffad7']]){
  c.beginPath();c.moveTo(p[0],p[1]+d);c.quadraticCurveTo(a,b+d,q[0],q[1]+d);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
}
function stitch(x,y,to){
 let a=atan2(to[1]-y,to[0]-x);
 c.save();c.translate(x,y);c.rotate(a);
 polygon([[-55,-1.65],[-14,-1.3],[2,0],[-14,1.6],[-55,1.6]],linear(0,-2,0,2,'#4f3722','#fff','#a9a499','#292120'),'#211a127a',.7);
 line([[-52,0],[-46,0]],'#422321',.9);c.restore()
}
function pin(x,y,col,on){
 D(x,y+1,7,'#1d0c0ab8');D(x,y,5.5,radial(x-2,y-2,8,'#fff',col,'#753105'),'#fff5c6',.9);if(on)ring(x,y,13,t)
}
const begin=[112,606],tie=[299,606];
function input(type,x,y,k){
 if(end)return;
 const p=[x,y];
 if(type==='down'&&!gesture){
  if(!mode){
   const start=points[index];if(dist(start,p)>32){flashT=.79;text='从亮针眼起针';return}
   gesture={k,p,start,loose:0};fx('tap')
  }else if(mode===1){
   if(dist(p,basket)>65){flashT=.8;text='从小筐里取一团棉';return}
   gesture={k,p};fx('purr',.42)
  }else{
   if(dist(p,begin)>50)return;gesture={k,p};fx('slide')
  }
  return
 }
 let g=gesture;if(!g||g.k!==k)return;
 if(type==='cancel'){gesture=null;hold=0;return}
 g.p=p;
 if(mode===0){
  if(dist(g.start,p)>dist(g.start,points[index+1])+34)g.loose+=1;
  if(type==='up'){
   if(dist(p,points[index+1])<=27){
    index++;if(g.loose>=4){wrong('线拉得有点紧，下一针轻些')}else{flashT=0;fx('zip',.67)}
    if(index===points.length-1){mode=1;fx('bell',.58)}buzz()
   }else if(dist(p,g.start)>12)wrong('瞄准下一颗亮珠再松手')
  }
 }else if(mode===1){
  if(type==='up'){
   if(dist(p,open)<62){stuff++;swell+=.065;fx('purr');buzz();flashT=0;if(stuff===need)mode=2}
   else wrong('把棉花塞进下方的缝口')
  }
 }else if(type==='up'){
  if(dist(p,tie)<36){end=true;fx('good');api.finish(errors===0?3:errors<4?2:1,cloth[swatch]+'缝好了，共 '+index+' 针')}
  else wrong('将线头拉到右侧结扣')
 }
 if(type==='up')gesture=null
}
function step(dt){
 t+=dt;flashT=max(0,flashT-dt);swell*=exp(-dt*6);
 loose=ease(loose,mode===2&&gesture?clamp((gesture.p[0]-112)/187):end?1:0,19,dt);
 hold=ease(hold,stuff/need,7,dt)
}
function draw(){
 bg();tint(0,0,W,H,'#20120e1f');
 const n=points.length-1;
 edge(end?'收好针线，福气进门':mode===0?'从亮针眼拉线到下一颗珠':mode===1?'把棉花拖进布偶的缝口':'从左往右拉紧线结',cloth[swatch]+'　·　'+(!mode?'缝边 '+index+' / '+n:mode===1?'填棉 '+stuff+' / '+need:'收口打结'),flashT>0?text:end?'心意装好了':!mode?'跟着金线缝，落在实心珠上':mode===1?'棉花从下方小筐里取':'拖住左边线环，扣上右边的盘结');
 let w=344*(1+.055*hold+swell),h=331*(1+.095*hold+swell);
 shadow(212,470,190,117,.7);let toy=I['toy'+swatch],safe=swatch===0?.965:1;
 if(toy)c.drawImage(toy,0,0,toy.width,toy.height*safe,210-w/2,380-h/2,w,h*safe);
 c.save();c.translate(210,380);c.scale(w/344,h/331);c.translate(-210,-380);
 for(let j=1;j<=index;j++)if(rank>=3||j%2===1)lineOfSilk(points[j-1],points[j],thread,2);
 c.restore();
 if(!end){
 if(mode===0){
  let s=points[index],p=points[index+1];
  for(let j=index+2;j<points.length;j++){let [x,y]=points[j];D(x,y,3.3,'#57231b','#fff4cd',1.6)}
  line([s,p],'#56240ee9',4);c.setLineDash([4,4]);line([s,p],paper,2.1);c.setLineDash([]);
  pin(...s,'#22c7b9',true);pin(...p,'#ffd04d',false);
  if(gesture){lineOfSilk(s,gesture.p,thread,10);stitch(...gesture.p,p)}
  else{
   let dir=atan2(p[1]-s[1],p[0]-s[0]);arrow((s[0]+p[0])/2-3*cos(dir),(s[1]+p[1])/2-3*sin(dir),dir,.5);
   stitch(...s,p)
  }
  shadow(210,645,153,29);let x=130,y=611;
  for(let a of [-21,21])oval(x,y+a,40,10,linear(x-35,y,x+35,y,'#754326','#ffdb97','#ad6737'));
  B(x-33,y-20,66,40,6,linear(x-33,y,x+33,y,'#71351d',thread,'#fff3d2',thread,'#783517'));
  for(let j=0;j<12;j++)line([[x-31,y-18+j*3.2],[x+31,y-15+j*3.2]],'#5d1b114a',.8);
  lineOfSilk([162,616],[257,610],thread,40);stitch(298,601,[330,596]);T((n-index)+' 针',291,636,15,paper)
 }else{
  let opening=max(.001,1-loose);
  oval(open[0],open[1],32*opening,14*opening,'#391915','#ffcf78',2.4);
  if(mode===1){
   ring(...open,29,t);
   shadow(...basket,75,35);oval(...basket,67,41,radial(110,601,75,'#643618','#b7793f','#613718'),'#ffd197',2);
   for(let j=0;j<26;j++){let a=j*A/26;line([[117+62*cos(a),612+40*sin(a)],[117+45*cos(a+.1),612+24*sin(a+.1)]],'#eab273',2)}
   cotton(92,618,25,5);cotton(132,615,28,4);cotton(108,597,25,7);
   arrow(159,548,-.86,.9);T('填棉',282,608,18,paper);
   for(let j=0;j<need;j++)D(282+(j-(need-1)/2)*19,635,5,j<stuff?gold:'#311918','#ffdd9a');
   if(gesture)cotton(...gesture.p,37,12)
  }else{
   let p=gesture?gesture.p:begin;lineOfSilk(open,p,thread,37);lineOfSilk(open,tie,thread,32);
   ring(...tie,21,t);ring(...p,14,t,'#94fbda');line([begin,tie],'#ffe4ae80',2);arrow(205,606,0,.91)
  }
 }
 }else{
  for(let i=0;i<12;i++){let a=i*A/12;flash(210+cos(a)*163,380+sin(a)*146,3+2*sin(t*7+i))}
 }
}
return {input,draw,reset,step,isActive:()=>!!gesture||index>0,inspect:()=>({seed,mode,swatch,end,thread,errors,points:points.map(p=>p.slice()),index,basket,open,need,stuff,held:!!gesture})}
}