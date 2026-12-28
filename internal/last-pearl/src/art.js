/* Canvas art is expressed in cup units. The shader and the collision model share
   the same origin, radius and clockwise angles. Photo atlases supply material only. */
(function(root){
'use strict';
const PI=Math.PI,TAU=PI*2,cos=Math.cos,sin=Math.sin,clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x)),ease=u=>(u=clamp(u),u*u*(3-2*u));
const bean='#482417',red='#bf311c',paper='#fff8dc',sea='#006555';
function color(g,stops){stops.forEach((k,i)=>Array.isArray(k)?g.addColorStop(...k):g.addColorStop(i/(stops.length-1),k));return g}
function disk(c,x,y,r,paint){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=paint;c.fill()}
function egg(c,x,y,w,h,paint,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=paint;c.fill()}
function haze(c,x,y,w,h,col,rot=0){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(w,h);
 disk(c,0,0,1,color(c.createRadialGradient(0,0,0,0,0,1),[col,col.slice(0,7)+'00']));c.restore()
}
function round(c,x,y,w,h,r,bg,line,d=1){
 const p=new Path2D();r=Math.min(w/2,h/2,r);
 p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();
 if(bg){c.fillStyle=bg;c.fill(p)}
 if(line){c.strokeStyle=line;c.lineWidth=d;c.stroke(p)}
 return p
}
function stroke(c,p,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke(typeof p==='string'?new Path2D(p):p)}
function ring(c,x,y,r,a,b,col,w){
 c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function glyph(c,text,x,y,size,ink,weight=700,edge,style='normal'){
 c.font=style==='pop'?'400 '+size+'px PearlPop, "Microsoft YaHei", sans-serif':weight+' '+size+'px "PingFang SC", "Microsoft YaHei", sans-serif';
 c.textAlign='center';c.textBaseline='middle';
 if(edge){c.lineWidth=edge[1];c.strokeStyle=edge[0];c.strokeText(text,x,y)}
 c.fillStyle=ink;c.fillText(text,x,y)
}
function tile(w,h){const can=document.createElement('canvas');can.width=Math.round(w);can.height=Math.round(h);return can}
function layout(H,dpr,padTop,padBottom){
 const top=padTop+17,bottom=padBottom+19;
 const span=H-top-bottom,short=span<728;
 const scale=clamp((span-229)/425,.79,.945);
 const cy=Math.round(top+span*.505+5);
 const R=180*scale,lip=211*scale,left=210;
 return {H,dpr,top,bottom,span,short,scale,cy,R,lip,left,lipTop:cy-lip,lipBottom:cy+lip,
  lowerY:Math.round((cy+lip+H-bottom)*.5-5)}
}
function glassImage(pictures,G){
 const {H,dpr,scale,cy}=G;
 const canvas=tile(420*dpr,H*dpr),c=canvas.getContext('2d',{alpha:false});
 c.scale(dpr,dpr);const w=scale*1024*211/462,sx=210-498*w/1024,sy=211/475*scale;
 const upper=cy-(716-218)*sy,lower=cy+(1230-716)*sy,img=pictures.glass;
 c.fillStyle='#ffe1a1';c.fillRect(0,0,420,H);
 function strip(x,y,width,height){
  c.drawImage(img,0,x,1024,width,sx,y,w,height);
  if(sx>0)c.drawImage(img,0,x,14,width,0,y,sx+1,height);
  if(sx+w<420)c.drawImage(img,1010,x,14,width,sx+w-.5,y,421-sx-w,height)
 }
 strip(0,0,218,upper+.7);strip(218,upper,1012,lower-upper+.5);strip(1230,lower,306,H-lower);
 const wash=color(c.createLinearGradient(0,0,0,H),['#fff8d745',[.23,'#fff6df00'],[.77,'#ffeaac00'],'#ffebbb5c']);
 c.fillStyle=wash;c.fillRect(0,0,420,H);
 return canvas
}
function sprites(source){
 const cells=[[51,53,520,523],[662,60,542,510],[49,667,531,542],[659,670,543,536]];
 return cells.map(([x,y,w,h],i)=>{
  const res=i===3?192:245;
  const a=tile(res,res),g=a.getContext('2d');
  g.imageSmoothingQuality='high';g.drawImage(source,x,y,w,h,0,0,res,res);
  return a
 })
}
function splash(c,x,y,r,alpha){
 c.save();c.globalAlpha*=alpha;c.translate(x,y);
 const g=color(c.createRadialGradient(-r*.2,-r*.28,0,0,0,r),['#fff3d242','#fcdda266','#bc622165','#ffe9b5']);
 disk(c,0,0,r,g);egg(c,-r*.33,-r*.36,r*.3,r*.15,'#fffdf2f4',-.7);c.restore();
}
function edge(c,s,t){
 c.save();
 const filter=color(c.createRadialGradient(0,0,133,0,0,183),['#9a4c1800',[.53,'#83360300'],[.86,'#72330f1c'],'#5f1c035e']);
 disk(c,0,0,182,filter);
 ring(c,0,0,178,-2.82,-.45,'#70250336',5.5);
 ring(c,0,0,179,.09,2.25,'#fff3d48c',2.7);
 for(let i=0;i<4;i++){
   const a=1.127+i*.073+.018*sin(t+i);
   ring(c,0,0,176-i%2,a,a+.036,'#fffaddad',1.1)
 }
 const h=s.tilt||{x:0,y:0},u=Math.hypot(h.x,h.y);
 if(u>.025&&s.phase==='play'){
  c.globalAlpha=clamp(u*.89);
  const k=Math.atan2(h.y,h.x);c.rotate(k);
  disk(c,0,0,180,color(c.createLinearGradient(-180,0,180,0),['#fff7de87','#fff3d000','#77320765']));
  ring(c,0,0,172,-.59,.59,'#fff8d575',3.5);
  for(let j=-1;j<=1;j++)stroke(c,'M'+(131+j*13)+' -8 l8 8 -8 8','#fffddd',2.9);
 }
 c.restore();
 if(s.rim&&s.phase!=='win'){
  const r=s.rim,angle=r.angle,w=r.half,p=r.power,a=clamp(r.warning+.34+p);
  c.save();c.rotate(angle);c.globalAlpha=a;
  const pulse=1+sin(t*14)*.08;
  ring(c,0,0,173,-w,w,p>.1?'#9e1a12ea':'#75300eca',8*pulse);
  ring(c,0,0,173,-w,w,p>.1?'#ff6c36':'#ffd054',5*pulse);
  ring(c,0,0,170,-w,w,'#ffffe7',1.6);
  if(p>.02){
   const path=new Path2D();path.arc(0,0,180,-w,w);path.lineTo(0,0);path.closePath();
   c.fillStyle=color(c.createRadialGradient(0,0,70,0,0,178),['#d6421b00','#c5370f25','#a42e14aa']);c.fill(path)
  }
  for(let j=-2;j<=2;j++){
   c.save();c.rotate(j*w/2.7);
   const v=(t*(1+p)+.09*j+1)%1;
   c.globalAlpha=a*(.52+.48*sin(PI*v));
   c.translate(137+19*v,0);
   for(const [col,b] of [['#8a230e',6.7],['#fff5bc',3.6]])stroke(c,'M-6 -7L2 0 -6 7',col,b);c.restore()
  }
  c.restore();
 }
}
function ice(c,img,b,t,i){
 const r=b.r,z=b.angle,shift=Math.sin(i*4+t*1.65),m=clamp(Math.hypot(b.vx,b.vy)/270);
 c.save();c.translate(b.x,b.y);c.rotate(z);
 const dx=cos(.93-z)*(4.2+m*2),dy=sin(.93-z)*(4.2+m*2);
 haze(c,dx,dy,r*1.78,r*1.64,'#562908a3');
 round(c,-r+dx,-r+dy,2*r,2*r,r*.38,'#753c181e');
 round(c,-r*1.03,-r*.986,2.06*r,2.06*r,r*.38,'#ffe3b24a','#fff5db70',1.6);
 const d=1+.012*shift;
 c.scale(d,2-d);c.globalAlpha=.935;
 c.drawImage(img,-r*1.067,-r*1.057,r*2.134,r*2.114);
 c.globalAlpha=1;
 // Fixed world-space sun on the turning facets.
 const light=Math.cos(z*4+t*.16+i*2);
 c.save();
 c.clip(round(c,-r,-r,2*r,2*r,r*.36));
 let g=color(c.createLinearGradient(-r*cos(z-.7),r*sin(z-.7),r*cos(z-.7),-r*sin(z-.7)),['#fffffdaa','#bcfdff20','#bdfaff0e','#d4ebff62']);
 c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);
 const px=.18*r+light*r*.88;
 c.globalAlpha=.71*Math.max(.11,1-Math.abs(light));
 c.rotate(.4-z*.23);const v=r*.34;
 c.fillStyle=color(c.createLinearGradient(px-v,0,px+v,0),['#ffffff00','#faffff9c','#ffffff00']);c.fillRect(px-v,-r*1.5,2*v,r*3);c.restore();
 c.rotate(-z);
 const a=.52+.47*sin(2.6*t+i*3.15+z*7);
 c.globalAlpha=a*a;
 c.translate(-.43*r,-.79*r);
 if(a>.08){
  const d=2+5*a;
  c.fillStyle='#fffdf5';
  c.beginPath();c.moveTo(-d,0);c.quadraticCurveTo(0,-.4,0,-d*1.48);c.quadraticCurveTo(.4,0,d,0);c.quadraticCurveTo(0,.32,0,d*1.48);c.quadraticCurveTo(-.42,0,-d,0);c.fill()
 }
 c.restore()
}
function stripeTexture(other){
 const can=tile(990,162),c=can.getContext('2d');
 c.scale(2.7,2.7);c.translate(0,30);
 c.fillStyle=other?'#168a81':'#ee4c49';c.fillRect(-2,-30,383,60);
 c.fillStyle='#fff9df';
 for(let j=-2;j<14;j++){
  c.beginPath();const x=j*36+3;
  c.moveTo(x+17,-30);c.bezierCurveTo(x+23,-12,x+9,15,x-10,30);
  c.lineTo(x+5,30);c.bezierCurveTo(x+24,15,x+38,-12,x+32,-30);c.closePath();c.fill()
 }
 c.fillStyle=color(c.createLinearGradient(0,-30,0,30),['#80140079',[.087,'#fffdf894'],[.22,'#ffffff40'],[.38,'#ffffff00'],[.65,'#670b100d'],[.895,'#430d1682'],'#4b0b1661']);
 c.fillRect(0,-30,370,60);
 c.fillStyle='#ffffff60';c.fillRect(0,-19.2,370,2.1);
 c.fillStyle='#ffedd24f';c.fillRect(0,26.2,370,1.2);
 return can
}
function angleOf(q,s,i){return q.angle+(i?-1:1)*.277*(1-ease(s.elapsed/.78))}
function mouth(c,q,s,idx,rod){
 const f=q.lift||0;
 if(f>.998)return;
 const active=s.phase==='play'||s.phase==='caught',t=s.time;
 const p=active?q.power:0,block=q.blocked||0,warning=active?q.warning:0,k=p*(1-block);
 const ang=angleOf(q,s,idx),r=q.r*(1+.027*sin(t*28)*k),jitter=p*block;
 const ax=q.x+cos(ang)*f*308+sin(t*75)*jitter,ay=q.y+sin(ang)*f*308+cos(t*74)*jitter;
 c.save();c.translate(ax,ay);
 const range=1-clamp(f*5);
 if(active&&range>0&&(k>.02||warning>.02)){
  c.save();c.globalAlpha=range*clamp(.22+k+warning*.66);
  const col=warning>p?'#e9671b':'#d22a15';
  haze(c,0,0,72,71,col+'6b');
  for(let j=0;j<7;j++){
    const a=j*TAU/7+t*(.53+k);
    let w=(t*(.85+1.3*k)+.347*j)%1;
    c.save();c.rotate(a);c.translate(r+4+(1-w)*32,0);c.globalAlpha*=sin(w*PI);
    if(warning>.25&&k<.12){
     stroke(c,'M5 -4L0 0 5 4','#933400b9',4.3);stroke(c,'M5 -4L0 0 5 4','#fffcee',2.3)
    }else{
     stroke(c,'M0 0Q9 -3 14 -9','#fff4cdb7',.85+1.75*k);
     disk(c,0,0,1.8,'#fffbe1')
    }
    c.restore()
  }
  ring(c,0,0,r+7+4*warning,0,TAU,warning>k?'#f6ab28a1':'#c22e174a',2.6);c.restore()
 }
 c.globalAlpha=1-clamp((f-.56)/.43);
 c.rotate(ang);
 const d=Math.max(55,500),r0=r*1.02;
 haze(c,4,6,r*1.89,r*1.9,'#552711ac');
 // Soft shadow under the submerged end, disappearing as the straw lifts.
 c.save();c.globalAlpha*=.45*(1-f);
 c.translate(4,5);c.rotate(.027);
 const shade=color(c.createLinearGradient(0,-r*1.22,0,r*1.93),['#43110500','#65240fb4','#47130700']);
 c.fillStyle=shade;c.fillRect(0,-r*1.22,d,r*3.15);c.restore();
 c.save();c.globalAlpha*=s.phase==='play'?.93:.98;
 const grad=color(c.createLinearGradient(0,0,186,0),['#ece4ce80','#ece4ce16','#fff9d600']);
 const base=new Path2D();base.moveTo(0,-r0);base.lineTo(d,-r0*1.2);base.lineTo(d,r0*1.2);base.lineTo(0,r0);base.closePath();c.clip(base);
 c.drawImage(rod,0,-r0*1.17,d,r0*2.34);
 c.fillStyle=grad;c.fillRect(0,-r0*1.25,d,2.5*r0);
 c.restore();
 stroke(c,'M1 '+(-r0+2)+'l297 -3','#fffaf390',1.5);
 const rx=r0*.79,ry=r0*1.06;
 egg(c,.25,.6,rx+1.4,ry+1.1,idx?'#194a45':'#983529');
 egg(c,0,0,rx,ry,color(c.createLinearGradient(-rx,-ry,rx,ry),[idx?'#5aaba8':'#ec644b','#fffbde',idx?'#addfce':'#ffc0a3']));
 const inside=idx?['#001d1a','#0b4643','#4c9d92']:['#340c0a','#801a1b','#eb7756'];
 egg(c,0,0,rx*.829,ry*.879,color(c.createRadialGradient(r*.39,r*.07,0,0,0,r),inside));
 egg(c,r*.2,-r*.02,rx*.48,ry*.69,idx?'#031d1ce0':'#3b0809d4');
 c.beginPath();c.ellipse(0,0,rx-.85,ry-.85,0,PI*.94,PI*1.88);c.strokeStyle='#fffdf1';c.lineWidth=2;c.stroke();
 if(p>0&&block<.94){
  for(let i=0;i<4;i++){
   const u=(s.time*(1.9+p)+i/4)%1;let a=TAU*(i/4+u*.39);
   splash(c,rx*.67*(1-u)*cos(a),ry*.75*(1-u)*sin(a),2.8-2.15*u,k*.83)
  }
 }
 // Broken meniscus around the lower lip and tiny drops along the cold plastic.
 if(f<.17){
  c.save();c.globalAlpha*=1-5*f;
  c.beginPath();c.ellipse(.8,0,rx+3.4,ry+2.4,0,.87,4.99);
  c.strokeStyle='#fff2c98d';c.lineWidth=1.8;c.stroke();
  for(const [d,h,size] of [[1.52,.46,1.8],[2.7,-.65,1.4],[2.57,-.58,.83],[4,.25,2],[4.16,.37,.8],[6.4,.72,2.2]])splash(c,d*r,h*r,size,.68);
  c.restore()
 }
 if(block>.3){
  c.globalAlpha*=block;
  egg(c,0,1,rx*.76,ry*.84,'#fcfcf0ab');
  stroke(c,'M-6 -6L6 6M-6 6L6 -6','#59352d',3.3)
 }
 c.restore()
}
// Separate the shallow mouth from the elevated shaft: a pearl passing
// underneath stays readable through a short, translucent section of plastic.
function shaftGloss(c,s,rods){
 if(s.phase!=='play')return;
 const p=s.pearl;
 for(let i=0;i<s.straws.length;i++){
  const q=s.straws[i],ang=angleOf(q,s,i),v=cos(ang),w=sin(ang);
  const d=(p.x-q.x)*v+(p.y-q.y)*w-(q.lift||0)*308,b=(p.y-q.y)*v-(p.x-q.x)*w;
  if(d<7||Math.abs(b)>q.r+p.r*1.38)continue;
  const r=q.r*1.02,wr=r*(1+d/2500),k=clamp((d-7)/22);
  c.save();c.translate(p.x,p.y);c.rotate(ang);
  c.beginPath();c.ellipse(0,0,p.r*1.41,p.r*1.41,0,0,TAU);c.clip();
  c.translate(-d,-b);c.beginPath();c.rect(0,-wr,500,2*wr);c.clip();
  c.globalAlpha=.33*k;c.drawImage(rods[i],0,-r*1.17,500,r*2.34);
  c.globalAlpha=.73*k;stroke(c,'M0 '+(-r+2)+'l297 -3','#fff2d4b8',1.55);
  c.restore()
 }
}
// Keep the thumb location legible when an ice edge stops the pearl.
// The guide stays inside the water and fades as soon as the pearl catches up.
function dragGuide(c,s){
 if(!s.down||s.phase!=='play')return;
 const {x,y}=s.target,p=s.pearl,dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
 if(d<51)return;
 const a=clamp((d-51)/38);
 c.save();c.globalAlpha=.85*a;
 c.beginPath();c.arc(0,0,178,0,TAU);c.clip();
 c.translate(x,y);c.rotate(Math.atan2(dy,dx));
 const j=Math.min(6,Math.floor((d-31)/10));
 for(let i=1;i<=j;i++){
  c.globalAlpha=a*(.79-.086*i);
  disk(c,-7-i*9,0,2.15,'#703414be');disk(c,-7-i*9,0,1.3,'#fff9d3')
 }
 c.globalAlpha=.83*a;
 ring(c,0,0,7.1,0,TAU,'#633719a9',3.2);
 ring(c,0,0,7.1,0,TAU,'#fffadc',1.7);disk(c,0,0,2.24,'#fffce0');
 c.restore()
}
function player(c,s,sprite,t){
 const p=s.pearl,win=s.phase==='win',lose=s.phase==='lose',caught=s.phase==='caught',idle=s.phase==='ready';
 const z=1-p.capture*.97,stretch=p.stretch||1;
 if(lose||z<.035)return;
 const speed=clamp(Math.hypot(p.vx,p.vy)/410);
 const a=idle?.075*sin(4*t):clamp(p.vx/900,-.28,.28);
 const r=p.r*z*(win?1+.135*Math.sin(9*s.phaseTime)*Math.exp(-1.7*s.phaseTime):idle?1+.032*sin(3.5*t):1);
 const danger=s.danger;
 c.save();c.translate(p.x,p.y);
 if(!caught){
  if(idle){
   for(let i=0;i<2;i++){
    const v=(t*.68+i*.5)%1;
    ring(c,0,0,r+5+18*v,0,TAU,'rgba(255,249,204,'+.7*(1-v)+')',1.9*(1-v)+.5)
   }
  }else if(danger>.24){
   ring(c,0,0,r+6+2*sin(t*20),0,TAU,'#fff9ca',3);
   ring(c,0,0,r+6+2*sin(t*20),-PI/2,-PI/2+TAU*danger,'#e2311c',3.5)
  }
 }
 // The same deformation is passed through to the face and the wet rim.
 c.rotate(p.angle);c.scale(stretch,1/stretch);c.rotate(-p.angle);
 haze(c,3,5,r*1.62,r*1.62,'#532211c5');
 disk(c,1,1,r*1.06,'#62381f70');
 ring(c,0,1,r*.995,0,PI*.91,'#fff6d1db',2);
 c.rotate(a);c.drawImage(sprite,-1.04*r,-1.042*r,2.08*r,2.084*r);
 c.scale(r/22,r/22);
 const blink=sin(2*t-1.2)>.994;
 const worry=idle||danger>.45||caught;
 const roll=idle?Math.sin(t*2):Math.min(1,Math.abs(p.vx)*.004)*Math.sign(p.vx);
 c.translate(.6+roll*1.5,2.1-speed*2);
 egg(c,-12,4,3.9,2.2,'#ff927bbf',.12);
 egg(c,12,4,3.9,2.2,'#ff927bbf',-.12);
 if(win){
  stroke(c,'M-12 0q4-6 8 0M4 0q4-6 8 0M-4 4q4 7 8 0','#fff6d9',2.4)
 }else if(danger>.75||caught){
  stroke(c,'M-11 -6l6 4-6 3M11 -6l-6 4 6 3','#fff5dc',2.3);
  egg(c,0,6,3.25,4,'#ffc9a4')
 }else{
  for(let d of [-1,1]){
   if(blink)stroke(c,'M'+(d*8-2.2)+' -1h4.4',paper,1.9);
   else egg(c,d*7.6,-1,2.35,worry?3.35:2.75,paper);
  }
  if(worry){
   egg(c,0,5,2.3,2.75,'#ffdfc2');
   if(!blink)stroke(c,'M-10 -7l4 -2M6 -9l4 2','#fff9e9',1.48)
  }else stroke(c,'M-3 4Q0 7 3 4','#ffe3c2',1.74)
 }
 if((worry||speed>.8)&&!caught){
  c.save();c.translate(16,-10+1.5*sin(t*4));c.rotate(.34);
  c.fillStyle='#aae8fc';c.fill(new Path2D('M0 -5C9 5 -8 6 0 -5'));egg(c,-.6,-1,1,1.65,'#fff');c.restore()
 }
 c.restore();
 if(idle&&s.level===1){
  c.save();c.translate(p.x+27,p.y-25+3.3*sin(t*3.12));c.rotate(.21);
  for(let [ink,wide] of [[paper,7],['#cd3c1a',3.6]])stroke(c,'M-2 -4L-1 -14M5 -1L11 -8M9 5L15 4',ink,wide);
  c.restore()
 }
}
function headline(canvas,text,sz,ink,dpr,accent){
 const c=canvas.getContext('2d');c.scale(dpr,dpr);c.lineJoin='round';c.lineCap='round';
 const sizes=Array.from(text).map(l=>l==='！'||l==='？'?sz*.59:sz*.998);
 const w=sizes.reduce((a,b)=>a+b,0),ratio=Math.min(1,380/w);
 c.translate(210,0);c.scale(ratio,1);
 for(let pass=0;pass<3;pass++){
  let at=-w/2;
  Array.from(text).forEach((t,i)=>{
   const x=at+sizes[i]/2;at+=sizes[i];
   const color=pass===0?'#81401990':pass===1?paper:(i>=accent?red:ink);
   const q=x*2/w;
   c.save();c.translate(x+(t==='！'?4:0),46+q*q*5+(pass===0?3:0));c.rotate(.07*q+sin(i*7.68)*.029);
   glyph(c,t,0,0,sz,color,400,[color,pass===0?9.8:pass===1?9:1.3],'pop');c.restore()
  })
 }
}
function badge(c,x,y,w,h,text,fill,ink,weight=800){
 round(c,x-w/2,y-h/2+2,w,h,h/2,'#833c182f');
 round(c,x-w/2,y-h/2,w,h,h/2,fill,'#fff8d9f8',1.7);
 glyph(c,text,x,y+1,h*.49,ink,weight)
}
function arrows(c,x,y,t,d){
 c.save();c.translate(x+d*4*cos(4*t),y);c.scale(d,1);
 stroke(c,'M-5 -7L2 0 -5 7M-14 -7L-7 0 -14 7','#ffe4a8',2.6);c.restore()
}
function hand(c,x,y,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(.93,.93);
 const p=new Path2D('M-10 -3L-10 -15C-10 -20 -4 -20 -4 -15L-4 -6Q-1 -10 2 -6Q6 -8 8 -4Q13 -6 13 1L12 8Q10 15 4 15H-4C-8 15 -11 11 -15 6L-19 1Q-22 -5 -16 -4L-10 1Z');
 c.fillStyle='#ffdd9d';c.fill(p);stroke(c,p,'#573321',1.6);
 stroke(c,'M-4 -6V-2M2 -6V-2M8 -4V-1','#9d5d2a',1.35);c.restore()
}
function paintPad(c,s,G,t){
 const y=G.lowerY,h=G.short?51:59,w=G.short?238:264;
 const x=210-w/2;
 if(s.phase==='ready'){
  round(c,x-1,y-h/2+5,w+2,h+1,h*.5,'#62330f61');
  round(c,x,y-h*.5+3,w,h,h*.5,'#251108',paper,3.4);
  round(c,x,y-h*.5,w,h,h*.5,color(c.createLinearGradient(0,y-30,0,y+30),['#76402d','#3e2116']),paper,2.2);
  hand(c,151+3*sin(t*3),y+.5,-.28+.15*sin(t*3));
  glyph(c,'滑动救珍珠',228,y+1,22,'#fff6d5',800);
  arrows(c,x+17,y,t,-1);arrows(c,420-x-17,y,t,1);
  if(G.span>682)glyph(c,'也可以在杯子下方滑动',210,y+h/2+24,15,bean,700,['#ffebbeb5',4])
 }else if(s.phase==='play'){
  const mx=210+s.pearl.x*.61,dy=y+s.pearl.y*.082;
  if(G.span>645){
   round(c,70,y-25,280,50,25,'#fff5d9a6','#fff0c6ce',1.4);
   stroke(c,'M91 '+y+'H329','#8b48142c',2);
   let fill=s.danger>.42?'#af391c':bean;
   disk(c,mx,dy,10,fill);ring(c,mx,dy,12.6,0,TAU,paper,2);
   ring(c,mx,dy,17+1.7*sin(t*5),0,TAU,fill+'66',1.4);
   if(G.span>709)glyph(c,s.down?'松手会随奶茶漂流':'滑动控制 · 躲开吸管',210,y+48,15,bean,750,['#fff4d6cc',4])
  }else badge(c,210,y,205,34,s.down?'松手会随奶茶漂流':'往旁边滑，躲开吸管',paper,bean)
 }
}
function showNotice(s){
 if(s.pearl.trap>.05)return ['快挣脱！',red];
 if(s.rim&&(s.rim.power>.04||s.rim.warning>.01))return ['躲开亮边！',red];
 if(s.danger>.48)return ['快躲开！',red];
 if(s.straws.some(q=>q.warning>.49&&q.blocked<.55))return ['要吸了！',red];
 const plugs=s.straws.filter(q=>q.blocked>.55&&q.power>.07).length;
 if(plugs)return [plugs===s.straws.length?'冰块挡住了':'挡住一根',sea];
 if(s.straws.some(q=>q.lift>.12&&q.lift<.96))return ['拔管了！',red];
 if(Math.hypot(s.tilt.x,s.tilt.y)>.54)return ['杯子歪了',bean];
 if(s.shake>.53)return ['谁在摇杯',bean];
 return [s.L.name,bean]
}
function decorate(c,s,G,title){
 const {H,top,lipTop,lipBottom,short}=G;
 const t=s.time,X=210,ay=top+42,free=lipTop-ay;
 if(s.phase==='ready'){
  if(!short&&free>=150&&s.level===1){
   title('救命！',ay+free*.214,Math.min(56,free*.287),red);
   title('我是最后一颗珍珠',ay+free*.53,Math.min(43,free*.254),bean,6)
  }else if(s.level===1){
   title('救命！我是最后一颗珍珠',ay+free*.36,Math.min(36,free*.37),bean,8)
  }else{
   title(s.L.name,ay+free*.36,Math.min(52,free*.4),bean);
  }
  const msg=s.level===1?'躲开吸管，坚持 '+s.L.duration+' 秒':s.L.hint+'  ·  '+s.L.duration+' 秒';
  badge(c,X,ay+free*(s.level===1&&!short&&free>=150?.84:.77),Math.min(387,32+msg.length*15.65),short?30:34,msg,'#fff8deed',bean)
 }else if(s.phase==='play'){
  const [text,ink]=showNotice(s);
  title(text,ay+free*.32,Math.min(46,free*.43),ink);
  const cx=210,cy=ay+free*.732,p=clamp(s.remaining/s.L.duration);
  round(c,71,cy-18,278,38,19,'#331a11e8','#fff6da',2);
  const warn=s.remaining<3;
  glyph(c,s.remaining.toFixed(1)+' 秒',116,cy+2,18,warn?'#ffcd8f':paper,800);
  round(c,158,cy-5,173,11,5.5,'#ffffff40');
  if(p>.002)round(c,158,cy-5,173*p,11,5.5,warn?'#ff7949':'#ffcc65');
  disk(c,158+173*p,cy+.5,5.8,paper)
 }else{
  const win=s.phase==='win',tip=win?(s.level===36?'最后一颗守住了！':'我还在杯里！'):(s.loss==='rim'?'被喝掉啦！':'被吸走了！');
  title(tip,ay+free*.39,Math.min(51,free*.4),win?sea:red);
  const note=win?'第 '+s.level+' 关  ·  躲过 '+s.L.duration+' 秒':'坚持了 '+s.elapsed.toFixed(1)+' 秒  ·  还差 '+s.remaining.toFixed(1)+' 秒';
  badge(c,X,ay+free*.8,Math.min(357,168+(win?20:70)),short?29:33,note,'#fff8dfed',bean);
  if(win&&s.phaseTime<1.8){
   c.save();
   for(let j=0;j<28;j++){
    const q=clamp((s.phaseTime-j*.009)/1.5),a=j*2.4;const x=210+sin(a)*q*(270+j%3*85),y=G.cy+.33*G.R-(.8+.32*cos(a))*1180*q+1310*q*q;
    c.save();c.translate(x,y);c.rotate(q*12+j);c.globalAlpha=Math.sin(PI*q)**.4;round(c,-4,-6,8,12,2,['#fff4bf','#e94c31','#ffbe42','#049b82'][j%4]);c.restore()
   }
   c.restore()
  }
 }
 paintPad(c,s,G,t);
}
function create(pictures,tea){
 const chunks=sprites(pictures.ice),rods=[stripeTexture(false),stripeTexture(true)];
 const stamps=new Map();let table,signature='';
 function render(c,s,G,dt){
  const sig=G.H+'-'+G.dpr+'-'+G.cy+'-'+G.scale;
  if(signature!==sig){table=glassImage(pictures,G);signature=sig;stamps.clear()}
  c.save();c.lineCap='round';c.lineJoin='round';c.drawImage(table,0,0,420,G.H);
  c.save();c.translate(210,G.cy);c.scale(G.scale,G.scale);
  const t=s.time;
  tea.render(c,s,dt,G.dpr);
  edge(c,s,t);
  for(let i=0;i<s.ice.length;i++)ice(c,chunks[i%3],s.ice[i],t,i);
  for(let i=s.straws.length-1;i>=0;i--)mouth(c,s.straws[i],s,i,rods[i]);
  dragGuide(c,s);player(c,s,chunks[3],t);shaftGloss(c,s,rods);c.restore();
  decorate(c,s,G,(text,y,size,col,accent=100)=>{
   size=Math.round(size);const key=[text,size,col,accent].join(',');
   if(!stamps.has(key)){
    if(stamps.size>18)stamps.clear();
    const a=tile(420*G.dpr,98*G.dpr);headline(a,text,size,col,G.dpr,accent);stamps.set(key,a)
   }
   c.drawImage(stamps.get(key),0,y-47,420,98)
  });
  c.restore()
 }
 return {render,flush:()=>stamps.clear()}
}
root.PearlArt={create,layout,showNotice};
})(globalThis);
