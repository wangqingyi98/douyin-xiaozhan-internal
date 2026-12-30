'use strict';
const {root,all,put,read}=require('../tools/arts-list.cjs');
const {parse}=require('node:path'),fs=require('node:fs'),rec=require('../craft/timelines.json'),notes=require('../craft/ideas/craft-games.json');
const tpl=read(__dirname+'/watch.html'),shell=read(root+'/shell/craft-stage.js')+'\n;\n'+read(__dirname+'/reel-engine.js');
for(const wide of [false,true]){
 const list=all.filter(g=>g.wide===wide),{W,H,dest,out}=list[0],base=dest+'/回放/';
 const entries=list.map(g=>({id:g.id,title:g.meta.title,n:g.n,topic:g.topic,note:notes[g.no-1].note}));
 const data={TITLE:wide?'案头工坊':'指尖工坊',COLOR:wide?'#1d4351':'#843c29',RATIO:W/H,W,H,MODE:wide?'wide':'tall',ENTRIES:JSON.stringify(entries).replaceAll('</','<\\/')};
 const html=tpl.replace(/@@([A-Z]+)@@/g,(m,k)=>data[k]);
 put(dest+'/看一局.html',html);
 put(base+'engine.js',shell);
 for(let f of ['face.ttf','ui.ttf'])put(base+f,fs.readFileSync(root+'/cache/replays/'+f));
 put(base+'OFL.txt',read(out+'/fonts/OFL.txt'));
 for(let g of list){
  const {id,folder,meta}=g,images={},track=rec.find(t=>t.id===id).track;
  for(let f of fs.readdirSync(folder+'/assets'))if(/\.(png|jpg|webp)$/.test(f)){
    const {name,ext}=parse(f);images[name]='data:image/'+(ext==='.jpg'?'jpeg':ext.slice(1))+';base64,'+fs.readFileSync(folder+'/assets/'+f).toString('base64')
  }
  const cfg=JSON.stringify({meta,images,track});
  put(base+id+'.js',';(function(){\n'+read(folder+'/game.js')+'\n;window.__reelLibrary['+JSON.stringify(id)+']=Object.assign('+cfg+',{create:createGame});\n})();')
 }
 console.log(data.TITLE,entries.length,'replays')
}