// Game-specific title scene. Only the labelled button accepts a tap.
const cfg={"lines":["我的影子","不想上班"],"hint":"移动太阳，找出偷懒的影子","cta":"找出偷懒的人","palette":["#f4ab65","#ffebac","#da7751","#352039","#a72c16","#392747","#fff4d0"],"dark":false,"theme":0,"seed":38};
export function createFeed(app){
 const {ctx:c,rect,text,clamp}=app;
 const [topColor,hot,foot,ink,accent,action,cream]=cfg.palette;
 let clock=0,pressed=null,cta=null,mat=null,stamp='';
 const dark=cfg.dark;
 function star(x,y,r,color){
  c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y-r*.1,x,y-r*1.27);
  c.quadraticCurveTo(x,y-r*.1,x+r,y);c.quadraticCurveTo(x,y+r*.1,x,y+r*1.27);
  c.quadraticCurveTo(x,y+r*.1,x-r,y);c.fillStyle=color;c.fill()
 }
 function scenery(H,cy){
  const key=H+'|'+cy;
  if(stamp===key&&mat)return;
  stamp=key;if(!mat)mat=document.createElement('canvas');
  mat.width=630;mat.height=Math.ceil(1.5*H);
  const g=mat.getContext('2d');g.scale(1.5,1.5);
  const grad=g.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,topColor);grad.addColorStop(.4,hot);grad.addColorStop(.84,foot);grad.addColorStop(1,ink);
  g.fillStyle=grad;g.fillRect(0,0,420,H+1);
  g.save();g.translate(210,cy);
  const gl=g.createRadialGradient(0,0,40,0,0,316);
  gl.addColorStop(0,cream+'66');gl.addColorStop(1,cream+'00');
  g.fillStyle=gl;g.fillRect(-304,-412,608,825);
  if(cfg.theme===1){
   g.save();g.rotate(-.25);g.strokeStyle=cream+'33';g.lineWidth=1.25;
   g.beginPath();for(let j=-19;j<20;j++){
    g.moveTo(48*j,-1024);g.lineTo(48*j,1024);g.moveTo(-729,48*j);g.lineTo(729,48*j)
   }g.stroke();g.restore()
  }else if(cfg.theme===2){
   for(let j=0;j<6;j++){
    g.beginPath();g.arc(0,0,152+j*10,0,2*Math.PI);
    g.strokeStyle=cream+(j%3?'27':'43');g.lineWidth=j%3?1:2;g.stroke()
   }
  }else{
   g.fillStyle=cream+(dark?'0e':'22');
   for(let j=0;j<22;j++){
    g.rotate(Math.PI/11);g.beginPath();g.moveTo(0,0);g.lineTo(-53,-988);g.lineTo(53,-988);g.closePath();g.fill()
   }
  }
  g.restore();
  let seed=cfg.seed+29;
  const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  for(let j=0;j<96;j++){
   const x=rand()*420,y=rand()*H,r=rand()*rand()*17+1;
   g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=cream+(r>6?'14':'33');g.fill();
   if(j%4===1&&r>6){g.strokeStyle=cream+'4c';g.lineWidth=1.2;g.stroke()}
  }
  for(let j=0;j<4;j++){
   const y=.81*H+j*H*.052;
   g.beginPath();g.moveTo(-2,y);
   g.bezierCurveTo(136,y-67,286,y+79,422,y-46);
   g.lineTo(422,H+1);g.lineTo(-2,H+1);g.closePath();
   g.fillStyle=j%2?ink+'19':cream+'13';g.fill()
  }
 }
 function headline(s,y,n,max,k,tilt,strong){
  c.save();c.translate(210,y);c.rotate(tilt);
  c.font='400 '+n+'px '+app.face;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  const w=c.measureText(s).width;if(w>max)c.font='400 '+n*max/w+'px '+app.face;
  const width=strong?5:4;
  for(const [lw,color,dy] of [[width*2.25,ink,3.7],[width*2,dark?ink:cream,0],[1.2,k,0]]){
   c.lineWidth=lw;c.strokeStyle=color;c.strokeText(s,0,dy)
  }
  c.fillStyle=k;c.fillText(s,0,0);c.restore()
 }
 function draw(dt){
  clock+=dt;const H=app.H,S=app.safe;
  const end=Math.min(S.bottom-11,H*.775),start=Math.max(S.top+6,H*.157);
  const span=Math.max(246,Math.min(612,end-start)),base=start+Math.max(0,end-start-span)*.52;
  const scale=clamp(span/497,.55,1.19),by=base+span-32*scale;
  const mid=base+span*.477;
  scenery(H,mid);c.drawImage(mat,0,0,420,H);
  const limit=Math.max(120,Math.min(351,app.band(base,base+span*.22,13)-15));
  const size=Math.min(283,span*.541,app.band(mid-span*.28,mid+span*.29,14)-3);
  const rise=Math.sin(clock*2.2)*2.65;
  c.save();c.translate(210,mid+rise);c.rotate(Math.sin(clock*1.72)*.012);
  if(app.hero)c.drawImage(app.hero,-size/2,-size/2,size,size);
  else text(c,cfg.lines.join(''),0,0,24,dark?cream:ink,700,size,'center',app.sans);
  c.restore();
  const glints=[[-.53,-.267,9],[.43,-.427,6],[-.39,.394,6],[.514,.266,11],[-.57,.212,4],[.52,-.35,4]];
  for(let j=0;j<glints.length;j++){
   const [x,y,r]=glints[j];
   star(210+x*size,mid+y*size+rise*.44,r*scale*(.94+.18*Math.cos(clock*3+j)),cream)
  }
  const long=cfg.lines[1].length>6;
  headline(cfg.lines[0],base+span*.042,(long?49:42)*scale,limit,dark?cream:ink,-.045,false);
  headline(cfg.lines[1],base+span*.142,(long?46:54)*scale,limit,accent,-.042,true);
  const hintY=base+span*.794,limitHint=Math.min(270,app.band(hintY-18,hintY+18,12)-4);
  text(c,cfg.hint,210,hintY,18.6*scale,dark?cream:ink,700,limitHint,'center',app.sans);
  const ww=Math.min(247*scale,app.band(by-35*scale,by+35*scale,13)-6);
  const hh=57*scale,l=210-ww*.5,y=by-hh/2+(pressed?4:0),fg=dark?ink:cream;
  cta={x:l,y:by-hh*.53,w:ww,h:hh+5};
  rect(c,l,by-hh/2+5,ww,hh,hh/2,ink,ink,3.2);
  rect(c,l,y,ww,hh,hh/2,action,ink,3);
  rect(c,l+4.6,y+4.6,ww-9.2,hh-9.2,hh/2,null,cream+'99',1.4);
  const level=app.book.p.level,caption=level>1?'继续第 '+level+' 关':cfg.cta;
  text(c,caption,201,y+hh/2+.5,23*scale,fg,750,ww*.706,'center',app.sans);
  const ax=210+ww*.344+Math.sin(clock*4)*1.35;
  c.beginPath();c.lineWidth=3.4*scale;c.lineJoin=c.lineCap='round';c.strokeStyle=fg;
  c.moveTo(ax-4,y+hh*.373);c.lineTo(ax+3,y+hh*.5);c.lineTo(ax-4,y+hh*.627);c.stroke();
  return true
 }
 function input(type,x,y,k){
  const inside=cta&&x>=cta.x&&x<=cta.x+cta.w&&y>=cta.y&&y<=cta.y+cta.h;
  if(type==='down'&&inside&&pressed===null)pressed={x,y,k};
  if(pressed&&k===pressed.k){
   if(type==='cancel'||Math.hypot(pressed.x-x,pressed.y-y)>19){pressed=null;return}
   if(type==='up'){pressed=null;if(inside){app.buzz();app.enter()}}
  }
 }
 return {draw,input,cancel(){pressed=null}}
}

