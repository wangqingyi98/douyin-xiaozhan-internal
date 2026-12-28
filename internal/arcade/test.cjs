'use strict';
// Offline model validation. Each game runs in its own Node process.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const games=require('./games.json');
const root=path.resolve(__dirname,'..');
for(const item of games){
 const cwd=path.join(root,item.id),names=['model','rules','withdrawal'];
 for(const name of names){
  const file=path.join(cwd,'tests',name+'.cjs');
  if(!fs.existsSync(file)&&name!=='model')continue;
  console.log('\n'+item.title+' · '+name);
  execFileSync(process.execPath,[file],{cwd,stdio:'inherit'})
 }
}
console.log('Passed offline model checks for all',games.length,'games');
