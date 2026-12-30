import {createGame} from './game.js';
import {createStage} from './stage.js';
import {createAudioBank} from './sound.js';
const cfg={"id":"figurine","title":"面泥小人儿","hint":"把饰件拖到娃娃头上的光圈","cta":"来捏娃娃","tips":["在面团上横划揉圆，再向上捏长","把花饰拖到对应光圈，合拢粘牢","点彩先选颜料，再沿虚线画眉"],"chapters":["簪花初试","揉圆成团","捏出花瓣","彩衣点染","一笔开脸","压实定妆"],"levels":["红衣童子","青莲冠","虎头帽","桃花簪","玉冠儿","如意锁","搓一团","莲子圆","滚福珠","胭脂面","一抹绿","双喜结","拉面花","莲花瓣","小虎耳","桃心结","青玉髻","金铃铛","衣领红","青襟袖","虎纹衣","粉面春","绿荷边","金玉堂","顺弯眉","半月眼","威风虎","喜上眉","柳叶眉","笑开颜","压花簪","压莲冠","压虎帽","压桃花","压青玉","福满堂"],"colors":["#844123","#b35c3e","#da512f","#53251a","#fff0d6"],"actions":[{"name":"簪花","type":"drag","x":118,"y":627,"dx":5,"dy":-381,"duration":560},{"name":"贴绸结","type":"drag","x":302,"y":627,"dx":-5,"dy":-381,"duration":530}],"focus":[210,363,390,390]},images={"scene":"detail/assets/scene.jpg"},sounds={"bad":"detail/assets/bad.mp3","bell":"detail/assets/bell.mp3","drop":"detail/assets/drop.mp3","good":"detail/assets/good.mp3","hit":"detail/assets/hit.mp3","lose":"detail/assets/lose.mp3","pop":"detail/assets/pop.mp3","slide":"detail/assets/slide.mp3","stamp":"detail/assets/stamp.mp3","start":"detail/assets/start.mp3","tap":"detail/assets/tap.mp3","tick":"detail/assets/tick.mp3","win":"detail/assets/win.mp3"};
export function createDetail(app){
 const c=app.ctx,book=app.book,H=760,W=420;
 let stage=null,birth=0,pending=false,covered=true,retry=false,bank=null,assets={},scale=1,top=0;
 const surface=(w,h)=>{const cv=document.createElement('canvas');cv.width=Math.ceil(w);cv.height=Math.ceil(h);return cv};
 const inv=app.invalidate;
 let mat=null,matKey='',matSource=null;
 function backdrop(){
  if(!assets.scene)return;
  const key=String(Math.ceil(app.H*1.2));
  if(mat&&matSource===assets.scene&&matKey===key){c.drawImage(mat,0,0,420,app.H);return}
  // Diffused scene colours extend under the native safe areas without duplicating a subject.
  const coarse=surface(14,28),p=coarse.getContext('2d');
  p.drawImage(assets.scene,0,0,14,28);
  const w=504,h=Math.ceil(app.H*1.2);mat=surface(w,h);
  const m=mat.getContext('2d');m.drawImage(coarse,0,0,w,h);
  const wash=m.createLinearGradient(0,0,0,h);
  wash.addColorStop(0,'rgba(5,9,16,.71)');wash.addColorStop(.25,'rgba(5,9,16,.29)');
  wash.addColorStop(.78,'rgba(5,9,16,.29)');wash.addColorStop(1,'rgba(5,9,16,.61)');
  m.fillStyle=wash;m.fillRect(0,0,w,h);matKey=key;matSource=assets.scene;
  c.drawImage(mat,0,0,420,app.H)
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
