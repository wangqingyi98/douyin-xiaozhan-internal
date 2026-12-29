// Revolved clay, rim and cavity. An orthographic camera is pitched down towards the wheel.
export function makeLathe(app,ink){
 const pi=Math.PI,tau=pi*2,sine=.155,cosine=Math.sqrt(1-sine*sine),W=420,H=464,base=414;
 const gl=app.gl;
 const vert=
 'attribute vec4 pos;attribute vec4 normal;attribute vec2 coord;uniform float angle;'+
 'varying vec3 N;varying vec3 P;varying vec2 UV;varying float part;varying float ao;'+
 'void main(){'+
 'float th=pos.w+angle;vec2 dir=vec2(sin(th),cos(th));'+
 'vec3 p=vec3(pos.x*dir.x,pos.y,pos.x*dir.y);'+
 'N=normalize(vec3(normal.x*dir.x,normal.y,normal.x*dir.y));P=p;UV=coord;part=pos.z;ao=normal.z;'+
 'gl_Position=vec4(p.x/210.,(-182.+p.y*.987914-p.z*.155)/232.,-(p.z*.987914+p.y*.155)/475.,1.);'+
 '}';
 const frag=[
 'precision highp float;',
 'varying vec3 N;varying vec3 P;varying vec2 UV;varying float part;varying float ao;',
 'uniform float angle;uniform sampler2D pigment;uniform vec4 state;uniform vec3 condition;',
 'float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}',
 'float band(float w,float soft,float x){return 1.-smoothstep(w,w+soft,abs(x));}',
 'void main(){',
 'vec3 n=normalize(N);vec3 v=vec3(0.,.155,.987914);vec3 l=normalize(vec3(-.67,.72,.67));',
 'float fres=pow(max(0.,1.-abs(dot(n,v))),3.25);',
 'vec4 paint=texture2D(pigment,UV);',
 'float fired=state.x;float coated=smoothstep(.99-state.y,1.015-state.y,UV.y)*step(.002,state.y);coated=max(coated,step(.985,state.y));',
 'float heat=state.z;float spinning=state.w;float trim=condition.x;float hue=condition.y;float rough=condition.z;',
 'float noise=hash(floor(UV*vec2(1280.,660.)));float grit=hash(floor(UV*vec2(371.,185.)));',
 'float clayGrain=.60*sin(UV.y*432.+.44*cos(UV.x*18.85))+.26*sin(UV.y*912.)+.19*sin(UV.y*114.)+.24*(noise-.5);',
 'float textureStrength=(1.-.81*fired)*(1.-coated*.6)*(1.-trim*.39);',
 'n=normalize(n+vec3(0.,clayGrain*.057*textureStrength,0.));',
 'float light=max(0.,dot(n,l));',
 'float edge=pow(max(0.,dot(n,normalize(vec3(.81,.35,-.42)))),2.4);',
 'float occ=mix(.72,1.,smoothstep(0.,37.,P.y))*ao;',
 'vec3 clay=mix(vec3(.774,.555,.384),vec3(.882,.767,.594),trim);',
 'vec3 porcelain=mix(vec3(.787,.866,.945),vec3(.969,.910,.788),hue);',
 'vec3 body=mix(mix(clay,vec3(.916,.856,.716),coated*.95),porcelain,fired);',
 'float strength=paint.a*step(part,.45);',
 'float tone=clamp(1.-dot(paint.rgb,vec3(.235,.618,.147)),0.,1.);',
 'vec3 blue=mix(vec3(.52,.69,.874),vec3(.021,.135,.42),smoothstep(.023,.82,tone));',
 'blue*=.961+.065*grit;blue.b+=.014*(1.-hue);',
 'vec3 under=mix(vec3(.34,.33,.338),vec3(.113,.13,.166),tone);',
 'body=mix(body,mix(under,blue,fired),strength*(1.-.77*coated*(1.-fired)));',
 'body+=clayGrain*.042*textureStrength+(noise-.5)*(.032-.018*fired)+step(.996,grit)*(.042*fired-.072);',
 'vec3 r=reflect(-v,n);',
 'vec3 ambient=vec3(.718,.676,.64)+n.y*.065+vec3(.009,.019,.038)*max(-n.x,0.);',
 'vec3 diffuse=ambient+vec3(.455,.466,.474)*light+vec3(.25,.204,.149)*edge;',
 'float glaze=mix(.13+.16*spinning,.29,coated)+fired*(.72-.12*rough);',
 'float halfS=pow(max(0.,dot(normalize(l+v),n)),mix(36.,115.,glaze));',
 'float x=r.x+.63-.25*r.y;float y=r.y-.315;',
 'float window=band(.177,.036,x)*band(.575,.04,y)*smoothstep(-.28,.1,r.z);',
 'window*=1.-.7*band(.012,.009,x+.015);window*=1.-.62*band(.014,.013,mod(y+.16,.27)-.135);',
 'float strip=band(.058,.023,r.x-.768+r.y*.1)*band(.57,.09,r.y-.22)*smoothstep(.0,.55,r.z);',
 'float bounce=max(0.,-n.y)*.079;',
 'vec3 highlight=(halfS*.36+window*.40+strip*.18)*vec3(1.,.987,.95);',
 'vec3 col=body*(diffuse+vec3(bounce,bounce*.62,bounce*.4))*occ+glaze*highlight*ao;',
 'col+=fres*vec3(.33,.287,.215)*(.31+glaze)*max(.6,ao);',
 'col=mix(col,(col*vec3(.98,.505,.182)*.75+vec3(.63,.208,.034)+vec3(.51,.34,.04)*fres)*(.79+.21*light),heat);',
 'gl_FragColor=vec4(clamp(col,0.,1.),1.);',
 '}'].join('\n');
 let renderGPU=null,prevProfile=null,prevH=0;
 const ringCount=128,stride=10;
 function rings(profile,h){
  const list=[],last=profile.length-1,thk=5.1;
  for(let j=0;j<=last;j++){
   const v=j/last,dy=(j===0||j===last?1:2)*h/last;
   const slope=(profile[Math.min(j+1,last)]-profile[Math.max(0,j-1)])/dy;
   const normal=1/Math.sqrt(1+slope*slope);
   list.push([profile[j],h*(1-v),0,normal,slope*normal,1,v])
  }
  // The foot is separate from the wall so its contact shadow stays put while the body changes.
  list.push([profile[last]-1,0,1,0,-1,.75,1],[.03,0,1,0,-1,.3,1]);
  const outside=list.slice(0,last+1),foot=list.slice(-2);
  const all=foot.reverse().concat(outside.slice().reverse());
  for(let j=1;j<=12;j++){
   const a=pi*j/12;all.push([profile[0]-thk/2+Math.cos(a)*thk/2,h+Math.sin(a)*thk/2,1,Math.cos(a),Math.sin(a),1,0])
  }
  for(let j=0;j<=last-2;j++){
   const [r,y,part,nx,ny,ao,v]=outside[j];
   all.push([Math.max(2,r-thk),y,1,-nx,-ny,.22+.77*Math.exp(-v*4),v])
  }
  all.push([.01,h*2/last,1,0,1,.32,1]);return all
 }
 if(gl){
  const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
  const p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,vert));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,frag));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  const attrs=[['pos',4,0],['normal',4,4],['coord',2,8]].map(([n,d,b])=>[gl.getAttribLocation(p,n),d,b]);
  const index=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  const uAngles=gl.getUniformLocation(p,'angle'),uState=gl.getUniformLocation(p,'state'),uCond=gl.getUniformLocation(p,'condition');
  gl.uniform1i(gl.getUniformLocation(p,'pigment'),0);
  let lastSize=0,dCount=0,vertices=null;
  renderGPU=(s,change,inkDirty)=>{
   gl.useProgram(p);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
   for(const [loc,size,offset] of attrs){
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride*4,offset*4)
   }
   if(change){
    const mesh=rings(s.radii,s.h);
    if(mesh.length!==lastSize){
     lastSize=mesh.length;
     const ix=new Uint16Array((mesh.length-1)*ringCount*6);let offset=0;
     for(let j=0;j<mesh.length-1;j++)for(let k=0;k<ringCount;k++){
      let a=j*(ringCount+1)+k,b=a+ringCount+1;
      ix[offset++]=a;ix[offset++]=b;ix[offset++]=a+1;ix[offset++]=b;ix[offset++]=b+1;ix[offset++]=a+1
     }
     dCount=ix.length;gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);vertices=new Float32Array(mesh.length*(ringCount+1)*stride)
    }
    let i=0;
    for(const [r,y,part,nx,ny,ao,v] of mesh)for(let k=0;k<=ringCount;k++){
     const f=k/ringCount;
     vertices[i++]=r;vertices[i++]=y;vertices[i++]=part;vertices[i++]=(f-.5)*tau;
     vertices[i++]=nx;vertices[i++]=ny;vertices[i++]=ao;vertices[i++]=0;vertices[i++]=f;vertices[i++]=v
    }
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW)
   }
   if(inkDirty)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ink);
   gl.uniform1f(uAngles,s.angle);gl.uniform4f(uState,s.fired,s.glaze,s.heat,s.spin);
   gl.uniform3f(uCond,s.trim,s.hue,s.rough);gl.drawElements(gl.TRIANGLES,dCount,gl.UNSIGNED_SHORT,0)
  }
 }
 let inkDirty=true,dirty=true;
 function draw(s){renderGPU(s,dirty||prevProfile!==s.radii||prevH!==s.h,inkDirty);dirty=inkDirty=false;prevProfile=s.radii;prevH=s.h}
 function map(s,x,y){
  const r=s.radii,dx=x-210,m=r.length-1;
  let v=1-(base-y)/(s.h*cosine),radius;
  for(let j=0;j<6;j++){
   let k=Math.max(0,Math.min(m,v*m)),a=Math.floor(k);
   radius=r[a]+(r[Math.min(a+1,m)]-r[a])*(k-a);
   v=1-(base-y+Math.sqrt(Math.max(0,radius*radius-dx*dx))*sine)/(s.h*cosine)
  }
  let u=.5+(Math.asin(Math.min(1,Math.max(-1,dx/radius)))-s.angle)/tau;u-=Math.floor(u);
  return {u,v,r:radius,visible:v>=-.015&&v<=1.005&&Math.abs(dx)<radius+3}
 }
 return {draw,map,markShape(){dirty=true},markPaint(){inkDirty=true},mode:'WebGL'}
}