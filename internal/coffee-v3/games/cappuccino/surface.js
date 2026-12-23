'use strict';
// A shallow surface above the espresso. The milk and crema live at full
// resolution. A coarser velocity lattice carries the longer-lived wake.
const flow = (()=>{
  const W=100, CELL=N/W, L=W*W, D=N*N;
  const array=n=>new Float32Array(n);
  // Keep the dye buffers in the same memory as the optional accelerator.
  // No byte copies are needed at the JS / WASM boundary during a stroke.
  const fast=typeof flowKernel!=='undefined'&&flowKernel;
  const shared=n=>fast?fast.take(Float32Array,n):array(n);
  const fromJS=fast?{edge:shared(D),grain:shared(D),mist:shared(D),
    lut:fast.take(Uint8Array,3072),frame:fast.take(Uint8ClampedArray,4*D)}:null;
  if(fast){color=shared(D);next=shared(D);oil=shared(D);oilNext=shared(D)}
  let u=shared(L),v=shared(L),u2=shared(L),v2=shared(L);
  const fx=array(L),fy=array(L),limit=array(L),move=array(L),side=array(L);
  const address=new Uint16Array(D),mixX=array(N),mixY=array(N);
  let field=shared(D),turb=shared(D),swirl=null,age=0,tail=0,alive=false;
  const res=array(D),oil0=array(D),vol=shared(D),foamMask=shared(D),pressX=shared(D),pressY=shared(D);
  const waves=[],pearls=[],rim=[],moving=new Uint8Array(L),dirty=new Uint8Array(D),albedo=new Uint8Array(D);

  const palStops=[
    [0,55,17,4],[.10,99,36,7],[.22,154,60,11],[.33,191,95,22],
    [.43,210,128,47],[.56,226,164,88],[.71,242,201,144],
    [.84,251,229,189],[.93,255,244,216],[1,255,252,237]
  ];
  const pal=new Uint8ClampedArray(1024*3);
  for(let j=1;j<palStops.length;j++){
    const p=palStops[j-1],q=palStops[j];
    for(let k=Math.round(1023*p[0]);k<=Math.round(1023*q[0]);k++){
      const f=(k/1023-p[0])/(q[0]-p[0]);
      for(let s=0;s<3;s++)pal[3*k+s]=p[1+s]+(q[1+s]-p[1+s])*f;
    }
  }
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){
    const k=x+W*y,a=(x+.5)*CELL-C,b=(y+.5)*CELL-C,r=Math.hypot(a,b);
    limit[k]=sat((C-r)/15);move[k]=a/(r||1);side[k]=b/(r||1);
  }
  for(let i=0;i<N;i++){
    const cell=Math.max(0,Math.min(W-1.001,(i+.5)/CELL-.5));
    mixX[i]=cell-Math.floor(cell);mixY[i]=Math.floor(cell);
  }
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)address[x+y*N]=mixY[x]+W*mixY[y];
  // Use the texture already baked into the player's copy of the countertop.
  // Loose file origins that block canvas readback get the procedural crema.
  function base(){
    if(swirl)return;
    if(fast){
      fromJS.edge.set(border);fromJS.grain.set(grain);fromJS.mist.set(mist);fromJS.lut.set(pal);
    }
    let photo;
    if(wood.src.startsWith('data:')||location.protocol!=='file:'){
      try{
        const g=layer(N);
        g.drawImage(wood,212.99,456.52,552.96,552.96,0,0,N,N);
        photo=g.getImageData(0,0,N,N).data;
      }catch{}
    }
    for(let k=0;k<D;k++){
      albedo[k]=sat(border[k]*1.9)*255;
      const p=k*4;
      const light=photo?(.31*photo[p]+.6*photo[p+1]+.09*photo[p+2]):0;
      res[k]=photo?Math.min(.53,Math.max(.037,(light-19)/327+.045)):sat(.095+baseColor[k]*.95);
      oil0[k]=baseOil[k]*.7+mist[k]*.18;
    }
    for(let i=0;i<115;i++){
      const a=rand(0,TAU),r=148-22*Math.random()**3;
      rim.push({x:Math.cos(a)*r,y:Math.sin(a)*r,r:rand(.38,1.65)*(i%15?1:1.6),light:Math.random()});
    }
    swirl=true;
  }
  function reset(){
    base();
    u.fill(0);v.fill(0);fx.fill(0);fy.fill(0);field.fill(0);turb.fill(0);
    age=tail=0;alive=false;waves.length=pearls.length=0;
    color.set(res);oil.set(oil0);
    dirty.fill(1);vol.fill(0);foamMask.fill(0);pressX.fill(0);pressY.fill(0);pearlTime=0;
  }
  function save(){
    return {c:color.slice(),o:oil.slice(),t:trail.slice(),f:field.slice(),
      dots:pearls.map(p=>({...p})),a:age,amount,step};
  }
  function restore(state){
    reset();color.set(state.c);oil.set(state.o);trail.set(state.t);
    field.set(state.f);age=state.a;amount=state.amount;step=state.step;
    pearls.push(...state.dots);
    alive=step>0;
  }
  function ripple(p,strength=1){
    if(waves.length>=6)waves.shift();
    waves.push({x:p.x,y:p.y,a:0,power:strength});
  }
  let pearlTime=0;
  function pearl(p,r,t=0){
    if(pearls.length>145)pearls.shift();
    const a=rand(0,TAU),s=r*rand(.8,1.5);
    pearls.push({x:p.x+Math.cos(a)*s,y:p.y+Math.sin(a)*s,r:rand(.42,1.58),a:t,life:rand(.24,1.65)});
  }
  function wetSegment(a,b,dt,high,speed,pen='pour'){
    const role=pen==='eye'||pen==='line',needle=pen==='pin';
    const dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy);
    if(needle&&dist<.02)return;
    const low=(1-high)*(1-.81*speed)*quality;
    const radius=needle?1.9:role?(pen==='eye'?1.55+2.8*low:2.2+4.4*low):2.9+10.3*low;
    const force=needle ? .2:role ? .34:1;
    const dur=Math.min(.07,dt);
    const norm=dist>0?1/dist:0,ux=dx*norm,uy=dy*norm;
    // Momentum transfer has a radial source below the lip, a forward jet,
    // and counter-rotating wakes on both sides of a moving stream.
    const count=Math.max(1,Math.ceil(dist/10));
    const weight=dur*60/count;
    const travel=Math.min(15,dist/count);
    for(let j=1;j<=count;j++){
      const t=(j-.33)/count,cx=a.x+dx*t,cy=a.y+dy*t;
      const reach=needle?37:role?36:63;
      const x0=Math.max(1,Math.floor((cx+C-reach)/CELL)),x1=Math.min(W-2,Math.ceil((cx+C+reach)/CELL));
      const y0=Math.max(1,Math.floor((cy+C-reach)/CELL)),y1=Math.min(W-2,Math.ceil((cy+C+reach)/CELL));
      const spin=high*(.063+.11*Math.sin(age*6.8))+.035*Math.sin(age*3+cx*.1);
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const k=y*W+x;if(!limit[k])continue;
        const rx=(x+.5)*CELL-C-cx,ry=(y+.5)*CELL-C-cy,r2=rx*rx+ry*ry;
        if(r2>reach*reach)continue;
        const fade=1-r2/(reach*reach);
        const radial=needle?0:weight*force*(.34+low*1.5+high*.52)/(r2+55);
        const twist=needle?0:weight*force*spin*.27/(1+r2/550);
        const lateral=ry*ux-rx*uy,along=rx*ux+ry*uy;
        const ribbon=(needle ? .024:force*(.032+.035*high))*travel/(1+r2/(needle?56:210));
        const eddy=travel*(needle ? .007:force*.018)/(1+r2/210);
        const pressure=eddy*(1.3-lateral*lateral/114);
        const onward=ribbon+pressure, across=eddy*along*lateral/185;
        fx[k]+=fade*((radial*rx-twist*ry)+onward*ux-across*uy);
        fy[k]+=fade*((radial*ry+twist*rx)+onward*uy+across*ux);
      }
    }
    // Accumulate a swept volume for each cell, doing one inverse map after
    // the complete input queue. A sharply bent stroke is never flattened.
    const size=needle?19:role?17:36;
    const startX=Math.max(1,Math.floor(C+Math.min(a.x,b.x)-size));
    const endX=Math.min(N-2,Math.ceil(C+Math.max(a.x,b.x)+size));
    const startY=Math.max(1,Math.floor(C+Math.min(a.y,b.y)-size));
    const endY=Math.min(N-2,Math.ceil(C+Math.max(a.y,b.y)+size));
    const inv=1/(dist*dist||1);
    const source=role ? .975-.38*high+.25*high*speed:
      high>.52?.46+.35*speed+.022*Math.sin(age*18):.971-.14*high-.048*Math.cos(age*21);
    const amountLocal=Math.min(1.6,dur*60);
    for(let y=startY;y<=endY;y++)for(let x=startX;x<=endX;x++){
      const k=y*N+x;if(!border[k])continue;
      const rx=x-C-a.x,ry=y-C-a.y,ratio=sat((rx*dx+ry*dy)*inv);
      const offsetX=rx-ratio*dx,offsetY=ry-ratio*dy;
      const d2=offsetX*offsetX+offsetY*offsetY;
      if(d2>size*size)continue;
      const len=Math.sqrt(d2),rim=len-radius-.22*mist[k]-.27*oil[k]-.07*grain[k];

      if(needle){
        // Pull existing layers through one another. There is no milk source.
        const pull=Math.min(20,dist)*(.51/(1+d2/25)+.13/(1+d2/145));
        const shear=pull*(1-ratio*.16);pressX[k]+=ux*shear;pressY[k]+=uy*shear;
      }else{
        const fraction=sat(.5-rim*(role ? .49:.34));
        const strength=fraction*Math.min(1,amountLocal*(.76+.24*low)+Math.min(.8,dist*.24));
        if(strength>foamMask[k]){
          foamMask[k]=strength;vol[k]=source;
        }
        const thick=role ? .88:1.8;
        const push=amountLocal*force*(.5+low*thick+high*.7)/(1+d2/132)/(len+2);
        pressX[k]+=offsetX*push;pressY[k]+=offsetY*push;
        trail[k]=Math.max(trail[k],fraction*(.63+.37*low));
      }
    }
    if(!needle){
      pearlTime-=dur;
      if(pearlTime<0){
        pearl(b,radius);pearlTime=rand(.025,.09);
        if(high>.55)pearl(b,radius*1.6);
      }
    }
    if(!alive)ripple(a,.72);
    alive=true;
    tail=role?1.22:1.72;
  }
  function sample(a,k,x,y,row){
    return (1-y)*(a[k]+x*(a[k+1]-a[k]))+y*(a[k+row]+x*(a[k+row+1]-a[k+row]));
  }
  function transport(dt){
    const amount=Math.min(2,dt*60),quiet=sat(tail*2.2);
    const decay=Math.exp(-dt*4.6)*(.8+.2*quiet);
    const visc=Math.min(.17,dt*6);
    moving.fill(0);
    for(let y=1;y<W-1;y++)for(let x=1;x<W-1;x++){
      const k=y*W+x;
      if(!limit[k])continue;
      const a=Math.max(.01,Math.min(W-1.01,x-u[k]*amount/CELL));
      const b=Math.max(.01,Math.min(W-1.01,y-v[k]*amount/CELL));
      const ix=a|0,iy=b|0,l=iy*W+ix;
      let vx=(1-visc)*sample(u,l,a-ix,b-iy,W)+.25*visc*(u[k+1]+u[k-1]+u[k-W]+u[k+W]);
      let vy=(1-visc)*sample(v,l,a-ix,b-iy,W)+.25*visc*(v[k+1]+v[k-1]+v[k-W]+v[k+W]);
      vx=vx*decay+fx[k];vy=vy*decay+fy[k];fx[k]=0;fy[k]=0;
      // Remove wall-normal momentum while allowing the fluid to slide around the rim.
      const out=(vx*move[k]+vy*side[k])*(1-limit[k]);
      vx-=out*move[k];vy-=out*side[k];
      const clamp=1/Math.sqrt(1+(vx*vx+vy*vy)*.046);
      u2[k]=vx*clamp;v2[k]=vy*clamp;
      if(vx*vx+vy*vy>.000001)moving[k]=moving[k-1]=moving[k-W]=moving[k-W-1]=1;
    }
    [u,u2]=[u2,u];[v,v2]=[v2,v];
    const pin=tool==='pin'&&kind==='manual',role=isRole();
    const buoyancy=role ? .33:1;
    if(fast){
      fast.k.transport(color.byteOffset,next.byteOffset,oil.byteOffset,oilNext.byteOffset,
        field.byteOffset,turb.byteOffset,u.byteOffset,v.byteOffset,fromJS.edge.byteOffset,
        pressX.byteOffset,pressY.byteOffset,foamMask.byteOffset,vol.byteOffset,
        amount,1-dt*6.5,buoyancy,pin);
    }else{
    // Stage only a narrow band around moving fluid. Old dye outside the
    // footprint must be copied, or double-buffering will resurrect dry pixels.
    next.set(color);oilNext.set(oil);turb.fill(0);
    const inputC=color,inputO=oil,outputC=next,outputO=oilNext;
    const us=u,vs=v,field0=field,c1=turb,mat=address,coord=mixX;
    const bank=border,px0=pressX,py0=pressY,mark=dirty;
    const damp=1-dt*6.5;
    for(let y=1;y<N-1;y++){
      const my=coord[y],ym=1-my;
      const y0=y*N;
      for(let x=1;x<N-1;x++){
        const k=y0+x,wall=bank[k];
        if(!wall)continue;
        const l=mat[k],h0=field0[k],sx=px0[k],sy=py0[k];
        if(!moving[l]&&!sx&&!sy&&!foamMask[k]&&!h0)continue;
        const mx=coord[x];
        const vx=(ym*(us[l]+mx*(us[l+1]-us[l]))+my*(us[l+W]+mx*(us[l+W+1]-us[l+W])))*amount;
        const vy=(ym*(vs[l]+mx*(vs[l+1]-vs[l]))+my*(vs[l+W]+mx*(vs[l+W+1]-vs[l+W])))*amount;
        const power=wall*(.74+.26*wall);
        const dx=(vx*buoyancy+sx)*power,dy=(vy*buoyancy+sy)*power;
        const speed2=vx*vx+vy*vy;
        const mix=foamMask[k];
        if(dx*dx+dy*dy<.000004&&!mix&&h0<.0002)continue;
        let a=x-dx,b=y-dy;
        if(a<0)a=0;else if(a>=N-1)a=N-1.001;
        if(b<0)b=0;else if(b>=N-1)b=N-1.001;
        const ix=a|0,iy=b|0,id=ix+iy*N;
        const sx0=a-ix,sy0=b-iy,yrem=1-sy0,id1=id+N;
        let f=yrem*(inputC[id]+sx0*(inputC[id+1]-inputC[id]))+sy0*(inputC[id1]+sx0*(inputC[id1+1]-inputC[id1]));
        let detail=yrem*(inputO[id]+sx0*(inputO[id+1]-inputO[id]))+sy0*(inputO[id1]+sx0*(inputO[id1+1]-inputO[id1]));
        let h=h0*damp+(speed2<4.5?speed2*.04:.18);
        if(mix){
          f+=(vol[k]-f)*mix;
          h+=mix*(1-h)*.65;
          detail*=1-mix*.38;
        }else if(!pin&&sx*sx+sy*sy>.045&&f<.45){
          f+=(.45-f)*Math.min(.16,(sx*sx+sy*sy)*.10);
        }
        outputC[k]=f;outputO[k]=detail;c1[k]=h<.0002?0:h>1?1:h;
        mark[k]=1;
      }
    }
    }
    [color,next]=[next,color];[oil,oilNext]=[oilNext,oil];[field,turb]=[turb,field];
    pressX.fill(0);pressY.fill(0);foamMask.fill(0);
    for(let j=pearls.length-1;j>=0;j--){
      const p=pearls[j],x=Math.round(C+p.x),y=Math.round(C+p.y);
      if((p.a+=dt)>p.life||x<=0||x>=N-1||y<=0||y>=N-1){pearls.splice(j,1);continue}
      const i=address[x+y*N];
      p.x+=sample(u,i,mixX[x],mixX[y],W)*amount*buoyancy;
      p.y+=sample(v,i,mixX[x],mixX[y],W)*amount*buoyancy;
    }
    for(let i=waves.length-1;i>=0;i--)if((waves[i].a+=dt)>.83)waves.splice(i,1);
    age+=dt;
    tail=Math.max(0,tail-dt);
    if(tail<=0){u.fill(0);v.fill(0);field.fill(0);dirty.fill(1);pearls.length=waves.length=0}
  }
  function shadeSurface(){
    if(fast){
      fast.k.shade(color.byteOffset,field.byteOffset,oil.byteOffset,fromJS.edge.byteOffset,
        fromJS.grain.byteOffset,fromJS.mist.byteOffset,fromJS.lut.byteOffset,fromJS.frame.byteOffset);
      pixels.data.set(fromJS.frame);liquid.putImageData(pixels,0,0);return;
    }
    const p=pixels.data,film=color,haze=field,marble=oil,palette=pal;
    const spots=grain,froth=mist,mask=albedo,mark=dirty;
    for(let k=N+1;k<D-N-1;k++){
      if(!mark[k])continue;
      mark[k]=0;
      const i=k*4;
      const alpha=mask[k];
      if(!alpha){p[i+3]=0;continue}
      const f=film[k],h=haze[k];
      const latte=f<=.44?0:f>=.92?1:(f-.44)*2.1;
      const g=spots[k],texture=marble[k];
      const body=f+texture*(.036-.025*latte)+froth[k]*.008+g*.005;
      const idx=3*(body<0?0:body>1?1023:body*1023|0);
      const rel=(film[k-1]-film[k+1])*.72+(film[k-N]-film[k+N])*.66;
      const slope=(haze[k+1]-haze[k-1]+haze[k+N]-haze[k-N]);
      const s=rel*15+slope*29;
      const light=(8-latte*4.8)*g+(s>31?31:s< -18?-18:s)+h*4;
      p[i]=palette[idx]+light;p[i+1]=palette[idx+1]+light;p[i+2]=palette[idx+2]+light;
      p[i+3]=alpha;
    }
    liquid.putImageData(pixels,0,0);
  }
  function drawSurface(){
    ctx.save();ctx.translate(239,250);ctx.scale(R/C,R/C);
    ctx.beginPath();ctx.arc(0,0,C,0,TAU);ctx.clip();
    ctx.drawImage(liquid.canvas,-C,-C,N,N);
    ctx.globalAlpha=.84;ctx.drawImage(topcoat.canvas,-C,-C,N,N);ctx.globalAlpha=1;
    if(!done)for(const w of waves){
      // Capillary wave packets fade and widen as they travel.
      const t=w.a/.83,r=6+82*(1-(1-t)**2);
      ctx.save();ctx.translate(w.x,w.y);ctx.rotate(.21);
      ctx.globalAlpha=.46*w.power*(1-t)**2;
      for(const off of [0,3.5]){
        const s=r+off;
        ctx.beginPath();ctx.ellipse(0,0,s,s*.984,.04,-2.75,.04);ctx.lineWidth=.72+t*.4;ctx.strokeStyle='#fff6d8';ctx.stroke();
        ctx.beginPath();ctx.ellipse(0,0,s+1.1,s*.984+1,.04,.3,2.6);ctx.strokeStyle='#522509';ctx.stroke();
        ctx.globalAlpha*=.39;
      }
      ctx.restore();
    }
    for(const p of pearls){
      const r=p.r*sat((p.life-p.a)*10);
      ctx.globalAlpha=sat((p.life-p.a)*3)*.8;
      circle(ctx,p.x,p.y,r,'#62371380');
      circle(ctx,p.x-.2*r,p.y-.25*r,r*.87,'#fff5dfac');
      circle(ctx,p.x-.34*r,p.y-.47*r,r*.42,'#fffff9');
    }
    ctx.globalAlpha=.84;
    for(const p of rim){
      const {x,y,r}=p;
      circle(ctx,x,y,r,'#45251286');circle(ctx,x,y-.1*r,r*.75,'#f3ae5752');
      circle(ctx,x-.35*r,y-.32*r,r*.35,'#fffceaac');
    }
    ctx.restore();
  }
  return {reset,save,restore,wetSegment,ripple,transport,shadeSurface,drawSurface,
    get accelerated(){return !!fast},get alive(){return alive},get tail(){return tail},get age(){return age}};
})();
