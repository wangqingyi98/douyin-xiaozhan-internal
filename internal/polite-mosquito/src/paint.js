(function(root){
'use strict';
const clip=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
function create(canvas,pictures){
 const c=canvas.getContext('2d',{alpha:false,desynchronized:true});
 const ink=SipInk.tools(c),{path,grad,glow,sin,cos,PI,el,line,spark,ball}=ink;
 const hero=SipHero.artist(ink),{fan,drawHands}=SipHazards.artist(ink);
 const plate=document.createElement('canvas');
 const imgs=pictures.map(src=>{const a=new Image();a.decoding='async';a.src=src;return a});
 let H=890,arm=560,zoom=1,R=1,lastKey='',dir=1;
 function size(h,r){
  H=h;arm=H*.631;zoom=clip(H/830,.815,1.13);R=r;
  plate.width=canvas.width=Math.round(420*r);plate.height=canvas.height=Math.round(H*r);
  c.setTransform(R,0,0,R,0,0);c.lineCap=c.lineJoin='round';lastKey='';
 }
 function bake(s){
  const chapter=s.L.chapter,scene=Math.floor(chapter/2),picture=imgs[scene];
  const loaded=picture.complete&&picture.naturalWidth>0;
  const key=chapter+'-'+loaded;
  if(key===lastKey)return;
  lastKey=key;
  const b=plate.getContext('2d',{alpha:false}),{path,el,grad,line,glow}=SipInk.tools(b);
  b.setTransform(R,0,0,R,0,0);b.lineCap=b.lineJoin='round';
  b.fillStyle=['#173745','#32472b','#3c264d'][scene];b.fillRect(0,0,420,H);
  if(loaded)b.drawImage(picture,0,0,420,H);
  if(chapter%2){
   b.fillStyle=['#16287640','#892f3638','#1e194f42'][scene];b.fillRect(0,0,420,H);
  }
  b.fillStyle=grad(0,0,0,H,[0,'#0e10235c'],[.21,'#120e270c'],[.43,'#12102416'],[.7,'#0f142a13'],[.90,'#180f27b0'],[1,'#241629c9']);
  b.fillRect(0,0,420,H);
  b.save();b.translate(0,arm);b.scale(1,zoom);
  b.save();b.translate(210,76);b.scale(1,.20);el(0,0,413,413,glow(0,0,412,'#371329c4','#36122c94','#300f2700'));b.restore();
  // Rounded forearm, with a knitted cuff on the left and soft reflected light.
  const skin=path('M-90 -7 Q52 -24 195 -18 C294 -15 327 -22 452 -13 L483 81 C323 66 169 107 -69 106Z',
   grad(176,-19,183,99,[0,'#ffdfa8'],[.12,'#ffd092'],[.34,'#f6ac79'],[.63,'#e4805c'],[.85,'#b34e44'],[1,'#773144']),'#bc5f46',1.4);
  b.save();b.clip(skin);
  b.fillStyle=grad(0,0,425,0,'#52233b70','#ffcaa322','#ffcfa833','#eb9a5900','#973e4127');
  b.fillRect(-4,-26,440,155);
  el(105,-13,276,18,grad(0,-16,0,5,'#fffde280','#fff4c600'));
  for(let i=0;i<54;i++){
   const x=(37+i*146.25)%427,y=4+((19+i*14.5)%72)+sin(i*21)*4;
   el(x,y,Math.max(.62,1.16+sin(i*4)),.78+Math.abs(sin(i))*.65,i%6?'#a7452e32':'#fff2bf43');
  }
  for(let i=0;i<4;i++){
   const x=[67,142,285,388][i],y=[39,12,51,24][i];
   el(x,y,4.8,3.2,'#b3523349');el(x+7,y-6,2.23,2.17,'#b84e3246');
  }
  line('#cc6d525b',1.5,395,49,401,59,402,78);
  line('#df815f63',1.26,390,61,392,66,393,72);
  b.restore();
  b.save();b.translate(22,0);b.rotate(.015);
  path('M-75 -25 L20 -28 Q54 28 22 117 L-77 122Z',grad(0,-28,0,120,'#fff1ca','#85d9c4','#388c90','#194364'),'#23435b',2);
  for(let i=-3;i<3;i++){
   const x=i*12;
   line('#23596863',3.4,x,-24,x+21,21,x,114);
   line('#e0fff993',1.9,x-4,-24,x+17,21,x-4,114);
   for(let j=0;j<14;j++){
    const xx=x+sin(j*PI/14)*9,yy=-18+j*9;
    line('#d9ffe06b',2.3,xx-2,yy-3,xx+2,yy+1);
   }
  }
  line('#1f57699c',5,23,-22,50,36,24,111);
  line('#ffeebc',2.4,16,-24,43,36,18,108);
  b.restore();b.restore();
 }
 function dew(x,y,r,color,lit,t){
  c.save();c.translate(x,y);c.scale(r,r);c.translate(0,-4);
  const hue=color?'#48f699':'#ffb42a';
  if(lit){
   c.save();c.scale(1,.55);
   el(0,0,74,74,glow(0,0,71,color?'#64ffbea3':'#fffcae99',color?'#56ff9400':'#fff98500'));
   el(0,0,39+5*sin(t*4),39+5*sin(t*4),null,color?'#82ffd7':'#fff6b7',2.25);
   el(0,0,32,32,null,color?'#11bc96':'#fff7e6',3);c.restore();
  }
  el(0,5,20,6,'#8f45254e');
  path('M0 -37 C-2 -30 -19 -18 -17 -7 C-15 10 15 10 17 -7 C19 -19 5 -27 0 -37Z',
   glow(-6,-24,33,'#fffde7',hue,color?'#02b694':'#ed6821',color?'#88ffdd':'#ffdb47'),lit?'#fff9d6':'#e19c5c',2);
  el(-7,-17,3.8,7,'#fffff2dd',null,1,.55);el(7,-4,3,2,'#ffffeb95');
  if(lit){spark(17,-29-sin(t*5)*3,5.3+sin(t*7)*1.7,'#fffddb');spark(-26,-13,4,'#fffeea')}
  c.restore();
 }
 function arrows(s){
  const x=SipPlay.columns[s.a.from],X=SipPlay.columns[s.a.to],dir=Math.sign(X-x);
  c.save();c.translate(x,arm+47*zoom);c.scale(dir,1);
  const l=Math.abs(X-x);c.lineCap='round';
  line('#78323291',10,0,1,l,1);
  for(let i=0;i<l/23;i++){
   const u=(i*23+s.t*72)%l;
   if(u<l-6){line('#fff9b2',3,u,-3,u+5,0);line('#fff9b2',3,u,3,u+5,0)}
  }
  c.restore();
 }
 function motes(s){
  const sky=arm-40;
  for(let i=0;i<28;i++){
   const t=s.t*(.46+i%3*.21)+i*3.78,x=14+i*191.77%390+sin(t)*8,y=93+(i*43.4)%(sky-110)+cos(t)*11;
   const a=.58+.4*sin(t*2.4),r=1+(i%6)*.28;
   c.save();c.globalAlpha=a*.72;
   el(x,y,r*3.15,r*3.15,glow(x,y,r*3.2,'#fffdd6','#ffcf7166','#ffc05200'));
   el(x,y,r*.7,r*.7,'#fff4ae');c.restore();
  }
 }
 function action(s){
  const xs=SipPlay.columns,u=s.t;
  const hover=s.phase==='ready',safe=['away','fly','win'].includes(s.phase);
  const dead=['hit','lose'].includes(s.phase);
  const y=arm+4*zoom;
  if(!safe&&!dead){
   xs.forEach((x,i)=>{
    if(s.level===1&&i!==1)return;
    if(s.level>1&&i!==s.goal){
     el(x,y+1,22*zoom,8*zoom,'#b9634052','#ffe2a28f',1.3);
     dew(x,y,.47*zoom,false,false,u);
    }
   });
  }
  drawHands(s,arm,zoom,true);
  const h=clip(s.y/126),X=s.x;
  const shade=.53-.27*h;
  c.save();c.translate(X+11,y+6);c.scale(1,.26);
  c.globalAlpha=shade;el(0,0,88,88,glow(0,0,88,'#470f35','#66192981','#60233200'));c.restore();
  const x=xs[s.goal];
  if(!dead&&!safe){
   const shrink=s.asking?0:s.ratio;
   dew(x,y,(1.12-.64*shrink)*zoom,s.full&&s.clock<=s.edge,true,u);
   if(s.asking||s.sliding)arrows(s);
  }
  if(hover||s.phase==='land'||s.sliding||s.phase==='win'){
   if(X<187)dir=1;else if(X>242)dir=-1;
   if(s.initial&&s.goal===1)dir=1;
  }
  const scoot=(X>135&&X<285?1:.28);
  const big=(s.initial&&s.level===1?1.085:1);
  const scale=zoom*(.93+.19*h)*big;
  const xpos=clip(X-dir*h*16*scoot,83*scale,420-83*scale);
  const ypos=y-s.y*zoom+(s.phase==='ready'||s.phase==='land'?(s.level===1?34:21)*h*zoom:0);
  hero(s,xpos,ypos,scale,dir);
  if(s.phase==='sip'&&!s.asking&&!s.sliding){
   const r=30*zoom;
   c.save();c.translate(x,y+2);
   c.scale(1,.47);
   c.beginPath();c.arc(0,0,r,0,PI*2);c.strokeStyle='#652b3755';c.lineWidth=8;c.stroke();
   c.beginPath();c.arc(0,0,r,PI,PI*(1+2*s.ratio));c.strokeStyle=s.clock>s.edge?'#fa6048':s.full?'#70ffad':'#fff9b6';c.lineWidth=6;c.stroke();c.restore();
  }
  drawHands(s,arm,zoom,false);
  if((s.phase==='away'||s.phase==='hit')&&s.pt<.324){
   const k=s.pt/.324;
   for(let j=0;j<12;j++){
    const a=j*PI/6,v=49+58*k;
    const xx=xs[s.goal]+cos(a)*v,yy=y+sin(a)*v*.65;
    line(j%2?'#ffefd1':'#ffd44a',3*(1-k),xx,yy,xx+cos(a)*19,yy+sin(a)*15);
   }
  }
  if(s.phase==='win'){
   const t=s.pt;
   for(let i=0;i<43;i++){
    const x=(i*77.43+18*sin(t*4+i))%440;
    const y=(t*145*(.75+.115*(i%6))+i*159.7)%H;
    spark(x,y,4+i%5,['#ffe496','#ffb369','#98ffc3','#ff936d'][i%4],t+i);
   }
  }
 }
 function draw(s){
  bake(s);
  c.save();c.drawImage(plate,0,0,420,H);
  if(s.rumble)c.translate(sin(s.t*103)*4*s.rumble,cos(s.t*80)*6*s.rumble);
  motes(s);fan(s,arm,zoom);
  action(s);
  c.restore();
 }
 return {size,draw,layout:()=>({H,arm,zoom,R,columns:SipPlay.columns})};
}
root.SipPaint={create};
})(globalThis);
