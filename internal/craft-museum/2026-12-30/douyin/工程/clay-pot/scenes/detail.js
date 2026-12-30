import {createGame} from './game.js';
import {createStage} from './stage.js';
import {createAudioBank} from './sound.js';
const cfg={"id":"clay-pot","title":"泥火陶作坊","hint":"轻点亮圈，木拍拍合泥身","cta":"拍一只陶罐","tips":["沿亮圈拍泥，顺着箭头转动底盘","黑陶镂孔看圆环，来回打磨出光","紫陶沿线阴刻，再横推白泥刮净"],"chapters":["紫砂拍身","转盘换面","黑陶磨光","镂孔薄胎","紫陶阴刻","白泥刻填"],"levels":["朱泥新罐","小鼓罐","梨形壶","低肩罐","砂里金","竹段节","慢转台","转过半周","春水瓶","宽肩壶","双层腹","藏香罐","玄石盏","乌玉罐","鸦羽瓶","亮如漆","夜色壶","墨玉壶","开窗","初月","双叶","孔雀翎","三星影","透光瓶","红土芽","兰草纹","风里枝","游丝痕","弯竹","简梅","填一抹白","月照兰","枝上雪","白芦花","折枝梅","云南春"],"colors":["#401f17","#955235","#d07a47","#431f19","#ffefd4"],"actions":[{"name":"拍肩","type":"tap","x":328,"y":325,"duration":120},{"name":"拍腹","type":"tap","x":99,"y":431,"duration":120}],"focus":[210,363,390,390]},images={"scene":"detail/assets/scene.jpg"},sounds={"bad":"detail/assets/bad.mp3","bell":"detail/assets/bell.mp3","drop":"detail/assets/drop.mp3","good":"detail/assets/good.mp3","hit":"detail/assets/hit.mp3","lose":"detail/assets/lose.mp3","pop":"detail/assets/pop.mp3","slide":"detail/assets/slide.mp3","stamp":"detail/assets/stamp.mp3","start":"detail/assets/start.mp3","tap":"detail/assets/tap.mp3","tick":"detail/assets/tick.mp3","win":"detail/assets/win.mp3","zip":"detail/assets/zip.mp3"};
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
