import {createGame} from './game.js';
import {createStage} from './stage.js';
import {createAudioBank} from './sound.js';
const cfg={"id":"paper-pulp","title":"一纸花草","hint":"从纸帘中间上提到两侧金线","cta":"来抄花草纸","tips":["抬两端或拖中间，纸帘对齐金线","摇匀滤水，放花叶，再覆薄浆","推平压纸，从左下角斜着揭开"],"chapters":["双手抄起","左右匀浆","提帘滤水","花叶封纸","滚筒轻压","一角揭纸"],"levels":["一朵春","桃色纸","叶与花","紫花笺","稻香页","暖橘纸","左右摆","花叶浮","细纤维","初匀浆","平纸面","两端齐","涓滴","清水落","过纸帘","白水纹","留清露","纸中香","薄浆落","双层纸","风干叶","细蕊笺","封一季","纸窗花","慢压筒","桃枝影","叶脉清","繁英纸","春日记","橙花信","揭一角","透纸看","柔光花","采薇笺","岁月花","一纸四季"],"colors":["#695338","#bd9464","#c46a3e","#523621","#fff6e0"],"actions":[{"name":"托纸帘上提","type":"drag","x":210,"y":403,"dx":0,"dy":-94,"duration":570},{"name":"放一朵花","type":"drag","x":210,"y":636,"dx":0,"dy":-320,"duration":640}],"focus":[210,363,390,390]},images={"scene":"detail/assets/scene.jpg"},sounds={"bad":"detail/assets/bad.mp3","bell":"detail/assets/bell.mp3","drop":"detail/assets/drop.mp3","good":"detail/assets/good.mp3","hit":"detail/assets/hit.mp3","lose":"detail/assets/lose.mp3","pop":"detail/assets/pop.mp3","slide":"detail/assets/slide.mp3","splash":"detail/assets/splash.mp3","start":"detail/assets/start.mp3","tap":"detail/assets/tap.mp3","tick":"detail/assets/tick.mp3","win":"detail/assets/win.mp3"};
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
