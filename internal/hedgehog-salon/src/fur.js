/* Fur is built from tapered quills around a curved centreline. Shaft widths,
   colour bands, polished sides, textured roots and tip lengths vary by seed.
   Stable tufts are cached separately so grooming one doesn't repaint the rest. */
(function(root){
'use strict';
const {abs,max,min,cos,sin,PI,round}=Math;
const {line,clamp,geometry}=SalonGame;
const {slots}=SalonClients;
function layer(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function disk(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill()}
function grad(g,...cols){cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
function rnd(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)|0)>>>0)/4294967296}
const shades=[
 ['#411e0e','#6e3218','#884522','#ac572d','#be7140','#e18d5a','#f4ae70','#ffcf9d','#ffeed1'],
 ['#955126','#b47239','#cb8b4e','#dfa467','#ebb775','#f2c788','#fbd9a6','#fff2d1','#fff9ed'],
 ['#231713','#31211b','#41312a','#5c443a','#705346','#94715c','#c59370','#fad0aa','#fff2da']
];
const clips=[[12,85,389,291],[457,54,342,325],[866,93,372,232],[43,469,342,309],[427,461,399,337],[864,444,383,345],
 [15,892,379,295],[444,873,350,302],[890,883,302,307]];
function clip(c,atlas,i,x,y,w,a=0){
 const rect=clips[i];if(!rect)return;
 const h=w*rect[3]/rect[2];c.save();c.translate(x,y);c.rotate(a);
 const g=grad(c.createRadialGradient(1,4,0,1,4,w*.61),'#53240fb1','#57210944','#53240f00');
 disk(c,1,4,w*.61,g);c.drawImage(atlas,...rect,-w/2,-h/2,w,h);c.restore()
}
function makeQuills(q){
 const random=rnd(84+Math.floor(q.seed*4028)),strands=[];
 const n=round(1.38*q.width);
 for(let layer=0;layer<3;layer++){
  const count=layer===0?n:layer===1?round(n*.76):round(n*1.2);
  for(let i=0;i<count;i++){
   const shift=(i+.56+(random()-.5)*.44)/count*2-1;
   const z=abs(shift),frail=layer===2;
   const width=frail?.19+random()*.41:1.55+random()*2.45;
   const base=layer===0?random()*.11:layer===1?.022+.15*random():random()*.22;
   const height=layer===0?1.02:layer===1?.8+random()*.16:.35+random()*.62;
   const length=clamp(height*(1-z*z*.35)-random()*.085,.28,1);
   strands.push({shift,base,width,length,layer,skew:(random()-.5)*15,shine:random(),rough:random()*.082,
    dark:round(random()*2),highlight:round(random()*2.2)})
  }
 }
 return strands
}
function paintQuills(c,q,coat,fur){
 const pal=shades[coat],N=16,S=13,path=line(q,q.a,N);
 const left=[],right=[];
 for(let i=0;i<=S;i++){left[i]={};right[i]={}}
 function facet(a,b,fill,sliver=false){
  c.beginPath();c.moveTo(left[a].x,left[a].y);
  for(let j=a+1;j<=b;j++)c.lineTo(left[j].x,left[j].y);
  for(let j=b;j>=a;j--){
   const v=sliver?.34:1;
   c.lineTo(left[j].x+(right[j].x-left[j].x)*v,left[j].y+(right[j].y-left[j].y)*v)
  }
  c.closePath();c.fillStyle=fill;c.fill()
 }
 // Keep the root transparent so its filaments disappear into the natural coat.
 const mask=grad(c.createRadialGradient(q.x,q.y-6,1,q.x,q.y-6,q.width*1.35),
   coat===1?'#ad603d5b':'#381a1080','#7d3d231f','#63301900');disk(c,q.x,q.y-6,q.width*1.35,mask);
 for(const f of fur){
  for(let j=0;j<=S;j++){
   const t=j/S,v=clamp(f.base+(f.length-f.base)*t);
   const p=v*N,i=min(N-1,p|0),a=path[i],b=path[i+1],blend=p-i;
   const theta=a.a+(b.a-a.a)*blend,nx=cos(theta),ny=sin(theta);
   const spread=q.width*(.84+.2*sin(PI*v)-.6*v*v);
   const shift=f.shift*spread+f.skew*t*.88+sin(t*7+f.shine*5)*.63;
   const axisX=a.x+(b.x-a.x)*blend+shift*nx,axisY=a.y+(b.y-a.y)*blend+shift*ny;
   const w=f.width*(.23+.86*sin(PI*(t*.93+.07)))*(1-t**5);
   left[j].x=axisX-nx*w;left[j].y=axisY-ny*w;
   right[j].x=axisX+nx*w;right[j].y=axisY+ny*w
  }
  if(f.layer===2){
   c.globalAlpha=.21+f.shine*.29;
   facet(0,S,pal[2+f.highlight*2]);
   continue
  }
  const d=f.dark,hi=f.highlight;
  const a=left[0],b=left[7],e=left[S],z=left[10];
  const base=c.createLinearGradient(a.x,a.y,b.x,b.y);
  base.addColorStop(0,pal[d]+'00');base.addColorStop(.4,pal[d]+'b4');base.addColorStop(.84,pal[1+d]);base.addColorStop(1,pal[2+d]);
  c.globalAlpha=.96;facet(0,8,base);
  const point=c.createLinearGradient(left[7].x,left[7].y,e.x,e.y);
  point.addColorStop(0,pal[2+d]);point.addColorStop(.34+f.rough,pal[d+1]);point.addColorStop(.61+f.rough,pal[5+hi]);point.addColorStop(1,pal[7+(hi%2)]);
  facet(7,S,point);
  const streak=c.createLinearGradient(a.x,a.y,z.x,z.y);
  streak.addColorStop(0,pal[hi]+'00');streak.addColorStop(.63,pal[3+hi]);streak.addColorStop(1,pal[5+hi]);
  c.globalAlpha=.71;facet(0,10,streak,true);c.globalAlpha=.66;facet(10,S,pal[7],true)
 }
 c.globalAlpha=1
}
function create(imgs){
 const animals=[imgs.hazel,imgs.cream,imgs.pepper],cache=[];
 function reset(){cache.length=0}
 function render(c,L,q,live=true){
  if(!live){c.save();paintQuills(c,q,L.coat,makeQuills(q));c.restore();return}
  let entry=cache[q.id];
  if(!entry){
   const cv=layer(502,366);
   entry=cache[q.id]={cv,brush:cv.getContext('2d'),v:6,b:6,fur:makeQuills(q)}
  }
  if(abs(q.a-entry.v)>.003||abs(q.buzz-entry.b)>.005){
   const ctx=entry.brush;
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,502,366);
   ctx.setTransform(2,0,0,2,251-2*q.x,274-2*q.y);
   ctx.save();paintQuills(ctx,q,L.coat,entry.fur);ctx.restore();entry.v=q.a;entry.b=q.buzz
  }
  c.drawImage(entry.cv,q.x-125.5,q.y-137,251,183)
 }
 function face(c,L,t,joy,sneeze){
  if(joy>.02){
   c.save();c.globalAlpha=.54*joy;
   for(const k of [-1,1]){
    const g=grad(c.createRadialGradient(84*k,25,0,84*k,25,29),'#f25b48b3','#f8756148','#ff7d6000');
    disk(c,84*k,25,29,g)
   }
   c.restore()
  }
  if(sneeze<.28){
   c.save();c.globalAlpha=clamp(sin(sneeze/.28*PI)*2.1);
   for(const side of [-1,1]){
    c.save();c.translate(side*52,-3);c.rotate(-side*.095);
    const base=L.coat===2?'#d6b59e':L.coat===1?'#ffeacf':'#edb885';
    const lid=grad(c.createRadialGradient(0,4,5,0,0,35),'#ffe4cd',base,base+'fb',base+'00');
    c.scale(1.14,1);disk(c,0,0,36,lid);
    c.strokeStyle='#6d361d';c.lineCap='round';c.lineWidth=3.42;
    c.beginPath();c.moveTo(-16,4);c.quadraticCurveTo(0,-6,16,4);c.stroke();c.restore()
   }
   c.restore()
  }
 }
 function animal(c,L,locks,pins,live=false,time=0,joy=0,sneeze=4){
  c.save();
  const jitter=live&&sneeze<.54?sin(sneeze*14)*Math.exp(-sneeze*3):0;
  const dy=live?sin(time*2.79)*1.7-joy*1.36+9*jitter:0;
  c.translate(0,dy);
  c.drawImage(animals[L.coat],-150,-145,300,300);
  face(c,L,time,joy,sneeze);
  // Back-to-front separation preserves the central crest even in a deep curl.
  for(let i=0;i<locks.length;i++){
   const j=i%2===0?i/2:locks.length-1-(i>>1);
   render(c,L,locks[j],live)
  }
  for(let i=0;i<3;i++){
   const idx=pins[i];if(idx<0)continue;
   const p=slots[i],a=(i-1)*.28+(live?.023*sin(time*3+i*2):0);
   clip(c,imgs.clips,idx,p.x,p.y,idx===7||idx===0?67:55,a)
  }
  c.restore()
 }
 function still(c,L,look){
  const bends=look?.bends||L.target,locks=L.target.map((v,i)=>({...geometry(L,i),a:bends[i]}));
  animal(c,L,locks,look?.pins||L.pins,false,0,.5,9)
 }
 return {animal,reset,still}
}
root.SalonFur={create,layer,disk,grad,rnd,clip};
})(globalThis);
