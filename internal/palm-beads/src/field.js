// All world positions are in 1000 x 1000 board space. The two charts share
// the measured camera, light direction and colour table of the sample.
window.BeadField=(()=>{
 'use strict';
 const K=1000/77.5, angle=-.061, fy=1/Math.hypot(1,.315);
 const A=K*Math.cos(angle),B=K*Math.sin(angle)*fy,C=-K*Math.sin(angle),D=A*fy;
 const mat=g=>g.transform(A,B,C,D,500,500), clamp=t=>Math.min(1,Math.max(0,t));
 const ease=t=>(t=clamp(t),t*t*(3-2*t));
 const rnd=i=>(Math.imul(i*173+71,0x9e3779b1)>>>0)/4294967296;
 function layer(size=1200,height=size){
   const c=document.createElement('canvas');c.width=size;c.height=height;
   const g=c.getContext('2d');g.scale(size/1000,size/1000);return g;
 }
 const fill=(g,img)=>g.drawImage(img.canvas||img,0,0,1000,1000);
 function build(name){
   const p=BeadData.plans[name],cells=[],map=[],dots=[];
   p.lines.forEach((line,r)=>[...line].forEach((s,col)=>{
     if(s==='.')return;
     const i=r*p.cols+col,id=parseInt(s,35),x=col+.5-p.cols*.5,y=r+.5-p.rows*.5;
     const u=500+A*x+C*y,v=500+B*x+D*y,dot=p.dots.findIndex(([a,b])=>col===a&&r===b);
     const c={i,id,x,y,u,v,dot,kind:0,h:0,heat:0,seed:rnd(i)};
     map[i]=c; cells.push(c); if(dot>=0)dots[dot]=c;
   }));
   return {name,cells,map,dots,total:cells.length,regular:cells.length-dots.length};
 }
 function make(){
   const screen=document.getElementById('surface');
   const painting=document.getElementById('painting'),g=painting.getContext('2d'), size=1280;
   let board,guide,cast,matte=layer(512),plate=layer(size),art=layer(size),rest=layer(size),paper=layer(size),hot=layer(size),soften=false;
   const z={x:500,y:500,k:1};
   function resize(){
     let dim=Math.round(screen.clientWidth*(devicePixelRatio||1));
     dim=Math.min(1680,Math.max(920,dim+dim%2));
     const h=Math.round(dim*painting.clientHeight/Math.max(1,painting.clientWidth));
     if(painting.width!==dim||painting.height!==h){painting.width=dim;painting.height=h}
     g.setTransform(dim/1000,0,0,dim/1000,0,(h-dim)*.5);
   }
   resize();
   function setup(plan){
     board=plan;
     guide=BeadImages[plan.name+'Board'];cast=BeadImages[plan.name+'Cast'];
     plate.clearRect(0,0,1000,1000);fill(plate,guide);plate.save();mat(plate);
     plate.globalAlpha=.4;
     for(const c of board.cells){
       plate.fillStyle=BeadData.colors[c.id];
       plate.fillRect(c.x-.525,c.y-.535,1.05,1.07);
     }
     plate.restore();
     art.clearRect(0,0,1000,1000);fill(art,cast);
     matte.clearRect(0,0,1000,1000);hot.clearRect(0,0,1000,1000);soften=false;
     redraw();mask(board.cells);
   }
   function redraw(dirty){
     if(dirty&&!dirty.length)return;
     let l=0,r=1000,t=0,b=1000;
     if(dirty){
       l=t=1e4;r=b=-1e4;
       for(let c of dirty){l=Math.min(l,c.u);r=Math.max(r,c.u);t=Math.min(t,c.v);b=Math.max(b,c.v)}
       const unit=1000/size;
       l=unit*Math.floor((l-16)/unit);t=unit*Math.floor((t-16)/unit);
       r=unit*Math.ceil((r+16)/unit);b=unit*Math.ceil((b+16)/unit);
     }
     rest.save();rest.beginPath();rest.rect(l,t,r-l,b-t);rest.clip();
     rest.clearRect(l-2,t-2,r-l+4,b-t+4);mat(rest);
     const set=board.cells.filter(c=>c.kind===2&&c.u>l-19&&c.u<r+19&&c.v>t-19&&c.v<b+19);
     for(const c of set)BeadForm.shadow(rest,c.x,c.y,0,c.h);
     for(const c of set)BeadForm.draw(rest,c.id,c.x,c.y,0,c.h,c.i);
     rest.restore();
   }
   function mask(dirty){
     if(!dirty.length)return;
     let changed=false;matte.save();mat(matte);
     for(const c of dirty)if(c.h>.53){
       matte.globalAlpha=ease((c.h-.53)/.44);
       matte.fillRect(c.x-.64,c.y-.76,1.28,1.34);
       changed=soften=true;
     }
     matte.restore();
     if(changed){
       hot.clearRect(0,0,1000,1000);fill(hot,art);
       hot.globalCompositeOperation='destination-in';fill(hot,matte);
       hot.globalCompositeOperation='source-over';
     }
   }
   function flying(layer,items,t){
     if(!items.length)return;
     layer.save();mat(layer);
     const flight=[];
     for(const c of items){
       let age=t-c.t;if(age<0)continue;
       let p=age/c.duration,rem=Math.max(0,1-p*p),dt=age-c.duration;
       let lift=p<1?rem*(c.dot<0?9+6*c.seed:17):1.3*Math.max(0,Math.sin(dt*33))*Math.exp(-14*dt);
       const x=c.x+(c.seed-.5)*rem*1.3,y=c.y-rem*.85;
       let alpha=clamp(p*5);
       layer.globalAlpha=alpha;BeadForm.shadow(layer,x,y,lift,0);
       flight.push({lift,x,y,c,alpha});
     }
     for(const a of flight.sort((a,b)=>a.lift-b.lift)){
       layer.globalAlpha=a.alpha;
       BeadForm.draw(layer,a.c.id,a.x,a.y,a.lift,0,a.c.i);
     }
     layer.restore();
   }
   function ring(x,y,r,t,alpha=1,arrow=false){
     g.save();g.globalAlpha*=alpha;
     g.translate(x,y);
     const v=1+.11*Math.sin(t*4);
     g.shadowColor='#80214171';g.shadowBlur=9;g.lineWidth=10;
     g.strokeStyle='#fffaf7';g.beginPath();g.arc(0,0,r*v,0,Math.PI*2);g.stroke();
     g.shadowBlur=0;g.strokeStyle='#d22c60';g.lineWidth=5;g.stroke();
     if(arrow){
       g.lineCap='round';g.lineJoin='round';
       g.translate(-5-8*Math.sin(t*3.8),-5-8*Math.sin(t*3.8));
       g.beginPath();g.moveTo(-44,-44);g.lineTo(-116,-116);g.lineTo(-110,-78);
       g.moveTo(-116,-116);g.lineTo(-78,-110);
       g.lineWidth=20;g.strokeStyle='#fffefa';g.stroke();
       g.lineWidth=9;g.strokeStyle='#bc1f4f';g.stroke();
     }
     g.restore();
   }
   function sparkle(x,y,r,a){
     g.save();g.translate(x,y);g.globalAlpha*=clamp(a);g.scale(r,r);g.fillStyle='#fffdf0';g.shadowColor='#e67855';g.shadowBlur=7;
     g.beginPath();g.moveTo(0,-1.25);g.quadraticCurveTo(.09,-.12,1,0);g.quadraticCurveTo(.09,.12,0,1.25);
     g.quadraticCurveTo(-.09,.12,-1,0);g.quadraticCurveTo(-.09,-.12,0,-1.25);g.fill();g.restore();
   }
   function intro(t){
     const q=(t+.56)%4.2;if(q>2.45)return;
     const loc=p=>[310+390*ease(p),448-58*Math.sin(ease(p)*Math.PI*1.33)];
     g.save();g.globalAlpha=.91*ease(q/.35)*ease((2.45-q)/.42);
     const p=clamp((q-.23)/1.65),[x,y]=loc(p);
     g.beginPath();
     for(let i=0;i<38;i++){
       let [u,v]=loc(i/37);if(i===0)g.moveTo(u,v);else g.lineTo(u,v);
     }
     g.strokeStyle='white';g.lineWidth=10;g.lineCap='round';g.stroke();
     g.setLineDash([4,17]);g.lineWidth=6;g.strokeStyle='#c52d58';g.stroke();g.setLineDash([]);
     g.shadowColor='#76243666';g.shadowBlur=18;g.fillStyle='#ffffffec';g.beginPath();g.arc(x,y,31,0,7);g.fill();
     g.shadowBlur=0;g.fillStyle='#c72455';g.beginPath();g.arc(x,y,18,0,7);g.fill();g.restore();
   }
   function gaps(which,t){
     const marks=[];
     for(const c of board.cells){
       if(which==='iron'?c.heat>.985:c.kind!==0||c.dot>=0)continue;
       if(marks.some(o=>(c.u-o.u)**2+(c.v-o.v)**2<95*95))continue;
       marks.push(c);if(marks.length>=7)break;
     }
     marks.forEach(c=>ring(c.u,c.v-3,21,t+c.seed,.88));
   }
   function steam(x,y,t,p){
     g.save();g.translate(x,y-90);
     g.strokeStyle='#fff';g.lineWidth=8;g.lineCap='round';
     for(let i=0;i<5;i++){
       g.globalAlpha=.46*p;
       const f=(t*1.45+i*.6)%1,off=40*Math.sin(i*2+t*2),X=55*Math.sin(i*7.99)-45,Y=-136*f;
       g.globalAlpha*=Math.sin(f*Math.PI);
       g.beginPath();g.moveTo(X,Y);g.bezierCurveTo(X+off,Y-22,X-off,Y-45,X-off*.8,Y-75);g.stroke();
     }
     g.restore();
   }
   const screenPos=(u,v)=>({x:500+z.k*(u-z.x),y:500+z.k*(v-z.y)});
   function render(s,t,dt){
     const {phase:p,age,iron:I}=s;
     g.clearRect(0,-250,1000,1500);
     let det=(p==='detail'||p==='ready'&&s.flights.length>0)?1:0;
     let factor=1-Math.exp(-dt*10);
     z.k+=(1+det*.96-z.k)*factor;z.x+=(500+det*(board.name==='open'?109:14)-z.x)*factor;z.y+=(500+det*97-z.y)*factor;
     if(Math.abs(z.k-1)<.001){z.k=1;z.x=z.y=500}
     const finish=p==='finish'||p==='done', f=p==='done'?1:p==='finish'?ease((age-.22)/.93):0;
     g.save();
     g.translate(500,500);g.scale(z.k,z.k);g.translate(-z.x,-z.y);
     if(z.k!==1)g.drawImage(BeadImages.linen,0,-125,1000,1250);
     if(f<1){
       g.save();g.translate(0,f*1060);g.rotate(.04*f);fill(g,p==='lay'?plate:guide);g.restore();
     }
     if(finish||p==='peel'||p==='cool'){
       g.save();
       if(finish){
         let l=Math.sin(f*Math.PI);
         g.translate(500-13*f,500-12*l);g.scale(1+.02*f+.07*l,1+.02*f+.07*l);g.translate(-500,-500);
         if(l>.025){g.shadowOffsetY=l*23;g.shadowColor='#481b2344';g.shadowBlur=25*l}
       }
       fill(g,art);g.restore();
     }else{
       fill(g,rest);if(soften)fill(g,hot);
       flying(g,s.flights,t);
     }
     g.restore();
     if(p==='lay'&&!s.busy){
       if(!s.count)intro(age);
       if(s.count/board.total>.82&&s.left>0&&!s.flights.length&&s.idle>.32)gaps('lay',t);
     }
     if(p==='detail'&&s.target&&!s.flights.length){
       const {x,y}=screenPos(s.target.u,s.target.v-3);
       ring(x,y,43,t);sparkle(x+34,y-36,18,1);
     }
     if(p==='cover'){
       PressArt.drawPaper(g,1-ease(age/.68),t);
       if(age>.52)PressArt.drawIron(g,259,260-540*(1-ease((age-.52)/.5)),-.42,.79,t);
     }
     if(p==='iron'||p==='cool'){
       fill(g,paper);
       if(p==='iron'&&!s.busy&&s.heat>.69&&s.idle>.27)gaps('iron',t);
       if(I.lift<.86){
         g.save();g.globalAlpha=(1-I.lift)*.57;
         const a=g.createRadialGradient(I.x,I.y,50,I.x,I.y,196);
         a.addColorStop(0,'#ffcd6e');a.addColorStop(1,'#ff914300');g.fillStyle=a;
         g.fillRect(I.x-198,I.y-198,396,396);g.restore();
       }
       const lift=p==='cool'?ease(age/.65):0;
       if(lift<1){
         PressArt.drawIron(g,I.x+lift*(1220-I.x),I.y-lift*310,I.a+lift*.4,Math.max(lift,I.lift),t);
         if(s.busy&&!lift)steam(I.x,I.y,t,1-I.lift);
       }
     }
     if(p==='peel'||p==='finish'&&age<.26){
       let peel=p==='peel'?s.peel:s.peel+(1-s.peel)*ease(age/.25);
       PressArt.drawPaper(g,peel,t);
       if(p==='peel'&&!s.busy){const h=PressArt.getHandle(peel);ring(h.x,h.y,41,t,1,true)}
     }
     if(p==='finish'){
       for(let j=0;j<24;j++){
         const k=clamp((age-rnd(58+j)*.75-.43)/.75);
         if(k>0&&k<1)sparkle(105+790*rnd(j*467),140+738*rnd(7*j)-k*55,(13+17*rnd(j+3))*Math.sin(Math.PI*k),1);
       }
     }
     for(const e of s.stars){
       const v=(t-e.at)/.55;
       if(v<0||v>1)continue;
       let pos=screenPos(e.c.u,e.c.v);
       for(let i=0;i<5;i++)sparkle(pos.x+Math.sin(i*6.28/5)*(22+v*53),pos.y-Math.cos(i*6.28/5)*(22+v*53),19*(1-v),1-v);
     }
   }
   function picture(fused,portrait=false){
     const result=layer(1600,portrait?2000:1700);
     const y=portrait?125:31.25;
     result.drawImage(BeadImages.linen,0,y-125,1000,1250);
     result.translate(0,y);
     result.imageSmoothingQuality='high';
     if(fused){
       result.translate(-23,-10);result.scale(1.02,1.02);fill(result,cast);
     }else{
       fill(result,guide);mat(result);
       for(const c of board.cells)if(c.kind)BeadForm.shadow(result,c.x,c.y);
       for(const c of board.cells)if(c.kind)BeadForm.draw(result,c.id,c.x,c.y,0,0,c.i);
     }
     return result.canvas;
   }
   function resetCam(){z.x=z.y=500;z.k=1}
   PressArt.drawPaper(paper,0,0);
   return {render,resize,setup,redraw,mask,picture,resetCam,screenPos};
 }
 return {build,make};
})();