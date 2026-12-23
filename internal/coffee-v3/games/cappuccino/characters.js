'use strict';
(()=>{
  const menu=$('roleMenu'), grid=$('roleGrid'), query=$('roleQuery');
  const games=['全部',...new Set(portraits.map(r=>r.game))];
  let game='全部',page=0,job=0;
  const names=portraits.map(r=>{
    if(r.game!=='原神')return r.name;
    return ({Bennett:'班尼特',Escoffier:'爱可菲',Iansan:'伊安珊','Arataki Itto':'荒泷一斗'})[r.name]||r.original_name.replace(/版本立绘切图|官网|端/g,'').match(/[一-鿿·]+/)?.[0]||r.name;
  });
  const key=s=>s.toLowerCase().replace(/[\s·「」-]/g,'');
  const records=portraits.map((r,i)=>({...r,label:names[i],terms:key([names[i],r.name,r.original_name,r.id].join(' '))}));
  const order=[86,7,163,366,282,394];
  const featured=order.map(i=>records.find(r=>Number(r.record_no)===i)).filter(r=>r&&specialScores.has(Number(r.record_no)));
  window.openFirstDrawing=()=>portraitDesk.select(featured[0]||records[0]);
  function featuredRow(){
    const box=$('handpicked');box.replaceChildren();
    for(const r of featured){
      const btn=document.createElement('button'),img=new Image(),span=document.createElement('span');
      img.src=r.image;img.alt='';span.textContent=r.label.startsWith('安比·')?'安比':r.label;
      const n=specialScores.get(Number(r.record_no)).length;
      btn.title=r.label+' · '+n+' 笔';btn.setAttribute('aria-label',btn.title);
      const digits=document.createElement('small');digits.textContent=n+' 笔';
      btn.append(img,span,digits);btn.onclick=()=>choose(r,img);box.append(btn);
    }
  }
  function render(){
    const term=key(query.value);
    $('featured').hidden=!!term||game!=='全部'||page>0;
    const list=records.filter(r=>(game==='全部'||r.game===game)&&r.terms.includes(term));
    const pages=Math.max(1,Math.ceil(list.length/12));
    $('roleCount').textContent=list.length+' 张 · '+(page+1)+' / '+pages;
    $('rolePrev').disabled=!page;
    $('roleNext').disabled=page+1>=pages;
    grid.replaceChildren();
    for(const r of list.slice(page*12,page*12+12)){
      const btn=document.createElement('button'), img=new Image(), name=document.createElement('span');
      img.src=r.image;img.alt='';
      name.textContent=r.label;
      btn.title=r.game+' · '+r.label+' · '+r.id;
      btn.setAttribute('aria-label',btn.title);
      btn.append(img,name);btn.onclick=()=>choose(r,img);
      grid.append(btn);
    }
    if(!list.length)grid.textContent='未找到';
    for(const el of $('roleTabs').children)el.setAttribute('aria-pressed',el.textContent===game);
  }
  for(const g of games){
    const el=document.createElement('button');el.textContent=g;
    el.onclick=()=>{game=g;page=0;render()};$('roleTabs').append(el);
  }
  $('rolePrev').onclick=()=>{page--;render()};
  $('roleNext').onclick=()=>{page++;render()};
  query.oninput=()=>{page=0;render()};
  $('roles').onclick=$('roleEntry').onclick=()=>{
    if(!ready)return;
    leave();lastDrawing.offer(records);featuredRow();render();menu.showModal();menu.scrollTop=0;
  };
  $('roleClose').onclick=()=>menu.close();
  async function choose(r,img){
    const ticket=++job;
    try{await img.decode()}catch{$('roleCount').textContent='头像加载失败';return}
    if(ticket!==job||!menu.open)return;
    menu.close();$('menu').close();
    portraitDesk.select(r);
  }
})();
