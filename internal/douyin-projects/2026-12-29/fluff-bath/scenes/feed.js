import { assets, CoatWash, restPose, sat, smooth, lim, lerp, sin, cos, PI, TAU, min, max, abs, hypot, exp,
 scenery, waterLine, cap, label, logo, glint, disk, arc, linear, form, paw, fade, heart, bubble, drawEffects, rect } from '../bath.js';
export function makeFeed(api) {
 const {g,view:v}=api;
 const z={t:.3,screen:v,px:0,jump:0,fluff:0,idx:0,stage:'mud',power:0,fx:[]};
 const bath=new CoatWash(0,'preview');
 let press=null,age=8,taps=0,touchX=0,touchY=0,fun='',errorTime=0,duck=0;
 let button=null,titleInfo=null,talkInfo=null,scale=1;
 const sounds={};
 function play(key){
   try{
    let a=sounds[key];
    if(!a){
     a=dy.createInnerAudioContext();sounds[key]=a;
     a.onError(err=>console.warn('[泡泡] 音效加载失败',err));
     a.src='assets/fb_'+key+'.mp3';a.volume=.64
    }
    a.stop();a.seek(0);a.play()
   }catch(err){console.warn('[泡泡] 声音暂不可用',err)}
 }
 function pause(){
  press=null;
  for(const key of Object.keys(sounds))sounds[key].stop()
 }
 function resize(){
   const h=z.h=v.fullHeight;
   const safe=v.bounds,top=safe.top+12,bottom=safe.bottom-22;
   const buttonY=min(bottom-32,h*.722);
   const bW=min(254,v.band(buttonY-35,buttonY+34)*2-12);
   button={x:210,y:buttonY,w:max(90,bW),h:61};
   const span=buttonY-top;
   const ty=top+min(51,.079*span);
   const tk=min(1.61,v.band(ty-43,ty+43)/101,span/308);
   titleInfo={y:ty,k:tk};
   const sayY=ty+tk*25+37;
   const marginY=sayY+32,heroSpace=buttonY-marginY-44;
   talkInfo={y:sayY,k:min(1,v.band(sayY-23,sayY+25)/123)};
   scale=lim(min(heroSpace/269,1.23,v.band(marginY+24,buttonY-66)/128),.51,1.23);
   z.water=min(h*.589,buttonY-56);
   z.water=max(z.water,marginY+259*scale);
   z.cy=z.water-97*scale;
   press=null
 }
 function tick(dt){
  z.t+=dt;age+=dt;errorTime-=dt;duck=max(0,duck-dt);
  z.power=age<.6?1-age/.6:0;z.px=sin(z.t*2.13)*3.2;
   updateDrops(dt)
 }
 function updateDrops(dt){
   bath.update(dt);
   for(const p of z.fx){
     p.time+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.grav*dt
   }
   if(z.fx.length)z.fx=z.fx.filter(a=>a.time<a.life)
 }
 function pop(x,y,duckOnly=false){
   const normal=duckOnly?'love':'drop';
   for(let i=0;i<(duckOnly?5:27);i++){
     const a=(i+Math.random())*.81;
     let life=.56+.35*Math.random();
     z.fx.push({x,y,vx:sin(a)*(.4+Math.random())*115,vy:-80-(1+cos(a))*(50+Math.random()*51),
       type:duckOnly?'love':i%5===0?'love':i%4===0?'bubble':i%3===0?'blob':normal,
       grav:duckOnly?80:392,rot:.34*sin(a),spin:sin(i),size:4+Math.random()*(duckOnly?9:8),life,time:0,color:i%2?'#ff8091':'#ff6879'})
   }
 }
 function input(kind,p){
  const {x,y}=p,inButton=abs(x-button.x)<=button.w/2&&abs(y-button.y)<=button.h/2+3;
  const fits=x>=v.bounds.left&&x<=v.bounds.right&&y>=v.bounds.top&&y<=v.bounds.bottom;
  const allowed=fits&&!v.avoid.some(a=>x>=a.left&&x<=a.right&&y>=a.top&&y<=a.bottom);
  if(kind==='pointercancel'){press=null;return}
  if(kind==='pointerdown'){
   if(allowed&&!press)press={x,y,id:p.id,cta:inButton,at:performance.now()};return
  }
  if(!press||p.id!==press.id)return;
  if(!allowed||hypot(x-press.x,y-press.y)>15){press=null;return}
  if(kind!=='pointerup')return;
  const tap=press;press=null;if(performance.now()-tap.at>570)return;
  if(tap.cta){if(inButton)api.enter();return}
  if(hypot(x-391,y-v.h*.508)<31){pop(x,y,true);play('duck');duck=.65;return}
  if(hypot(x-210,(y-z.cy)*1.02)>143*scale&&abs(y-talkInfo.y)>26)return;
  const tx=lim((x-210)/scale,-88,88),ty=lim((y-z.cy)/scale,-71,72);
  touchX=tx/88;touchY=ty/76;taps++;age=0;
  fun=['呀，是橘色的！','摸到小耳朵啦','还差一点点～','快帮我洗澡吧！'][min(3,taps-1)];
  if(bath.progress<.58){
    for(let i=0;i<3;i++)bath.brush(tx+sin(i*2)*15,ty+cos(i*2)*13,1.46,0,0)
  }
  pop(210+tx*scale,z.cy+ty*scale);play('plop1')
 }
 function paint(){
   const {t,cy}=z;
   const up=age<.64?sin(PI*age/.64):0,kick=sin(21*age)*exp(-age*5.1);
   z.jump=up*17;
   scenery(g,z);
   g.save();g.translate(210+z.px,cy-z.jump+sin(t*2.63)*1.7);g.rotate(.025*sin(t*1.81)+kick*.081);
   g.scale(scale*(1+.095*kick),scale*(1-.139*kick)); 
   const step=smooth(0,.72,age);
   bath.body(g,{...restPose(t),dirty:1-smooth(.09,.76,bath.progress),open:smooth(.06,.47,bath.progress),
     fluff:0,soak:smooth(.02,.17,bath.progress),grin:step>=1?.005:.96*up,pet:up*.41,
     blink:max(smooth(.98,1,cos(2.41*t+1.32)),.92*up),lookX:lerp(touchX,sin(t*1.61)*.28,step),lookY:lerp(touchY,.22*cos(t),step)});
   g.restore();
   g.save();g.translate(210,z.water);g.scale(scale,scale);g.translate(-210,-z.water);waterLine(g,z);g.restore();
   drawEffects(g,z);
   if(duck>0)glint(g,391,z.h*.467,8,'#fffbe2',t);
   logo(g,212,titleInfo.y,titleInfo.k);
   g.save();g.translate(210,talkInfo.y+1.8*sin(t*2.25));g.scale(talkInfo.k,talkInfo.k);
   cap(g,0,0,222,44,22,'#fffef6','#fff7dd','#dfb87888','#fffeec',1.65,3);
   form(g,'M-11 20 Q-5 23 0 31 Q6 23 11 20','#fff7df');
   label(g,errorTime>0?'点下方按钮重试':taps?fun:'点点泥团，猜猜我是谁',0,0,17.8,'#704128',850);
   glint(g,-106,-14,8,'#ffbb2f',.25);
   g.restore();
   const down=press&&press.cta?4:0;
   const w=button.w,bk=min(1,(w-20)/197);
   g.save();g.translate(210,button.y+down);
   cap(g,0,0,w,button.h,32,'#80e8c7','#27b38d','#1a846e','#fffde9',3,6-down);
   g.scale(bk,bk);
   paw(g,-81,0,14.7,-.2,'#fcffe2');
   label(g,'给它洗澡',0,0,25,'#fffde9',900,'#21866c',2.1);
   g.save();g.translate(83+sin(t*4)*2,0);form(g,'M-4 -8 L4 0 L-4 8',null,4.3,'#fffde9');g.restore();
   g.restore();
   glint(g,210-w/2+9,button.y-21,9+sin(t*4)*2,'#ffb41c',-.05);
   glint(g,210-w/2+9,button.y-21,6,'#fffeec',-.05)
 }
 return {paint,resize,tick,input,pause,resume(){press=null},ready(){return true},error(){errorTime=2}}
}
