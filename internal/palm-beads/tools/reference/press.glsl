// All distances are measured in bead pitches. Coordinates in the paper plane: right, down.
float prSq(float x) { return x*x; }
float prSat(float x) { return clamp(x,0.,1.); }
float prDisc(float x,float w) { return 1.-smoothstep(-w,w,x); }
float prHash(vec2 p) {
    vec3 r=fract(vec3(p.xyx)*vec3(.1093,.1039,.0953));
    r+=dot(r,r.yxz+32.457);
    return fract((r.x+r.y)*r.z);
}
float prNoise(vec2 p) {
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(prHash(i),prHash(i+vec2(1,0)),f.x),
               mix(prHash(i+vec2(0,1)),prHash(i+vec2(1,1)),f.x),f.y)-.5;
}
mat2 prBasis(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float prBox(vec2 p,vec2 size,float r){
    vec2 q=abs(p)-size+r;
    return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
}
// Rounded, continuous S sweep. Contact leads the transition, residual heat completes it.
vec2 prPose(float u) {
    float a=6.2831853*u;
    float x=23.4*cos(a*1.5)
        +42.*prSq(max(0.,1.-u/.208))-42.*prSq(max(0.,(u-.792)/.208));
    float y=-25.+50.*u-2.25*sin(a)+.68*sin(3.*a);
    return vec2(x,y);
}
float prSweep(vec2 p,vec2 r,vec2 s,float start,float end){
    vec2 line=(s-r)*vec2(1.,.685);
    float f=prSat(dot((p-r)*vec2(1.,.685),line)/dot(line,line));
    float d=length((p-mix(r,s,f))*vec2(1.,.685));
    return mix(start,end,f)+.005*(d-3.)+.70*smoothstep(8.75,14.,d);
}
float pressHeat(vec2 p,float t) {
    if(t<10.)return 0.;
    if(t>=12.28)return 1.;
    float u=(t-10.)/2.18;
    float h=prSweep(p,vec2(42.,-22.),vec2(-3.,-18.),.060,.190);
    h=min(h,prSweep(p,vec2(-3.,-18.),vec2(-23.,-10.),.190,.333));
    h=min(h,prSweep(p,vec2(-23.,-10.),vec2(-17.,-5.),.333,.415));
    h=min(h,prSweep(p,vec2(-17.,-5.),vec2(17.,5.),.415,.585));
    h=min(h,prSweep(p,vec2(17.,5.),vec2(23.,10.),.585,.667));
    h=min(h,prSweep(p,vec2(23.,10.),vec2(3.,18.),.667,.81));
    h=min(h,prSweep(p,vec2(3.,18.),vec2(-42.,22.),.81,.94));
    return smoothstep(-.038,.060,u-min(h,.978));
}
float prSheetEdge(vec2 uv){
    return prBox(uv,vec2(34.45,35.45),.55)+.039*prNoise(uv*1.12)+.025*prNoise(uv*4.);
}
vec3 prPaper(vec3 under,vec2 p,float t) {
    // Cylindrical paper fold. Two inverse projections, for the obverse and reverse.
    vec2 v=prBasis(-.036)*p;
    bool peeling=t>12.30;
    vec2 n=peeling?vec2(.621,.7838):vec2(.266,.96397);
    float u=peeling?(1.-smoothstep(12.32,13.43,t)):smoothstep(9.35,9.97,t);
    float edge=mix(-67.,55.,u);
    float w=dot(vec2(n.y,-n.x),v);
    float r=(peeling?5.1:4.0)+.8*cos(w*.072+u*2.);
    float gap=dot(v,n)-edge+.0017*w*w+.45*sin(w*.085+u*3.);
    float a=asin(prSat(gap/r));
    vec2 front=v+n*(a*r-max(gap,0.));
    vec2 back=v+n*(r*(3.14159265-a)-gap+max(-gap,0.)/.70);
    float plane=prSheetEdge(front);
    float f=max(plane,gap-r);
    float b=max(prSheetEdge(back),gap-r);
    float fold=smoothstep(.01,1.,gap/r);
    vec3 col=under;
    float sh=prSheetEdge(front-vec2(.35,.75));
    float shade=prDisc(sh,1.3)*prDisc(gap-r-1.4,1.65);
    col*=1.-.14*shade;
    col*=1.-.14*prDisc(plane-.1,2.)*exp(-prSq((gap-r-1.35)/4.0));
    col*=1.-.09*prDisc(b-3.,4.);
    if(f<.16 || b<.16) {
        float paper=.043*prNoise(v*12.)+.020*prNoise(v*5.3)
                    +.015*prNoise((prBasis(.31)*v)*vec2(1.25,14.))
                    +.021*prNoise(v*.53)+.017*prNoise(v*.20);
        float ridges=.018*sin(v.x*.62-v.y*.25+.42*sin(v.y*.42))*
                     smoothstep(12.,35.,abs(v.x));
        vec3 fiber=vec3(.972,.946,.890)+paper+ridges;
        float lift=smoothstep(-5.,r,gap);
        vec3 base=mix(under,fiber,.46+.41*lift);
        base+=paper*.44+.014*prNoise(v*.066);
        base*=1.-.069*lift-.14*prDisc(b-1.,3.4);
        base+=.048*exp(-prSq((plane+.09)/.10));
        col=mix(col,base,prDisc(f,.065));
        float shadeArc=.14*pow(fold,1.1)+.24*pow(fold,7.);
        float curlSpec=.092*exp(-prSq((gap-r*.36)/(r*.27)));
        float falloff=.10*exp(-prSq((gap+2.5)/5.));
        vec3 curved=mix(base,fiber,.85)-shadeArc+curlSpec-falloff;
        curved+=.048*exp(-prSq((b+.15)/.11))-.015;
        col=mix(col,curved,prDisc(b,.065));
        col+=vec3(.10,.092,.079)*exp(-prSq((gap-r+.07)/.10))*prDisc(plane,.15);
    }
    return col;
}
float prMax(float a,float b,float k){
    float h=max(0.,k-abs(a-b))/k;
    return max(a,b)+h*h*.25*k;
}
float prSole(vec2 q){
    float d=length(vec2(sqrt(q.x*q.x+3.8)+24.,q.y-9.))-35.7;
    return prMax(d,q.y-16.2+.012*prSq(q.x),4.9);
}
vec2 prSoleGrad(vec2 q){
    float a=prSole(q);
    return normalize(vec2(prSole(q+vec2(.018,0))-a,prSole(q+vec2(0,.018))-a)+.0000001);
}
float prGrip(vec2 q){
    q.y-=1.4;
    float belt=.43*exp(-prSq((q.y-2.4)/4.5));
    q.x*=1.+belt*.173;
    return length(vec2(q.x,q.y-clamp(q.y,-7.65,7.25)))-3.17-.18*tanh(q.y*.28);
}
float prStem(vec2 q){
    return min(prBox(q-vec2(0,9.65),vec2(3.88,3.7),3.16),
               prBox(q+vec2(0,7.9),vec2(3.27,3.49),2.84));
}
vec3 prEnamel(vec3 paint, vec3 n,vec3 l,float occ,float gloss){
    vec3 h=normalize(l+vec3(0,0,1));
    float lambert=max(0.,dot(n,l));
    float r=prSat(dot(n,h));
    float f=pow(1.-prSat(n.z),3.);
    float edge=mix(.055,.18,f);
    vec3 glow=vec3(.92,.85,.79)*edge;
    vec3 color=paint*(vec3(.655,.613,.647)+lambert*vec3(.423,.442,.375))+glow;
    color+=vec3(1.,.99,.96)*(gloss*pow(r,36.)+.24*gloss*pow(r,200.));
    vec3 R=reflect(vec3(0,0,-1),n);
    color+=gloss*vec3(.67,.69,.7)*exp(-prSq((dot(R.xy,normalize(l.xy))-.74)*12.))*prSat(R.z*5.);
    color-=.046*exp(-prSq((dot(R.xy,normalize(l.xy))+.6)*7.))*prSat(R.z*6.);
    return color*occ;
}
vec3 prPolished(vec2 grad,vec2 q,float d,vec2 l) {
    float r=dot(l,grad);
    float z=grad.x*.89-grad.y*.36;
    float sheen=.38+.21*r+.05*sin(z*16.)+.09*sin(7.*z+2.)
        +.55*exp(-prSq((r-.71)*9.))+.42*exp(-prSq((z+.68)*12.))
        +.44*exp(-prSq((z-.03)*15.))+.17*exp(-prSq((z-.89)*20.));
    sheen+=.3*exp(-prSq((d+.18)/.09))-.11*smoothstep(.2,.8,-d);
    sheen+=prNoise(q*11.)*.035;
    return mix(vec3(.13,.13,.14),vec3(1.,.98,.93),prSat(sheen));
}
vec3 prIron(vec3 base,vec2 p,float u){
    vec2 center=prPose(u);
    vec2 pos=p-center;
    if(dot(pos,pos)>34.*34.)return base;
    float angle=-.53+.25*cos((u-.52)*6.2831853)+.12*sin(u*10.);
    mat2 b=prBasis(angle);
    vec2 q=b*pos;
    vec2 ex=b*vec2(-.10,-.385);
    vec3 l=normalize(vec3(b*vec2(-.68,-.75),1.05));
    vec2 L=normalize(l.xy);
    float d=prSole(q);
    float cone=1.-smoothstep(23.,33.,length(pos));
    float ao=prDisc(prSole(q+L*3.8),6.4)*.22+
             prDisc(prSole(q+L*1.55),2.5)*.112+
             prDisc(prSole(q+L*.46),.96)*.16+
             prDisc(prSole(q),.48)*.11;
    vec3 col=base*(1.-vec3(.90,.99,.95)*ao*cone);
    if(d>1.4)return col;
    vec3 metal=prPolished(prSoleGrad(q),q,d,L);
    metal*=.66+.34*prDisc(d+.11,.1);
    col=mix(col,metal,prDisc(d,.055));
    // Seam and pale ceramic lower rim.
    vec2 Q=q-ex*1.55;
    float ring=prSole(Q)+.78;
    col=mix(col,vec3(.38,.27,.27),prDisc(ring-.14,.076));
    vec2 g=prSoleGrad(Q);
    float a=1.48*prSat(1.+ring/.86);
    vec3 rim=prEnamel(vec3(.98,.948,.91),normalize(vec3(g*sin(a),cos(a))),l,1.,.095);
    rim*=1.-.27*exp(-prSq((ring+.86)/.14));
    col=mix(col,rim,prDisc(ring,.055));
    // Molded rose shell, filleted contour, raised ivory deck.
    Q=vec2(1.03,1.04)*(q-ex*3.35);
    d=prSole(Q)+1.1;
    if(d>.1)return col;
    g=prSoleGrad(Q);
    a=1.46*prSat(1.+d/3.6);
    vec3 n=normalize(vec3(g*sin(a)+Q*.014,cos(a)));
    float grain=.021*prNoise(p*10.);
    vec3 pink=mix(vec3(.906,.509,.567),vec3(.994,.676,.723),smoothstep(-.6,3.5,-d));
    vec3 shell=prEnamel(pink,n,l,1.,.125);
    shell+=.072*exp(-prSq((d+.33)/.106));
    shell*=1.-.14*exp(-prSq((d+.14)/.077));
    col=mix(col,shell+grain,prDisc(d,.062));
    vec2 r=q-ex*5.3;
    vec2 h=r*vec2(1.075,1.02);
    d=prSole(h)+2.62;
    float foot=prStem(r);
    float bridgeShadow=prGrip(r+L*2.6);
    float shadows=1.-.14*prDisc(foot-1.1,1.9)-.19*prDisc(bridgeShadow-.7,3.58)
            -.24*prDisc(prStem(r+L*.93)-.2,1.17);
    col*=mix(1.,shadows,prDisc(d-1.,.9));
    g=prSoleGrad(h);
    a=1.33*prSat(1.+d/2.85);
    n=normalize(vec3(g*sin(a)+h*.013,cos(a)));
    vec3 deck=prEnamel(vec3(.997,.92,.873),n,l,shadows,.115);
    deck+=grain;
    col*=1.-.23*prDisc(d-.17,.22);
    col=mix(col,deck,prDisc(d,.068));
    // Two feet support the arched grip.
    vec2 v=r-2.8*ex;
    float stem=prStem(v);
    float s=min(stem,foot);
    float side=dot(v,L)*.031;
    vec3 resin=mix(vec3(.54,.277,.322),vec3(.985,.695,.744),prSat(.57+side-.106*s));
    resin+=.076*exp(-prSq((s+.29)/.095));
    col=mix(col,resin,prDisc(s,.05));
    vec2 H=q-ex*13.0;
    d=prGrip(H);
    float shadow=prGrip(H+L*.65);
    col*=1.-.27*prDisc(shadow-.21,.94);
    col=mix(col,vec3(.599,.285,.353),prDisc(d-.24,.07));
    g=normalize(vec2(prGrip(H+vec2(.01,0))-d,prGrip(H+vec2(0,.01))-d)+.000001);
    a=1.48*pow(prSat(1.+d/3.14),1.49);
    n=normalize(vec3(g*sin(a)+vec2(.0,.018*H.y),cos(a)));
    vec3 grip=prEnamel(vec3(.989,.674,.716),n,l,1.,.125);
    grip+=.084*exp(-prSq((d+.19)/.11))+.5*grain;
    col=mix(col,grip,prDisc(d,.056));
    // Small light set into the handle, with a low satin metallic surround.
    vec2 led=H+vec2(0,5.69);
    float dotD=length(led);
    float ramp=dot(led,L);
    col*=1.-.19*exp(-prSq((dotD-1.07)/.21));
    col=mix(col,vec3(.88,.676,.574)+ramp*.20,prDisc(dotD-1.04,.055));
    col=mix(col,vec3(.46,.225,.21),prDisc(dotD-.8,.055));
    col=mix(col,vec3(1.,.656,.298)+.24*prSat(1.-dotD),prDisc(dotD-.62,.072));
    col+=vec3(.26,.118,.02)*exp(-prSq(dotD/1.34));
    // Recessed ventilation cuts on the rear collar.
    vec2 slots=r-vec2(0.,8.75);
    slots.x=abs(slots.x)-5.49;
    slots.y+=slots.x*.32;
    slots.y-=clamp(round(slots.y/.62),-1.,1.)*.62;
    float vent=prBox(slots,vec2(.97,.099),.099);
    col+=.080*exp(-prSq((vent-.119)/.072));
    col=mix(col,vec3(.43,.24,.26),prDisc(vent,.065));
    return clamp(col,0.,1.);
}
vec3 pressing(vec3 under,vec2 p,float t){
    if(t<=9.35||t>=13.43)return under;
    vec3 outCol=prPaper(under,p,t);
    if(t>10.&&t<12.18)outCol=prIron(outCol,p,(t-10.)/2.18);
    return clamp(outCol,0.,1.);
}
