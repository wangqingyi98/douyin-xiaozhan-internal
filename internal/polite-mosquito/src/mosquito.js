/* Fully articulated little gentleman. The mouth, straw, six feet, antennae
   and both wing joints move independently. The point of contact is (0,79). */
(function(root){
'use strict';
const coat=['#7986a9','#3f486b','#242646','#141633'],gold=['#fff7aa','#ffd451','#f49228','#bd481c'];
const velvet=['#fff2cf','#ff826b','#d83748','#861e37'];
function artist(ink){
 const {c,path,line,grad,glow,el,ball,PI,sin,cos,spark}=ink;
 const navy='#191c39',goldRim='#ffc869',snow='#fff9e8';
 const wingPath='M0 0 C3 -26 43 -104 71 -95 C102 -85 77 -39 23 -9 Q5 1 0 0Z';
 function wing(a,scale,rear){
  c.save();c.rotate(a);c.scale(scale,scale);
  const shape=path(wingPath,grad(10,-84,7,0,'#fffdeb','#d4fbfff2','#92e5f6c4','#6db2e1a8'),rear?'#ffd6a0':'#fff6d4',2.6);
  c.save();c.clip(shape);
  for(let i=0;i<6;i++){
   const d=i/5;
   line('#e9ffffaf',1.16,3,-4,18+24*d,-30,36+44*d,-92+24*d);
   line('#8ab1d798',.7,3,-3,18+24*d,-28,36+44*d,-90+24*d);
  }
  line('#ffffff92',1.6,13,-38,33,-30,62,-48);
  line('#ffffff93',.9,30,-69,49,-54,78,-62);
  el(53,-78,22,5,'#ffffffa8',null,1,-.66);el(70,-87,5,3,'#fff');
  c.restore();
  c.restore();
 }
 function feeler(x,y,dx,dy,crushed){
  const peak=crushed?13:38;
  line(navy,4,x,y,x,y-peak,dx,dy-27,dx,dy);
  line('#a38c9c',1.05,x-1,y,x-1,y-peak,dx-1,dy-27,dx-1,dy);
  ball(dx,dy,6.5,7,gold,'#713530',1.6);el(dx-2,dy-2.4,2,1.52,snow);
 }
 function eye(x,y,k,happy,hurt,angry,drift){
  c.save();c.translate(x,y);
  if(hurt){
   line('#fbd68b',5.4,-8,-8,8,8);line('#fbd68b',5.4,8,-8,-8,8);
  }else if(k<.15||happy){
   line('#191329',6,-12,2,0,happy?-11:9,12,2);
   line('#ffe7bc',2.9,-12,1,0,happy?-12:8,12,1);
  }else{
   c.scale(1,k);
   ball(0,0,18.7,22.4,['#fffffa','#fffdeb','#ffebc6','#d99269'],'#272238',2);
   c.translate(drift,angry?-.8:2.3);
   ball(0,0,13.95,17.6,['#51496d','#34254b','#181829','#18142c']);
   el(.3,0,10.9,15,'#0b0d1f');
   line('#937390',1.42,-8,12,1,17,7,12);
   el(-4.2,-7,5.3,6.1,'white');el(5.1,-.2,2.34,2.4,'#fff');
   el(-6.7,6.3,1.4,1.5,'#a5f3ff');
  }
  c.restore();
 }
 function bow(t){
  c.save();c.translate(7,39);c.rotate(-.1+sin(t*6)*.053);
  for(const dir of [-1,1]){
   c.save();c.scale(dir,1);
   path('M0 0 Q13 -14 19 -11 Q24 -9 22 1 Q23 13 17 12 Q11 11 0 4Z',
    grad(14,-10,15,11,'#ffad83','#ff5652','#bb2044','#6b2546'),'#512338',1.8);
   line('#a01e40',1.9,6,2,12,0,16,1);line('#ffbd92',1.45,7,-3,14,-9,17,-8);
   c.restore();
  }
  ball(0,0,7.4,7.9,velvet,'#6b2635',1.2);
  c.restore();
 }
 function abdomen(t,fill,flight,hurt){
  c.save();c.translate(62+5*fill,-3-4*flight+sin(t*6)*2);c.rotate(-.26+.27*fill+.05*sin(t*4));
  c.scale(.82+.34*fill,.78+.43*fill+.014*sin(t*15));
  path('M31 -2 Q62 -10 57 -1 Q57 3 31 7Z','#202239');
  c.save();
  const belly=path('M-42 0 C-43 -51 26 -57 48 -10 Q56 5 40 21 C18 52 -42 44 -42 0Z',
    glow(-8,-28,77,'#fffdaf','#ffcf4c','#ff8830','#c64c31','#692641'),'#341e37',2.8);
  c.clip(belly);
  path('M-33 -39 Q-9 1 -26 42 L-11 43 Q5 2 -13 -46Z',grad(-20,-42,-12,45,'#827185','#4d3750','#382544','#49253a'));
  path('M-2 -46 Q24 -1 2 46 L12 45 Q35 -1 6 -44Z',grad(0,-43,6,42,'#a87364','#924232','#97362b','#722833'));
  c.save();c.globalAlpha*=.45+fill*.4;
  path('M12 -29 C30 -35 54 -3 37 18 Q20 38 6 30 Q38 0 12 -29Z',glow(26,-20,51,'#fff3a6','#ffb33d','#e54930'));
  c.restore();
  line('#ffefb894',2,-4,-37,16,-42,40,-20,45,-11);
  el(19,-20,12,5.8,'#fff8c8ca',null,1,.43);el(34,-10,3,2.5,'#fff7e8e1');
  for(let i=0;i<8;i++)el(17+i*3%16,23-(i*7+t*19)%25,1+i%3*.38,1+i%3*.38,'#ffe7a994');
  c.restore();
  c.restore();
 }
 function limbs(t,fly,back,dead){
  for(let i=0;i<3;i++){
   const z=(i-1),x=18+27*z,y=14+4*inter(i),phase=t*8+i*2.5+(back?PI:0),q=(back?-1:1);
   const mx=x+z*22+q*12+sin(phase)*fly*8,my=40+cos(phase)*fly*11-9*inter(i);
   const tx=mx+z*16+q*12+(fly?sin(phase+1)*12*fly:0),ty=78-fly*(14+sin(phase)*8)-Math.abs(z)*3;
   const color=back?'#252038':'#24213b';
   line(color,back?4:4.5,x,y,mx+4,17,mx,my);
   line(color,3.7,mx,my,mx-3,ty-4,tx,ty);
   line('#b18680',1,mx-1,my,mx-4,ty-5,tx-1,ty-2);
   el(mx,my,3.08,3.05,color);el(tx,ty,5.9,3.3,color,null,1,.07);
   el(tx-1,ty-.85,3.1,1.3,goldRim);
  }
 }
 function inter(i){return i===1?1:0}
 return function hero(s,x,y,scale,dir,seat){
  const t=s.t,dead=s.phase==='hit'||s.phase==='lose',happy=s.phase==='away'||s.phase==='win';
  const sip=s.phase==='sip'&&!s.sliding,flight=Math.max(0,Math.min(1,s.y/72)),stress=s.warning>.5;
  const squish=dead?(s.phase==='hit'&&s.pt<.5?.12:.55+.028*sin(t*12)):1;
  const roll=happy?.105*sin(t*5):flight*(.053*sin(t*4)+s.wind*.067);
  const blink=Math.min(1,Math.abs((t+1.34)%3.47-1.73)*14),breath=sip?.012*sin(t*24):.012*sin(t*6);
  c.save();c.translate(x,y);c.scale(dir*scale,scale);c.scale(1-breath+(dead?.18:0),squish+breath);
  c.rotate(roll);c.translate(0,-79);
  const flap=sin(t*(flight?53:21));
  limbs(t,flight,true,dead);
  c.save();c.translate(19,-14);c.globalAlpha*=.81;
  wing(-1.29+flap*.19,.88,true);
  c.restore();
  abdomen(t,s.fill,flight,dead);
  ball(17,1,37,33,coat,navy,2.5);
  c.save();c.translate(24,-15);
  if(flight>.45){c.save();c.globalAlpha*=.19;wing(.19-flap*.26,.99);c.restore()}
  wing(.22+flap*(flight?.27:.061)+(flight?0:.3),1.01,false);
  c.restore();
  limbs(t,flight,false,dead);
  c.save();
  const nod=s.phase==='win'?.2*sin(Math.min(1,s.pt/.65)*PI):0;
  c.translate(-12,sip?sin(t*17)*1.07:0);c.rotate(nod);
  feeler(-24,-31,-53+sin(t*4)*3,-64+cos(t*7)*4,dead);
  feeler(7,-36,18+sin(t*4)*4,-75+sin(t*6)*5,dead);
  const head=path('M-49 0 C-50 -30 -33 -48 -4 -49 C29 -50 47 -29 46 1 C45 27 29 39 -2 39 C-32 39 -49 26 -49 0Z',
   glow(-23,-41,97,'#a8a1c0','#626c95','#414668','#242542','#14152e'),'#221d38',2.4);
  c.save();c.clip(head);
  el(-34,-33,35,22,glow(-35,-33,30,'#ffd89791','#ffe1b200'));
  for(let i=0;i<38;i++){
   const a=i*.4,u=42*cos(a),v=40*sin(a)-6;
   line('#ebccff30',1.2,u,v,u-2.4,v+1);
  }
  c.restore();
  line('#ffe4aab8',1.65,-45,-18,-33,-49,-15,-46);
  for(const d of [-1,1]){
   const X=d*34-3,Y=15;
   el(X,Y,12,8,glow(X,Y,11,'#ff9199','#ee557933','#f6928100'));
   for(let j=-1;j<=1;j++)line('#ffbfa0',1.4,X+j*3,Y-1,X+j*3-1,Y+1);
  }
  const peek=sip?1.7:flight?2.3:1;
  eye(-23,-3,blink,happy,dead,stress,peek);eye(15,-3,blink,happy,dead,stress,peek);
  const brow=stress?4:0;
  line('#25213c',3.6,-36,-26-brow,-32,-33-brow,-24,-31-brow);
  line('#25213c',3.6,7,-32-brow,16,-35-brow,22,-28-brow);
  c.restore();
  bow(t);
  // The drinking tube ends exactly on the glowing bead when landed.
  const mouthX=-17,mouthY=17,kneeX=-20-12*flight,kneeY=43+sin(t*6)*1.34;
  const tipX=flight?-33+sin(t*5)*7:0,tipY=flight?60+cos(t*4)*3:79;
  line('#16182c',6.9,mouthX,mouthY,kneeX,kneeY,tipX,tipY);
  line('#62516c',3.6,mouthX-1,mouthY,kneeX-1,kneeY,tipX-1,tipY);
  line('#fff1ae',1.16,mouthX-2,mouthY+1,kneeX-2,kneeY,tipX-2,tipY);
  if(sip&&!s.full)for(let j=0;j<2;j++){
   const a=1-((t*2.8+j/2)%1),b=1-a;
   el(b*b*mouthX+2*b*a*kneeX+a*a*tipX,b*b*mouthY+2*b*a*kneeY+a*a*tipY,1.61,2.4,'#ffda5d');
  }
  ball(mouthX,mouthY,6.4,5.5,['#dccfff','#8c81a4','#39314e','#211b33'],navy,1.3);
  el(tipX,tipY,3.4,2.9,'#f0a15d','#412638',1);
  if(stress&&!dead&&!happy){
   const a=.78+.12*sin(t*21);
   c.save();c.translate(-68,-29);c.scale(a,a);c.rotate(-.43);
   path('M0 -10 C-2 -6 -13 6 -3 9 C4 12 9 5 5 -1Z','#8bebff','#164559',1.5);el(-3,4,1.5,2.6,'white');c.restore();
  }
  c.restore();
  if(dead){
   for(let i=0;i<4;i++){const a=t*4+i*PI*.5;spark(x+64*cos(a),y-76*scale+8*sin(a),8,'#fff4a3',a)}
  }
 };
}
root.SipHero={artist};
})(globalThis);
