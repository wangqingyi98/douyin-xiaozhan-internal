/* Geometry is instanced in two batches. The camera here is the same one
   in space.js. The software path uses projected outlines if WebGL is absent. */
(function(root){
'use strict';
const {W,H,V,U,dot,clamp}=root.ShiftSpace;
const vs=[
'attribute vec3 a,n,p,u,v,w,tint;',
'varying vec3 normal,albedo,point;',
'void main(){',
' point=p+u*a.x+v*a.y+w*a.z;',
' normal=normalize(u*n.x/dot(u,u)+v*n.y/dot(v,v)+w*n.z/dot(w,w));',
' albedo=tint;',
' float y=point.y*'+V+'-point.z*'+U+';',
' float depth=(point.y*'+U+'+point.z*'+V+')*.00145;',
' gl_Position=vec4(point.x/210.-1.,1.-y/218.,-depth,1.);',
'}'
].join('\n');
const fs=[
'precision highp float;',
'varying vec3 normal,albedo,point;',
'uniform vec4 first,second;uniform vec2 warmth;uniform float night;',
'vec3 shade(vec4 light,float warm,vec3 n){',
' if(light.w<=0.)return vec3(0.);',
' vec3 l=normalize(light.w>1.5?light.xyz-point:light.xyz);',
' float d=clamp(.24+.76*dot(l,n),0.,1.);',
' return mix(vec3(.77,.9,1.12),vec3(1.08,.95,.79),warm)*d;',
'}',
'void main(){',
' vec3 n=normalize(normal),eye=vec3(0.,'+U+','+V+');',
' float base=dot(n,normalize(vec3(-.47,.22,.74)));',
' vec3 ambient=vec3(.73,.72,.71)+.21*base;',
' ambient=mix(ambient,ambient*vec3(.84,.87,1.08),night);',
' vec3 lights=shade(first,warmth.x,n)+shade(second,warmth.y,n);',
' float weight=second.w>0.?.25:.39;',
' vec3 c=albedo*(ambient+weight*lights);',
' float bounce=pow(max(0.,-n.z),2.);',
' c+=vec3(.084,.037,.012)*bounce;',
' float rim=pow(1.-max(0.,dot(n,eye)),3.);',
' c+=mix(vec3(.14,.103,.07),vec3(.11,.16,.23),night)*rim;',
' float shine=pow(max(0.,dot(n,normalize(vec3(-.44,.48,.81)))),23.);',
' c+=vec3(.143,.137,.12)*shine;',
' c*=.83+.17*smoothstep(0.,9.,point.z);',
' gl_FragColor=vec4(c,1.);',
'}'
].join('\n');
function mesh(kind){
 const list=[],indices=[];
 if(kind==='orb'){
  const sides=20,rings=14;
  for(let j=0;j<=rings;j++){
   const v=(j/rings-.5)*Math.PI;
   for(let i=0;i<=sides;i++){
    const t=i/sides*Math.PI*2;
    const x=Math.cos(v)*Math.cos(t),y=Math.cos(v)*Math.sin(t),z=Math.sin(v);
    list.push(x,y,z,x,y,z);
    if(i<sides&&j<rings){
     const a=j*(sides+1)+i;
     indices.push(a,a+1,a+sides+1,a+1,a+sides+2,a+sides+1)
    }
   }
  }
 }else{
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
   const n=[0,0,0];n[axis]=sign;const first=list.length/6;
   for(let i=0;i<4;i++){
    const v=n.slice();v[(axis+1)%3]=i&1?1:-1;v[(axis+2)%3]=i&2?1:-1;
    list.push(...v,...n)
   }
   indices.push(first,first+2,first+3,first,first+3,first+1)
  }
 }
 return {list:new Float32Array(list),indices:new Uint16Array(indices)}
}
function createGL(surface){
 const gl=surface.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,stencil:false,depth:true});
 if(!gl)return null;
 const inst=gl.getExtension('ANGLE_instanced_arrays');if(!inst)return null;
 const program=gl.createProgram();
 for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,code);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const names=['a','n','p','u','v','w','tint'];
 const loc=names.map(k=>gl.getAttribLocation(program,k));
 const uniforms={};
 for(const k of ['first','second','warmth','night'])uniforms[k]=gl.getUniformLocation(program,k);
 const layers=['orb','box'].map(kind=>{
  const {list,indices}=mesh(kind);
  const points=gl.createBuffer(),faces=gl.createBuffer(),instances=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,points);gl.bufferData(gl.ARRAY_BUFFER,list,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  return {kind,points,faces,instances,count:indices.length,amount:0}
 });
 let current=null,ok=true;
 surface.addEventListener('webglcontextlost',()=>{ok=false});
 function light(key,lamp){
  if(!lamp)gl.uniform4f(uniforms[key],0,0,1,0);
  else gl.uniform4f(uniforms[key],...(lamp.d||lamp.at),lamp.d?1:2)
 }
 function data(s){
  const all=[...s.actors.map(a=>a.body.forms),...s.props.map(p=>p.model.forms)].flat();
  for(const layer of layers){
   const items=all.filter(q=>q.kind===layer.kind),array=new Float32Array(items.length*15);
   for(let i=0;i<items.length;i++){
    const q=items[i],offset=i*15;
    array.set(q.p,offset);array.set(q.u,offset+3);array.set(q.v,offset+6);array.set(q.w,offset+9);array.set(q.color,offset+12)
   }
   layer.amount=items.length;
   gl.bindBuffer(gl.ARRAY_BUFFER,layer.instances);
   gl.bufferData(gl.ARRAY_BUFFER,array,gl.STATIC_DRAW)
  }
  current=s.L
 }
 return (s,c)=>{
  if(!ok||gl.isContextLost())return false;
  if(current!==s.L)data(s);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const [a,b]=s.lights;light('first',a);light('second',b);
  gl.uniform2f(uniforms.warmth,a?.id===1?0:1,b?.id===1?0:1);
  gl.uniform1f(uniforms.night,s.L.day==='evening'?1:0);
  for(const layer of layers){
   if(!layer.amount)continue;
   gl.bindBuffer(gl.ARRAY_BUFFER,layer.points);
   for(let i=0;i<2;i++){
    gl.enableVertexAttribArray(loc[i]);gl.vertexAttribPointer(loc[i],3,gl.FLOAT,false,24,12*i);
    inst.vertexAttribDivisorANGLE(loc[i],0)
   }
   gl.bindBuffer(gl.ARRAY_BUFFER,layer.instances);
   for(let i=2;i<loc.length;i++){
    gl.enableVertexAttribArray(loc[i]);gl.vertexAttribPointer(loc[i],3,gl.FLOAT,false,60,12*(i-2));
    inst.vertexAttribDivisorANGLE(loc[i],1)
   }
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,layer.faces);
   inst.drawElementsInstancedANGLE(gl.TRIANGLES,layer.count,gl.UNSIGNED_SHORT,0,layer.amount)
  }
  c.drawImage(surface,0,0,W,H);return true
 }
}
function paintPoly(c,poly){
 c.moveTo(poly[0][0],poly[0][1]);
 for(let i=1;i<poly.length;i++)c.lineTo(poly[i][0],poly[i][1]);c.closePath()
}
function software(c,s){
 const style=(a,k)=>'rgb('+a.map(v=>Math.round(clamp(v*k)*255)).join(',')+')';
 const eye=[0,U,V];
 for(const item of [...s.actors,...s.props].sort((a,b)=>(a.person||a.item).y-(b.person||b.item).y)){
  const pieces=item.front.shapes.map(h=>{
   const q=h.shape;
   const d=dot(q.p,eye)+.63*Math.hypot(dot(q.u,eye),dot(q.v,eye),dot(q.w,eye));
   return {d,q,h}
  }).sort((a,b)=>a.d-b.d);
  for(const {h,q} of pieces){
   const g=c.createLinearGradient(h.x0,h.y0,h.x1,h.y1);
   g.addColorStop(0,style(q.color,1.23));g.addColorStop(.49,style(q.color,1));g.addColorStop(1,style(q.color,.63));
   c.beginPath();paintPoly(c,h.poly);c.fillStyle=g;c.fill()
  }
 }
}
function create(ratio){
 const snap=document.createElement('canvas'),surface=document.createElement('canvas');
 const k=clamp(ratio,1.5,2.2);
 snap.width=surface.width=Math.round(W*k);snap.height=surface.height=Math.round(H*k);
 const c=snap.getContext('2d');c.scale(snap.width/W,snap.height/H);
 let render,key='';
 try{render=createGL(surface)}catch(error){console.warn('改用轮廓绘制。',error)}
 function frame(ctx,s){
  const angle=s.L.light==='car'?0:Math.round(s.angle*61);
  const token=[s.level,s.mask,angle].join('/');
  if(token!==key){
   c.clearRect(0,0,W,H);
   if(!render||!render(s,c))software(c,s);key=token
  }
  ctx.drawImage(snap,0,0,W,H)
 }
 return {frame,lost:()=>!render}
}
root.ShiftActors={create,paintPoly};
})(globalThis);
