#version 330 core
uniform sampler2D gridTex;
uniform sampler2D sdfTex;
uniform vec2 res;
uniform vec2 bd;
uniform float tm;
uniform vec4 camera;
uniform float rot;
uniform int vmode;
out vec4 fragColor;
#define S smoothstep
#define sat(x) clamp(x,0.,1.)
#define SQ(x) ((x)*(x))
const vec3 white=vec3(1.);
const vec3 warm=vec3(1.,.96,.91);
const vec3 lamp=vec3(-.507,-.577,.640);
const vec2 ld=vec2(-.678,-.735);
const vec2 dump=vec2(-1000.);
float px;
vec2 rayXY;
vec3 view;
vec3 beam;
vec2 board;
float drop;
float paper;
float hash(vec2 p){
 vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
 vec2 a=floor(p),t=fract(p);t=t*t*(3.-2.*t);
 return mix(mix(hash(a),hash(a+vec2(1.,0)),t.x),mix(hash(a+vec2(0,1.)),hash(a+1.),t.x),t.y);
}
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float satInv(float a,float b,float x){return 1.-S(a,b,x);}
float bell(float a,float w){return exp(-a*a/(w*w));}
float sd(vec2 p){return textureLod(sdfTex,(p/(bd+vec2(6.))+.5),0.).r;}
vec4 getcell(vec2 c){
 if(any(lessThan(c,vec2(0)))||any(greaterThanEqual(c,bd)))return vec4(0.,0.,0.,100.);
 return texelFetch(gridTex,ivec2(c),0);
}
float cover(vec2 c){return step(getcell(c).a,tm+.018);}
float occupancy(vec2 point){
 vec2 c=point+bd*.5-.5;
 vec2 w=fract(c);w=w*w*(3.-2.*w);
 c=floor(c);
 return mix(mix(cover(c),cover(c+vec2(1,0)),w.x),mix(cover(c+vec2(0,1)),cover(c+1.),w.x),w.y);
}
float illumination(vec2 p){
 float u=p.x*.65+p.y*.48;
 return .985+noise(p*.037)*.036-.048*S(27.,59.,length(p+vec2(8.,2.)))
  -.080*S(26.,40.,u)-.019*bell(u-23.,4.)-.042*bell(u+39.,8.);
}
vec3 table(vec2 p){
 vec2 t=spin(.28)*p;
 float v=noise(t*.17)*.032+noise(t*1.2)*.015+noise(t*4.)*.013;
 float weave=(sin(t.y*31.+noise(t*.8)*3.)*.013+sin(t.x*33.+noise(t*.7)*2.1)*.015)*satInv(.045,.20,px);
 vec3 cloth=mix(vec3(.932,.855,.823),vec3(.988,.930,.864),.52+.40*sin(t.x*.053-t.y*.028+.4)+.09*noise(t*.06));
 vec3 base=cloth+v-.029+weave;
 return base;
}
vec3 peg(vec3 col,vec2 a){
 // Clear pin pedestal; Fresnel at each rim and a refracted core
 vec2 q=fract(a+.5)-.5;
 vec2 vpin=fract(a+.5+rayXY*.273)-.5;
 float pinZ=clamp(dot(vpin,rayXY)/dot(rayXY,rayXY),-.273,.273);
 vec2 pinD=vpin-pinZ*rayXY;
 float r0=length(pinD);
 float body=1.-S(.154,.194+px*.3,r0);
 float refld=dot(normalize(pinD+.00003),ld);
 col=mix(col,col*(.87+refld*.10+.085*bell(r0-.138,.017))+.048,body);
 col*=1.-.126*bell(r0-.159,.027);
 col+=.153*bell(r0-.137,.024)*abs(refld);
 col+=.08*bell(r0-.034,.022)*max(0.,refld);
 float r=length(q);
 float f=length(q-vec2(.081,.093));
 col*=1.-.117*bell(f,.205)-.051*bell(f-.192,.041)-.033*bell(r-.282,.041);
 float d=dot(normalize(q+.00001),ld);
 col+=vec3(.104)*bell(r-.211,.027)*(.55-.45*d);
 col+=vec3(.052)*bell(r-.277,.016)*(.7+.3*d);
 q=fract(a+.5+rayXY*.53)-.5;
 r=length(q);d=dot(normalize(q+.0001),ld);
 float rim=bell(r-.149,.035);
 vec3 ac=col*(.91+.060*d)+vec3(.04,.045,.055);
 ac*=1.-.123*bell(r-.116,.032)*(.35+.65*d);
 ac+=vec3(.16)*rim*(.7-.3*d)+.10*bell(r-.168,.014)*max(0.,d);
 ac+=.22*bell(length(q+vec2(.089,.10)),.046);
 ac+=.10*bell(length(q-vec2(.095,.07)),.04);
 return mix(col,ac,1.-S(.165,.189+px,r));
}
vec3 backing(vec3 base,vec2 z){
 vec2 ext=bd*.5+vec2(2.5);
 float outline=box(z,ext,1.12);
 float off=box(z-vec2(.41,.64),ext,1.12);
 base*=1.-.095*bell(max(off,0.),.49)*S(-.8,.21,outline)-.082*bell(max(off,0.),2.0)*S(-1.1,.6,outline);
 base*=1.-.096*bell(outline-.08,.21);
 if(outline>.22)return base;
 vec3 acrylic=mix(base,vec3(.965,.966,.996),.28);
 float a=sin(.128*z.x+.122*z.y);
 acrylic+=.018*a+.085*bell(z.x+.61*z.y+31.,5.)+.035*bell(z.x+.61*z.y-23.,5.);
 vec2 coord=z+bd*.5-.5;
 if(outline< -1.52)acrylic=peg(acrylic,coord);
 float h=abs(max(abs(z.x)-ext.x,abs(z.y)-ext.y));
 float hi=.4+.6*S(-.1,.7,sin(z.y*.64+z.x*.6));
 acrylic-=.18*bell(outline+.26,.105)+.101*bell(outline+.04,.049)+.077*bell(outline+1.18,.054);
 acrylic+=.18*bell(outline+.13,.058)+.115*bell(outline+.45,.096)+.145*bell(outline+1.02,.060)*hi;
 acrylic+=.084*bell(outline+.67,.217)*S(-.6,.9,sin(z.x*.3-z.y*.20));
 return mix(base,acrylic,satInv(-px,px,outline));
}
// Lighting of satin-finish injection molded polymer. Input colors are display sRGB.
vec3 plastic(vec3 c,vec3 n,float ao,float gloss){
 float df=dot(n,lamp);
 float diffuse=.804+.248*df+.042*max(n.z,0.);
 vec3 h=normalize(lamp+view);
 float k=max(dot(n,h),0.);
 vec3 refl=reflect(-view,n);
 float glint=pow(k,46.)*.185+pow(k,176.)*.245;
 float strip=bell(refl.x+.4,.27)*bell(refl.y+.72,.11);
 float rim=pow(1.-max(0.,dot(view,n)),3.)*.12;
 vec3 ambient=(1.-max(0.,n.z))*vec3(.088,.063,.074);
 vec3 color=(c*diffuse+ambient*(1.-c*.57))*ao;
 color+=gloss*(glint+.18*strip+rim+.018)*(vec3(1.)-color*.48)*ao;
 return color;
}
vec3 ring(vec3 base,vec2 d,vec2 slope,vec3 pigment,float rad,float inner,float th,float rand,float occl,out float z){
 // q is the hit location projected onto the top plane. Test cap, wall, then aperture.
 float r=length(d);
 float sl=max(length(slope),.0001);
 vec2 sn=slope/sl;vec2 per=vec2(sn.y,-sn.x);
 float u=dot(d,per),v=dot(d,sn);
 z=-999.;
 if(abs(u)>rad+.003)return base;
 float outside=sqrt(max(0.,rad*rad-u*u));
 if(v < -outside || v>outside+th*sl)return base;
 float delta=max(0.,(v-outside)/sl);
 z=th-delta;
 vec2 at=d-delta*slope;
 float wide=length(at);
 vec2 along=at/max(.000001,wide);
 vec3 tint=pigment*(.977+.037*rand);
 float w=.060;
 if(r<inner){
    float inside=sqrt(max(0.,inner*inner-u*u));
    float depth=min(th,(inside+v)/sl);
    vec2 pos=d-slope*depth;
    vec2 nr=-normalize(pos+.00001);
    float angle=dot(nr,ld);
    float edge=S(inner-.041,inner,r);
    float ao=.602+.19*exp(-depth*3.9)+.097*max(0.,angle);
    vec3 cavity=tint*(ao+.083*angle)+.010;
    cavity+=warm*.036*max(0.,angle)*exp(-depth*2.4);
    float stroke=bell(angle-.52,.12)*.048;
    cavity+=vec3(stroke);
    vec2 pinD=d-slope*(th-.47);
    float pin=satInv(.112,.159,length(pinD))*S(th-.51,th-.44,depth);
    if(occl>=0.)cavity=mix(cavity,mix(cavity,vec3(.549,.458,.456),.28)+bell(length(pinD)-.126,.025)*.063,pin*.57);
    return cavity+vec3(.027,.013,.023)*edge;
 }
 float rb=sat((wide-rad+w)/w);
 float ri=sat((inner+w-wide)/w);
 float nr=rb-ri;
 if(delta>0.)nr=1.;
 vec3 normal=normalize(vec3(along*nr,sqrt(max(.0,1.-nr*nr)))+.006);
 float a=1.-.14*sat(delta/th)*sat(delta/th);
 a*=1.-max(0.,occl)*(.19*nr*nr+.25*sat(delta*3.));
 a*=1.-.14*ri;
 vec3 result=plastic(tint,normal,a,1.);
 float sideSpec=.19*bell(dot(along,normalize(vec2(-.711,.703)))-.999,.034)+.095*bell(along.x-.936,.031);
 result+=sideSpec*S(.00,.06,delta)*a;
 result+=.09*bell(delta-.015,.022)*S(.89,.99,nr)*max(0.,dot(ld,along));
 result-=.048*bell(delta-th,.055);
 result+=.065*bell(dot(along,ld)-.95,.23)*bell(wide-.413,.046);
 result+=.017*bell(wide-(rad-.067),.016)*(max(dot(along,ld),0.)-.20);
 result+=vec3(.043,.031,.037)*sat(delta*2.)*(.78-.5*max(0.,occl));
 return result;
}
vec3 beads(vec3 base,vec2 p){
 vec2 uv=p+bd*.5;
 vec2 zstep=1./max(vec2(1.e-7),abs(rayXY));
 vec2 foot=floor(uv);
 float tz=-10.;vec3 color=base;
 vec2 zn=(.5+sign(rayXY)*(.5-fract(uv)))*zstep;
 float depth=0.;
 for(int j=0;j<19;++j){
    if(depth>(tm>8.75?1.0:(tm<1.36?18.0:5.20)))break;
    vec2 k=foot;
    if(zn.x<zn.y){depth=zn.x;zn.x+=zstep.x;foot.x+=sign(rayXY.x);}
    else{depth=zn.y;zn.y+=zstep.y;foot.y+=sign(rayXY.y);}
    vec4 material=getcell(k);float t=tm-material.a;
    bool first=material.a<1.42;
    float dur=first?.228:.151;
    if(t< -dur)continue;
    float h=hash(k*.572+.37);
    float thickness=.940+.052*h;
    float bounciness=.153*exp(-18.*abs(t))*abs(sin(44.*t));
    float lift=t<0.?(first?16.:3.85)*(1.-SQ(1.+t/dur)):bounciness;
    vec2 q=uv-k-.5+rayXY*(thickness+lift);
    q-=(hash(k+.197)-.5)*vec2(.012,.013);
    if(abs(q.x)>.640||q.y<-.51||q.y>.515+thickness*rayXY.y)continue;
    float z;
    vec2 sq=q-rayXY*max(0.,(q.y-.45)/max(.05,rayXY.y));
    vec2 neighbor=abs(sq.x)>abs(sq.y)?vec2(sign(sq.x),0.):vec2(0.,sign(sq.y));
    float crowded=cover(k+neighbor)*(1.-S(.0,.48,lift));
    vec3 sampled=ring(base,q,rayXY,material.rgb,.488+.009*h,.233+.021*hash(k+9.678),thickness,h,crowded,z);
    if(z+lift>tz){color=sampled;tz=z+lift;}
 }
 return color;
}
