(function(root){
'use strict';
const skin=['#fff1cc','#ffc595','#ec875d','#b45440'],fur=['#fffbea','#fff3ca','#f1c898','#ce875e'];
function artist(ink){
 const {c,path,line,grad,glow,el,ball,sin,cos,PI}=ink;
 function hand(shadow){
  const edge='#863e35',black='#391a3a';
  const outline='M470 -47 Q262 -57 113 -62 Q78 -72 45 -65 C4 -73 -39 -80 -81 -69 C-98 -65 -94 -44 -78 -41 Q-90 -41 -99 -37 C-120 -27 -111 -3 -97 -2 Q-109 -1 -109 10 C-110 23 -98 30 -85 28 Q-100 32 -94 45 C-89 57 -62 55 -46 54 Q-4 51 42 61 Q80 69 111 52 L470 60Z';
  const thumb='M116 -57 Q61 -94 -6 -105 Q-42 -109 -40 -92 C-38 -70 -14 -73 2 -62 L30 -41';
  path(thumb,shadow?black:grad(-4,-102,11,-48,...skin),shadow?null:edge,2);
  path(outline,shadow?black:grad(55,-67,52,58,...skin),shadow?null:edge,2);
  if(shadow)return;
  c.save();c.clip(path(outline));
  el(45,-7,114,82,glow(17,-29,92,'#ffe5b7','#ffb77f80','#ff937800'));
  for(const [x,y,r] of [[-91,-55,15],[-110,-20,18],[-108,12,16],[-94,42,13]]){
   el(x+19,y,21,r,grad(x,y-r,x,y+r,'#fff0cf99','#fbb28460','#d06c51bb'));
   el(x+17,y-1,r*.78,r*.61,grad(x,y-r,x,y+r,'#fffdee','#ffc6ac','#f29a86'),'#c8695694',1.2);
   line('#fffef6d6',1.64,x+11,y-5,x+16,y-8,x+23,y-5);
   line('#ffedc9ac',3,x+30,y-7,x+70,y-9);
  }
  for(const [x,y] of [[-80,-41],[-97,-2],[-85,28]]){
   line('#ad5747',2.6,x,y,x+60,y-4,2,y+2);
   line('#ffdfb5',1.34,x+9,y+4,x+63,y-1,0,y+6);
  }
  for(const [x,y] of [[-41,-54],[-54,-21],[-52,11],[-41,39]]){
   line('#e79770',1.12,x,y-6,x+4,y,x+1,y+4);
   line('#df886d',.84,x-4,y-3,x-2,y+2);
  }
  line('#dd835c',1.52,97,-29,90,2,96,23);
  line('#edad7c',1.34,106,-26,102,-1,108,19);
  for(let i=0;i<4;i++)el(62+i*26,(i%2)*7-9,1.84,1.45,'#c2735577');
  c.restore();
 }
 function paw(shadow){
  const shade='#3e203d',edge='#9f613d';
  const foot='M476 -63 Q338 -70 120 -58 Q90 -66 63 -69 Q46 -70 34 -64 Q28 -73 14 -71 Q-36 -76 -56 -44 Q-84 0 -55 41 Q-30 77 9 67 L18 75 Q28 72 43 63 Q78 62 106 52 L460 72Z';
  if(shadow){
   path('M476 -63 Q338 -70 120 -58 Q61 -70 3 -68 C-20 -86 -58 -87 -62 -51 C-94 -54 -109 -17 -81 -4 C-116 11 -88 45 -63 42 C-65 83 -7 82 2 65 Q31 76 106 52 L460 72Z',shade);
   return;
  }
  path(foot,grad(80,-66,80,62,'#fff5c8','#ffcd7a','#e08e3c','#bd603b'),edge,2);
  {
   for(let i=0;i<4;i++){
    const xx=89+i*39;
    c.save();c.translate(xx,0);
    path('M-11 -59 Q-7 -28 17 -19 L11 -58Z M-24 53 Q2 41 7 21 Q9 43 1 54Z','#b76236b8');
    c.restore();
   }
   ball(8,0,72,67,fur);
   c.save();c.translate(19,0);c.rotate(PI/2);
   path('M0 -34 Q13 -51 26 -26 Q34 -10 46 1 Q57 21 32 25 Q16 25 0 18 Q-19 25 -31 26 Q-56 22 -42 -1 Q-34 -9 -25 -26 Q-13 -52 0 -34Z',glow(-20,-22,60,'#ffc2b9','#fe9988','#d86c64'),'#ca6e68',1.5);
   c.restore();
   line('#ffe6d1b6',2.7,28,-30,44,-19,38,-8);
  }
  for(const [x,y,a] of [[-30,-51,.49],[-60,-24,.16],[-60,20,-.13],[-34,48,-.52]]){
   c.save();c.translate(x,y);c.rotate(a);
   {
    ball(0,0,36,25,fur,'#dd9d684a');
    ball(0,1,17,13,['#ffd9c6','#ffaaa0','#ea786d','#be5758']);
    el(-8,-3,6,2.7,'#fff0dfac',null,1,-.54);
    line('#fff9eb',1.54,-30,-11,-22,-20,-7,-21);
   }
   c.restore();
  }
 }
 function drawHands(s,arm,zoom,shade){
  if(s.shadow<.015)return;
  const k=s.slam,a=s.a;
  const target=SipPlay.columns[a.to];
  for(const dir of a.duo?[1,-1]:[a.side]){
   const end=target+dir*(a.duo?83:0),edge=dir===1?568:-148;
   const m=shade?.10+.90*Math.pow(s.shadow,.84):Math.pow(k,1.26);
   const x=end+(edge-end)*(1-m),y=arm+(shade?22:-8)-((1-m)*(shade?39:176)+s.knock*4);
   if(!shade&&(x< -126||x>546))continue;
   c.save();c.translate(x,y);c.scale(dir*zoom,zoom);
   if(shade){c.globalAlpha*=Math.min(.43,.52*s.shadow);c.scale(1.22,.67)}
   c.rotate(-.1-.51*(1-m));
   if(a.paw)paw(shade);else hand(shade);
   c.restore();
  }
 }
 function fan(s,arm,zoom){
  if(!s.wind)return;
  const t=s.t,dir=s.wind,front='#b7e6dd',back='#366b6e';
  c.save();c.translate(dir===1?34:386,arm-158*zoom);c.scale(dir*zoom*.84,zoom*.84);
  c.rotate(.047*sin(t*20));
  line('#163c4f',21,-7,48,-11,158);line('#92d6c7',13,-6,53,-10,152);
  el(-13,2,72,79,grad(-83,0,33,0,back,front,back),'#0f3d49',2);
  c.scale(.78,1);
  ball(0,0,79,79,['#16404d','#356372','#57848b','#d2ebe3'],'#cefff1',2.3);
  c.save();c.rotate(t*14.5);
  for(let i=0;i<4;i++){
   path('M-8 2 C-54 -51 9 -84 28 -58 C46 -31 7 -36 7 0Z',grad(0,-60,17,5,'#ffe887','#ffb65caa','#fa935e'),'#ffef9977');
   c.rotate(PI*.5);
  }
  c.restore();
  for(let i=0;i<28;i++){const a=i*PI/14;line('#d4fcef96',1.28,9*sin(a),9*cos(a),75*sin(a),75*cos(a))}
  for(const r of [23,44,62,76])el(0,0,r,r,null,'#a7e4cf',1.3);
  ball(0,0,16,16,['#fff3bc','#76d2c6','#31888b']);
  c.restore();
  c.save();c.translate(dir===1?0:420,arm-120*zoom);c.scale(dir,1);
  for(let i=0;i<7;i++){
   const u=(t*.97+i*.414)%1,x=12+u*360,y=-69+i*19+sin(t*5+i*1.4)*6;
   c.save();c.globalAlpha*=sin(u*PI)*.67;
   line('#e2ffef',1.17+i%3*.61,x,y,x+22,y-8,x+62,y-3,x+93,y-11);
   c.restore();
  }
  c.restore();
 }
 return {fan,drawHands};
}
root.SipHazards={artist};
})(globalThis);
