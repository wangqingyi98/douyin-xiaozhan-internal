'use strict';
const fs=require('node:fs'),path=require('node:path');
const {root,read,put,pick}=require('./arts-list.cjs');
const shell=n=>read(root+'/shell/'+n);
const src=(f,type)=>'data:'+type+';base64,'+fs.readFileSync(f).toString('base64');
const bank=Object.fromEntries(fs.readdirSync(root+'/sound').filter(x=>x.endsWith('.mp3')).map(n=>[path.parse(n).name,fs.readFileSync(root+'/sound/'+n).toString('base64')]));
const titles=['OFL-NotoSansSC.txt','OFL-ZCOOLKuaiLe.txt'];
const fonts=root+'/licenses/';
const license=titles.map((t,i)=>t+'\n'+read(fonts+(i?'pop':'sans')+'.txt')).join('\n');
const copy=(a,b)=>put(b,fs.readFileSync(a));
function build(g,offline){
 const {id,wide,folder,out,meta,local}=g;
 const c=root+'/cache/'+id,stage=shell('craft-stage.js'),game=read(folder+'/game.js');
 const assetFiles=(fs.existsSync(folder+'/assets')?fs.readdirSync(folder+'/assets'):[]).filter(n=>/\.(png|jpg|webp)$/.test(n));
 const pics={},localFiles={};
 for(const n of assetFiles){
  const k=path.parse(n).name,f=folder+'/assets/'+n;
  localFiles[k]=src(f,n.endsWith('.png')?'image/png':n.endsWith('.webp')?'image/webp':'image/jpeg');
  pics[k]=offline?localFiles[k]:'assets/'+n;
  if(!offline)copy(f,out+'/assets/'+n)
 }
 const settings={wide,meta,pics,clips:bank,space:'arts'};
 const config=JSON.stringify(settings);
 const body=shell('craft-web.js').replace('@@WEB@@',()=>offline?config:config+";\n if(location.protocol==='file:')Object.assign(pics,"+JSON.stringify(localFiles)+")");
 const parts={'engine.js':stage,'game.js':game,'main.js':body};
 let scripts='';
 if(offline){
  scripts='<script>\n'+Object.values(parts).join('\n;\n').replaceAll('</script','<\\/script')+'\n<\/script>\n<!--\n'+license.replaceAll('--','—')+'\n-->';
 }else{
  for(const [name,js] of Object.entries(parts)){put(out+'/'+name,js);scripts+='<script src="'+name+'"></script>\n'}
  for(const name of ['ui.ttf','face.ttf'])copy(c+'/'+name,out+'/fonts/'+name);
  put(out+'/fonts/OFL.txt',license)
 }
 const html=shell('web.html').replaceAll('@@INK@@',meta.colors[3]).replaceAll('@@TITLE@@',meta.title).replaceAll('@@HINT@@',meta.hint).replaceAll('@@TOP@@',meta.colors[0])
 .replace('@@UI@@',offline?src(c+'/ui.ttf','font/ttf'):'fonts/ui.ttf')
 .replace('@@FACE@@',offline?src(c+'/face.ttf','font/ttf'):'fonts/face.ttf').replace('@@SCRIPTS@@',()=>scripts);
 put(offline?local:out+'/index.html',html);
}
for(let g of pick()){
 if(!fs.existsSync(root+'/cache/'+g.id+'/ui.ttf')){console.log(g.id,'needs font');continue}
 build(g,true);build(g,false);
 console.log(g.id,(fs.statSync(g.local).size/1024).toFixed(0)+' KB')
}