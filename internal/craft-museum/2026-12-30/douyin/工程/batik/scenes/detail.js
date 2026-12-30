import {createGame} from './game.js';
import {createStage} from './stage.js';
import {createAudioBank} from './sound.js';
const cfg={"id":"batik","title":"蜡刀画冰花","hint":"从刀尖沿虚线向上绘蜡","cta":"来看冰裂纹","tips":["沿虚线绘蜡，针尖从花心往外走","揉动布面，裂缝会留下蓝色纹路","浸染后向上划，热水退蜡看图案"],"chapters":["初执蜡刀","弯叶成纹","铜盏温蜡","纵横冰裂","滴蜡点花","回旋繁纹"],"levels":["五瓣初花","六角星","七叶枝","八片雪","回心叶","明月纹","细叶针","月牙儿","双雁纹","柳叶刀","春水纹","探枝花","融蜡","软金","暖露","流蜡线","蜜丝","花蕊条","初见冰裂","斜枝","裂隙","晶纹","梅梢","双向冰花","一点金","露珠落","初雨花","针尖糖","水玉纹","叶上珠","转枝","向阳花","回环雪","冰影旋","地锦纹","蜡尽花开"],"colors":["#142f46","#214b73","#d79543","#172936","#fff1db"],"actions":[{"name":"画一笔蜡纹","type":"drag","x":210,"y":336,"dx":0,"dy":-96,"duration":650},{"name":"揉出冰裂","type":"drag","x":92,"y":370,"dx":236,"dy":0,"duration":560},{"name":"向上退蜡","type":"drag","x":210,"y":499,"dx":0,"dy":-267,"duration":600}],"focus":[210,363,390,390]},images={"scene":"detail/assets/scene.jpg"},sounds={"bad":"detail/assets/bad.mp3","bell":"detail/assets/bell.mp3","drop":"detail/assets/drop.mp3","glass":"detail/assets/glass.mp3","good":"detail/assets/good.mp3","hiss":"detail/assets/hiss.mp3","hit":"detail/assets/hit.mp3","lose":"detail/assets/lose.mp3","pop":"detail/assets/pop.mp3","slide":"detail/assets/slide.mp3","splash":"detail/assets/splash.mp3","stamp":"detail/assets/stamp.mp3","start":"detail/assets/start.mp3","tap":"detail/assets/tap.mp3","tick":"detail/assets/tick.mp3","win":"detail/assets/win.mp3"};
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
