/* Silicone paper and rose-enamel iron. World is a 1000-square in local screen
   coordinates. Fold distances are measured along the sheet diagonal. */
window.PressArt=(()=>{
  'use strict';
  const W=450,H=464,angle=-.049,ny=.7846,nx=Math.sqrt(1-ny*ny);
  const theta=Math.atan2(ny,nx),axis=angle+theta;
  const ca=Math.cos(axis),sa=Math.sin(axis),D=W*nx+H*ny;
  const clamp=v=>Math.min(1,Math.max(0,v));
  function ease(t){t=clamp(t);return t*t*(3-2*t)}
  function section(u){
    const r=.025+(48+11*Math.sin(u*4.8))*ease(u/.09);
    const lip=D+.1-(2*D+.2)*u-105*ease((u-.906)/.094);
    const start=lip-r;
    return {r,lip,start,turn:start+r*Math.PI*.5,back:start+Math.PI*r};
  }
  function getHandle(peel=0){
    const u=clamp(peel),f=section(u);
    const d=Math.max(-D+55,f.lip-15-40*(1-ease(u/.1)));
    const t=(H*nx-W*ny)*d/D;
    return {x:500+ca*d-sa*t,y:500+sa*d+ca*t};
  }
  // Start with a slightly rounded, unbent rectangle in fold-normal and
  // fold-tangent coordinates. Clip before projecting so the back can cover
  // the front as the paper rolls onto its opposite side.
  const border=[];
  for(let i=0;i<4;i++){
    const x=[W-6,W-6,6-W,6-W][i],y=[6-H,H-6,H-6,6-H][i];
    for(let s=0;s<=6;s++){
      const a=(i-1+s/6)*Math.PI/2;
      const u=x+6*Math.cos(a),v=y+6*Math.sin(a);
      border.push({d:u*nx+v*ny,t:v*nx-u*ny});
    }
  }
  function clipped(turn,back){
    const out=[];
    let p=border[border.length-1];
    for(const q of border){
      const a=back?p.d>=turn:p.d<=turn,b=back?q.d>=turn:q.d<=turn;
      if(a!==b)out.push({d:turn,t:p.t+(q.t-p.t)*(turn-p.d)/(q.d-p.d)});
      if(b)out.push(q);
      p=q;
    }
    return out;
  }
  function surface(f,back){
    const outline=clipped(f.turn,back);
    if(!outline.length)return null;
    const path=new Path2D();
    // Bending around a cylinder conserves the length of the material.
    // The free return face lifts toward the player at a shallow angle.
    const bend=d=>d<=f.start?d:d<f.back?
      f.start+f.r*Math.sin((d-f.start)/f.r):f.start-.77*(d-f.back);
    let p=outline[outline.length-1];
    path.moveTo(bend(p.d),p.t);
    for(const q of outline){
      const dd=q.d-p.d;
      if(Math.abs(dd)>.05&&Math.max(p.d,q.d)>f.start&&Math.min(p.d,q.d)<f.back){
        for(let i=0;i<=16;i++){
          const z=f.start+Math.PI*f.r*(dd>0?i:16-i)/16;
          const t=(z-p.d)/dd;
          if(t>0&&t<1)path.lineTo(bend(z),p.t+(q.t-p.t)*t);
        }
      }
      path.lineTo(bend(q.d),q.t);p=q;
    }
    path.closePath();
    return path;
  }
  function shade(g,path,dx,dy,width,a){
    g.save();g.translate(dx,dy);
    g.fillStyle='rgba(69,38,31,'+a+')';g.fill(path);
    if(width>0){
      g.lineJoin='round';
      g.strokeStyle='rgba(69,38,31,'+(a*.19)+')';
      for(const m of [.3,.72,1.34,2.2]){g.lineWidth=m*width;g.stroke(path)}
    }
    g.restore();
  }
  // The rolling edge casts a soft shadow with round ends. Work in the 
  // local coordinates of the crease so it scales with the actual canvas.
  function curlShadow(g,f){
    const d=f.turn;
    const lo=Math.max((d*nx-W)/ny,(-H-d*ny)/nx);
    const hi=Math.min((d*nx+W)/ny,(H-d*ny)/nx);
    const r=Math.min(f.r*1.04,(hi-lo)*.25);
    if(r<1)return;
    g.save();g.translate(f.lip,0);
    function fade(grad){
      for(const [x,a] of [[0,.265],[.17,.16],[.48,.062],[1,0]])
        grad.addColorStop(x,'rgba(54,32,45,'+a+')');
      return grad;
    }
    g.fillStyle=fade(g.createLinearGradient(0,0,r,0));
    g.fillRect(0,lo,r,hi-lo);
    for(const end of [lo,hi]){
      g.fillStyle=fade(g.createRadialGradient(0,end,0,0,end,r));
      g.fillRect(0,end===lo?lo-r:hi,r,r);
    }
    g.restore();
  }
  function fibers(g,back,amount,f){
    g.save();
    g.globalAlpha*=amount;
    const img=window.BeadImages&&window.BeadImages.paper;
    if(img&&img.width){
      if(back){
        g.translate(f.start+.77*f.back,0);
        g.scale(-.77,1);
      }
      g.rotate(-theta);
      if(back)g.drawImage(img,-W-170,-H-170,2*W+340,2*H+340);
      else g.drawImage(img,-W-2,-H-2,2*W+4,2*H+4);
    }else{g.fillStyle='#fbf5e7';g.fillRect(-900,-900,1800,1800)}
    g.restore();
  }
  function line(g,path,color,width){
    g.lineJoin='round';g.lineWidth=width;g.strokeStyle=color;g.stroke(path);
  }
  function drawPaper(g,peel=0,time=0){
    const u=clamp(peel);
    if(u>=1)return;
    const f=section(u),face=surface(f,false),returning=surface(f,true);
    const turn=ease(u/.065);
    g.save();g.translate(500,500);g.rotate(axis);
    if(face){
      shade(g,face,1.25,1,12,.052);
      g.save();g.clip(face);fibers(g,false,.383,f);
      if(turn>.002){
        const grad=g.createLinearGradient(f.lip-2*f.r,0,f.lip,0);
        grad.addColorStop(0,'rgba(253,245,233,0)');
        grad.addColorStop(.7,'rgba(253,245,233,.18)');
        grad.addColorStop(1,'rgba(239,231,217,.7)');
        g.fillStyle=grad;g.fillRect(f.lip-2*f.r,-750,2*f.r,1500);
      }
      g.restore();line(g,face,'rgba(255,252,243,.89)',1.8);
    }
    if(returning){
      shade(g,returning,0,0,9+17*turn,.092);
      curlShadow(g,f);
      g.save();g.clip(returning);
      g.fillStyle='#fff8e946';g.fillRect(-900,-900,1800,1800);
      fibers(g,true,.62,f);
      const grad=g.createLinearGradient(f.lip-f.r*2.7,0,f.lip,0);
      for(const [at,rgba] of [
        [0,'rgba(110,85,68,.10)'],[.27,'rgba(111,89,73,.16)'],
        [.48,'rgba(126,99,78,.105)'],[.65,'rgba(250,244,224,.18)'],
        [.765,'rgba(255,254,244,.71)'],[.835,'rgba(255,249,228,.37)'],
        [.90,'rgba(127,112,95,.07)'],[.954,'rgba(102,82,61,.25)'],
        [.99,'rgba(64,47,32,.50)'],[1,'rgba(61,41,31,.52)']
      ])grad.addColorStop(at,rgba);
      g.fillStyle=grad;g.fillRect(-920,-800,1840,1600);
      g.restore();line(g,returning,'rgba(255,255,247,.74)',1.45);
    }
    g.restore();
  }
  // A small cache of contact and raised shades keeps the penumbra soft
  // without a full-screen blur at every input event.
  const shadow=[];
  function shadowStamp(blur){
    const c=document.createElement('canvas');c.width=454;c.height=548;
    const g=c.getContext('2d');
    g.translate(227,274);
    g.fillStyle='#482332';g.shadowColor='#482332';
    g.shadowOffsetX=640;g.shadowBlur=blur;g.translate(-640,0);
    g.beginPath();g.moveTo(0,-154);
    g.bezierCurveTo(37,-155,112,-40,121,67);
    g.bezierCurveTo(130,153,98,156,0,164);
    g.bezierCurveTo(-98,156,-130,153,-121,67);
    g.bezierCurveTo(-112,-40,-37,-155,0,-154);
    g.fill();return c;
  }
  function drawIron(g,x,y,rotation=-.42,lift=0,time=0){
    const amount=clamp(lift),size=1+.075*amount;
    const img=window.BeadImages&&window.BeadImages.iron;
    if(!img||!img.width)return;
    if(!shadow.length)shadow.push(...[6,28,58].map(shadowStamp));
    const profiles=[[2.5,4,.34*(1-amount)],[13,17,.27*(1-amount)],[28,39,.145+.18*amount]];
    for(let i=0;i<3;i++){
      const [ox,oy,alpha]=profiles[i];if(alpha<.004)continue;
      g.save();g.translate(x+ox+11*amount,y+oy+18*amount);g.rotate(rotation);
      g.globalAlpha*=alpha;g.drawImage(shadow[i],-227,-274);g.restore();
    }
    g.save();g.translate(x-6*amount,y-11*amount);g.rotate(rotation);g.scale(size,size);
    g.drawImage(img,-148,-192,296,384);
    // Tiny breathing hot indicator in the moulded handle.
    const led=g.createRadialGradient(8,-109,0,8,-109,28);
    led.addColorStop(0,'#fff6ae');led.addColorStop(.42,'#ffab4d96');led.addColorStop(1,'#ff9b3300');
    g.fillStyle=led;g.globalAlpha*=(.23+.1*Math.sin(time*4.75))*(1-amount);
    g.fillRect(-22,-139,60,60);
    g.restore();
  }
  return {drawPaper,drawIron,getHandle};
})();
