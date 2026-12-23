// AssemblyScript 0.27.31. Stateless scalar kernels for the 300 x 300 cup.
// The host owns memory and passes byte offsets. All math can also run in
// surface.js when a browser prevents inline WebAssembly.
const N:i32=300;
const W:i32=100;
const D:i32=N*N;
@inline function at(p:usize,k:i32): f32 {return load<f32>(p+(k<<2))}
@inline function put(p:usize,k:i32,v:f32):void {store<f32>(p+(k<<2),v)}
@inline function interp(p:usize,k:i32,x:f32,y:f32,stride:i32): f32{
  const a=at(p,k),b=at(p,k+stride);
  return (1-y)*(a+x*(at(p,k+1)-a))+y*(b+x*(at(p,k+stride+1)-b));
}

export function transport(
  oldC:usize,newC:usize,oldO:usize,newO:usize,oldH:usize,newH:usize,
  u:usize,v:usize,bank:usize,pressX:usize,pressY:usize,mask:usize,vol:usize,
  weight:f32,damp:f32,buoy:f32,needle:bool
): void {
  memory.copy(newC,oldC,D*4);
  memory.copy(newO,oldO,D*4);
  memory.fill(newH,0,D*4);
  for(let y=1;y<N-1;y++){
    const gy=min<f32>(98.999,<f32>(y-1)/3);
    const row=<i32>gy,ry=gy-<f32>row;
    for(let x=1;x<N-1;x++){
      const k=N*y+x,wall=at(bank,k);
      if(wall<=0)continue;
      const gx=min<f32>(98.999,<f32>(x-1)/3);
      const col=<i32>gx,rx=gx-<f32>col,l=col+W*row;
      const vx=interp(u,l,rx,ry,W)*weight,vy=interp(v,l,rx,ry,W)*weight;
      const sx=at(pressX,k),sy=at(pressY,k);
      const power=wall*(<f32>.74+<f32>.26*wall);
      const dx=(vx*buoy+sx)*power,dy=(vy*buoy+sy)*power;
      const mix=at(mask,k),h0=at(oldH,k);
      if(dx*dx+dy*dy<.000004&&mix==0&&h0<.0002)continue;
      const a=min<f32>(298.999,max<f32>(0,<f32>x-dx));
      const b=min<f32>(298.999,max<f32>(0,<f32>y-dy));
      const ix=<i32>a,iy=<i32>b,id=ix+iy*N;
      const wx=a-<f32>ix,wy=b-<f32>iy;
      let f=interp(oldC,id,wx,wy,N),detail=interp(oldO,id,wx,wy,N);
      let h=h0*damp+min<f32>(.18,(vx*vx+vy*vy)*<f32>.04);
      if(mix>0){
        f+=(at(vol,k)-f)*mix;
        h+=mix*(1-h)*<f32>.65;
        detail*=1-mix*<f32>.38;
      }else if(!needle&&sx*sx+sy*sy>.045&&f<.45){
        f+=(<f32>.45-f)*min<f32>(.16,(sx*sx+sy*sy)*<f32>.10);
      }
      put(newC,k,f);put(newO,k,detail);put(newH,k,h<.0002?0:min<f32>(1,h));
    }
  }
}
@inline function channel(a:usize,i:i32,v:f32):void{
  store<u8>(a+i,<u8>max<f32>(0,min<f32>(255,v+<f32>.5)));
}
export function shade(c:usize,h:usize,o:usize,bank:usize,grain:usize,mist:usize,pal:usize,p:usize):void{
  for(let k=N+1;k<D-N-1;k++){
    const edge=at(bank,k),i=k<<2;
    if(edge<=0)continue;
    const f=at(c,k),g=at(grain,k),texture=at(o,k);
    const latte=min<f32>(1,max<f32>(0,(f-<f32>.44)*<f32>2.1));
    const foam=f+texture*(<f32>.036-<f32>.025*latte)+at(mist,k)*<f32>.008+g*<f32>.005;
    const idx=pal+3*<i32>max<f32>(0,min<f32>(1023,foam*1023));
    const rel=(at(c,k-1)-at(c,k+1))*<f32>.72+(at(c,k-N)-at(c,k+N))*<f32>.66;
    const slope=at(h,k+1)-at(h,k-1)+at(h,k+N)-at(h,k-N);
    const s=rel*15+slope*29;
    const light=(<f32>8-latte*<f32>4.8)*g+max<f32>(-18,min<f32>(31,s))+at(h,k)*4;
    channel(p,i,  <f32>load<u8>(idx)+light);
    channel(p,i+1,<f32>load<u8>(idx+1)+light);
    channel(p,i+2,<f32>load<u8>(idx+2)+light);
    channel(p,i+3,edge*<f32>484.5);
  }
}
