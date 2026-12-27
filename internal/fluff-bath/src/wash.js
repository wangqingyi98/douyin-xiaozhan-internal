// Some cosmetic effects run once per frame. Cleaning is distance-sampled,
// independent of the number of events delivered by the pointing device.
const STEPS=['mud','soap','rinse','dry','burst','done'];
class CoatWash {
  constructor(id) {
    this.id=id;
    this.mask=surface(304,304,2,true);
    this.cut=surface(304,304,2,true);
    this.mat=surface(304,304,2,true);
    for(const g of [this.mask,this.cut,this.mat])g.translate(152,152);
    this.clay=assets.clay;
    this.hair=assets.coats[id];
    imagePlate(this.cut,this.clay,144);
    this.foam=new BathFoam(1758+id);
    let r=rng(12+id);
    this.dew=Array.from({length:23},(_,i)=>{
       let a=i*2.4+.04,rho=i<12?.91:.6+.12*r();
       return {x:cos(a)*rho*102,y:sin(a)*rho*86-5,ph:TAU*r(),size:1.75+2.6*r(),rate:.42+.47*r()}
    });
    // Seed damp tufts around the silhouette as individual tangent bundles.
    this.tips=Array.from({length:136},(_,i)=>{
      let a=(i+r())*TAU/136;
      return {a,ph:r()*TAU,h:7+8*r(),amp:.45+.5*r(),light:r()>.5,
        x:cos(a)*95,y:sin(a)*83,dry:0,now:0,press:0,tilt:0}
    });
    this.start('mud');
  }
  start(stage) {
    const j=STEPS.indexOf(stage);
    this.stage=stage;this.progress=0;this.nextAim=null;this.refresh=0;
    if(j>3)return;
    let rx=[108,89,88,97][j],ry=[94,83,82,87][j];
    this.radius=[44,42,47,45][j];
    this.grains=[];
    for(let y=-100;y<=100;y+=8)for(let x=-108;x<=108;x+=8){
      let d=(x/rx)**2+(y/ry)**2;
      if(d<1)this.grains.push({x,y,n:0})
    }
    this.factor=[.91,.946,.948,.943][j];
    this.total=0;
  }
  nearest(x,y){
    let best=Infinity,v=0;
    for(const q of this.grains){
      const d=(q.x-x)**2+(q.y-y)**2;
      if(d<best){best=d;v=q.n}
    }
    return v
  }
  stamp(x,y,r,k){
    const g=this.stage==='dry'?this.mask:this.cut;
    if(g===this.mask)this.refresh=1;
    g.save();
    g.globalAlpha=sat(k);
    if(g===this.cut)g.globalCompositeOperation='destination-out';
    const brush=g.createRadialGradient(x,y,0,x,y,r);
    brush.addColorStop(0,'#fff');brush.addColorStop(.48,'#fffffffa');brush.addColorStop(.8,'#ffffffb0');brush.addColorStop(1,'#fff0');
    g.fillStyle=brush;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
  }
  brush(x,y,k,vx,vy){
    if(this.progress>=1||!Number.isFinite(x+y+k))return 0;
    const stage=this.stage,r=this.radius,before=this.progress;
    // On the rounded sides the stream runs down the surface to the contact
    // ring. Don't leave a punched-out patch in front of empty air.
    const reach=hypot(x/92,y/80);
    if(stage==='mud'&&reach>1){
      const clamped=max(1,reach);x/=clamped;y/=clamped;
      k*=1-.66*smooth(1.15,1.67,reach)
    }
    for(const a of this.grains) {
      let ds=(x-a.x)**2+(y-a.y)**2;
      if(ds>r*r||a.n>=1)continue;
      let n=min(1,a.n+k*.615*smooth(1,.36,ds/(r*r)));
      this.total+=n-a.n;a.n=n
    }
    this.progress=sat(this.total/(this.factor*this.grains.length));
    if(stage==='mud'){
      // Mud is thicker than the animal. Extend each wet stroke radially
      // off the silhouette so disconnected ribbons cannot hang in the air.
      this.stamp(x,y,45,k*.825);
      if(reach>.41){
        const strength=1.72*k*smooth(.41,.67,reach);
        for(const m of [1.22,1.51,1.84]) this.stamp(x*m,y*m,min(75,46*m),strength)
      }
    }
    if(stage==='dry'){
      this.stamp(x*1.14,y*1.155,r*1.26,k*.67);
      for(const f of this.tips){
        let d=hypot(f.x-x,f.y-y);
        if(d<54) {
          f.dry=sat(f.dry+smooth(54,22,d)*k*.24);
          f.press=max(f.press,smooth(60,25,d));
          f.tilt=lim(.26*vx/500+.5*cos(f.a)*vy/500,-.8,.8)
        }
      }
    }
    this.foam.work(stage,x,y,k,vx,vy);
    return this.progress-before
  }
  update(dt) {
    this.foam.update(dt,this.stage,this.progress);
    if(this.stage!=='dry'&&this.stage!=='burst'&&this.stage!=='done')return;
    if(this.refresh) {
      const g=this.mat;g.clearRect(-152,-152,304,304);
      g.drawImage(this.mask.canvas,-152,-152,304,304);
      g.globalCompositeOperation='source-in';imagePlate(g,this.hair[1],139.4);
      g.globalCompositeOperation='source-over';this.refresh=0
    }
    for(const f of this.tips) {
      f.press*=exp(-dt*4.5);
      f.now=lerp(f.now,max(f.dry,this.stage==='dry'?smooth(.8,1,this.progress):1),1-exp(-dt*9.7))
    }
  }
  // Find a missed patch, preferentially in a dense group rather than an edge pixel.
  aim(){
    let best=null,highest=-1;
    for(const q of this.grains) {
      if(q.n>.98)continue;
      let sum=0;
      for(const p of this.grains)if((p.x-q.x)**2+(p.y-q.y)**2<800)sum+=1-p.n;
      if(sum>highest){highest=sum;best=q}
    }
    return best||{x:0,y:0}
  }
  fringes(g,t,s){
    let col=friends[this.id].fur;
    for(let f of this.tips){
       if(f.now<.03)continue;
       const stretch=1+.22*s.fluff,shag=s.fluff*.6+1,
         a=f.a,fx=cos(a),fy=sin(a),
         x=(f.x*1.03)*stretch,y=f.y*1.08*stretch,
         w=(.17*sin(t*3.3+f.ph)+f.press*(.8*cos(t*24+f.ph)+f.tilt)+s.wind*.17)*f.amp;
       let c=this.id<2&&fy>.1?'#fff1d6':col,
           length=shag*f.now*(f.h+8+4.5*f.press);
       g.globalAlpha=.55+.28*f.press;
       g.strokeStyle=f.light?'#ffe9cd':c;
       for(let n=-1;n<=1;n++){
         let off=n*1.2;g.lineWidth=n===0?1:.68;
         bend(g,x-fy*off,y+fx*off,x+fx*length*.65,y+fy*length*.65,x+(length-abs(n)*3)*(fx-w*fy)-fy*off,y+(length-abs(n)*3)*(fy+w*fx)+fx*off,g.strokeStyle,g.lineWidth)
       }
    }g.globalAlpha=1
  }
  body(g,s){
    const {t,fluff,dirty,soak}=s,stage=this.stage,p=this.progress;
    g.save();
    earsAndTail(g,this.id,s);
    if(stage==='dry'||stage==='burst'||stage==='done')this.fringes(g,t,s);
    if(stage==='burst'||stage==='done'){
      imagePlate(g,this.hair[1],139.4+30.6*fluff)
    }else{
      imagePlate(g,this.hair[0],165);
      if(stage==='dry'){
        g.drawImage(this.mat.canvas,-152,-152,304,304);
        fade(g,smooth(.78,1,p),()=>imagePlate(g,this.hair[1],139.4));
      }
    }
    if(stage==='mud'){
       fade(g,1-smooth(.79,1,p),()=>g.drawImage(this.cut.canvas,-152,-152,304,304));
       const sprout=1-max(smooth(.32,.69,p),smooth(.025,.31,this.nearest(-14,-76)));
       if(sprout>.01)fade(g,sprout,()=>{
         g.translate(-14-45*(1-sprout),-103+51*(1-sprout)**2);
         sprig(g,t,-1.85*(1-sprout))
       })
    }
    if(soak>.02){
      for(let d of this.dew){
        const a=(t*d.rate*.87+d.ph)%1;
        let x=d.x+sin(a*2.8)*2.4,y=d.y+19*a*a;
        if(y>86||abs(x)<56&&y>-30&&y<30)continue;
        let vis=stage==='mud'?this.nearest(x,y):stage==='dry'?1-this.nearest(x,y):1;
        const k=smooth(0,.17,a)*smooth(1,.7,a)*soak*vis;
        if(k>.05)drop(g,x,y,d.size*k,.075*cos(d.ph))
      }
    }
    face(g,this.id,s);
    for(let b of [-1,1]){
       let mud=stage==='mud'?(1-max(smooth(.55,.87,p),this.nearest(b*43,69))):0;
       if(mud<.99)foot(g,this.id,b,{...s,dirty:0});
       if(mud>.01)fade(g,mud,()=>foot(g,this.id,b,{...s,dirty:1}))
    }
    this.foam.draw(g,t);
    if(this.id===3 && fluff>.25)fade(g,smooth(.3,.8,fluff),()=>mandarin(g,3+2*sin(t*2),-114-26*fluff,21.5+2*fluff));
    g.restore()
  }
}

