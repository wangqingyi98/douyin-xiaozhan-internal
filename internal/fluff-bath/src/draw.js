'use strict';
const {sin,cos,abs,PI,exp,min,max,round,hypot,sqrt,floor}=Math,TAU=PI*2;
const sat=v=>max(0,min(1,v)),lim=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,w)=>a+(b-a)*w;
function smooth(a,b,v){v=sat((v-a)/(b-a));return v*v*(3-2*v)}
function rng(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
function shade(g,x,y,r,arr,x0=x,y0=y){
 const s=g.createRadialGradient(x0,y0,0,x,y,r);
 for(let i=0;i<arr.length;i++)s.addColorStop(i/(arr.length-1),arr[i]);return s
}
function linear(g,x,y,u,v,...items){const s=g.createLinearGradient(x,y,u,v);items.forEach((c,i)=>s.addColorStop(i/(items.length-1),c));return s}
function disk(g,x,y,a,b,c,r=0){if(a<=0||b<=0)return;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fillStyle=c;g.fill()}
function aura(g,x,y,a,b,c,r=0){
 if(a<.01||b<.01)return;g.save();g.translate(x,y);g.rotate(r);g.scale(a,b);
 disk(g,0,0,1,1,shade(g,0,0,1,[c,c.slice(0,7)+'00']));g.restore()
}
const paths=new Map();
function form(g,d,c,w=0,stroke=null){
 let k=d;
 if(typeof d==='string'){k=paths.get(d);if(!k){k=new Path2D(d);if(paths.size<190)paths.set(d,k)}}
 if(c){g.fillStyle=c;g.fill(k)}
 if(w){g.strokeStyle=stroke;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke(k)}
}
function bend(g,x,y,u,v,a,b,c,w=2){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(u,v,a,b);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()}
function arc(g,x,y,rx,ry,start,end,clr,w,r=0){g.lineWidth=w;g.lineCap='round';g.strokeStyle=clr;g.beginPath();g.ellipse(x,y,rx,ry,r,start,end);g.stroke()}
function rect(g,x,y,w,h,r,c,s,b=1){g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=b;g.stroke()}}
function glint(g,x,y,size,c='#fffef7',angle=0){
 if(size<.05)return;
 g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
 form(g,'M0 -1 C.13 -.24 .21 -.16 .86 0 C.21 .17 .13 .23 0 1 C-.13 .23 -.21 .17 -.86 0 C-.21 -.16 -.13 -.24 0 -1',c);g.restore()
}
function heart(g,x,y,z,a,c='#ff8193'){
 g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);
 form(g,'M0 .81 C-.3 .52 -1 .1 -.94 -.38 C-.89 -.92 -.3 -.99 0 -.55 C.3 -.99 .89 -.92 .94 -.38 C1 .1 .3 .52 0 .81',c);
 form(g,'M-.75 -.36 Q-.72 -.66 -.44 -.6',null,.105,'#fff9');g.restore()
}
function paw(g,x,y,z,a,c){g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);
 form(g,'M0 -.1 C-.4 -.1 -.94 .62 -.58 .8 C-.36 .95 -.14 .75 0 .77 C.14 .75 .36 .95 .58 .8 C.94 .62 .4 -.1 0 -.1Z',c);
 for(let s of [-1,1]){disk(g,s*.27,-.54,.212,.293,c,.16*s);disk(g,s*.73,-.22,.187,.256,c,.42*s)}
 g.restore()
}
const cnFont='"Noto Sans SC","Microsoft YaHei","PingFang SC","Hiragino Sans GB",sans-serif';
function label(g,str,x,y,size,c,weight=800,stroke=null,width=0,align='center'){
 g.font=weight+' '+size+'px '+cnFont;g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';
 if(stroke&&width){g.strokeStyle=stroke;g.lineWidth=width;g.strokeText(str,x,y)}
 g.fillText(str,x,y)
}
function surface(w,h,d=1,read=false){let c=document.createElement('canvas');c.width=round(w*d);c.height=round(h*d);let g=c.getContext('2d',{willReadFrequently:read});g.scale(d,d);return g}
function imagePlate(g,img,size){g.drawImage(img,-size,-size,size*2,size*2)}
function fade(g,k,f){if(k<=0)return;g.save();g.globalAlpha*=sat(k);f();g.restore()}
function drop(g,x,y,size,angle=0){
 if(size<.1)return;
 g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
 disk(g,0,.19,.82,.99,'#38211636');
 form(g,'M0 -1.58 Q-.19 -.98 -.52 -.43 C-1.78 1.43 1.69 1.56 .54 -.42 Q.21 -.89 0 -1.58',linear(g,0,-1,0,1,'#fff4','#6cabcc80','#b8ecffe0'),.065,'#fff6');
 bend(g,-.36,.04,-.47,-.2,-.14,-.72,'#fff',.22);
 arc(g,0,.07,.51,.54,.64,1.9,'#fff',.145);g.restore()
}
function leaf(g,x,y,scale,a){
 g.save();g.translate(x,y);g.rotate(a);g.scale(scale,scale);
 form(g,'M0 0 C-19 -35 22 -45 37 -39 C39 -14 27 -1 0 0',linear(g,6,-43,14,0,'#f7ffac','#b9dc42','#64a12d','#467524'));
 form(g,'M0 0 C4 -13 17 -25 37 -39 Q40 -4 0 0','#5894276b');
 bend(g,0,0,11,-20,32,-35,'#feffba9e',1.55);
 bend(g,-4,-12,-3,-24,13,-31,'#fff8c979',2.3);g.restore()
}

