'use strict';
// Keep only the latest role drawing in this browser. No photo, account data
// or image reference is written to storage. On file: the store may be disabled.
const lastDrawing=(()=>{
  const key='coffee.v33.draft.2';
  let saved=null,volatile=false;
  function acceptable(v){
    if(!v||!Number.isInteger(v.id)||!portraits.some(r=>Number(r.record_no)===v.id))return false;
    if(!Array.isArray(v.ink)||!v.ink.length||!Array.isArray(v.history)||v.history.length>88)return false;
    if(v.history.filter(h=>h.hasInk).length>v.ink.length)return false;
    const plan=buildStrokes(v.id);
    const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.hypot(p.x,p.y)<155;
    const state=s=>s&&Number.isInteger(s.i)&&s.i>=0&&s.i<plan.length&&
      Number.isInteger(s.traced)&&s.traced>=0&&s.traced<plan[s.i].path.length&&
      Number.isFinite(s.freeWidth)&&s.freeWidth>=1&&s.freeWidth<=14&&
      ['ink','latte','milk','pin'].includes(s.freePen)&&(!s.tip||point(s.tip))&&
      Number.isFinite(s.tipWidth)&&s.tipWidth>=0&&s.tipWidth<24&&
      Number.isInteger(s.skipped)&&Number.isInteger(s.finishedLines);
    if(!state(v.state)||v.history.some(h=>!state(h.before)||!state(h.after)))return false;
    let count=0;
    for(const group of v.ink){
      if(!Array.isArray(group)||!group.length)return false;
      for(const [a,b,pen,w,z,force] of group){
        if(++count>50000||!point(a)||!point(b)||!['ink','latte','milk','pin'].includes(pen))return false;
        if(![w,z,force].every(Number.isFinite)||w<0||z<0||w>24||z>24||force<0||force>2)return false;
      }
    }
    return true;
  }
  function read(){
    if(saved)return saved;
    try{
      const s=localStorage.getItem(key);
      if(s&&s.length<=5000000){
        const v=JSON.parse(s);
        if(acceptable(v))saved=v;
      }
    }catch{}
    return saved;
  }
  function keep(record,state,history,guides){
    if(!foamPaper.count)return;
    saved={id:Number(record.record_no),state,guides,ink:foamPaper.strokes(),
      history:history.map(({before,after,tiles})=>({before,after,hasInk:tiles.size>0}))};
    try{localStorage.setItem(key,JSON.stringify(saved));volatile=false}
    catch{volatile=true}
  }
  function offer(records){
    const v=read(),btn=$('resumeDraft');
    const r=v&&records.find(r=>Number(r.record_no)===v.id);
    btn.hidden=!r;
    if(!r)return;
    $('draftThumb').src=r.image;
    $('draftLabel').textContent=r.label+' · 已画 '+v.ink.length+' 笔';
    $('draftKind').textContent=volatile?'仅本次打开有效':'最近一杯 · 本机草稿';
    btn.onclick=()=>{
      $('roleMenu').close();$('menu').close();
      portraitDesk.restore(r,v);
    };
  }
  return {keep,offer};
})();