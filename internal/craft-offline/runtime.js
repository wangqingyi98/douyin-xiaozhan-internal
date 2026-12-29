// Runs only inside the selected game's srcdoc frame. All media resolve from its embedded assets.
(() => {
  'use strict';
  const game = parent.craftShelf.selected();
  const asset = path => {
    const key = String(path).replace(/^\.\//,'');
    if (!Object.hasOwnProperty.call(game.resources,key)) throw Error('找不到本地素材 '+key);
    return game.resources[key];
  };
  const source = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
  window.CraftImage = function () {
    const el = new Image();
    Object.defineProperty(el,'src',{get(){return source.get.call(this)},set(value){source.set.call(this,asset(value))}});
    return el;
  };
  window.CraftFontFace = function (family,value,options) {
    const key = value.slice(4,-1).replace(/^['"]|['"]$/g,'');
    return new FontFace(family,'url("'+asset(key)+'")',options);
  };
  window.craftFetch = async (key) => {
    const bytes = atob(asset(key).split(',')[1]);
    return new Response(Uint8Array.from(bytes,c=>c.charCodeAt(0)),{headers:{'Content-Type':'audio/mpeg'}});
  };
  let context, scene='feed', lifecycle, ready=false;
  const keyOf = 'craft-shelf.v1.'+game.id;
  const notify = () => lifecycle?.({type:document.hidden?'hide':'show',visible:!document.hidden,scene});
  const enter = () => {
    if(scene==='detail') return;
    scene='detail';
    document.body.dataset.scene=scene;
    notify();
  };
  const unlock = () => {
    if (context && context.state==='suspended') context.resume().catch(()=>{});
  };
  window.craftHost = {
    progress(snapshot,restore) {
      let started=false;
      function start() {
        if (started) return;
        started=true;
        try {
          const value=parent.craftShelf.read(keyOf);
          if(value)restore(JSON.parse(value));
        } catch { /* Ignore a damaged save and allow a fresh start. */ }
      }
      function changed() {
        start();
        parent.craftShelf.save(keyOf,JSON.stringify(snapshot()));
      }
      return {start,changed};
    },
    deferFeedReady() {
      return () => {
        if(ready)return;
        ready=true;
        // The shelf is the web edition's cover. Skip the redundant in-app start tap.
        setTimeout(enter,1);
      }
    },
    enterDetail:enter,
    onLifecycleChange(fn){lifecycle=fn; notify()},
    watchSafeArea(fn) {
      const measure=()=>fn({safeArea:{left:0,right:innerWidth,top:0,bottom:innerHeight},avoidAreas:[]});
      window.addEventListener('resize',measure);
      measure();
      return {unsubscribe(){window.removeEventListener('resize',measure)}};
    },
    getAudioContext() {
      try {
        const AudioCtor=window.AudioContext||window.webkitAudioContext;
        if(!context&&AudioCtor)context=new AudioCtor();
        return context;
      }catch{return null}
    },
    createInnerAudioContext() {
      const audio=new Audio();
      return {
        set src(v){audio.src=asset(v)},set loop(v){audio.loop=v},set volume(v){audio.volume=v},
        set autoplay(v){audio.autoplay=v},onError(f){audio.onerror=f},onEnded(f){audio.onended=f},
        play(){audio.play().catch(()=>{})},stop(){audio.pause()},seek(v){audio.currentTime=v},
        destroy(){audio.pause();audio.onended=audio.onerror=null;audio.removeAttribute('src')}
      };
    }
  };
  document.addEventListener('visibilitychange',notify);
  document.addEventListener('pointerdown',event=>{
    unlock();
    try {event.target.setPointerCapture(event.pointerId)}catch{}
  },true);
  document.addEventListener('contextmenu',event=>event.preventDefault());
  window.addEventListener('keydown',event=>{ if(event.key==='Escape')parent.craftShelf.close() });
  window.addEventListener('pagehide',()=>{if(context&&context.state!=='closed')context.close().catch(()=>{})});
  window.addEventListener('error',()=>parent.craftShelf.failed());
  window.addEventListener('unhandledrejection',()=>parent.craftShelf.failed());
  // The kiln's lathe needs an actual 3D context. Leave the other entries accessible without it.
  if (game.id==='blue-kiln') {
    const probe=document.createElement('canvas').getContext('webgl');
    if (!probe) {
      parent.craftShelf.failed('《一窑青花》需要 WebGL。请在浏览器中开启图形加速后重试。');
      return;
    }
    probe.getExtension('WEBGL_lose_context')?.loseContext();
  }
  const app=document.createElement('script');
  app.textContent=game.code;
  document.body.appendChild(app);
})();