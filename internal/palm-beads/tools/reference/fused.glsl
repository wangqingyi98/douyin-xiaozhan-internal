vec3 painted(vec2 p){
 vec2 coord=p+bd*.5;
 vec2 c=floor(coord);
 vec4 mat=getcell(c);
 if(mat.a>90.){
    vec2 d=fract(coord)-.5;
    vec2 k1=vec2(sign(d.x),0.),k2=vec2(0.,sign(d.y));
    vec4 mx=getcell(c+k1),my=getcell(c+k2);
    if(mx.a<90.&&my.a<90.)mat=(abs(d.x)>abs(d.y))?mx:my;
    else if(mx.a<90.)mat=mx;
    else if(my.a<90.)mat=my;
    else mat=getcell(c+k1+k2);
 }
 vec2 q=abs(fract(coord)-.5);
 if(max(q.x,q.y)>.418){
    vec2 step0=sign(fract(coord)-.5);
    vec4 h=getcell(c+(q.x>q.y?vec2(step0.x,0.):vec2(0.,step0.y)));
    if(h.a<90.)mat=mix(mat,h,.48*S(.421,.517,max(q.x,q.y)));
 }
 return mat.rgb;
}
vec3 melt(vec3 base,vec2 p,float a){
 // SDF extrusion of the joined enamel and paper-imprinted microscopic relief
 vec2 t=p+rayXY*.548;
 float dst=sd(t);
 float dUnder=sd(p);
 float inside=max(dUnder,dst);
 if(inside<-px)return base;
 vec2 dp=vec2(.048,0.);
 vec2 der=vec2(sd(t+dp.xy)-sd(t-dp.xy),sd(t+dp.yx)-sd(t-dp.yx))/.096;
 float face=.5+atan(6.*dst)*.3183;
 float wall=1.-S(-.015,.037,dst);
 vec2 q=t+max(-dst,0.)*der;
 vec2 xy=fract(q+bd*.5)-.5;
 vec2 dev=vec2(noise(q*1.754),noise(q*2.638))*2.-1.;
 vec3 color=painted(q+.013*dev);
 float dom=hash(floor(q+bd*.5)*1.192);
 float seam=1.-S(.0,.078,.5-max(abs(xy.x),abs(xy.y)));
 float corner=S(.53,.714,length(xy));
 float dimple=bell(length(xy),.198);
 float thread=sin(q.x*22.1+q.y*1.45)*sin(q.y*22.15-q.x*1.41);
 float rolled=1.-S(.0,.128,dst);
 vec2 norm=-.895*der*rolled+(xy*.13*seam-xy*.237*dimple)+dev*.019;
 norm+=.080*vec2(sin(q.x*22.1+q.y*1.45),sin(q.y*22.15-q.x*1.41));
 norm+=vec2(.011,.009)*sin(q.y*.41+q.x*.33);
 vec3 n=normalize(vec3(norm,sqrt(max(.01,1.-dot(norm,norm)))));
 color=mix(color,vec3(1.,.966,.974),.017);
 color*=.959+.025*dom-.037*seam-.058*corner-.045*dimple;
 color=plastic(color,n,1.-wall*.21,.69);
 color+=.024*thread;
 color+=.047*bell(p.x+.5*p.y-a,4.4)*(.68+.32*thread);
 color+=.025*bell(p.x*.47-p.y*.78+9.,9.5);
 color+=warm*.044*pow(max(0.,thread),5.)*(.4+noise(q*3.));
 color+=.02*(noise(q*19.)-.5);
 return mix(base,color,S(-px*.6,px*.6,inside));
}
vec3 scatter(vec3 bg,vec2 p,vec2 position,vec3 color,float seed){
 vec2 d=p-position;
 if(dot(d,d)>4.5)return bg;
 float R=.485;
 vec2 shift=vec2(.3,.32);
 float f=length(d-shift);
 bg*=1.-.20*bell(f,.665)-.19*bell(length(d -.108),.52);
 float z;
 return ring(bg,d+rayXY*.95,rayXY,color,R,.263,.95,seed,-.3,z);
}
vec3 trimmings(vec3 bg,vec2 p){
 if(abs(p.y)<34.&&abs(p.x)<34.)return bg;
 const vec3 rouge=vec3(.786,.147,.323),peach=vec3(1.,.671,.783),lilac=vec3(.774,.676,.936),milk=vec3(.998,.941,.872),sky=vec3(.506,.789,.90);
 bg=scatter(bg,p,vec2(-26.7,38.7),peach,.46);
 bg=scatter(bg,p,vec2(-25.9,39.62),lilac,.7);
 bg=scatter(bg,p,vec2(-23.1,40.9),peach,.28);
 bg=scatter(bg,p,vec2(-22.28,40.11),rouge,.4);
 bg=scatter(bg,p,vec2(-23.8,39.19),milk,.58);
 bg=scatter(bg,p,vec2(-25.23,41.34),peach,.63);
 bg=scatter(bg,p,vec2(-29.88,40.21),sky,.4);
 bg=scatter(bg,p,vec2(-17.88,37.90),peach,.18);
 bg=scatter(bg,p,vec2(-27.16,42.41),rouge,.67);
 bg=scatter(bg,p,vec2(20.37,-40.7),lilac,.22);
 bg=scatter(bg,p,vec2(23.9,-39.8),peach,.49);
 bg=scatter(bg,p,vec2(22.4,-38.14),sky,.95);
 bg=scatter(bg,p,vec2(24.8,-39.09),milk,.38);
 bg=scatter(bg,p,vec2(27.89,-41.94),rouge,.38);
 bg=scatter(bg,p,vec2(29.92,-38.34),peach,.48);
 return bg;
}
vec3 frame(vec2 coord){
 vec2 s=(coord-.5*res)*px;
 vec2 p=camera.xy+spin(-rot)*vec2(s.x,s.y*sqrt(1.+camera.w*camera.w)); 
 vec2 work=p+rayXY*.20;
 vec3 bg=trimmings(table(p),p);
 if(drop<.999) bg=backing(bg,p-board);
 if(tm<12.3){
  float shade=occupancy(work+ld*.41);
  float contact=cover(floor(work+bd*.5))*(1.-S(.39,.62,length(fract(work+bd*.5)-.5)));
  float proj=occupancy(work+ld*.13);
  bg*=1.-shade*.211-contact*.184-proj*.110;
  if(tm<3.2){
    vec2 endp=work+bd*.5;
    vec2 c=floor(endp);
    float sh=0.;
    for(int j=0;j<4;++j){
       vec2 k=c-vec2(j%2,j/2);float t=tm-getcell(k).a;
       if(t<-.151)continue;
       vec2 diff=endp-k-.5;
       float height=t<0.?(tm<1.36?16.*(1.-SQ(1.+t/.228)):3.85*(1.-SQ(1.+t/.151))):0.;
       vec2 lv=-ld*(height*.43);
       float dist=length(diff-lv+ld*clamp(dot(-ld,diff-lv),0.,.586));
       sh=max(sh,(1.-S(.34,.70+height*.2,dist))*.21*(1.-S(.04,.7,height)));
    }
    bg*=1.-sh*(1.-S(2.3,3.2,tm));
  }
 }
 float heat=pressHeat(s,tm);
 float out0=S(13.43,14.64,tm);
 vec2 qp=work+rayXY*(out0*-.20+.32*sin(out0*3.14159));
 if(tm>9.96){
    float dz=sd(qp-vec2(.25,.38)-vec2(.56,.81)*sin(out0*3.1416));
    float near0=sd(qp-vec2(.086,.112));
    bg*=1.-heat*(.131*exp(min(0.,dz)*1.33)+.168*exp(min(0.,near0)*4.5)+.043*exp(min(0.,dz)*.292));
 }
 vec3 raw=bg;
 if(heat<.999)raw=beads(bg,work);
 if(heat>.00001){
   float sheen=vmode==2?4.:mix(-41.,60.,S(12.21,16.44,tm));
   raw=mix(raw,melt(bg,qp,sheen),heat);
 }
 raw*=illumination(p);
 if(tm>=9.33&&tm<=13.48)raw=pressing(raw,s,tm);
 return raw;
}
void main(){
 px=camera.z/res.x;
 rayXY=spin(-rot)*vec2(0.,camera.w);
 view=normalize(vec3(rayXY,1.));beam=normalize(lamp+view);
 drop=S(13.46,14.58,tm);
 board=drop*vec2(25.,106.);
 vec2 uv=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
 vec3 color=frame(uv);
 float grain=(hash(uv+16.3)-.5)*.017;
 fragColor=vec4(sat(color+grain),1.);
}