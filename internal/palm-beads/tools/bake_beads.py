"""Render the interactive bead atlas from the supplied study's own polymer shader.

Usage from the project root: python tools/bake_beads.py [reference directory]
Requires Pillow, numpy, moderngl, and OpenGL 3.3. No graphics runtime is needed on
the device: the game only draws these small textures on a 2D canvas.
"""
from pathlib import Path
import argparse, re
import moderngl as gl
import numpy as np
from PIL import Image

TARGET = Path(__file__).resolve().parents[1] / 'art' / 'beads.png'
W, H, COLORS = 64, 80, 35
ROWS = 17

VERT = r'''#version 330 core
void main(){
  vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(v*2.-1.,0,1);
}'''

# A continuous family of superellipses for rounded-square molten beads.
# Raycasting the softened lower lip avoids a hovering gap as the bead flattens.
SUPER = r'''
float molten,expo;
float normM(vec2 z){
  vec2 p=pow(abs(z),vec2(expo));
  return pow(p.x+p.y,1./expo);
}
'''
INTERSECT = r'''
 float r=length(d);
 if(abs(d.x)>rad+.02||d.y< -rad||d.y>rad+th*.315)return base;
 float delta=0.;
 if(normM(d)>rad){
    float k=pow(abs(slope.x/slope.y),1./(expo-1.));
    float lo=0.,hi=clamp((d.y-k*d.x)/(slope.y-k*slope.x),0.,th);
    if(normM(d-slope*hi)>rad)return base;
    for(int i=0;i<10;++i){
       float s=.5*(lo+hi);
       if(normM(d-slope*s)>rad)lo=s;else hi=s;
    }
    delta=hi;
 }
 z=th-delta;
 vec2 at=d-delta*slope;
 float wide=normM(at);
 vec2 along=at/max(.000001,wide);
 if(wide>.25 && molten>0.){
    vec2 g=pow(abs(along),vec2(expo-1.))*sign(at);
    along=normalize(g+.0000001);
 }
 float sl=max(length(slope),.0001);
 vec2 sn=slope/sl,per=vec2(sn.y,-sn.x);
 float u=dot(d,per),v=dot(d,sn);
'''

FRAG = r'''
uniform vec3 palette[35];
uniform int row;
vec4 render(vec2 local, int col){
 vec2 p=(local-vec2(32.,48.))/50.;
 // The last row is a library of cast shadows. Texel coordinates in that row
 // are normalized across the tile, with the penumbra entirely inside it.
 if(row==16){
   vec2 v=(local-vec2(32.,40.))/vec2(23.,28.);
   float q=length(v);
   float foot=.23*bell(q,.49)+.108*(1.-S(.34,.67,q));
   float pool=.135*bell(length(v-vec2(.19,.17)),.62);
   float shadow=foot+pool;
   if(col==1)shadow=.36*exp(-dot(v,v)*2.40);
   if(col==2)shadow=.6*exp(-dot(v,v)*2.14);
   return vec4(vec3(.133,.035,.056),shadow*(1.-S(.94,1.33,q)));
 }
 bool flying=row==3;
 float seed=row==1?.13:row==2?.89:.5;
 float phase=clamp(float(row-3)/12.,0.,1.);
 molten=S(.005,1.,phase);
 expo=2.+pow(molten,1.7)*12.;
 float th=mix(.940+.052*seed,.478,molten);
 float cavity=max(.00001,mix(.233+.021*seed,-.017,S(.04,.96,phase)));
 float rad=mix(.488+.009*seed,.510,molten);
 float crowded=flying?-.4:mix(.88,.42,molten);
 vec2 q=p+rayXY*(th+.20-.21*molten);
 float z=-999.;
 vec3 hue=palette[col];
 vec3 v=ring(vec3(0.),q,rayXY,hue,rad,cavity,th,seed,crowded,z);
 if(z<-.1)return vec4(0.);
 if(molten>0.){
    float weave=sin(q.x*22.1+q.y*1.45)*sin(q.y*22.15-q.x*1.41);
    float dimple=bell(length(q),.20);
    v+=molten*(weave*.022-.042*dimple+.013*(hash(q*17.)-.5));
 }
 return vec4(clamp(v,0.,1.),1.);
}
void main(){
 rayXY=spin(.061)*vec2(0.,.315);
 view=normalize(vec3(rayXY,1.));
 int col=int(gl_FragCoord.x)/64;
 vec2 p=vec2(mod(gl_FragCoord.x,64.),80.-gl_FragCoord.y);
 vec4 sum=vec4(0.);
 for(int y=0;y<4;y++)for(int x=0;x<4;x++){
    vec4 c=render(p+(vec2(x,y)-1.5)*.25,col);
    sum+=vec4(c.rgb*c.a,c.a);
 }
 fragColor=vec4(sum.rgb/max(sum.a,1.e-5),sum.a/16.);
}'''


def bake(ref, target):
    scene=(ref/'scene.glsl').read_text(encoding='utf-8-sig')
    raw=(ref/'scene.py').read_text(encoding='utf-8-sig')
    swatches=re.findall(r"^hexcol=['\"]([0-9a-fA-F ]+)['\"]",raw,re.M)[-1].split()
    assert len(swatches)==COLORS
    palette=np.array([list(bytes.fromhex(h)) for h in swatches],dtype=np.float32)/255.
    a=scene.index('vec3 ring(')
    b=scene.index(' float r=length(d);',a)
    c=scene.index(' vec3 tint=',b)
    d=scene.index('vec3 beads(',c)
    shader=scene[:a]+SUPER+scene[a:b]+INTERSECT+scene[c:d]+FRAG
    shader=shader.replace('float w=.060;','float w=.060-.020*molten;')
    shader=shader.replace('float ri=sat((inner+w-wide)/w);','float ri=sat((inner+w-length(at))/w)*S(.0001,.04,inner);')
    ctx=gl.create_standalone_context(require=330)
    program=ctx.program(vertex_shader=VERT,fragment_shader=shader)
    program['palette'].write(palette.tobytes())
    fbo=ctx.simple_framebuffer((COLORS*W,H),components=4,dtype='f1')
    fbo.use()
    draw=ctx.vertex_array(program,[])
    image=Image.new('RGBA',(COLORS*W,ROWS*H))
    for row in range(ROWS):
        program['row'].value=row
        draw.render(gl.TRIANGLES,vertices=3)
        pixels=fbo.read(components=4,alignment=1)
        tile=Image.frombytes('RGBA',(COLORS*W,H),pixels,'raw','RGBA',0,-1)
        assert tile.getbbox()
        image.paste(tile,(0,row*H))
    image.save(target,compress_level=7)
    print('atlas',image.size,target.stat().st_size,flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('reference',type=Path,nargs='?',default=Path(__file__).resolve().parent/'reference')
    parser.add_argument('--output',type=Path,default=TARGET)
    args=parser.parse_args()
    bake(args.reference,args.output)
