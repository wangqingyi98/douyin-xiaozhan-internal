// Offline unit tests of the actual ceramic simulation. Renderer, platform and UI are not emulated.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const home=path.resolve(__dirname,'../blue-kiln');
const {createKiln}=require(home+'/scenes/core.js'),{makeLathe}=require(home+'/scenes/lathe.js');
async function test(){
 const paint=createCanvas(1024,512),pen=paint.getContext('2d'),lathe=makeLathe({gl:null},paint);
 const art={};for(let id of ['fish','lotus','plum','lake'])art[id]=await loadImage(home+'/detail/assets/'+id+'.png');
 const book={free:true,signature:'',mute:false,p:{best:Array(36).fill(0),level:1},shelf:[]};
 let changes=0;
 const scene={book,save:()=>changes++,invalidate(){},buzz(){}};
 const g=createKiln(scene,lathe,pen,art,{fx(){},stop(){}});
 const {act,pointer,step}=g,s=()=>g.s;
 const results=[];
 function aim(v,k=0){const f=v*84,i=Math.floor(f),r=s().radii[i]+(s().radii[Math.min(84,i+1)]-s().radii[i])*(f-i);
 return [210+k*r,559-(1-v)*s().h*.987914+Math.sqrt(1-k*k)*r*.155]}
 function drag(x,y,dx,dy,ticks=12){
  pointer('down',x,y,7);
  for(let i=1;i<=ticks;i++){step(.0166);pointer('move',x+dx*i/ticks,y+dy*i/ticks,7)}
  pointer('up',x+dx,y+dy,7)
 }
 function tap(v,x=0){const p=aim(v,x);pointer('down',...p,7);pointer('up',...p,7)}
 function glaze(){
  assert.equal(s().stage,2);drag(210,248,0,-19);assert.equal(s().glaze,0);
  drag(210,559,0,-s().h-1,26);assert.equal(s().glaze,1);act('next');assert.equal(s().stage,3)
 }
 function kiln(dt){
  for(let j=0;j<16/dt&&!s().cooling;j++){
   if(s().flame<.49&&!s().pressed)g.fire(true);
   if(s().flame>.675&&s().pressed)g.fire(false);
   step(dt)
  }
  assert.ok(s().cooling);act('next');assert.equal(s().stage,3);
  for(let j=0;j<1.66/dt;j++)step(dt);
  act('next');assert.equal(s().stage,4);assert.equal(s().quality,3);
 }
 for(const o of g.orders){
  act('order',o.id);assert.equal(g.order.id,o.id);
  act('next');assert.equal(s().stage,0);
  let n=0;
  for(;n<5&&!g.bodyOK();n++){
   const v=o.band/84,delta=o.target-s().radii[o.band];
   const [x,y]=aim(v,.772);
   drag(x,y,delta*1.42,0,7)
  }
  assert.ok(g.bodyOK(),o.title+' shape');act('next');assert.equal(s().stage,1);
  act('next');assert.equal(s().stage,1);
  if(o.motif===4){const p=aim(.50,-.4);drag(...p,32,16)}
  else if(o.motif===5){act('brush',0);tap(.64,-.41);assert.equal(g.reqOk(),false);act('brush',1);tap(.45,.41)}
  else tap(o.zone);
  assert.ok(g.reqOk(),o.title+' pattern');act('bands');act('undo');assert.ok(g.reqOk());
  act('next');glaze();kiln([1/60,1/30,1/20][o.id%3]);
  act('sign','青花');act('collect');assert.equal(book.shelf[0].title,o.title);assert.equal(book.p.best[o.id],3);
  const item=s().id;act('again');const resumed=s().id;assert.equal(g.order.id,(o.id+1)%36);
  act('photo',0);assert.equal(s().id,item);assert.equal(s().stage,4);assert.equal(s().signature,'青花');assert.ok(s().marks.length);
  act('return');assert.equal(s().id,resumed);assert.equal(s().stage,0);
  results.push({title:o.title,gestures:n,stars:book.p.best[o.id],restored:true})
 }
 assert.equal(book.shelf.length,12);assert.equal(book.p.best.filter(x=>x===3).length,36);
 act('free');assert.equal(g.order,null);act('form',4);
 const original=s().radii.slice(),[x,y]=aim(.44,.84);
 pointer('down',x,y,4);pointer('move',x+19,y,4);g.stop();assert.deepEqual(s().radii,original);
 act('next');act('brush',4);drag(...aim(.5,-.39),67,5);act('undo');assert.equal(s().marks.length,0);
 act('brush',0);tap(.64);act('bands');act('next');glaze();g.fire(true);step(.02);g.stop();assert.equal(s().pressed,false);kiln(1/30);
 act('sign','一窑青花');act('collect');assert.equal(book.shelf[0].signature,'一窑青花');
 const prior=JSON.parse(fs.readFileSync(path.join(__dirname,'36-commissions.json'),'utf8'));
 assert.deepEqual(results,prior.results);
 assert.ok(Buffer.byteLength(JSON.stringify(book))<400000);
 console.log('36 orders and free play, 3-star, undo, restore and pointer cancel verified. Saves',changes);
}
test().catch(e=>{console.error(e);process.exitCode=1})