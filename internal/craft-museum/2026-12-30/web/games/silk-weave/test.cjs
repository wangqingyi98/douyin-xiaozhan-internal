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
 reset(n);for(let i=0;i<50&&!result;i++){
  const m=s(),p=m.current;
  if(m.phase==='beat'){drag(210,p.y-34,210,p.y+24,.33);continue}
  if(m.selected!==p.pick)tap(90+p.pick*120,617);
  if(!m.count){input('down',p.start,p.y);input('cancel',p.goal,p.y);assert(!s().held)}
  drag(p.start,p.y,p.goal,p.y,.35);assert.equal(s().count,m.count+1)
 }win(n);assert.equal(result.stars,3);reset(n);tap(90+(s().current.pick+1)%3*120,617);assert.equal(s().miss,1)
}done()