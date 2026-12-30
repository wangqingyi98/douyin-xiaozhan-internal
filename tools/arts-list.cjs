const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),outputs=path.resolve(root,'build');
const kit=path.resolve(root,'node_modules');
const read=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const put=(f,s)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s)};
const all=require('../craft/groups.json').map(g=>{
 const {id,group,no,wide}=g,folder=path.join(root,'games',id),dest=path.join(outputs,'手艺体验馆',wide?'横屏手艺':'竖屏手艺');
 const out=path.join(dest,'工程',id),local=path.join(dest,'试玩',id+'.html'),n=String(no).padStart(2,'0');
 const ready=['meta.json','game.js','test.cjs'].every(f=>fs.existsSync(path.join(folder,f)));
 const meta=ready?JSON.parse(read(folder+'/meta.json')):null;
 return {...g,n,pref:'c'+n,ready,folder,out,dest,local,meta,W:wide?960:420,H:wide?540:760};
});
const pick=(args=process.argv.slice(2))=>all.filter(g=>g.ready&&(!args.length||args.some(a=>[g.wide?'toy':'dy',g.pref,g.group,g.id].includes(a))));
module.exports={all,pick,root,outputs,kit,read,put}