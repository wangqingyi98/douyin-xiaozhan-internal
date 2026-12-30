(function(){
'use strict';
const $=id=>document.getElementById(id),panel=$('panel'),inside=$('inside');
const titles={cloth:'刮出一朵白花',type:'排一张四字笺',bell:'一钟双音'};
const captions={cloth:'刮浆 · 入染 · 显花',type:'拣字 · 刷墨 · 揭纸',bell:'听音 · 跟敲 · 回放'};
const demos={cloth:mountCloth,type:mountType,bell:mountBell};
const arr=[0,1,10];
const xLink=r=>'<a href="'+r.url+'" target="_blank" rel="noreferrer">'+r.source+' ↗</a>';
function diagram(i){
 let inner='';
 if(i===12){
  inner='<path d="M315 -20Q215 26 242 87T194 193L90 284" fill="none" stroke="#71aca5" stroke-width="91"/><path d="M227 78Q315 139 305 179T418 284" stroke="#71aca5" stroke-width="52" fill="none"/><path d="M244 78L206 130 233 166 281 133Z" fill="#efe2bd" stroke="#6a593a" stroke-width="3"/>';
  for(let j=0;j<3;j++)inner+='<path d="M'+(288+j*23)+' -30 Q'+(190+j*25)+' 43 '+(219+j*21)+' 85T'+(94+j*10)+' 276" stroke="#f9f3e5" stroke-width="3" fill="none" stroke-dasharray="11 8"/>'
 }else{
  inner='<path d="M-45 220Q220 155 549 226" stroke="#5e9391" stroke-width="61" fill="none"/>';
  for(let j=0;j<4;j++)inner+='<path d="M-22 '+(178+j*9)+' Q243 '+(-60+j*9)+' 515 '+(180+j*9)+'" fill="none" stroke="#805031" stroke-width="5"/>';
  for(let j=0;j<15;j++){
   const x=17+j*33,y=69+(x-244)**2*.00151;
   inner+='<path d="M'+(x-14)+' '+(y-20)+'l30 60m-21 -12l25 -47" stroke="#a16733" stroke-width="4"/>'
  }
 }
 return '<svg aria-hidden="true" viewBox="0 0 500 240" preserveAspectRatio="xMidYMid slice"><rect width="500" height="240" fill="#e7dcc3"/>'+inner+'</svg>'
}
function picture(i){return i<visuals.length?'<img src="'+visuals[i]+'" alt="">':diagram(i)}
$('tries').innerHTML=arr.map(i=>{
 const d=records[i].demo;return '<button class="trial" data-play="'+i+'">'+picture(i)+'<span><strong>'+titles[d]+'</strong>'+captions[d]+'</span><i>↗</i></button>'
}).join('');
let cleanup=null;
function open(title,html){
 if(cleanup){cleanup();cleanup=null}
 $('modalTitle').textContent=title;inside.innerHTML=html;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('close').focus({preventScroll:true})
}
function play(i){
 const r=records[i];
 open(titles[r.demo],'<div id="exhibit"></div><div class="copy"><p class="gridText">互动原理小样 · 体验流程有简化，图像与声效均为创作示意。</p><p>'+xLink(r)+'</p></div>');
 cleanup=demos[r.demo]($('exhibit'),visuals[i])
}
function show(i){
 const r=records[i],shot=[0,5,1].indexOf(i);
 let btns=r.demo?'<button class="go" data-play="'+i+'">亲手试试 ↗</button>':'';
 if(shot>=0)btns+='<button class="go secondary" data-script="'+shot+'">看拍摄分镜 ↗</button>';
 open(r.name,'<div class="copy"><div class="head">'+picture(i)+'</div><small>'+r.place+'　/　'+r.tag+'　/　首选 '+r.platform+'</small><h3>'+r.question+'</h3><p>'+r.root+'</p><p>'+xLink(r)+'</p><h3>怎么做成游戏</h3><p>'+r.play+'</p><h3>镜头停在哪里</h3><p>'+r.cut+'</p><h3>值得留下什么</h3><p>'+r.note+'</p>'+btns+'</div>')
}
$('close').onclick=()=>panel.close();
panel.addEventListener('close',()=>{if(cleanup){cleanup();cleanup=null}inside.innerHTML=''});
panel.addEventListener('click',e=>{
 if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
});
function filter(sel){
 const names=['全部','抖音小站','B 站','互动视频'];
 $('filters').innerHTML=names.map((s,i)=>'<button data-filter="'+i+'" class="'+(i===sel?'active':'')+'" aria-pressed="'+(i===sel)+'">'+s+'</button>').join('');
 $('cards').innerHTML=records.map((r,i)=>sel!==0&&r.platform!==names[sel]?'':'<button class="item" data-row="'+i+'"><span class="img">'+picture(i)+'</span><span class="key">'+String(i+1).padStart(2,'0')+'　/　'+r.platform+'</span><strong>'+r.name+'</strong><em>'+r.question+'</em></button>').join('')
}
filter(0);
$('episodes').innerHTML=[0,5,1].map((i,j)=>'<button class="episode" data-script="'+j+'">'+picture(i)+'<span><small>'+records[i].name+' · '+[56,64,60][j]+' 秒</small><strong>'+['这个洞，最后会是什么颜色？','织机上面那个人在做什么？','揭纸前，先猜三点水在哪边'][j]+'</strong></span></button>').join('');
function script(j){
 open('互动视频分镜 '+(j+1),'<div class="copy">'+scriptBook[j]+'<h3>拍摄、交片与留档</h3>'+scriptBook[3]+'</div>')
}
let formText={};
const fields=[
 ['who','手艺与具体工序','如「蓝印花布 · 刮防染浆」'],['name','手艺人希望的署名','可留空或填写艺名'],['where','地点与拍摄日期','可只记地区，不填住址'],['clip','原片与原声文件名','保留原文件，勿填网盘密码'],['start','动作起始时间码','时分秒与帧号'],['end','动作结束时间码','记下原素材帧率'],['say','手艺人原话与方言读法','按原话记录，和旁白分开','area'],['why','为什么在这时换手','动作、材料变化、判断依据、失败与修正','area'],['proof','同一件东西的前后对照','样品号、对应的全景和细节图文件名','area'],['scope','允许的用途和范围','分别记录公开、改编、平台、期限和撤回方式。未确认的写待确认','area'],['review','回看与纠正','由谁在什么时候确认，有哪些修改','area'],['copy','原始档案副本交付记录','何时、用何种方式交给本人','area']
];
function draft(){
 open('手艺采集卡','<div class="copy"><p>一张卡记一次关键判断。内容只在本页暂存，关闭页面前请导出。采集卡无法替代本人授权。</p></div><form id="draft">'+fields.map(([key,name,hint,type])=>'<label class="'+(type?'long':'')+'">'+name+(type?'<textarea name="'+key+'" placeholder="'+hint+'"></textarea>':'<input name="'+key+'" placeholder="'+hint+'">')+'</label>').join('')+'<div class="long foot"><button class="go" type="submit">导出记录 ↓</button><span id="saved" aria-live="polite"></span></div></form>');
 const form=$('draft');
 for(let [key] of fields)form.elements.namedItem(key).value=formText[key]||'';
 form.addEventListener('input',()=>{formText=Object.fromEntries(new FormData(form));$('saved').textContent=''});
 form.onsubmit=e=>{
  e.preventDefault();formText=Object.fromEntries(new FormData(form));
  const payload=Object.fromEntries(fields.map(([key,title])=>[title,formText[key]||'待确认']));
  const data=JSON.stringify(payload,null,2);
  const url=URL.createObjectURL(new Blob([data],{type:'application/json;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='手艺采集卡-'+new Date().toISOString().slice(0,10)+'.json';form.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
  $('saved').textContent='已请求保存到本机'
 }
}
$('newCard').onclick=draft;
document.addEventListener('click',e=>{
 const q=e.target.closest('[data-row],[data-filter],[data-play],[data-script]');
 if(!q||q.closest('#exhibit'))return;
 if(q.hasAttribute('data-play'))play(+q.dataset.play);
 else if(q.hasAttribute('data-row'))show(+q.dataset.row);
 else if(q.hasAttribute('data-filter'))filter(+q.dataset.filter);
 else if(q.hasAttribute('data-script'))script(+q.dataset.script)
})
})();