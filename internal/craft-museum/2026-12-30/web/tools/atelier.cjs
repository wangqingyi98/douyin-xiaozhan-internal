const {root,outputs,put,read}=require('./arts-list.cjs'),fs=require('node:fs');
const art=root+'/craft/atelier',out=outputs+'/手艺体验馆/';
const files={images:{},sounds:{}};
const data=f=>fs.readFileSync(f).toString('base64');
const typed=(f,t)=>'data:'+t+';base64,'+data(f);
for(const file of fs.readdirSync(art+'/assets'))files.images[file.split('.')[0]]=typed(art+'/assets/'+file,file.endsWith('png')?'image/png':'image/jpeg');
for(const fx of ['tap','slide','drop','stamp','bell','hiss','good','win','tick'])files.sounds[fx]=data(root+'/sound/'+fx+'.mp3');
const css=read(art+'/style.css').replace('@@FONT@@',()=>typed(root+'/cache/atelier/ui.ttf','font/ttf'));
const html=read(art+'/template.html').replace('@@STYLE@@',()=>css).replace('@@BUNDLE@@',()=>JSON.stringify(files)).replace('@@LATHE@@',()=>read(art+'/lathe.js')).replace('@@APP@@',()=>read(art+'/app.js'))+'\n<!--\n'+read(root+'/licenses/sans.txt').replaceAll('--','—')+'\n-->';
if(html.includes('@@'))throw Error('template');
put(out+'一窑青花.html',html);
console.log('atelier output',html.length)
