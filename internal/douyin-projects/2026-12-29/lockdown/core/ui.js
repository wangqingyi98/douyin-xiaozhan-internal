import {shape} from './paths.js';
export const C={ink:'#07142d',paper:'#fff9ea',gold:'#ffdb30',ice:'#89dbff',dim:'#b0c6e4',hot:'#ff8048',dark:'#142e5a',edge:'#365687'};
export const fonts={text:'sans-serif',score:'sans-serif'};
export function loadPicture(path){
 return new Promise((resolve,reject)=>{
   const img=new Image();
   img.onload=()=>resolve(img);
   img.onerror=()=>reject(new Error('图片加载失败 '+path));
   img.src=path;
 });
}
export async function loadFonts(){
 await Promise.all([['text','BackcourtSC'],['score','BackcourtScore']].map(async ([key,face])=>{
   const path=key==='text'?'fonts/BackcourtSC.ttf':'fonts/BackcourtScore.ttf';
   try{
     let family=typeof dy.loadFont!=='function'?null:key==='text'?dy.loadFont('fonts/BackcourtSC.ttf'):dy.loadFont('fonts/BackcourtScore.ttf');
     if(!family&&typeof FontFace==='function'&&document.fonts){
       const font=await new FontFace(face,'url('+path+')').load();
       document.fonts.add(font);family=font.family;
     }
     if(family)fonts[key]=JSON.stringify(family)+', sans-serif';
     else console.warn('[font fallback]',path);
   }catch(err){console.warn('[fonts]',path,String(err))}
 }));
}
export function layout(app){
 const a=app.safe,top=Math.max(0,a.top)+8,bottom=Math.min(app.h,a.bottom)-10;
 const span=bottom-top;
 return {top,bottom,span,scale:Math.min(1,span/1300)};
}
export function box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
export function fill(g,points,c,s,l=2){
 g.beginPath();g.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.closePath();
 if(c){g.fillStyle=c;g.fill()}
 if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke()}
}
export function circle(g,x,y,r,c,edge=null,l=2){
 g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(c){g.fillStyle=c;g.fill()}
 if(edge){g.strokeStyle=edge;g.lineWidth=l;g.stroke()}
}
export function gradient(g,x,y,x2,y2,a,b){
 const gr=g.createLinearGradient(x,y,x2,y2);gr.addColorStop(0,a);gr.addColorStop(1,b);return gr;
}
export function txt(g,str,x,y,size,color=C.paper,align='center',max=680,italic=false,score=false,edge=''){
 g.save();g.translate(x,y);
 if(italic)g.transform(1,0,-.14,1,0,0);
 const font=score?fonts.score:fonts.text;
 g.font=size+'px '+font;
 const width=g.measureText(String(str)).width;
 if(width>max)g.font=Math.max(4,Math.floor(size*max/width))+'px '+font;
 g.textBaseline='middle';g.textAlign=align;g.fillStyle=color;
 if(edge){g.strokeStyle=edge;g.lineWidth=4;g.lineJoin='round';g.strokeText(String(str),0,0)}
 g.fillText(String(str),0,0);g.restore();
}
const paths={};
const circles={help:[[12,12,9.5]],ball:[[12,12,9]],shot:[[12,12,8],[12,12,3]],jumper:[[6,14,3]],press:[[14,9,6]]};
export function icon(g,key,x,y,s=36,color=C.paper){
 if(!shape[key])return;
 g.save();g.translate(x-s/2,y-s/2);g.scale(s/24,s/24);g.lineCap='round';g.lineJoin='round';
 g.lineWidth=key==='pause'?4:['plus','minus','post'].includes(key)?2.7:2.1;
 g.strokeStyle=color;g.fillStyle=color;
 if(!paths[key])paths[key]=new Path2D(shape[key]);
 if(circles[key])for(const [a,b,r] of circles[key])circle(g,a,b,r,null,color,2);
 if(key==='bolt'||key==='play')g.fill(paths[key]);
 g.stroke(paths[key]);g.restore();
}
export function panel(g,x,y,w,h,kind=false,pressed=false){
 const a=Math.min(w*.09,h*.15,17);
 const poly=(d=0)=>[x+a,y+d,x+w,y+d,x+w-a,y+h+d,x,y+h+d];
 const gold=kind===true||kind==='gold',on=kind==='on',picked=kind==='selected';
 if(pressed)y+=3;
 if(h>=46)fill(g,poly(pressed?1:5),gold?'#a94b10':'#030d21');
 const bg=gold?['#ffe975','#ffc81b']:on?['#179cff','#1345c2']:picked?['#384359','#122952']:['#1a355d','#102345'];
 fill(g,poly(),gradient(g,x,y,x+w*.57,y+h,...bg),gold?'#ffe443':on?'#67cdff':picked?C.gold:C.edge,on||picked?3:2);
 if(gold||on){
  const s=Math.min(h*.31,w*.12);
  for(let i=x+a+s;i<x+w-7;i+=Math.max(14,h*.17))fill(g,[i,y+2,i+5,y+2,i-s+5,y+h-2,i-s,y+h-2],'#ffffff15');
 }
}
export function zone(app,id,n,x,y,w,h,enabled=true){
 if(!enabled||w<=0||h<=0)return false;
 app.hits.push({id,n,x,y,w,h});
 return app.press?.id===id&&app.press.n===n;
}
export function action(app,g,id,n,label,x,y,w,h,gold=false,key='',size=35){
 const pressed=zone(app,id,n,x,y,w,h);
 panel(g,x+2,y+3,w-4,h-9,gold,pressed);
 const color=gold?C.ink:C.paper;
 const cy=y+h*.5-1+(pressed?3:0),m=Math.min(size,h*.52);
 if(key)icon(g,key,x+w*.28,cy,m*1.14,color);
 const arrow=gold&&w>222;
 txt(g,label,x+w*(key?.53:arrow?.45:.5),cy,m,color,'center',w*(key?.42:arrow?.65:.83),gold);
 if(arrow)icon(g,'next',x+w*.88,cy,m*.94,color);
}
export function title(g,label,x,y,size=35,limit=340){
 fill(g,[x+9,y-size*.43,x+19,y-size*.43,x+10,y+size*.43,x,y+size*.43],C.gold);
 fill(g,[x+24,y-size*.43,x+30,y-size*.43,x+21,y+size*.43,x+15,y+size*.43],C.hot);
 txt(g,label,x+40,y,size,C.paper,'left',limit-42,true);
}
export function topIcon(app,g,id,x,y,d,ico,hot=false){
 const press=zone(app,id,0,x,y,d,d);
 icon(g,ico,x+d*.5,y+d*.5,Math.min(44,d*.54),hot||press?C.gold:C.paper);
}
export function header(app,g,label,back='back',right='help',rightIco=right){
 const {top,span}=app.layout,h=Math.max(65,Math.min(92,span*.078));
 const b=app.band(top,top+h,4);
 topIcon(app,g,back,b.x,top,h,back==='home'?'home':'back');
 txt(g,label,360,top+h*.5,Math.min(42,h*.52),C.paper,'center',b.w-2*h-10,true);
 if(right)topIcon(app,g,right,b.right-h,top,h,rightIco);
 box(g,0,top+h-1,720,2,'#29477a');
 return top+h;
}
let paperLayer=null,cacheKey='';
export function begin(app,g){
 app.hits=[];
 const s=app.scale;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
 const key=app.canvas.width+'x'+app.canvas.height;
 if(!paperLayer||cacheKey!==key){
    if(!paperLayer)paperLayer=document.createElement('canvas');
    cacheKey=key;
    paperLayer.width=Math.min(app.canvas.width,1350);paperLayer.height=Math.min(2048,app.canvas.height);
    const bg=paperLayer.getContext('2d');
    bg.setTransform(paperLayer.width/720,0,0,paperLayer.height/app.h,0,0);
    box(bg,0,0,720,app.h,gradient(bg,0,0,250,app.h,'#132a55','#040f24'));
    for(let y=0;y<app.h*.72;y+=10){
      bg.fillStyle='rgba(142,188,255,'+(.08*(1-y/(app.h*.72)))+')';
      for(let x=1;x<720;x+=10)bg.fillRect(x,y,2,2);
    }
 }
 g.drawImage(paperLayer,0,0,app.canvas.width,app.canvas.height);
 g.setTransform(s,0,0,s,0,0);
 g.lineJoin='round';g.lineCap='round';
}
