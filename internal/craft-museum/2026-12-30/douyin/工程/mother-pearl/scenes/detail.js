import {createGame} from './game.js';
import {createStage} from './stage.js';
import {createAudioBank} from './sound.js';
const cfg={"id":"mother-pearl","title":"一匣螺钿","hint":"拖入贝片，擦亮漆面","cta":"嵌一只蝶","tips":["拖动下方贝片，到亮圈处松手","有金三角时，轻点旋转到朝上","磨显时在漆面左右来回轻扫"],"chapters":["贝光","拾彩","正向","旋片","流光","满钿"],"levels":["蝶翼","荷香","鹤羽","小鱼","初见","点水","雪羽","金尾","细须","红莲","鹤舞","迎浪","旋蝶","旋荷","换羽","绕尾","丹蝶","花影","衔珠","破浪","幻彩","青莲","松风","尾鳍","分光","秋塘","扶摇","涟漪","霓翼","露华","星河","双鳍","蝶梦","净荷","归鹤","游金"],"colors":["#131925","#44454b","#fdd085","#1c1721","#fff5e6"],"focus":[210,343,367,367],"actions":[{"name":"放下第一片","type":"drag","x":83,"y":598,"dx":182,"dy":-310,"duration":530}]},images={"scene":"detail/assets/scene.jpg","shell0":"detail/assets/shell0.png","shell1":"detail/assets/shell1.png","shell2":"detail/assets/shell2.png","shell3":"detail/assets/shell3.png"},sounds={"bad":"detail/assets/bad.mp3","bell":"detail/assets/bell.mp3","drop":"detail/assets/drop.mp3","glass":"detail/assets/glass.mp3","good":"detail/assets/good.mp3","hit":"detail/assets/hit.mp3","lose":"detail/assets/lose.mp3","pop":"detail/assets/pop.mp3","slide":"detail/assets/slide.mp3","start":"detail/assets/start.mp3","tap":"detail/assets/tap.mp3","tick":"detail/assets/tick.mp3","win":"detail/assets/win.mp3"};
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
