"""Bake the procedural rose iron and glassine texture from the supplied study.

python tools/bake_press.py [path/to/study/work]
This creates the runtime textures for src/press.js. Requires moderngl, Pillow.
No source pixels are sampled from the reference stills or movie.
"""
from pathlib import Path
import argparse
import moderngl as gl
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('study', type=Path, nargs='?', default=Path(__file__).resolve().parent/'reference',
                    help='folder containing press.glsl')
parser.add_argument('--out', type=Path, default=Path(__file__).resolve().parents[1]/'art')
args=parser.parse_args()
args.out.mkdir(exist_ok=True, parents=True)
ctx = gl.create_standalone_context(require=330)
press=(args.study/'press.glsl').read_text(encoding='utf-8-sig')
# Work in local tool coordinates. Direction of the key light is fixed at
# the centre of the small sweep range. The cast shadow is drawn at runtime.
start=press.index('    vec2 center=prPose(u);')
stop=press.index('    float d=prSole(q);',start)
press=press[:start]+"""
    vec2 pos=p,q=p;
    mat2 b=prBasis(-.42);
    vec2 ex=b*vec2(-.10,-.385);
    vec3 l=normalize(vec3(b*vec2(-.68,-.75),1.05));
    vec2 L=normalize(l.xy);
"""+press[stop:]
press=press.replace('vec3 col=base*(1.-vec3(.90,.99,.95)*ao*cone);','vec3 col=base;')
vert="""#version 330 core
void main(){
    vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID &2);
    gl_Position=vec4(v*2.-1.,0,1.);
}"""
header="""#version 330 core
uniform vec2 res;
out vec4 fragColor;
"""
iron="""
void main(){
    vec2 v=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res;
    vec2 p=(v-.5)*vec2(28.,38.);
    vec3 a=prIron(vec3(0.),p,0.);
    vec3 b=prIron(vec3(1.),p,0.);
    float alpha=clamp(1.-dot(b-a,vec3(1./3.)),0.,1.);
    fragColor=alpha<.0001?vec4(0.):vec4(a/alpha,alpha);
}"""
paper="""
void main(){
    vec2 uv=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res;
    vec2 v=(uv-.5)*vec2(70.,72.);
    float rough=.052*prNoise(v*12.)+.029*prNoise(v*5.3)
        +.017*prNoise((prBasis(.31)*v)*vec2(1.25,14.))
        +.024*prNoise(v*.53)+.016*prNoise(v*.20);
    float ridges=.018*sin(v.x*.62-v.y*.25+.42*sin(v.y*.42))*
                     smoothstep(12.,35.,abs(v.x));
    vec2 thread=prBasis(.12)*v;
    rough+=.018*prNoise(thread*vec2(.36,38.2))+.029*prNoise(thread*21.4);
    vec3 fiber=vec3(.977,.957,.908)+rough+ridges;
    fragColor=vec4(fiber,1.);
}"""
def draw(frag, size, supersample=1):
    dims=tuple(v*supersample for v in size)
    fbo=ctx.simple_framebuffer(dims,components=4,dtype='f1')
    fbo.use()
    prog=ctx.program(vertex_shader=vert,fragment_shader=header+press+'\n'+frag)
    prog['res'].value=dims
    va=ctx.vertex_array(prog,[])
    va.render(gl.TRIANGLES,vertices=3)
    pic=Image.frombytes('RGBA',dims,fbo.read(components=4,alignment=1),'raw','RGBA',0,-1)
    if supersample>1:
        pic=pic.resize(size, Image.Resampling.LANCZOS)
    return pic
draw(iron,(560,760),3).save(args.out/'iron.png', compress_level=8)
draw(paper,(1080,1114)).convert('RGB').save(args.out/'paper.webp',quality=92,method=4)
for item in ['iron.png','paper.webp']:
    print(item,(args.out/item).stat().st_size)

