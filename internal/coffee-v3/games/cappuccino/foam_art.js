'use strict';
// A freehand medium, not an image mask. The only inputs to this layer are
// coffee, the ceramic rim, movement samples and the player's current pen.
function makeDrawingPaper(preview=false){
  const archive=[];let swath=[];
  const SIZE=600,HALF=SIZE/2,LEN=SIZE*SIZE,BLOCK=30,SIDE=SIZE/BLOCK;
  const mass=new Float32Array(LEN),start=new Float32Array(LEN);
  const speck=new Float32Array(LEN),corner=new Float32Array(LEN);
  const skin=layer(SIZE),frame=skin.createImageData(SIZE,SIZE),rimLight=layer(720);
  const touched=new Set();
  const changedMask=new Uint8Array(SIDE*SIDE),activeTiles=new Map();
  const shades=new Uint8ClampedArray(3*1024);
  const colors=[
    [0,50,18,6],[.10,79,32,11],[.22,117,51,14],[.34,162,78,23],
    [.45,190,107,46],[.55,213,139,67],[.65,229,171,108],[.76,240,202,154],
    [.85,249,223,184],[.93,255,242,213],[1,255,254,242]
  ];
  for(let j=1;j<colors.length;j++){
    const a=colors[j-1],b=colors[j];
    for(let t=Math.round(a[0]*1023);t<=Math.round(b[0]*1023);t++){
      const f=(t/1023-a[0])/(b[0]-a[0]);
      for(let k=0;k<3;k++)shades[3*t+k]=a[k+1]+(b[k+1]-a[k+1])*f;
    }
  }
  const clamp=s=>s<0?0:s>1?1:s;
  const ease=s=>{const f=clamp(s);return f*f*(3-2*f)};
  let built=false,painted=0;
  function prepare(){
    if(built)return;
    let seed=33757;
    function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
    for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
      const i=y*SIZE+x,k=(y>>1)*N+(x>>1);
      const px=(x-HALF+.5)*.5,py=(y-HALF+.5)*.5;
      const r=Math.sqrt(px*px+py*py);
      const d=Math.atan2(py,px),s=mist[k],o=oil[k];
      const drift=2*Math.sin(7*d+r*.102)+1.6*Math.sin(d*3+1.5)+s*1.1+o;
      const wave=r+drift;
      const apron=ease((wave-115)/31);
      const outer=ease((wave-139)/10);
      const texture=.45*Math.cos(.75*wave+d*5)+.55*Math.sin(.24*wave+d*4);
      const foam=.876+.012*s+.018*o+.010*Math.sin(d*4+r*.10)-.031*(r*r/19000);
      const cream=.51+.061*o+.041*texture+.16*(color[k]-.22);
      const f=foam+(cream-foam)*apron;
      start[i]=clamp(f+(color[k]-f)*outer+.021*texture*apron);
      corner[i]=clamp((150-r)*.38);
      speck[i]=(random()-.5)*2;
    }
    // Fixed tiny air pockets make the foam read as coffee at phone scale.
    for(let i=0;i<4750;i++){
      const angle=TAU*random(),r=i<680?346-70*random()**2:353*Math.sqrt(random());
      const x=360+r*Math.cos(angle),y=360+r*Math.sin(angle);
      const size=i<680?.42+random()**3*2.55:.28+.82*random();
      circle(rimLight,x,y,size,i<680?'#4a1c064f':'#9e521724');
      circle(rimLight,x,y-.07*size,size*.72,i<680?'#ffda8464':'#fff9dc80');
      circle(rimLight,x-size*.32,y-size*.4,size*.33,'#fffaebc9');
    }
    built=true;
  }
  function forget(){
    touched.clear();changedMask.fill(0);activeTiles.clear();
  }
  function reset(original){
    prepare();forget();archive.length=0;
    if(original)start.set(original);
    mass.set(start);painted=0;
    for(let n=0;n<SIDE*SIDE;n++)touched.add(n);
    flush();
  }
  function copyTile(n){
    const a=new Float32Array(BLOCK*BLOCK);
    const x=n%SIDE*BLOCK,y=(n/SIDE|0)*BLOCK;
    for(let j=0;j<BLOCK;j++){
      const i=(y+j)*SIZE+x;
      a.set(mass.subarray(i,i+BLOCK),j*BLOCK);
    }
    return a;
  }
  function startTouch(){
    swath=[];
    activeTiles.clear();changedMask.fill(0);
  }
  function change(x0,y0,x1,y1){
    const row1=Math.floor(y1/BLOCK),col1=Math.floor(x1/BLOCK);
    for(let row=y0/BLOCK|0;row<=row1;row++)for(let col=x0/BLOCK|0;col<=col1;col++){
      const n=row*SIDE+col;
      if(!preview&&!changedMask[n]){activeTiles.set(n,copyTile(n));changedMask[n]=1}
      touched.add(n);
    }
  }
  function finishTouch(){
    const a=new Map(activeTiles);
    activeTiles.clear();changedMask.fill(0);
    if(a.size){
      painted++;a.gestures=swath;archive.push(swath);swath=[];
    }
    
    return a;
  }
  function swap(tiles,delta){
    for(const [n,values] of tiles){
      const x=n%SIDE*BLOCK,y=(n/SIDE|0)*BLOCK;
      const save=copyTile(n);
      for(let j=0;j<BLOCK;j++){
        const i=(y+j)*SIZE+x;
        mass.set(values.subarray(j*BLOCK,(j+1)*BLOCK),i);
      }
      tiles.set(n,save);touched.add(n);
    }
    if(tiles.size){
      painted+=delta;
      if(delta<0)archive.pop();else archive.push(tiles.gestures);
    }
    flush();
  }
  function flush(){
    if(!touched.size)return;
    const data=frame.data,buf=mass,base=start,lu=shades;
    let minX=SIZE,minY=SIZE,maxX=0,maxY=0;
    for(const n of touched){
      const ox=n%SIDE*BLOCK,oy=(n/SIDE|0)*BLOCK;
      minX=Math.min(minX,ox);minY=Math.min(minY,oy);maxX=Math.max(maxX,ox+BLOCK);maxY=Math.max(maxY,oy+BLOCK);
      for(let y=oy;y<oy+BLOCK;y++){
        const row=y*SIZE;
        for(let x=ox;x<ox+BLOCK;x++){
          const k=row+x,i=4*k;
          if(!corner[k]){data[i+3]=0;continue}
          const f=buf[k];
          const light=speck[k]*(4+4*(1-f))+Math.min(19,Math.max(-16,
             (buf[k-1]-buf[k+1]) * 21+(buf[k-SIZE]-buf[k+SIZE])*16));
          const idx=3*(1023*clamp(f)|0);
          data[i]=lu[idx]+light;
          data[i+1]=lu[idx+1]+light;
          data[i+2]=lu[idx+2]+light*.97;
          data[i+3]=255*corner[k];
        }
      }
      if(preview)continue;
      // Match the full-resolution drawing with the shared game grid.
      for(let y=oy;y<oy+BLOCK;y+=2)for(let x=ox;x<ox+BLOCK;x+=2){
        const i=x+y*SIZE,k=(x>>1)+(y>>1)*N;
        color[k]=.25*(buf[i]+buf[i+1]+buf[i+SIZE]+buf[i+SIZE+1]);
        trail[k]=clamp((Math.abs(buf[i]-base[i])+Math.abs(buf[i+1]-base[i+1])+
          Math.abs(buf[i+SIZE]-base[i+SIZE])+Math.abs(buf[i+SIZE+1]-base[i+SIZE+1]))*1.9);
      }
    }
    skin.putImageData(frame,0,0,minX,minY,maxX-minX,maxY-minY);
    touched.clear();
  }
  const tones={ink:.095,latte:.418,milk:1};
  // Sweep the measured path, including the pressure change between samples.
  // A soft shoulder and a coffee-coloured contact line sit beside the nib.
  function deposit(a,b,pen,w0,w1,load=1){
    const x0=(a.x+C)*2-.5,y0=(a.y+C)*2-.5;
    const x1=(b.x+C)*2-.5,y1=(b.y+C)*2-.5;
    const dx=x1-x0,dy=y1-y0,ell2=dx*dx+dy*dy,inv=1/(ell2||1);
    const padding=Math.max(w0,w1)+5;
    const sx=Math.max(1,Math.floor(Math.min(x0,x1)-padding)),sy=Math.max(1,Math.floor(Math.min(y0,y1)-padding));
    const tx=Math.min(SIZE-2,Math.ceil(Math.max(x0,x1)+padding)),ty=Math.min(SIZE-2,Math.ceil(Math.max(y0,y1)+padding));
    const milky=pen==='milk',tint=tones[pen],gain=milky?.88:.91;
    change(sx,sy,tx,ty);
    for(let y=sy;y<=ty;y++)for(let x=sx;x<=tx;x++){
      const k=y*SIZE+x;if(!corner[k])continue;
      const u=x-x0,v=y-y0;
      const t=clamp((u*dx+v*dy)*inv);
      const p=u-t*dx,q=v-t*dy;
      const radius=w0+(w1-w0)*t;
      const d=Math.sqrt(p*p+q*q);
      const gap=d-radius-.118*speck[k];
      if(gap>2.7)continue;
      const wet=ease(.5-gap*.53)*load;
      const f=mass[k],ridge=clamp(1-Math.abs(gap-.65)*.61);
      const edge=milky?.86:pen==='ink'?.44:.59;
      const h=tint+(pen==='ink'?.035:.024)*(d/(radius+1));
      const s=f+(edge-f)*ridge*.175*load;
      mass[k]=clamp(s+(h-s)*wet*gain);
    }
  }
  // An actual pull of the surface. The needle introduces no new pigment.
  const temp=new Float32Array(96*96);
  function pull(a,b,width){
    const dx=(b.x-a.x)*2,dy=(b.y-a.y)*2,dist=Math.hypot(dx,dy);
    if(dist<.025)return;
    const steps=Math.max(1,Math.ceil(dist/4)),vx=dx/steps,vy=dy/steps;
    const rr=3.5+width*1.32,reach=Math.min(35,rr*3.6);
    for(let j=1;j<=steps;j++){
      const x0=(a.x+C)*2+vx*(j-.5),y0=(a.y+C)*2+vy*(j-.5);
      const x1=Math.max(2,Math.floor(x0-reach)),y1=Math.max(2,Math.floor(y0-reach));
      const x2=Math.min(SIZE-3,Math.ceil(x0+reach)),y2=Math.min(SIZE-3,Math.ceil(y0+reach));
      change(x1-1,y1-1,x2+1,y2+1);
      for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++){
        const k=y*SIZE+x,i=(y-y1)*96+x-x1;
        const d=(x-x0)**2+(y-y0)**2;
        if(d>=reach*reach||!corner[k]){temp[i]=mass[k];continue}
        const f=.87*(1-d/(reach*reach))**2/(1+d/(rr*rr));
        const tx=Math.min(SIZE-1.001,Math.max(0,x-vx*f)),ty=Math.min(SIZE-1.001,Math.max(0,y-vy*f));
        const ix=tx|0,iy=ty|0,u=tx-ix,v=ty-iy,k0=iy*SIZE+ix;
        temp[i]=(1-v)*((1-u)*mass[k0]+u*mass[k0+1])+v*((1-u)*mass[k0+SIZE]+u*mass[k0+SIZE+1]);
      }
      for(let y=y1;y<=y2;y++){
        const row=(y-y1)*96;
        mass.set(temp.subarray(row,row+x2-x1+1),y*SIZE+x1);
      }
    }
  }
  function mark(a,b,pen,w0,w1,force=1){
    if(!preview)swath.push([{x:a.x,y:a.y},{x:b.x,y:b.y},pen,w0,w1,force]);
    if(pen==='pin')pull(a,b,w0);
    else deposit(a,b,pen,Math.max(.38,w0),Math.max(.38,w1),force);
  }
  function draw(g){
    g.drawImage(skin.canvas,-C,-C,N,N);
    g.drawImage(rimLight.canvas,-C,-C,N,N);
  }
  function replay(){
    const paper=makeDrawingPaper(true);
    paper.reset(start);
    return {paper,archive:archive.slice()};
  }
  return {reset,draw,mark,flush,startTouch,finishTouch,swap,replay,strokes:()=>archive.slice(),get count(){return painted}};
}
const foamPaper=makeDrawingPaper();

