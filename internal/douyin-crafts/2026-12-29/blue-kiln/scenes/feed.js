const cfg={"title":"一窑青花","hint":"亲手拉坯，开窑见青花","cta":"来烧一件","colors":["#241a14","#f7d486","#452a18","#231710","#ffcb86"]};
export function createFeed(app){
 const {ctx:c,rect,text}=app;
 const {title,hint,cta,colors}=cfg,ink=colors[3],paper='#fff5de';
 let t=0,target=null,pressed=null,mat=null,stamp='',keycap=null;
 function plate(h,gh,cy,bw,bh){
  const key=[h,gh,cy,bw,bh,app.hero?1:0].join('|');
  if(stamp===key&&mat)return;
  stamp=key;const D=1.5;
  const surface=(prior,w,h)=>{
   const out=prior||document.createElement('canvas');
   const width=Math.ceil(w*D),height=Math.ceil(h*D);
   if(out.width!==width)out.width=width;
   if(out.height!==height)out.height=height;
   const brush=out.getContext('2d');
   brush.setTransform(1,0,0,1,0,0);
   brush.clearRect(0,0,width,height);
   brush.setTransform(D,0,0,D,0,0);
   return out
  };
  mat=surface(mat,420,h);const m=mat.getContext('2d');
  m.fillStyle=ink;m.fillRect(0,0,420,h);
  if(app.hero){
   const sw=Math.min(420,gh*app.hero.width/app.hero.height),sx=(420-sw)*.5;
   app.thumb(m,app.hero,sx,cy-gh*.5,sw,gh,.495);
   const side=m.createLinearGradient(sx,0,sx+sw,0);
   for(const [f,a] of [[0,'ff'],[.081,'76'],[.18,'0b'],[.82,'0b'],[.92,'76'],[1,'ff']])side.addColorStop(f,ink+a);
   m.fillStyle=side;m.fillRect(sx,cy-gh*.5,sw,gh);
   const gradient=m.createLinearGradient(0,cy-gh*.5,0,cy+gh*.5);
   for(const [f,alpha] of [[0,'ff'],[.091,'66'],[.185,'0a'],[.62,'00'],[.865,'0a'],[.952,'7d'],[1,'ff']])gradient.addColorStop(f,ink+alpha);
   m.fillStyle=gradient;m.fillRect(0,0,420,h)
  }
  const shade=m.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#0507168a');shade.addColorStop(.31,'#08102100');shade.addColorStop(.65,'#09122500');shade.addColorStop(1,'#05051977');
  m.fillStyle=shade;m.fillRect(0,0,420,h);
  keycap=surface(keycap,bw+4,bh+4);const b=keycap.getContext('2d');
  const btn=b.createLinearGradient(0,2,0,bh+2);btn.addColorStop(0,'#fff0bc');btn.addColorStop(1,'#ffc475');
  rect(b,2,2,bw,bh,bh*.5,btn,'#fff0c9',1.35)
 }
 function draw(dt){
  t+=dt;
  const h=app.H,s=app.safe;
  const y0=Math.max(s.top+4,h*.165),y1=Math.min(h*.776,s.bottom-6);
  const span=Math.max(241,y1-y0),scale=app.clamp(span/484,.58,1.18),cy=y0+span*.433;
  const gh=span*.69,by=y1-32*scale;
  const bw=Math.min(244*scale,app.band(by-32*scale,by+34*scale,12)-5);
  const bh=55*scale,x=210-bw*.5,y=by-bh*.5+(pressed?2.5:0);
  plate(h,gh,cy,bw,bh);c.drawImage(mat,0,0,420,h);
  const yTitle=y0+span*.073;
  const base=Math.min(313,app.band(y0-1,y0+span*.14,14)-4);
  text(c,title,210,yTitle+3,49*scale,'#130e1b83',700,base,'center',app.face);
  text(c,title,210,yTitle,49*scale,paper,700,base,'center',app.face);
  const hy=y0+span*.791;
  const hw=Math.min(309,app.band(hy-15,hy+15,15)-4);
  text(c,hint,210,hy,18.5*scale,paper,600,hw,'center',app.sans);
  target={x,y:by-bh*.5-2,w:bw,h:bh+4};
  rect(c,x-1,by-bh*.5+4,bw+2,bh,bh*.5,'#100c1870');
  c.drawImage(keycap,x-2,y-2,bw+4,bh+4);
  const n=app.book.p.level;
  text(c,!app.book.free&&n>0?'继续第 '+n+' 关':cta,201,y+bh*.5,22.5*scale,'#3b2415',720,bw*.69,'center',app.sans);
  const ax=210+bw*.36+Math.sin(4*t)*1.35;
  c.beginPath();c.moveTo(ax-3.5,y+bh*.393);c.lineTo(ax+2.5,y+bh*.5);c.lineTo(ax-3.5,y+bh*.607);
  c.lineJoin=c.lineCap='round';c.lineWidth=3;c.strokeStyle='#533318';c.stroke();
  return false
 }
 function input(type,x,y,k){
  const inside=target&&x>=target.x&&x<=target.x+target.w&&y>=target.y&&y<=target.y+target.h;
  if(type==='down'&&inside&&!pressed)pressed={k,x,y};
  if(pressed&&pressed.k===k){
   if(type==='cancel'||Math.hypot(pressed.x-x,pressed.y-y)>18){pressed=null;return}
   if(type==='up'){pressed=null;if(inside){app.buzz();app.enter()}}
  }
 }
 return {draw,input,cancel(){pressed=null}}
}