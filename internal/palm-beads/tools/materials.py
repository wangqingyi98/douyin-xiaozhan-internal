"""Procedural materials for a 77.5-pitch work surface. Do not bake gameplay.
The native shader and the chart are carried over from the approved study.
Only the terminal cast, a clear board, and a woven worktop are pre-lit here.
"""
from pathlib import Path
import numpy as np
import json, os
import moderngl as gl
from PIL import Image
from time import monotonic
root=Path(__file__).resolve().parent.parent
src=root/'tools'/'reference'
art=root/'art'
os.chdir(src)
import sys
sys.path.insert(0,str(src))
from scene import layout,hexcol
ctx=gl.create_standalone_context(require=330)
vertex="""#version 330 core
void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID &2);gl_Position=vec4(v*2.-1.,0,1.);}"""
source=(src/'scene.glsl').read_text('utf-8')+'\n'+(src/'fused.glsl').read_text('utf-8').split('vec3 frame(')[0]
source+=r'''
uniform int material;
void main(){
    px=77.5/res.x;
    float a=-.061;
    rayXY=spin(-a)*vec2(0.,.315);
    view=normalize(vec3(rayXY,1.));beam=normalize(lamp+view);
    vec2 uv=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
    vec2 s=(uv-.5*res)*px;
    vec2 p=spin(-a)*vec2(s.x,s.y*sqrt(1.+.315*.315));
    float grain=(hash(uv+16.3)-.5)*.017;
    vec3 fabric=table(p);
    float illum=illumination(p);
    if(material==0){
        vec3 bg=trimmings(fabric,p);
        fragColor=vec4(sat(bg*illum+grain),1.);
    } else if(material==1){
        vec3 ext=vec3(bd*.5+vec2(2.5),1.12);
        float d=box(p,ext.xy,ext.z);
        vec3 acrylic=backing(fabric,p);
        if(d>.19){
            float alpha=sat(1.-acrylic.g/max(.1,fabric.g));
            fragColor=vec4(0.,0.,0.,alpha);
        }
        else fragColor=vec4(sat(acrylic*illum+grain),1.);
    } else if(material==2){
        vec2 qp=p;
        float d=sd(qp);
        float side=sd(qp+rayXY*.548);
        float alpha=S(-px*.6,px*.6,max(d,side));
        float dz=sd(qp-vec2(.25,.38));
        float near0=sd(qp-vec2(.086,.112));
        float sh=(.131*exp(min(0.,dz)*1.33)+.168*exp(min(0.,near0)*4.5)+.043*exp(min(0.,dz)*.292));
        vec3 lit=melt(vec3(0.),qp,4.);
        float total=alpha+(1.-alpha)*sh;
        fragColor=vec4(sat((lit*illum+grain*alpha)/max(.001,total)),sat(total));
    } else if(material==3){
        vec2 work=p+rayXY*.20;
        vec3 bg=backing(fabric,p);
        float shade=occupancy(work+ld*.41);
        float contact=cover(floor(work+bd*.5))*(1.-S(.39,.62,length(fract(work+bd*.5)-.5)));
        float proj=occupancy(work+ld*.13);
        bg*=1.-shade*.211-contact*.184-proj*.110;
        fragColor=vec4(sat(beads(bg,work)*illum+grain),1.);
    } else{
        vec2 k=floor(p+bd*.5);
        vec4 m=getcell(k);
        float valid=m.a<99.?1.:0.;
        float edge=S(0.,.30,sd(p));
        vec3 base=backing(fabric,p);
        float val=dot(m.rgb,vec3(.23,.62,.15));
        float ink=.32+.09*(1.-val);
        base=mix(base,m.rgb*(.89+.11*val),valid*ink);
        base+=valid*.045*S(.2,.49,length(fract(p+bd*.5)-.5));
        fragColor=vec4(sat(base*illum+grain),1.);
    }
}
'''
program=ctx.program(vertex_shader=vertex,fragment_shader=source)
va=ctx.vertex_array(program,[])
program['tm'].value=9.05
program['gridTex'].value=0; program['sdfTex'].value=1
def bake(name,mode,w=1504,h=None,q=94,ss=2,dist=art,webp=True):
    h=h or w
    dims=w*ss,h*ss
    fbo=ctx.simple_framebuffer(dims,components=4,dtype='f1')
    fbo.use()
    program['material'].value=mode
    program['res'].value=dims
    va.render(gl.TRIANGLES,vertices=3)
    im=Image.frombytes('RGBA',dims,fbo.read(components=4,alignment=1),'raw','RGBA',0,-1)
    fbo.release()
    if mode in (0,3,4):im=im.convert('RGB')
    if ss>1:im=im.resize((w,h),Image.Resampling.LANCZOS)
    file=dist/(name+('.webp' if webp else '.png'))
    if webp:im.save(file,quality=q,method=5)
    else:im.save(file,compress_level=3)
    print(name,file.stat().st_size,round(monotonic()-start,2),flush=True)
    return im

start=monotonic()
grids={}
for name in ['open','wink']:
    data,sdf,_,_=layout(name)
    dims=data.shape[1],data.shape[0]
    program['bd'].value=dims
    tex=ctx.texture(dims,4,data.tobytes(),dtype='f4')
    tex.filter=gl.NEAREST,gl.NEAREST;tex.use(0)
    sdftex=ctx.texture((sdf.shape[1],sdf.shape[0]),1,sdf.tobytes(),dtype='f4')
    sdftex.repeat_x=False; sdftex.repeat_y=False
    sdftex.filter=gl.LINEAR,gl.LINEAR;sdftex.use(1)
    pattern=np.load(('table' if name=='wink' else name)+'.npy')
    rows=[''.join('0123456789abcdefghijklmnopqrstuvwxy.'[v] for v in row) for row in pattern]
    points=([[32,37],[45,36],[41,43]] if name=='open' else [[21,43],[34,39],[28,47]])
    print(name,[int(pattern[y,x]) for x,y in points],flush=True)
    grids[name]={'cols':dims[0],'rows':dims[1],'dots':points,'lines':rows}
    if name=='open':
        bake('linen',0,1600,2000,90)
    bake(name+'Board',1,1456,None,95)
    bake(name+'Cast',2,1664,None,97)
    if len(sys.argv)>1:
        path=Path(sys.argv[1])
        bake(name+'Guide',4,700,None,96,2,path,False)
        bake(name+'Raw',3,700,None,96,2,path,False)
    tex.release();sdftex.release()
payload={'colors':['#'+s for s in hexcol],'plans':grids}
(art/'chart.json').write_text(json.dumps(payload,separators=(',',':')),encoding='utf-8')
