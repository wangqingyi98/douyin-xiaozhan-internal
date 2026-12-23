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
  function render(){
    const term=key(query.value);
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
    leave();render();menu.showModal();
  };
  $('roleClose').onclick=()=>menu.close();
  async function choose(r,img){
    const ticket=++job;
    try{await img.decode()}catch{$('roleCount').textContent='头像加载失败';return}
    if(ticket!==job||!menu.open)return;
    stencil.clearRect(0,0,400,400);
    stencil.drawImage(img,0,0,400,400);
    const frame=stencil.getImageData(0,0,400,400),d=frame.data;
    strokes=buildStrokes(r.record_no);selectStroke(0);
    const lum=new Float32Array(160000);
    for(let i=0;i<lum.length;i++){
      const k=i*4;
      lum[i]=(.299*d[k]+.587*d[k+1]+.114*d[k+2])/255;
    }
    // Preserve the eyes and fine hair lines in the cocoa layer.
    for(let i=0;i<lum.length;i++){
      const k=i*4,dist=Math.hypot(i%400-200,(i/400|0)-200);
      if(dist>=190){d[k+3]=0;continue}
      const local=(lum[i-3]+lum[i+3]+lum[i-1200]+lum[i+1200])/4;
      const ink=sat(1.04-lum[i]*1.04+.75*(local-lum[i]));
      d[k]=53;d[k+1]=21;d[k+2]=7;d[k+3]*=ink*sat((190-dist)/18);
    }
    stencil.putImageData(frame,0,0);
    menu.close();$('menu').close();
    if(station!==4)go(4);
    designName=r.label.slice(0,9);enterArt(4);
  }
})();

