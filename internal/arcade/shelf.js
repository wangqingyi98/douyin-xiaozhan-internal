(function(){
'use strict';
const $=id=>document.getElementById(id),room=$('room'),shelf=$('shelf'),stage=$('stage');
const data=JSON.parse($('catalog').textContent),app=!!$('doc-0');
const cards=Array.from(document.querySelectorAll('.game')),links=cards.map(x=>x.querySelector('a'));
const types=[...$('types').children],stash='twelve-arcade.v1',defaultTitle=document.title;
let frame=null,active=-1,filter=0,lastPos=0,lastControl=null,stats=[];
function read(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
const saved=read(stash)||{};
const likes=new Set(Array.isArray(saved.likes)?saved.likes.filter(n=>Number.isInteger(n)&&cards[n]):[]);
let last=Number.isInteger(saved.last)&&cards[saved.last]?saved.last:-1;
const save=()=>{try{localStorage.setItem(stash,JSON.stringify({likes:[...likes],last}))}catch{$('offline').textContent='临时记录'}};
function score(i){
 const q=read(data[i].storage);
 let at=1,count=0,stars=0;
 if(q){
  at=Math.min(36,Math.max(1,Number(q.level||q.current||q.resume)||1));
  const items=Array.isArray(q.best)?q.best:Array.isArray(q.records)?q.records:[];
  for(let j=0;j<Math.min(36,items.length);j++){
   const row=items[j],value=Number(typeof row==='object'?row?.stars:row);
   if(value>0&&value<=3){count++;stars+=Math.floor(value)}
  }
 }
 return {at,count,stars}
}
function refresh(){
 let count=0,total=0,shown=0;
 stats=cards.map((card,i)=>{
  const {title,group}=data[i],info=score(i),liked=likes.has(i);
  const b=card.querySelector('button'),label=card.querySelector('.label');
  count+=info.count;total+=info.stars;
  b.setAttribute('aria-pressed',String(liked));b.setAttribute('aria-label',(liked?'取消收藏':'收藏')+'《'+title+'》');
  label.textContent=info.count===36?'已通关':info.count?'已过 '+info.count+'/36':'36 关';
  label.toggleAttribute('data-gold',info.count===36);
  card.hidden=!(filter===0||filter===group||filter===5&&liked);
  if(!card.hidden)shown++;
  if(i===active)$('stats').textContent=info.count?'已过 '+info.count+'/36':'共 36 关';
  return info
 });
 $('tally').textContent=count?'已过 '+count+'/432 关':'共 432 关';
 $('sum').hidden=!total;$('sum').innerHTML='<svg aria-hidden="true"><use href="#star"/></svg>'+total;
 $('favs').setAttribute('aria-pressed',String(filter===5));
 $('favs').querySelector('b').textContent=likes.size;
 $('favs').setAttribute('aria-label','查看收藏，共 '+likes.size+' 款');
 $('empty').hidden=shown>0;
 $('draw').disabled=!shown;
 types.forEach((b,i)=>b.setAttribute('aria-pressed',String(filter===i)));
 $('resume').hidden=last===-1||filter!==0;
 if(last!==-1){
  const r=stats[last];
  $('resume').querySelector('span').textContent=data[last].title+(r.count===36?' · 已通关':app?' · 第 '+r.at+' 关':'');
 }
}
function select(n){filter=n;refresh()}
function show(){
 if(!app){refresh();return}
 const i=data.findIndex(g=>g.id===location.hash.slice(1));
 if(active===i){refresh();return}
 if(frame){frame.remove();frame=null}
 active=i;
 if(i<0){
  stage.hidden=true;document.body.classList.remove('playing');shelf.hidden=false;
  document.title=defaultTitle;refresh();
  scrollTo(0,lastPos);
  if(lastControl?.offsetWidth)lastControl.focus({preventScroll:true});
  else if(last>=0&&links[last].offsetWidth)links[last].focus({preventScroll:true});
  return
 }
 lastPos=scrollY;last=i;save();const game=data[i];
 document.body.style.setProperty('--bar-bg',game.bar);document.body.style.setProperty('--tone',game.pale);
 $('current').textContent=game.title;document.title=game.title+' · 这次轮到你了';
 shelf.hidden=true;stage.hidden=false;document.body.classList.add('playing');$('wait').hidden=false;
 refresh();
 const f=document.createElement('iframe');f.title=game.title;frame=f;
 f.addEventListener('load',()=>{
  if(f!==frame)return;
  $('wait').hidden=true;
  try{f.contentWindow.focus()}catch{}
 });
 f.srcdoc=JSON.parse($('doc-'+i).textContent);room.appendChild(f)
}
function go(i,sender){
 if(!links[i])return;
 lastControl=sender;last=i;save();
 if(!app){location.assign(links[i].href);return}
 try{history.pushState({selection:true},'',links[i].hash);show()}catch{location.hash=links[i].hash}
}
links.forEach((a,i)=>{
 a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  e.preventDefault();go(i,a)
 });
 const button=cards[i].querySelector('.save');
 button.addEventListener('click',()=>{
  const remove=likes.has(i);if(remove)likes.delete(i);else likes.add(i);
  save();refresh();
  $('announcement').textContent=(remove?'已取消收藏':'已收藏')+data[i].title;
  if(cards[i].hidden)$('favs').focus({preventScroll:true})
 })
});
$('resume').onclick=()=>go(last,$('resume'));
$('draw').onclick=()=>{
 let a=cards.map((c,i)=>c.hidden?-1:i).filter(i=>i>=0);
 if(a.length>1)a=a.filter(i=>i!==last);
 if(a.length)go(a[Math.floor(Math.random()*a.length)],$('draw'))
};
types.forEach((b,i)=>b.onclick=()=>select(i));
$('favs').onclick=()=>select(filter===5?0:5);
$('empty').querySelector('button').onclick=()=>{select(0);types[0].focus({preventScroll:true})};
$('home').onclick=()=>{
 if(history.state?.selection){history.back();return}
 try{history.replaceState(null,'',location.href.split('#')[0]);show()}catch{location.hash=''}
};
window.addEventListener('popstate',show);
window.addEventListener('hashchange',show);
window.addEventListener('storage',e=>{if(e.key===stash)return;if(active>=0&&data[active].storage!==e.key)return;refresh()});
window.addEventListener('pageshow',show);
show()
})();
