'use strict';
const assert=require('node:assert/strict');
require('../src/orders.js');require('../src/service.js');
const drag=require('./pilot.cjs');
const {orders}=NoodleOrders,{create}=NoodleGame;
function hold(game,d,hz=60){
 const [x,y]=d.a,[u,v]=d.b,n=Math.max(3,Math.round(hz*.21));
 game.press(x,y,d.tag==='lid'?'lid':'');
 for(let i=1;i<=n;i++){
  game.move(x+(u-x)*i/n,y+(v-y)*i/n);game.tick(1/hz)
 }
 game.release()
}
function rest(game,t,hz=60){for(let i=0;i<t*hz;i++)game.tick(1/hz)}
let runs=0,blocked=0,counters={},worst=100;
assert.equal(new Set(orders.map(L=>L.name)).size,36);
for(const [hz,defend] of [[20,false],[30,true],[60,true],[90,false]]){
 for(const order of orders){
  const g=create(),s=g.reset(order.id);
  rest(g,1.5,hz);assert.equal(s.timer,s.L.seconds);
  for(let k=0;k<1000&&['play','ready'].includes(s.phase);k++){
   const a=drag(s,defend);
   if(a){
    counters[a.tag]=(counters[a.tag]||0)+1;hold(g,a,hz);rest(g,.19,hz)
   }else rest(g,.071,hz);
   assert(s.food.every(f=>Number.isFinite(f.x+f.y+f.vx+f.vy)));
   assert.equal(s.left,s.food.filter(f=>f.target&&!['fly','dish'].includes(f.mode)).length)
  }
  rest(g,.88,hz);
  assert.equal(s.phase,'win',s.level+' @ '+hz+' Hz, '+s.left+' missed');
  assert.equal(s.next,order.drops.length);assert.equal(s.left,0);
  assert(s.stars>0);assert.equal(s.mistakes,0);assert(s.cleared>0);
  if(!defend)assert.equal(s.blocked,0);
  if(defend&&s.next)assert(s.blocked>0,'no blocks '+s.level);
  blocked+=s.blocked;worst=Math.min(worst,s.timer);runs++
 }
}
{
 const g=create(),s=g.reset(1),x=s.food[0];
 g.press(x.x,x.y);g.release();assert.equal(s.cleared,0);
 g.press(x.x,x.y);g.move(175,0);g.release(true);assert.equal(s.cleared,0);
 rest(g,s.L.seconds+2);assert.equal(s.phase,'lose');
 g.reset(19);const keep=s.food.find(f=>f.type==='o');
 hold(g,{a:[keep.x,keep.y],b:[-192,0]});assert.equal(s.mistakes,1);assert.equal(s.cleared,0);
 g.reset(25);const wrong=s.food.find(f=>f.type==='h');
 hold(g,{a:[wrong.x,wrong.y],b:[-192,0]});assert.equal(s.mistakes,1);
 g.reset(34);hold(g,{a:[0,240],b:[0,160],tag:'lid'});
 assert(s.lid.alpha>.7);assert.equal(g.press(0,200,'lid'),false);
 g.reset(36);assert.equal(s.mistakes,0);assert.equal(g.press(NaN,0),false)
}
console.log('PASS',runs,'complete timed routes,',blocked,'blocked pours,',counters,'minimum time left',worst.toFixed(2));
console.log('PASS no tap-to-clear, cancelled grab, expiry, protected ingredient, wrong direction, plate cooldown and reset.');
