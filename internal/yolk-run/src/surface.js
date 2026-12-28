/* Simulated silhouette from the 52 mass/spring nodes. Two material passes
   share one small framebuffer so kitchen props can pass between albumen and
   yolk. The yolk is ray-shaded from its current ellipsoid, never a sprite. */
(function(root){
'use strict';
const TAU=2*Math.PI;
const vtx='attribute vec2 a; varying vec2 coord; void main(){gl_Position=vec4(a,0.,1.);coord=vec2(192.+192.*a.x,256.-256.*a.y);}';
const frag=[
'precision highp float;',
'varying vec2 coord; uniform sampler2D raw, edge;',
'uniform vec4 liquid, ball, motion, state, body, impact;',
'float sat(float x){return clamp(x,0.,1.);}',
'float hash(vec2 p){ vec3 k=fract(vec3(p.xyx)*.1031);k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z); }',
'float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}',
'float sq(vec2 x){return dot(x,x);}',
'float windowLight(vec2 q,vec2 center,vec2 d){vec2 p=(q-center);p=mat2(.8,.6,-.6,.8)*p;return 1.-smoothstep(.62,1.24,length(p/d));}',
'vec4 yolk(vec2 pos){',
' vec2 local=mat2(body.xy,vec2(-body.y,body.x))*pos;',
' local=local*vec2(1./body.z,body.z)/body.w;',
' vec2 q=mat2(body.x,-body.y,body.y,body.x)*local;',
' q.y*=1.025; q.y+=.019*(q.x*q.x-.1);',
' float r=length(q); if(r>1.04)discard;',
' float h=sqrt(max(1.-r*r,0.));',
' vec3 n=normalize(vec3(q.x,q.y,1.38*h)+vec3(impact.xy,.0)*.24);',
' vec3 light=normalize(vec3(-.56,-.78,.69));',
' float lightness=sat(.20+.71*dot(light,n)+.16*h);',
' vec3 c=mix(vec3(.81,.199,.011),vec3(1.06,.75,.016),lightness);',
' c+=vec3(.06,.095,.01)*exp(-sq((q-vec2(.28,.15))*1.6));',
' c=mix(c,vec3(1.,.65,.013),.57*smoothstep(.44,.86,r));',
' c=mix(c,vec3(.86,.27,.03),.71*smoothstep(.902,1.005,r));',
' c+=vec3(.04,.135,.065)*exp(-abs(r-.902)*16.);',
' c+=vec3(.17,.066,.03)*smoothstep(.54,.98,-dot(n,light));',
' c+=vec3(.035,.057,.02)*(noise(pos*.43)-.5);',
' c=mix(c,vec3(.99,.44,.04),state.y*.39);',
' vec2 highlight=q-motion.xy*.058+impact.xy*.11;',
' float soft=windowLight(highlight,vec2(-.36,-.5),vec2(.46,.24));',
' float strip=windowLight(highlight,vec2(-.345,-.576),vec2(.272,.088));',
' strip+=windowLight(highlight,vec2(-.66,-.242),vec2(.068,.071));',
' strip+=windowLight(highlight,vec2(.461,-.65),vec2(.107,.042));',
' float band=exp(-abs(r-.922)*67.)*smoothstep(.24,.75,dot(n,light));',
' float bounce=exp(-abs(r-.882)*57.)*smoothstep(.15,.78,-dot(n,light));',
' c=mix(c,vec3(1.,.987,.86),sat(.27*soft+.83*strip+.77*band+.44*bounce));',
' c+=vec3(.07,.092,.093)*pow(sat(dot(n,normalize(light+vec3(0,0,1)))),14.);',
' return vec4(c,(1.-smoothstep(.976,1.013,r)));',
'}',
'float pan(vec2 q){q=abs(q)-vec2(130.,133.);return length(max(q,0.))+min(max(q.x,q.y),0.)-36.;}',
'vec4 white(vec2 pos){',
' vec2 dp=pos-ball.xy,d=pos-liquid.xy;',
' float r=length(d); float pr=length(dp);',
' float a=fract(atan(d.y,d.x)*.15915494+1.);',
' float b=texture2D(edge,vec2((a*52.+.5)/53.,.5)).r*255.;',
' float dist=r-b; float hot=state.y; float t=state.x;',
' dist=max(pan(pos),dist); if(dist>12.)discard;',
' vec2 noiseCoord=(d+liquid.xy*.25);',
' float grain=noise(noiseCoord*.42);float medium=noise(noiseCoord*.124);',
' dist+=6.*(medium-.5)+3.5*(grain-.5)+2.1*(hash(floor(noiseCoord*1.28))-.5);',
' if(dist>7.)discard;',
' float rim=exp(-abs(dist)/6.);float toe=exp(-abs(dist+1.)*1.22);',
' vec2 textile=(d+liquid.xy*.30+vec2(205.))/410.;',
' vec3 tex=texture2D(raw,textile).rgb;',
' float field=clamp((tex.g-.84)*1.8,-.49,.3);',
' float cushion=exp(-abs(pr-45.)*.084)*(1.-ball.z);',
' float ripple=sin(pr*.305-t*16.)*exp(-abs(pr-70.)*.029)*state.z;',
' float draw=dot(normalize(d+.001),liquid.zw)*.002;',
' float wave=sin(distance(vec2(r*.072,draw*.2),vec2(0.))-.9*t)*.53;',
' float shade=.027*(wave+draw)+.038*ripple-.08*cushion+.019*(medium-.5);',
' vec3 c=mix(vec3(.995,.982,.92),tex,.72);',
' c+=vec3(shade)+min(0.,field)*.12;',
' c*=1.-smoothstep(.0,1.,hot)*vec3(.01,.062,.107);',
' c=mix(c,vec3(.93,.69,.29),rim*(.49+hot*.22));',
' float burn=mix(.83,1.6,hot)*smoothstep(-5.,1.,dist+2.*(grain-.5));',
' c=mix(c,vec3(.67,.283,.05)+.37*vec3(1.,.76,.34)*grain,sat(burn)*.83);',
' c+=vec3(.39,.31,.25)*toe*medium;',
' float crescent=exp(-abs(pr-48.-4.*ripple)*.48)*(.5-.49*dot(normalize(dp+.001),vec2(.67,.74)));',
' c+=vec3(.224,.236,.24)*crescent*(1.-ball.z);',
' c=mix(c,vec3(.24,.083,.012),.51*smoothstep(.4,3.85,dist));',
' float alpha=1.-smoothstep(-1.,1.28,dist);',
' alpha+=.4*(1.-alpha)*(1.-smoothstep(.83,6.74,dist));',
' return vec4(c,alpha);',
'}',
'void main(){if(coord.y<384.)gl_FragColor=white(coord-192.);else if(coord.x<128.)gl_FragColor=yolk(coord-vec2(64,448));else discard;}'
].join('\n');
function create(texture,scale){
 const screen=document.createElement('canvas');
 const rate=Math.min(2,Math.max(1,Math.round(scale*2)/2));
 screen.width=384*rate;screen.height=512*rate;
 const gl=screen.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false,depth:false,stencil:false});
 if(!gl)return null;
 const program=gl.createProgram();
 function attach(type,code){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,code);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 attach(gl.VERTEX_SHADER,vtx);attach(gl.FRAGMENT_SHADER,frag);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const buffer=gl.createBuffer(),loc=gl.getAttribLocation(program,'a');
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 const map={};
 for(const name of ['raw','edge','liquid','ball','state','motion','body','impact'])map[name]=gl.getUniformLocation(program,name);
 for(let i=0;i<2;i++){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.uniform1i(i?map.edge:map.raw,i);
  if(!i)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,texture);
  else gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,53,1,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,null);
 }
 const heights=new Uint8Array(53);let ok=true;
 screen.addEventListener('webglcontextlost',()=>{ok=false});
 return {
  frame(s,radius){
   if(!ok||gl.isContextLost())return false;
   const p=s.p,g=s.g;
   for(let i=0;i<52;i++)heights[i]=Math.round(g.profile[i]);
   heights[52]=heights[0];
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,53,1,gl.LUMINANCE,gl.UNSIGNED_BYTE,heights);
   gl.uniform4f(map.liquid,g.x,g.y,g.vx,g.vy);
   gl.uniform4f(map.ball,p.x,p.y,p.z/45,p.vz);
   gl.uniform4f(map.state,s.t,s.heat,Math.min(1,s.land+s.bumpPower+Math.hypot(p.vx,p.vy)/400),s.age);
   gl.uniform4f(map.motion,s.tx,s.ty,0,0);
   gl.uniform4f(map.body,Math.cos(-p.axis),Math.sin(-p.axis),p.stretch,radius);
   gl.uniform4f(map.impact,p.leanX,p.leanY,0,0);
   gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
   return true
  },
  white(c){c.drawImage(screen,0,0,384*rate,384*rate,-192,-192,384,384)},
  yolk(c){c.drawImage(screen,0,384*rate,128*rate,128*rate,-64,-64,128,128)}
 }
}
function fallbackWhite(c,g,image){
 const v=g.profile,n=v.length;
 c.save();c.translate(g.x,g.y);
 c.beginPath();
 let x=v[0],y=0;
 c.moveTo((x+Math.cos(TAU/n)*v[1])*.5,Math.sin(TAU/n)*v[1]*.5);
 for(let i=1;i<=n;i++){
  x=v[i%n]*Math.cos(TAU*i/n);y=v[i%n]*Math.sin(TAU*i/n);
  const a=TAU*(i+1)/n,r=v[(i+1)%n];
  c.quadraticCurveTo(x,y,(x+r*Math.cos(a))*.5,(y+r*Math.sin(a))*.5)
 }
 c.closePath();c.shadowColor='#381204';c.shadowBlur=7;c.shadowOffsetY=3;
 c.lineWidth=6;c.strokeStyle='#9f4c18';c.stroke();c.shadowColor='transparent';
 c.lineWidth=3;c.strokeStyle='#edac46';c.stroke();c.clip();
 c.drawImage(image,-193,-193,386,386);
 c.lineWidth=11;c.strokeStyle='#ffbc5866';c.stroke();c.restore()
}
function fallbackYolk(c,p,r){
 c.save();c.rotate(p.axis);c.scale(p.stretch,1/p.stretch);c.rotate(-p.axis);
 const mix=c.createRadialGradient(-r*.21,-r*.24,0,0,0,r);
 for(const [d,k] of [[0,'#ffda27'],[.42,'#ffbc14'],[.74,'#ff9606'],[.92,'#ff9c0b'],[1,'#bc4e01']])mix.addColorStop(d,k);
 c.fillStyle=mix;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
 c.fillStyle='#fffcedd9';c.beginPath();c.ellipse(-.36*r,-.56*r,.25*r,.085*r,-.63,0,TAU);c.fill();
 c.beginPath();c.arc(-.66*r,-.24*r,.07*r,0,TAU);c.fill();
 c.strokeStyle='#ffeb9899';c.lineWidth=1.6;c.beginPath();c.arc(0,0,.91*r,.35,1.36);c.stroke();c.restore()
}
root.YolkSurface={create,fallbackWhite,fallbackYolk};
})(globalThis);
