const fs=require('node:fs'),assert=require('node:assert/strict');
const create=new Function(fs.readFileSync(__dirname+'/game.js','utf8')+'\nreturn createGame')();
let result,walk,frames=0;
const game=create({ctx:{},W:420,H:760,images:{},sfx(){},buzz(){},finish(stars,summary){assert(!result,'twice');result={stars,summary}}});
const s=()=>game.inspect(),reset=n=>{result=null;game.reset(n);game.step(0)};
const tick=(t=1/60,rate=60)=>{let q=Math.max(1,Math.ceil(t*rate));for(let j=0;j<q;j++){game.step(t/q);frames++}};
const input=(type,x,y,k=1)=>game.input(type,x,y,k);
const tap=(x,y,t=.075)=>{input('down',x,y);tick(t);input('up',x,y);tick(.07)};
const drag=(x,y,u,v,t=.42,r=60)=>{input('down',x,y);let m=Math.ceil(t*r);for(let i=1;i<=m;i++){input('move',x+(u-x)*i/m,y+(v-y)*i/m);tick(t/m,r)}input('up',u,v)};
let passed=0,stars=0;
const win=n=>{assert(result&&result.stars>0,'level '+n+' '+JSON.stringify({result,s:s()}).slice(0,850));passed++;stars+=result.stars;tick(1.03);};
const done=()=>console.log(require('./meta.json').id,passed,'won,',stars,'stars,',frames,'frames');
for(let n=1;n<=36;n++){
 reset(n);input('down',...s().start);input('cancel',...s().start);assert(!s().held);
 for(let j=0;j<s().count;j++){let p=s();drag(...p.start,...p.goal,.3);assert.equal(s().idx,j+1)}
 assert.equal(s().task,1);drag(260,371,162,371,.45);win(n);assert.equal(result.stars,3);reset(n);drag(...s().start,325,592,.32);assert(s().failed===1&&s().idx===0)
}done()