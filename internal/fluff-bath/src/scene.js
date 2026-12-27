const STEPCOL=['#219cdb','#ee9134','#20bfb0','#f17678'];
const helpful=['按住滑动，冲掉泥巴','来回揉搓，打出泡泡','滑动花洒，冲净泡泡','来回吹风，吹蓬毛毛','要变身啦！'];
const stepsCN=['冲泥','打泡','冲净','吹干'];
function cap(g,x,y,w,h,r,top,base,edge,stroke='#fffced',line=1.8,depth=4){
 g.save();g.translate(x,y);
 g.shadowOffsetY=4;g.shadowBlur=10;g.shadowColor='#60311230';
 rect(g,-w/2,-h/2+depth,w,h,r,edge);
 g.shadowColor='transparent';
 rect(g,-w/2,-h/2,w,h,r,linear(g,0,-h/2,0,h/2,top,base),stroke,line);
 g.restore()
}
function soundIcon(g,on) {
 form(g,'M-12 -4 L-7 -4 Q0 -11 1 -9 L1 9 Q0 11 -7 4 L-12 4Z','#4a776e',1.25,'#4a776e');
 if(on){
   arc(g,0,0,6,6,-.85,.85,'#4a776e',2.3);
   arc(g,0,0,11,11,-.82,.82,'#4a776e',2.25)
 }else{
   bend(g,6,-4,9,0,13,4,'#c85a48',2.6);bend(g,6,4,9,0,13,-4,'#c85a48',2.6)
 }
}
function logo(g,x,y,k=1) {
 g.save();g.translate(x,y);g.scale(k,k);
 // A four-letter sign, hand-set on a short convex baseline.
 let word='毛球澡堂';
 const angles=[-.125,-.035,.03,.115], colors=['#c76b30','#c76b30','#227d74','#227d74'];
 for(let layer=0;layer<3;layer++){
   for(let i=0;i<4;i++){
     g.save();g.translate((i-1.5)*35.8,abs(i-1.5)*3.2);
     g.rotate(angles[i]);
     let c=layer===0?'#794d36a3':layer===1?'#fffbed':colors[i];
     label(g,word[i],0,layer===0?3.5:0,34.6,c,950,c,layer===2?1.45:9);
     g.restore()
   }
 }
 g.save();g.translate(-84,5);g.rotate(-.36);
 paw(g,0,2.3,16.9,0,'#8856368e');paw(g,0,0,16.3,0,'#fffaed');paw(g,0,0,13.7,0,'#ff9942');g.restore();
 for(const [bx,by,r] of [[82,-4,8],[76,-15,4],[91,-14,3.1]]){
  disk(g,bx,by,r,r,shade(g,bx,by,r,['#f7fffc','#b8f2fb','#65cfe9'],-2+bx,by-3));
  arc(g,bx,by,r,r,0,TAU,'#fffef5',1.8);disk(g,bx-r*.29,by-r*.37,r*.25,r*.215,'white')
 }
 g.restore()
}
function journalIcon(g){
 g.save();g.rotate(-.115);
 rect(g,-11,-11,21,25,4,'#8e5130');rect(g,-10,-10,19.5,22.5,3,'#fff4d4');
 rect(g,-11,-12,21,22,4,linear(g,0,-12,0,11,'#ffb954','#f88540'),'#c86537',1.2);
 bend(g,-6.8,-11,-6.8,0,-6.8,9,'#c7612b',1.4);
 paw(g,1.6,-1,6.3,.14,'#fff9e8');g.restore()
}
function header(g,z){
 const {sound,count,t}=z, y=43;
 cap(g,40,y,43,43,22,'#fffffb','#fff4d9','#d9bc83');
 g.save();g.translate(40,y);soundIcon(g,sound);g.restore();
 logo(g,199,y-.5,1);
 cap(g,357,y,95,43,21,'#fffffb','#fff1d7','#dcc38b');
 g.save();g.translate(329,y);journalIcon(g);g.restore();
 label(g,count+'/'+friends.length,372,y+.5,15.8,'#69513a',900);
 if(!count){
  glint(g,393,y-17,5.55+.8*sin(4*t),'#ffbd34',.3)
 }
}
function talk(g,z){
 if(z.stage==='done')return;
 const {idx,t,h,progress,transition}=z;
 let text=z.promptTime>0?z.prompt:helpful[min(4,idx)];
 if(z.hinted&&z.promptTime<=0)text=['还有一小块泥巴','这里也要搓一搓','这里还有泡泡','这里还有点湿'][idx];
 const y=124+(h-778)*.125+sin(t*2.63)*1.8;
 let w=max(147,39+text.length*19);
 g.save();g.translate(210,y);
 const a=1+.05*exp(-5*z.age)*sin(z.age*18);
 g.scale(a,a);
 g.shadowColor='#42756238';g.shadowBlur=10;g.shadowOffsetY=5;
 rect(g,-w/2,-23,w,46,23,'#fffdf2ef');g.shadowColor='transparent';
 form(g,'M-13 22 C-5 23 -4 33 0 33 C5 33 4 23 14 22','#fffbec');
 arc(g,-w/2+24,0,20,19.8,3.48,4.67,'#fff',2.7);
 label(g,text,0,1,18.1,'#674735',800);
 if(transition>0)glint(g,w*.49,-14,9*transition,'#ffc72c',t);
 g.restore()
}
function progressStrip(g,z) {
 const {h,t,idx,bar}=z,i=min(3,idx);
 const y=h*.704,q=bar;
 g.save();g.translate(210,y);
 rect(g,-153,-10,306,22,12,'#37645256');
 rect(g,-153,-11,306,20,11,'#477c67db','#fffcd8e8',2.4);
 let fill=linear(g,0,-8,0,7,'#fff4a0','#ffce52','#ff982f');
 if(q>0) {
  let n=max(12,300*q);
  rect(g,-150,-8,n,14,7,fill);
  g.save();g.clip();
  for(let j=-157+(t*20)%23;j<-142+n;j+=23) {
      g.strokeStyle='#fff8be4a';g.lineWidth=6;g.beginPath();g.moveTo(j,8);g.lineTo(j+9,-11);g.stroke()
  }g.restore();
  if(n>16)rect(g,-144,-6,n-10,3,1.5,'#fff7bcbe')
 }
 const x=-144+284*q;
 disk(g,x,1,15.2,15.6,'#956936b3');disk(g,x,-1.4,15.1,15.1,'#fffce9');
 paw(g,x,-1.8,10.3,-.18+.19*sin(4*t),'#ff9544');
 label(g,round(100*q)+'%',183,0,q>.99?14.6:15.6,'#fffdf5',900,'#467968',3.6);
 label(g,(i+1)+'/4',-183,0,15.6,'#fffdf5',900,'#467968',3.6);
 g.restore()
}
function toolRack(g,z){
 const {h,t,idx,age}=z;
 const y=h*.869,ht=min(117,h*.143);
 for(let i=0;i<4;i++){
   let on=idx===i,ok=i<idx,x=60+i*100;
   let dy=on?(-6+sin(t*4.4)*1.55 -7*exp(-7*age)*sin(16*age)):0;
   g.save();g.translate(x,y+dy);
   aura(g,1,ht/2+8,55,13,'#7b411f69');
   if(on){
     cap(g,0,0,89,ht+5,27,'#fffddd','#ffda75','#e9972d','#fff8e0',3.1,6.5);
     rect(g,-41.5,-ht/2+.6,83,ht-.7,24,null,'#ffab32',2.5);
     arc(g,-18,-ht*.27,19,21,3.31,4.22,'#fff8ddbb',2.9);
   }else{
     cap(g,0,0,84,ht-1,25,'#fffff8','#fff2d9','#dca66a','#fffdf3',2,5);
   }
   let lift=on?2*sin(3*t):0;
   g.save();if(!on)g.globalAlpha=ok?.71:.91;
   BathTools.icon(g,STEPS[i],0,-14+lift,on?67:59,t);
   g.restore();
   let color=on?'#874118':ok?'#539882':'#866754';
   label(g,stepsCN[i],0,ht*.301,on?17.3:16.6,color,900);
   if(ok){
     disk(g,31,-ht*.415,12,12,'#fffefa');
     disk(g,31,-ht*.415,10,10,'#35b799');
     g.save();g.translate(31,-ht*.415);
     form(g,'M-4 0 L-1 3 L5 -3',null,2.5,'white');g.restore()
   }
   if(on){
     glint(g,-37,-ht*.42,9+sin(t*3)*2,'#ffb333',-.22);
     glint(g,-37,-ht*.42,5+sin(t*3),'#fffde2',-.22)
   }
   g.restore()
 }
}
function showFinish(g,z){
 const {age,h,t,id,isNew}=z,p=friends[id];
 const y=h*.703;
 const v=smooth(0,.37,age);
 g.save();g.translate(210,y+17*(1-v));g.globalAlpha=v;
 cap(g,0,-5,252,47,23,'#fffdf3','#fff2d0','#4f948077','#fffdf7',1.6,3);
 paw(g,-91,-5,11,-.21,'#ed9346');
 label(g,p.species+'「'+p.name+'」',-2,-4,20,'#674230',900);
 glint(g,92,-6,10,'#ffb030',.16);
 g.restore();
 const y2=h*.79;
 label(g,p.line,210,y2,15.5,'#6d422a',700,'#ffe7ba',2.3);
 g.save();g.translate(210,107+(h-778)*.14);
 let text=z.emote>0?(p.mood||'好舒服呀！'):z.count===friends.length&&isNew?friends.length+'只毛球集齐啦！':isNew?'发现新毛球！':'又见面啦！';
 const half=max(93,17+text.length*8.3);
 rect(g,-half,-19,2*half,39,20,'#fffbeaf5');
 label(g,text,0,1,16.6,'#8c4c29',900);
 glint(g,-half-3,-2,8+2*cos(t*4),'#ffca37',-.24);
 glint(g,half+3,-2,8+2*sin(t*4),'#ffca37',.24);g.restore();
 const buttonsY=finishY(h);
 cap(g,94,buttonsY,137,62,31,'#fffef7','#ffedd4','#cc8d50','#fffdf5',2.3,5);
 g.save();g.translate(61,buttonsY);camera(g);g.restore();
 label(g,'拍张照',113,buttonsY+.5,18,'#704a35',900);
 cap(g,287,buttonsY,216,62,31,'#7ae2c0','#36b391','#24816a','#f0ffe7',2.3,6);
 label(g,'再洗一只',275,buttonsY+.3,21,'#fffef0',900,'#25876988',1.9);
 g.save();g.translate(345+sin(t*4)*2,buttonsY);
 form(g,'M-4 -6 L3 0 L-4 6',null,3.5,'#ffffed');g.restore();
}
function camera(g){
 form(g,'M-11 -7 H-6 L-4 -10 H4 L6 -7 H11 Q13 -7 13 -4 V7 Q13 10 10 10 H-10 Q-13 10 -13 7 V-4 Q-13 -7 -11 -7Z','#975c3e');
 disk(g,0,1,6,6,'#ffefca');disk(g,0,1,4.15,4.15,'#6fa7a4');
 disk(g,-1,0,1.5,1.5,'#fffadf');disk(g,8,-3,1.4,1.4,'#fff5e4');
}
function finishY(h){return h*.893}
function bubble(g,x,y,r){
 disk(g,x,y,r,r,shade(g,x,y,r,['#bdeff603','#fffef912','#adc6f23f','#fff7ed70'],x-r*.22,y-r*.24));
 arc(g,x,y,r,r,.11,TAU,'#f6fffec7',r*.074);
 arc(g,x,y,r*.945,r*.942,.11,1.8,'#ffd4ef9c',r*.117);
 arc(g,x,y,r*.83,r*.83,.57,2.09,'#ccfdff99',r*.095);
 arc(g,x,y,r*.77,r*.77,3.75,4.46,'#fffeff',r*.114);
 disk(g,x-r*.54,y-r*.21,r*.082,r*.107,'#fffeff')
}
function scenery(g,z) {
 const {h,t,water,cy,px,idx,stage,stroke}=z;
 g.drawImage(assets.room,0,0,420,h);
 const f=water,ip=z.power;
 for(let i=0;i<12;i++){
   let k=t*(.16+(i%3)*.03)+i*1.342;
   let a=sin(k*3.1);
   if(a>0)glint(g,25+((i*139.4+sin(k)*6)%365),(.457+((i*9)%13)*.0112)*h,(1.8+i%4*1.2)*a,'#fffdf3dc',.1*sin(t))
 }
 // The waterline reflects and follows the body, independently of the paws.
 g.save();g.translate(210+px*.43,f);
 const r=z.fluff;
 aura(g,0,-3,167+20*r,36+2*r,'#256b5fb1');
 aura(g,0,0,132+19*r,23,'#21574d73');
 for(let i=0;i<3;i++){
    let a=(t*(.37+.05*ip)+i/3)%1,v=sin(a*PI);
    fade(g,v*.69,()=>{
     arc(g,0,-4,103+r*26+a*75,17+a*22,.05,3.11,'#f5ffeb',1+.7*ip);
     arc(g,0,-4,100+r*26+a*75,15+a*22,3.17,6.25,'#e5fff9',1);
     arc(g,0,-3,108+r*26+a*75,20+a*22,.83,1.83,'#f6fff5',2.2)
    })
 }
 g.restore();
 for(let i=0;i<9;i++){
   let v=(t*(.026+(i%4)*.006)+i*.213)%1, a=sin(v*PI);
   let x=(i%2?350:35)+sin(t*.8+3*i)*12+((i*13)%39);
   let y=water-58-v*(water-108)+sin(t*1.2+i*17)*9;
   if(i%2===0||z.idx>0)fade(g,.82*a,()=>bubble(g,x,y,4.9+(i*7.2)%13));
 }
}
function waterLine(g,z) {
 const {h,t,water,fluff,px,idx}=z;
 const x=210+px*.46;
 g.save();g.translate(x,water);
 if(z.jump<10) {
   let alpha=1-sat(z.jump/11);
   fade(g,alpha*.85,()=>{
     let d=80+fluff*12;
     for(let b of [-1,1]){
       for(let i=0;i<13;i++){
         let w=sin(i*60)*.5+.5,r=1.7+w**2*5.8;
         let xx=b*(d+i*2.8),yy=-11+sin(t*3+i*.51)*1.6+cos(i*16)*6;
         bubble(g,xx,yy,r)
       }
     }
     const level=sin(t*2)*1.2,extent=86+fluff*25;
     g.save();g.translate(0,level);
     // The front edge partially submerges the very bottom of the coat.
     g.beginPath();g.ellipse(0,-13,extent,14,.0,.08,PI-.08);g.quadraticCurveTo(-extent+8,21,0,22);g.quadraticCurveTo(extent-8,21,extent,-12);
     g.fillStyle=linear(g,0,-10,0,22,'#73d5ca65','#74cec3cb','#8edaca00');g.fill();g.restore();
     arc(g,0,-13+level,extent,14,.14,3,'#f3fff8cc',2.2);
     arc(g,1,-12+level,extent+3,17,.21,2.88,'#dafff0ad',1.1);
   })
 }
 g.restore()
}
function drawEffects(g,z) {
 for(let p of z.fx) {
  let u=sat(p.time/p.life);
  fade(g,min(1,(1-u)*4),()=>{
   const a=p.rot+u*p.spin,r=p.size*(1-smooth(.68,1,u));
   if(p.type==='love')heart(g,p.x,p.y,r,a,p.color);
   else if(p.type==='twinkle'){glint(g,p.x,p.y,r,p.color,a);glint(g,p.x,p.y,r*.43,'#fffff5',a)}
   else if(p.type==='bubble')bubble(g,p.x,p.y,r);
   else if(p.type==='blob'){
     disk(g,p.x,p.y,r*.87,r*1.22,shade(g,p.x,p.y,r*1.12,['#e8a16f','#af693c','#74351e'],p.x-.3*r,p.y-.43*r),a);
     disk(g,p.x-r*.3,p.y-r*.45,r*.25,r*.14,'#ffe5bdce',-.6)
   }else if(p.type==='drop')drop(g,p.x,p.y,r,a);
   else {g.translate(p.x,p.y);g.rotate(a);rect(g,-r*.3,-r*.66,r*.62,r*1.3,r*.2,p.color)}
  })
 }
}
function waitingMark(g,z) {
 if(z.idx>3||z.power>.05||z.finish>0||z.book)return;
 const {t,idle,hinted,cy,px}=z;
 if(idle<1.9)return;
 let a=smooth(1.9,2.55,idle),fx=210+px,fy=cy;
 if(hinted&&z.missed){
   fx+=z.missed.x;fy+=z.missed.y;
   let r=(t*1.35)%1;
   fade(g,a*(1-r),()=>arc(g,fx,fy,15+r*16,15+r*16,0,TAU,'white',3));
   fade(g,a,()=>{glint(g,fx,fy,10+1.5*sin(t*4),'#fff5be');glint(g,fx,fy,6,'white')});
   return
 }
 if(z.progress>.02)return;
 let k=(idle-1.9)%4.4;
 if(k>2.65)return;
 let u=smooth(0,.34,k)*smooth(2.65,2.25,k);
 let x=fx+67*sin(k*3.3-1.17),y=fy+48+9*cos(k*3.05);
 fade(g,u*.87,()=>{
   let path=new Path2D();
   for(let i=0;i<14;i++) {
     let v=k-i*.04;
     if(v<0)break;
     path.lineTo(fx+67*sin(v*3.3-1.17),fy+48+9*cos(v*3.05))
   }
   form(g,path,null,5,'#ffffff80');
   disk(g,x,y,13,13,'#fffceb5c');arc(g,x,y,13,13,0,TAU,'#ffffeaaf',2);
   g.save();g.translate(x,y);g.rotate(-.28);
   g.shadowColor='#60320c6f';g.shadowBlur=6;g.shadowOffsetY=3;
   form(g,'M-5 22 L-5 4 C-5 -2 4 -2 4 4 L4 16 Q7 12 12 17 Q16 15 19 20 Q26 18 26 26 L24 40 Q23 45 17 45 H3 Q-3 45 -9 35 L-16 24 C-20 16 -11 14 -5 22Z','#fffefb',1.5,'#efbc7c');
   g.restore()
 })
}

