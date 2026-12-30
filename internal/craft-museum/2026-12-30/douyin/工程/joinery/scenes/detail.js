import {createGame} from './game.js';
import {createStage} from './stage.js';
import {createAudioBank} from './sound.js';
const cfg={"id":"joinery","title":"榫卯机关匣","hint":"推开木榫，送红木芯出匣","cta":"拆一把","tips":["拖动木榫，只能沿长边推拉","让红木芯从右边滑出","借看一步会指出当前解法"],"chapters":["拨榫","寻隙","移梁","走枋","连环","归匣"],"levels":["榫头","初解","拔销","留隙","檐角","双榫","纵横","悬梁","曲廊","斗拱","方寸","窄门","错肩","三叠","落槽","穿心","穿枋","木燕","藏扣","迂回","让路","侧门","余隙","交错","深巷","转机","横关","复道","疏星","层楼","千回","归藏","叠山","连桥","暗门","开匣"],"colors":["#482719","#875131","#ffd488","#30160f","#fff1d9"],"focus":[210,377,390,390],"actions":[{"name":"推开木榫","type":"drag","x":237,"y":402,"dx":0,"dy":54,"duration":480}]},images={"scene":"detail/assets/scene.jpg"},sounds={"bad":"detail/assets/bad.mp3","bell":"detail/assets/bell.mp3","drop":"detail/assets/drop.mp3","good":"detail/assets/good.mp3","hit":"detail/assets/hit.mp3","lose":"detail/assets/lose.mp3","pop":"detail/assets/pop.mp3","slide":"detail/assets/slide.mp3","start":"detail/assets/start.mp3","tap":"detail/assets/tap.mp3","tick":"detail/assets/tick.mp3","win":"detail/assets/win.mp3","zip":"detail/assets/zip.mp3"};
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
