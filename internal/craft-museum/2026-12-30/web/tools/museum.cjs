const fs=require('node:fs'),{root,outputs,kit,read,put,pick}=require('./arts-list.cjs');
const art=root+'/craft/ideas/',out=outputs+'/手艺体验馆/';
const rec=JSON.parse(read(art+'records.json')),link=({source,url})=>'['+source+']('+url+')';
const img=f=>'data:image/jpeg;base64,'+fs.readFileSync(f).toString('base64');
function enrich(line){
 return line.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\[([^\]]+)\]\((https?:\/\/[^)"]+)\)/g,'<a target="_blank" rel="noreferrer" href="$2">$1 ↗</a>')
}
function book(part){
 let table=0,s='';
 function end(){if(table){s+='</table></div>';table=0}}
 part.split('\n').forEach((r,i)=>{
  const t=r.trim();
  if(t.startsWith('|')){
   if(/^\|[\-: |]+\|$/.test(t))return;
   if(!table)s+='<div class="scroll"><table>';
   let tag=table++?'td':'th';s+='<tr>'+t.slice(1,-1).split('|').map(x=>'<'+tag+'>'+enrich(x.trim())+'</'+tag+'>').join('')+'</tr>';
  }else{
   end();if(!t||t==='---')return;
   let heading=i===0||t.startsWith('#'),tag=heading?'h3':'p';
   s+='<'+tag+'>'+enrich(t.replace(/^#+\s*/,'').replace(/^- /,'· '))+'</'+tag+'>'
  }
 });end();return s
}
const sheets=read(out+'互动视频分镜.md').split(/^## /m).slice(1);if(sheets.length!==4)throw Error('分镜');
const games=pick([]).filter(g=>fs.existsSync(g.local)&&fs.existsSync(root+'/plates/'+g.id+'.jpg'));
const selected=wide=>games.filter(g=>g.wide===wide);
const lib=JSON.parse(read(art+'craft-games.json'));
function detail(g){
 const {note,shot,links}=lib[g.no-1];
 const refs=links.map(([source,url])=>'<a href="'+url.replaceAll('&','&amp;')+'" rel="noreferrer" target="_blank">'+source+' ↗</a>').join(' · ');
 return '<details><summary>看做法和出处</summary><div class="background"><p>'+note+'</p><b>镜头留在哪一刻</b><p>'+shot+'</p><div>'+refs+'</div></div></details>'
}
function catalogue(){
 const notes=games.map(g=>{
  const {note,shot,links}=lib[g.no-1],prefix=g.wide?'横屏手艺':'竖屏手艺';
  return '## '+g.n+'　['+g.meta.title+']('+prefix+'/试玩/'+g.id+'.html)\n\n**'+g.topic+'**　'+prefix+' · 36 关　[看一局]('+prefix+'/看一局.html?id='+g.id+')\n\n'+note+'\n\n**首个动作**　'+g.meta.hint+'。\n\n**六章**　'+g.meta.chapters.join('、')+'。\n\n**视频拍法**　'+shot+'\n\n**延伸阅读**　'+links.map(([title,url])=>'['+title+']('+url+')').join('　')+'\n'
 });
 const head='# 手艺游戏图录\n\n[打开手艺体验馆](index.html)　[竖屏工坊](竖屏手艺/index.html)　[横屏工坊](横屏手艺/index.html)\n\n收录 '+games.length+' 款手艺小游戏，每款 6 章，每章 6 关，共 '+games.length*36+' 关。另有独立的[《一窑青花》](一窑青花.html)，提供自由创作和 36 份委托。三个原理小样另列。\n\n同类材料合在同一款里练习，手上动作不同的分开做。例如扎染用线、蜡染走蜡，所以两款分开。木版年画、雕版和传拓共用印制主题，关卡保留上墨位置的差别。编号沿用选题顺序。\n\n地方手艺、古代技术、当代工艺体验和食艺都收录在内，名录级别以各地公示为准。画面是创作示意，关卡顺序、音色、温度和时长有简化，只用来理解原理。下方按游戏附参考资料，点击外部原文需要联网。\n\n';
 put(out+'手艺游戏图录.md',head+notes.join('\n'))
}
catalogue();

(async()=>{
 const poster=img(root+'/plates/kiln.jpg');
 const content={STYLE:read(art+'page.css'),POT:poster,RECORDS:JSON.stringify(rec),CARDS:JSON.stringify(Array.from({length:12},(_,i)=>img(art+'assets/card'+i+'.jpg'))),BOOK:JSON.stringify(sheets.map(book)),DEMOS:['bell','printcloth','movetype'].map(n=>read(art+n+'.js')).join('\n;\n')+'\n;\n',APP:read(art+'page.js'),TOUCH:selected(false).length,WIDE:selected(true).length};
 const page=read(art+'page.html').replace(/@@([A-Z]+)@@/g,(_,k)=>content[k]);
 if(page.includes('@@'))throw Error('placeholder');
 put(out+'index.html',page);
 const intro='# 手艺体验馆｜选题与留档手册\n\n[进入体验馆](index.html)　[看三条互动分镜](互动视频分镜.md)\n\n## 一窑青花\n\n亲手改变泥坯曲线，画纹样，再上釉、烧成。保留开窑前后的轮廓和笔迹，让玩家回看自己的判断。制瓷分工、热工过程与器形变化作了简化。\n\n[景德镇手工制瓷技艺](https://www.ihchina.cn/project_details/14270.html)　[故宫博物院 · 青花](https://www.dpm.org.cn/lemmas/239391.html)\n\n';
 put(out+'选题与留档手册.md',intro+rec.map(r=>'## '+r.name+'　'+r.place+'\n\n**'+r.question+'**\n\n'+r.root+' '+link(r)+'\n\n**设计方向（'+r.platform+'）**　'+r.play+'\n\n**镜头**　'+r.cut+'\n\n**留档**　'+r.note).join('\n\n')+'\n\n## 采集卡\n\n在体验馆末尾填写，导出为本地 JSON。每张卡记录一次判断。将原片、原声、时间码、手艺人的原话和改编意见一同整理，经本人回看确认后交一份副本。公开与改编须分别征求同意。原理小样和游戏都经过简化，图像为创作示意。\n');
 for(const wide of [true,false]){
  let gs=selected(wide);if(!gs.length)continue;
  const title=wide?'案头工坊':'指尖工坊',theme=wide?'#1d4351':'#843c29',cols=wide?3:4;
  const cards=[];
  for(const g of gs){
    const {meta:m,n,id,topic}=g;
    const url=img(root+'/plates/'+id+'.jpg');
    cards.push('<li data-txt="'+[m.title,m.hint,topic,...m.chapters].join(' ')+'"><a href="试玩/'+id+'.html"><figure><img alt="" width="'+(wide?800:560)+'" height="'+(wide?400:584)+'" src="'+url+'"><span>36 关</span></figure><small>'+n+'　/　'+topic+'</small><h2>'+m.title+' <i>↗</i></h2><p>'+m.hint+'</p></a><div class="actions"><a class="demo" aria-label="看一局 '+m.title+'" href="看一局.html?id='+id+'">▷ 看一局</a>'+detail(g)+'</div></li>');
  }
  const more=fs.existsSync(out+'手艺游戏图录.md')?'<a href="../手艺游戏图录.md" download>下载图录 ↓</a>':'';
  const album=read(art+'album.html').replace('@@IMAGE@@',gs[0].id).replace('@@CLIP@@',()=>(fs.existsSync(out+title+'-预览.mp4')?'<a class="clip" href="../'+title+'-预览.mp4">▷ 看 6 款游戏短片　'+(wide?'24.5':'26')+' 秒</a>':'')).replace('@@SLIDES@@',()=>JSON.stringify(gs.map(g=>({id:g.id,title:g.meta.title}))));
  const page='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' · 手艺体验馆</title><style>:root{color:#2d231b;background:#faf5e9;--ink:'+theme+';--cols:'+cols+';font:15px/1.55 "Microsoft YaHei",system-ui,sans-serif;--serif:"Songti SC",SimSun,serif}*{box-sizing:border-box}body{margin:0 auto;padding:0 5vw 40px;max-width:1440px}a{color:inherit;text-decoration:none}nav,header,footer{display:flex;align-items:center;justify-content:space-between;gap:15px}nav{padding:24px 0;font-weight:600;border-bottom:1px solid #ac94674f}nav a:hover,footer a:hover{text-decoration:underline}header{align-items:end;padding:36px 0 27px}h1,h2,p,figure{margin:0}h1,h2{font-family:var(--serif);color:var(--ink)}h1{font-size:clamp(42px,5vw,78px);line-height:1.1;margin:10px 0 15px}h2{font-size:clamp(20px,2vw,30px);line-height:1.3;margin:5px 0}i{font:400 18px sans-serif;opacity:.6}p{color:#695848}input{width:min(290px,27vw);padding:13px 17px;font:inherit;background:#fffaf0;color:#362a1d;border:1px solid #af9776;border-radius:5px}small{font-weight:600;letter-spacing:.06em;color:#925239}ul{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:34px 22px;list-style:none;padding:0}li>a{display:block}.actions{margin-top:10px;display:flex;gap:2px 14px;align-items:baseline;flex-wrap:wrap}.demo,.clip{display:inline-block;color:var(--ink);font-weight:650;font-size:14px;padding-block:6px}.clip{padding-block:8px 0}.demo:hover,.clip:hover{text-decoration:underline;text-underline-offset:4px}details{font-size:14px;line-height:1.8;color:#5b4b3b}summary{cursor:pointer;color:var(--ink);font-size:13px;min-height:32px}summary:focus-visible{outline:2px solid var(--ink)}.background{padding:14px 0 0;border-top:1px solid #ab875842}.background p{font-size:14px}.background b{display:block;color:var(--ink);margin-top:10px}.background div{margin-top:9px}.background a{color:#8b3d24;text-decoration:underline;text-underline-offset:4px}li{min-width:0}figure{position:relative;overflow:hidden;background:#473128;border-radius:6px;margin-bottom:16px}span{position:absolute;top:12px;right:12px;font-size:13px;color:white;background:#2d1e14cc;padding:4px 10px;border:1px solid #fff3da66;border-radius:5px}img{display:block;width:100%;height:auto;transition:transform .3s}a:hover img{transform:scale(1.04)}footer{font-size:14px;color:#695848;border-top:1px solid #ac94674f;margin-top:35px;padding:24px 0;flex-wrap:wrap}a:focus-visible,input:focus-visible{outline:3px solid var(--ink);outline-offset:4px}#empty{padding:50px 0}@media(max-width:950px){ul{grid-template-columns:repeat('+(wide?2:3)+',minmax(0,1fr))}}@media(max-width:710px){nav{font-size:14px}header{display:block;padding:24px 0 10px}input{width:100%;margin-top:20px;font-size:16px}ul{grid-template-columns:repeat('+(wide?1:2)+',minmax(0,1fr));gap:26px 12px}h2{font-size:20px}small,span{font-size:11px}span{top:6px;right:6px}figure{margin-bottom:9px}p{font-size:13px}}@media(prefers-reduced-motion:reduce){img{transition:none}a:hover img{transform:none}}</style><nav><a href="../index.html">← 手艺体验馆</a><a href="../'+(wide?'竖屏手艺':'横屏手艺')+'/index.html">'+(wide?'指尖工坊 · 竖屏':'案头工坊 · 横屏')+' ↗</a></nav><header><div><small>'+(wide?'横屏':'竖屏')+'　/　'+gs.length+' 款 · '+gs.length*36+' 关</small><h1>'+title+'</h1><p>'+(wide?'横过手机或在电脑上打开。':'轻点一件作品，开始动手。')+'左上角选关，过关后可保存留影。进度留在当前浏览器。</p>'+album+'</div><input type="search" aria-label="搜索手艺或玩法" placeholder="搜索手艺或玩法"></header><ul>'+cards.join('')+'</ul><p id="empty" hidden>没找到这门手艺，换个词试试。</p><footer><p>手艺与食艺的互动改编，工序有所简化。打开原始资料需要联网。</p>'+more+'</footer><script>const query=document.querySelector("input");function find(){let total=0;for(const li of document.querySelectorAll("li")){li.hidden=!li.dataset.txt.includes(query.value.trim());if(!li.hidden)total++}document.getElementById("empty").hidden=total>0}query.oninput=find;window.addEventListener("pageshow",find)</script></html>';
  put(gs[0].dest+'/index.html',page)
 }
 console.log('工坊',games.length,'视频分镜',sheets.length-1,'选题册',rec.length)
})();