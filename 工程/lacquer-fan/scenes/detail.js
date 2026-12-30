import {createGame} from './game.js';
import {createStage} from './stage.js';
import {createAudioBank} from './sound.js';
const cfg={"id":"lacquer-fan","title":"一水一漆扇","hint":"轻点水面亮圈，滴入漆色","cta":"漂一把扇","tips":["在亮圈落漆，沿虚线梳开漆纹","握住扇柄向上推，再向下提","后期提扇等圆环，撒金点亮扇面"],"chapters":["落色初试","横梳纵理","漆盏配色","缓提漆扇","水面打旋","转扇点金"],"levels":["碧海流金","朱砂云霞","青山暮雪","黛绿山林","紫藤暮光","乌金千里","海潮纹","霞光纹","云山纹","竹影纹","紫霞纹","乌木纹","蓝绿交融","红粉入金","云海青","花青染","紫瓣","白金绢","缓行水影","慢提红霞","峰峦浮动","绿烟轻起","紫云出水","流沙上岸","海面漩涡","红日回环","云雾转山","玉露旋风","晚烟飘动","金纹回旋","金沙碧浪","红云烫金","雪山点灯","远树金枝","紫气流光","乌金团扇"],"colors":["#193f3f","#2e7969","#cf9d52","#2c2114","#fff4db"],"actions":[{"name":"水面落漆","type":"tap","x":210,"y":337,"duration":110},{"name":"向右梳开","type":"drag","x":93,"y":345,"dx":234,"dy":0,"duration":620},{"name":"推扇入水","type":"drag","x":210,"y":651,"dx":0,"dy":-210,"duration":640},{"name":"向下提扇","type":"drag","x":210,"y":495,"dx":0,"dy":169,"duration":810}],"focus":[210,363,390,390]},images={"scene":"detail/assets/scene.jpg"},sounds={"bad":"detail/assets/bad.mp3","bell":"detail/assets/bell.mp3","coin":"detail/assets/coin.mp3","drop":"detail/assets/drop.mp3","glass":"detail/assets/glass.mp3","good":"detail/assets/good.mp3","hit":"detail/assets/hit.mp3","lose":"detail/assets/lose.mp3","pop":"detail/assets/pop.mp3","slide":"detail/assets/slide.mp3","splash":"detail/assets/splash.mp3","start":"detail/assets/start.mp3","tap":"detail/assets/tap.mp3","tick":"detail/assets/tick.mp3","win":"detail/assets/win.mp3"};
export function createDetail(app){
 const c=app.ctx,book=app.book,H=760,W=420;
 let stage=null,birth=0,pending=false,covered=true,retry=false,bank=null,assets={},scale=1,top=0;
 const surface=(w,h)=>{const cv=document.createElement('canvas');cv.width=Math.ceil(w);cv.height=Math.ceil(h);return cv};
 const inv=app.invalidate;
 let ambient=null,wash=null,boxHeight=0;
 function backdrop(){
  if(!assets.scene)return;
  if(!ambient){
   ambient=surface(14,28);
   ambient.getContext('2d').drawImage(assets.scene,0,0,14,28);
  }
  if(!wash||boxHeight!==app.H){
   boxHeight=app.H;wash=c.createLinearGradient(0,0,0,boxHeight);
   wash.addColorStop(0,'rgba(5,9,16,.71)');wash.addColorStop(.25,'rgba(5,9,16,.29)');
   wash.addColorStop(.78,'rgba(5,9,16,.29)');wash.addColorStop(1,'rgba(5,9,16,.61)');
  }
  c.drawImage(ambient,0,0,420,app.H);c.fillStyle=wash;c.fillRect(0,0,420,app.H)
 }
 function layout(){
  const r=app.safe,l=Math.max(0,r.left-11,420-r.right-11);
  const t=Math.max(7,r.top+5),b=Math.min(app.H-7,r.bottom-5);
  scale=Math.max(.42,Math.min((420-l*2)/420,(b-t)/H));
  top=t+(b-t-scale*H)*.5
 }
 function load(){
  retry=false;pending=true;
  const token=++birth;
  const next={};
  Promise.all([
   app.font('detail/assets/ui.ttf','StageSans'),app.font('detail/assets/face.ttf','StageHeading'),
   ...Object.keys(images).map(id=>app.image(images[id]).then(v=>next[id]=v))
  ]).then(([sans,font])=>{
   if(token!==birth)return;
   assets=next;layout();bank=createAudioBank(sounds,()=>book.mute);
   stage=createStage({ctx:c,W,H,book,sans,font,images:assets,surface,dpr:Math.max(1,Math.min(2,app.pixel*scale)),
     sfx:bank.fx,buzz:app.buzz,stop:bank.stop,save:app.save,touch:app.touch},cfg,createGame);
   if(covered){stage.suspend();bank.suspend()}pending=false;inv()
  }).catch(e=>{
   if(token!==birth)return;
   bank?.dispose();stage=null;retry=true;pending=false;console.warn('详情素材加载失败',e);inv()
  })
 }
 function draw(dt){
  layout();
  c.fillStyle=cfg.colors[3];c.fillRect(0,0,W,app.H);
  if(!stage){
   if(app.hero){c.save();c.globalAlpha=.38;app.thumb(c,app.hero,0,0,420,app.H);c.restore()}
   app.text(c,retry?'轻触重试':'加载中…',210,app.H*.5,22,'#fff6dc',700,320,'center',app.sans);
   return pending
  }
  backdrop();
  c.save();c.translate(210,top);c.scale(scale,scale);c.translate(-210,0);
  const more=stage.draw(dt);c.restore();return more
 }
 function input(type,x,y,k){
  if(covered)return;
  if(!stage){if(retry&&type==='up')load();return}
  stage.input(type,(x-210)/scale+210,(y-top)/scale,k);inv()
 }
 function suspend(){covered=true;stage?.suspend();bank?.suspend()}
 function resume(){covered=false;stage?.resume();bank?.resume();inv()}
 load();return {draw,input,suspend,resume,restored(fresh){stage?.restore(fresh);inv()}}
}
