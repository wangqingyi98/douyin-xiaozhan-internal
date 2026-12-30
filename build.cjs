'use strict';
const fs=require('node:fs'),path=require('node:path'),{root,outputs}=require('./tools/arts-list.cjs');
const {execFileSync}=require('node:child_process'),home=outputs+'/手艺体验馆';
function execute(file,args=[]){execFileSync(process.execPath,[path.resolve(root,file),...args],{cwd:root,stdio:'inherit',windowsHide:true})}
execute('test.cjs');
fs.cpSync(root+'/static',home,{recursive:true});
execute('tools/arts-web.cjs');execute('tools/atelier.cjs');execute('previews/watch.cjs');execute('tools/museum.cjs');
console.log('打开',home+'/index.html')