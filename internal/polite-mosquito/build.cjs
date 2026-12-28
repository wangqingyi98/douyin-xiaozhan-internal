'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const inline=(file,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path.join(__dirname,'assets',file)).toString('base64');
const pictures=['bed','garden','loft'].map(name=>inline(name+'.webp','image/webp'));
const css=read('src/style.css').replace('__FONT__',()=>inline('display.woff2','font/woff2'));
const scripts=['levels','game','sound','ink','mosquito','hazards','paint','start'].map(f=>read('src/'+f+'.js')).join('\n').replace('/*SCENES*/',()=>JSON.stringify(pictures));
new Function(scripts);
const html=read('src/frame.html').replace('/*CSS*/',()=>css).replace('/*SCRIPTS*/',()=>scripts)
 .replace('<!-- LICENSE -->',()=>'<!--\n'+read('assets/OFL.txt').replaceAll('--','—')+'\n-->');
fs.mkdirSync(path.join(__dirname,'dist'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'dist/index.html'),html);
console.log('Offline dist/index.html',Buffer.byteLength(html),'bytes',crypto.createHash('sha256').update(html).digest('hex'));
