'use strict';
// Usage from an extracted source archive: node arcade/build.cjs
// Optional args: directory containing 12 project folders, target directory.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const data=require('./games.json');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),dest=path.resolve(process.argv[3]||path.join(root,'play'));
const read=(s,enc='utf8')=>fs.readFileSync(path.join(__dirname,s),enc);
const build=process.argv.includes('--build')||!process.argv[2];
const html=read('index.tpl.html'),css=read('shelf.css').replace('__FONT__',()=>read('assets/display.woff2','base64')),js=read('shelf.js');
new Function(js);
fs.mkdirSync(dest,{recursive:true});
const games=data.map((game,i)=>{
 const dir=path.join(root,game.id);
 if(build)execFileSync(process.execPath,[path.join(dir,'build.cjs')],{cwd:dir,stdio:'inherit'});
 const source=fs.readFileSync(path.join(dir,'dist','index.html'),'utf8');
 assert(source.length>65536&&!source.includes('src="http'),game.id);
 const out=path.join(dest,game.file);
 if(!fs.existsSync(out)||fs.readFileSync(out,'utf8')!==source)fs.writeFileSync(out,source);
 return source;
});
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const json=x=>JSON.stringify(x).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
for(const single of [false,true]){
 const cards=data.map((g,i)=>{
  const title=g.title.replace('，','，<span>')+(g.title.includes('，')?'</span>':'');
  const ref=single?'#'+g.id:'./'+g.file;
  const shot='data:image/webp;base64,'+read('covers/'+g.id+'.webp','base64');
  return '<article class="game" style="--tint:'+g.tint+';--bar:'+g.bar+';--y:'+g.y+'%">'+
  '<a href="'+ref+'" aria-label="打开《'+g.title+'》"><span class="cover"><img src="'+shot+'" alt="" decoding="async" draggable="false"><span class="label">36 关</span></span>'+
  '<h2 class="title">'+title+'</h2><div class="details"><span>'+g.tag+'</span><b>'+icon('go')+'</b></div></a>'+
  '<button type="button" class="save" aria-label="收藏《'+g.title+'》" aria-pressed="false">'+icon('heart')+'</button></article>'
 }).join('\n');
 const pack=single?games.map((raw,i)=>'<script type="application/json" id="doc-'+i+'">'+json(raw)+'</script>').join('\n'):'';
 const props={CARDS:cards,PACK:pack,META:json(data),CSS:css,JS:js,OFL:read('assets/OFL.txt'),FOOTER:single?'进度保存在当前浏览器中，换设备或移动文件后可能无法读取。':'点封面进入游戏，用浏览器返回这里。请将这些文件放在一起。'};
 const doc=html.replace(/__([A-Z]+)__/g,(_,k)=>{assert(props[k]!==undefined,k);return props[k]});
 const target=path.join(dest,single?'十二款小游戏随身版.html':'十二款小游戏试玩.html');
 fs.writeFileSync(target,doc);console.log(path.basename(target),Buffer.byteLength(doc),'bytes')
}
