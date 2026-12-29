import {fonts} from './ui.js';
/* Screen-printed rooftop court. World coordinates are (x, depth from rim, height). */
const Art=(()=>{
  const PI=Math.PI, TAU=PI*2, sin=Math.sin,cos=Math.cos;
  const ink='#061532',paper='#fff4d6',yellow='#ffda35';
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  function rng(seed){let a=seed|0;return ()=>{a=(Math.imul(1664525,a)+1013904223)|0;return(a>>>0)/4294967296}}
  function path(g,pts,fill,stroke,w=1,closed=true){
    if(!pts.length)return;
    g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    if(closed)g.closePath();
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
  }
  const line=(g,p,c,w)=>path(g,p,null,c,w,false);
  function oval(g,x,y,w,h,fill,stroke,l=1,tilt=0){
    g.beginPath();g.ellipse(x,y,Math.max(.001,w),Math.max(.001,h),tilt,0,TAU);
    if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=l;g.stroke()}
  }
  function rect(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function box(g,x,y,w,h,r,color,stroke,l=1){
    r=Math.min(r,Math.abs(w)/2,Math.abs(h)/2);
    g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
    g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
    if(color){g.fillStyle=color;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=l;g.stroke()}
  }
  function grad(g,x1,y1,x2,y2,...colors){
    let c=g.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>c.addColorStop(i/(colors.length-1),v));return c;
  }
  function label(g,str,x,y,size,fill=paper,outline=null,w=3,align='center',italic=false){
    g.save();g.translate(x,y);
    if(italic)g.transform(1,0,-.15,1,0,0);
    g.font=size+'px '+(/[\u3400-\u9fff]/.test(str)?fonts.text:fonts.score);
    g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';
    if(outline){g.strokeStyle=outline;g.lineWidth=w;g.strokeText(str,0,0)}
    g.fillStyle=fill;g.fillText(str,0,0);g.restore();
  }
  const at=(p,q,t)=>({x:lerp(p.x,q.x,t),y:lerp(p.y,q.y,t)}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const shift=(p,x,y)=>({x:p.x+x,y:p.y+y});
  const segment=(g,a,b,c,w)=>line(g,[a.x,a.y,b.x,b.y],c,w);
  const trace=(g,p,c,w)=>line(g,p.flatMap(k=>[k.x,k.y]),c,w);
  function geometry(w,h){
    const sy=Math.min(.092*h,.135*w),sx=Math.min(.092*w,.11*h),cx=w*.5,ry=h*.264;
    const ground=ry+3.05*sy,zstep=(.855*h-ground)/9.14;
    function project(x,z,y=0){
      const k=1/(1-.041*z);
      return {x:cx+x*k*sx,y:ground+k*(zstep*z-sy*y),s:sy*k,k};
    }
    const unit=sy/50;
    return {w,h,sy,sx,cx,ry,unit,ground,zstep,project};
  }
  function background(g,c,sky){
    let {w,h,cx,ry,unit:u,project:P}=c;
    const rnd=rng(34862);
    g.lineJoin='round';g.lineCap='round';
    const base=P(0,-1.62).y, rail=base-h*.146;
    rect(g,0,0,w,h,'#eb7c46');
    if(sky && sky.width){
      const sw=Math.max(w,(base+2)*1.72);
      g.drawImage(sky,(w-sw)/2,0,sw,base+3);
    }
    rect(g,0,0,w,base,grad(g,0,0,0,base,'rgba(0,10,48,.21)','rgba(31,37,103,0)','rgba(250,168,118,.10)'));
    // Perimeter fence, distant roofs and supporters behind advertising boards.
    g.save();rect(g,0,rail,w,base-rail,'#0b173c33');const drop=Math.min(120*u,base-rail);
    g.lineWidth=.65;g.strokeStyle='rgba(8,25,63,.44)';g.beginPath();
    for(let i=-150;i<w+150;i+=9*u){
      g.moveTo(i,rail);g.lineTo(i+.75*drop,rail+drop);
      g.moveTo(i,rail);g.lineTo(i-.75*drop,rail+drop);
    }g.stroke();g.restore();
    for(let i=-4;i<=4;i++){let x=cx+i*w/7;rect(g,x-2*u,rail-5*u,4*u,base-rail,ink);rect(g,x-2*u,rail-6*u,1*u,base-rail,'#ffcb95')}
    rect(g,0,rail-2*u,w,3*u,ink);rect(g,0,rail-3*u,w,1*u,'#ffdda6');
    for(let j=0;j<2;j++)for(let i=0;i<w;i+=(9+rnd()*7)*u){
      if(Math.abs(i-cx)<29*u||rnd()<.125)continue;
      let f=base-16*u,y=f-(14+rnd()*23-j*14)*u,b=['#122a51','#172c53','#101939','#091630','#2b3158'][Math.floor(rnd()*5)];
      let s=(.87+.3*rnd())*u;
      oval(g,i,y,4.4*s,5.3*s,b);oval(g,i,f,8.2*s,Math.max(4,f-y-3*s),b);
      if(rnd()<.48){
        const dx=rnd()<.5?1:-1;
        line(g,[i+4*s*dx,y+12*s,i+9*s*dx,y+7*s,i+12*s*dx,y-5*s],b,4*s);
        oval(g,i+12*s*dx,y-5*s,2*s,3*s,b);
      }
      if(rnd()<.35)line(g,[i-4*s,y-2*s,i,y-4*s,i+4*s,y-3*s],rnd()>.5?'#ef904d':'#86b6e4',1.5*s);
    }
    // Boundary boards
    rect(g,0,base-21*u,w,23*u,ink);
    for(let i=-2;i<=1;i++){
      const x=cx+i*w/4+1;
      rect(g,x,base-19*u,w/4-2,18*u,i===-2||i===1?'#174aa9':'#132443');
      g.save();g.translate(x+w/8,base-9.3*u);g.transform(1,0,-.18,1,0,0);
      if(i===-2||i===1){
        label(g,'1 ON 1',0,.3*u,10*u,'#fbefc7');
        for(let d of [-1,1])for(let k=0;k<3;k++){let a=d*(26+k*4)*u;rect(g,a-1*u,-4*u,2*u,8*u,k===2?yellow:'#4190ff')}
      }else label(g,'LOCKDOWN',0,0,9*u,'#abccff');
      g.restore();
    }
    rect(g,0,base,w,h-base,grad(g,0,base,0,h,'#ec975a','#e77b44','#b65d4b'));
    const pos=(x,z)=>[P(x,z).x,P(x,z).y];
    const patch=(points,f,s,sw)=>path(g,points.flatMap(v=>pos(...v)),f,s,sw);
    const border=(points,f,sw)=>line(g,points.flatMap(v=>pos(...v)),f,sw);
    function arc(x,z,r,t0,t1,N=94){return Array.from({length:N+1},(_,k)=>[x+r*cos(lerp(t0,t1,k/N)),z+r*sin(lerp(t0,t1,k/N))])}
    const arc3=arc(0,0,6.75,0,PI);
    patch([[6.75,-1.6],...arc3,[-6.75,-1.6]],grad(g,0,base,0,h,'#ffd078','#ffac5a','#df7244'));
    const floor=grad(g,0,base,0,h,'#3261a9','#21488b','#292d60');
    const paint=[[-2.42,-1.57],[2.42,-1.57],[2.42,4.18],[-2.42,4.18]];
    patch(paint,floor);
    // Tarmac scuffs and screen-print dots. Drawn once on resize.
    for(let i=0;i<10500;i++){
      const y=lerp(base,h,rnd()),x=rnd()*w;
      rect(g,x,y,(.4+Math.pow(rnd(),8)*5.5)*u,(.28+rnd()*.8)*u,rnd()<.55?'#fff3dc2a':'#28143720');
    }
    for(let i=0;i<43;i++){
      let x=(i-21)*.44;
      border([[x,-1.6],[x,11]],i%4===0?'#60273821':'#622d3513',.78*u);
    }
    for(let i=0;i<110;i++){
      let x=(rnd()-.5)*12,z=rnd()*10-1.5;
      border([[x,z],[x+.44,z]],'#4c223324',.7*u);
    }
    // Golden reflections of court lights
    g.save();
    for(let dir of [-1,1]){
      let x=cx+dir*w*.39;
      for(let i=0;i<220;i++){
        let y=base+(h-base)*rnd(),a=(y-base)/(h-base),l=18*u*rnd();
        rect(g,x+dir*a*w*.12+(rnd()-.5)*(1+a)*42*u-l,y,l*2,.5+rnd()*1.3*u,'#ffe7a725');
      }
    }g.restore();
    const chalk='#fff1cd',faded='#ffedc6dd';
    border([[-9,-1.5],[9,-1.5]],chalk,2.4*u);
    border([...paint,paint[0]],faded,2.4*u);
    border([[6.75,-1.5],...arc3,[-6.75,-1.5]],chalk,3.15*u);
    border(arc(0,4.18,1.79,0,PI),faded,2.2*u);
    for(let i=0;i<9;i++)border(arc(0,4.18,1.79,PI+i*PI/9,PI+(i+.5)*PI/9,7),faded,1.7*u);
    border(arc(0,0,1.25,0,PI),faded,1.9*u);
    for(let d of [-1,1]){
      for(let z of [.3,1.16,2.05,2.92])border([[2.42*d,z],[2.62*d,z]],chalk,1.8*u);
      border([[d*1.24,0],[d*1.24,-.4]],chalk,1.6*u);
    }
    // Faded lightning bolt painted onto the lane
    patch([[-.28,1.55],[.84,1.55],[.25,2.30],[.7,2.30],[-.74,3.48],[-.25,2.6],[-.72,2.6]],'#8dc1ff4c');
    for(let x=-1;x<=1;x+=.10)if(Math.abs(x)>.36)for(let i=0;i<4;i++){
      const a=P(x*1.7,1.85+i*.35);oval(g,a.x,a.y,1.45*u,.7*u,'#9fdcff39');
    }
    let tint=grad(g,0,h*.83,0,h,'#141b4400','#18143714','#08163d60');rect(g,0,h*.83,w,h*.17,tint);
    hoopBase(g,c);
  }
  function hoopBase(g,c) {
    const {unit:u,cx,ry,project:P}=c;
    const b=P(0,-1.95).y;
    g.save();g.translate(cx,ry);g.scale(u,u);
    let Y=(b-ry)/u;
    box(g,-13,Y-33,26,35,3,ink);
    rect(g,-7,-36,14,Y+32,'#091734');rect(g,-5,-34,7,Y+28,'#42577a');
    line(g,[-35,-15,-7,20,7,20,35,-15],ink,5);line(g,[-35,-15,-7,20,7,20,35,-15],'#8195a8',1.4);
    box(g,-12,Y-45,24,51,3,'#133a92',ink,3);rect(g,-10,Y-42,3,45,'#4884ff');
    path(g,[-2,Y-35,6,Y-35,0,Y-26,4,Y-26,-6,Y-16,-2,Y-24,-6,Y-24],yellow);
    g.restore();
  }
  function board(g,c,kick=0){
    g.save();g.translate(c.cx,c.ry);g.scale(c.unit,c.unit);g.translate(0,kick*.64);
    box(g,-56,-61,112,65,4,'#040d27',ink,3);
    box(g,-55,-64,110,63,4,'#abcbd8',ink,3.5);
    box(g,-51,-60,102,55,1,'#1d3966','#fff0cc',2.5);
    rect(g,-48,-57,96,49,grad(g,0,-57,0,-8,'#6989ad','#314878'));
    path(g,[-48,-57,-14,-57,-47,-19], '#a8dfff5c');
    path(g,[-44,-9,-5,-57,5,-57,-35,-9], '#dbeaff3b');
    path(g,[26,-9,48,-36,48,-28,32,-9], '#c9f6ff36');
    box(g,-19,-35,38,28,0,null,paper,3);
    for(let d of [-1,1]){
      for(let y of [-52,-12])oval(g,42*d,y,1.6,1.6,ink);
    }
    box(g,-13,-11,26,11,2,'#fc581e',ink,2.5);
    line(g,[-54,-2,-21,-2],ink,6);line(g,[21,-2,54,-2],ink,6);
    g.restore();
  }
  function hoop(g,c,kick=0,pull=0,front=false){
    const u=c.unit;
    g.save();g.translate(c.cx,c.ry);g.scale(u,u);
    g.translate(0,kick*2.2);let y=26+pull*10,half=11+pull*4,dx=kick*4;
    const mesh=(j,t,back)=>{
      const ang=PI*(j/10);
      return [lerp(-18*cos(ang),-half*cos(ang)+dx,t),lerp((back?-1:1)*4.7*sin(ang),y+(back?-1:1)*3*sin(ang),t)];
    };
    g.lineCap='round';g.lineJoin='round';
    for(let i=0;i<=9;i++){
      for(let j=0;j<3;j++){
        let y=.3333*j;
        const pts=[...mesh(i,y,!front),...mesh(i+1,y+.3333,!front)];
        const pts2=[...mesh(i+1,y,!front),...mesh(i,y+.3333,!front)];
        if(front){line(g,pts,'#12264b80',1.8);line(g,pts2,'#12264b80',1.8)}
        line(g,pts,front?'#fff4d9':'#b5ceed',1.2);line(g,pts2,front?'#fff4d9':'#b5ceed',1.2);
      }
    }
    let rim=[];
    for(let i=0;i<=28;i++)rim.push(-19*cos(i*PI/28),(front?1:-1)*5.1*sin(i*PI/28));
    line(g,rim,ink,6.2);line(g,rim,front?'#ff521b':'#b93518',3.9);
    if(front){g.translate(0,-.92);line(g,rim,'#ffaa55',1.1)}
    g.restore();
  }
  return {PI,TAU,sin,cos,ink,paper,yellow,clamp,lerp,smooth,rng,path,line,oval,rect,box,grad,label,at,dist,shift,segment,trace,geometry,background,board,hoop};
})();

export {Art};
