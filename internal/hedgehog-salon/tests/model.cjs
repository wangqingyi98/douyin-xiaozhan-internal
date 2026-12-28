'use strict';
const assert=require('node:assert/strict');
require('../src/clients.js');require('../src/physics.js');
const {clients,slots}=SalonClients,{create}=SalonGame;
assert.equal(new Set(clients.map(l=>l.name)).size,36);
function rest(g,t,fps=60){for(let i=0;i<t*fps;i++)g.tick(1/fps)}
function drag(g,q,hz=60,n=0){
 const {ax:x,ay:y,goal:v}=q;
 const dx=v*59+n,dy=v?0:-50;
 assert(g.press(x,y));assert.equal(g.s.hand.q,q);
 const N=Math.ceil(.28*hz);
 for(let i=1;i<=N;i++){g.move(x+dx*i/N,y+dy*i/N);g.tick(1/hz)}
 g.release();rest(g,.12,hz)
}
function seal(g){
 assert(g.tool('spray'));assert(g.press(-134,-106));
 g.move(132,-102);g.release();assert(g.tool('iron'))
}
let count=0,clips=0,spray=0;
for(const hz of [20,30,60,90])for(const L of clients){
 const g=create(),s=g.reset(L.id);
 assert(!s.shootable);assert(!g.shoot());assert.equal(g.result(),null);rest(g,2,hz);assert.equal(s.elapsed,0);
 const dir=hz%3===0?1:-1;
 const list=dir===1?s.locks:[...s.locks].reverse();
 for(const q of list)if(q.goal!==q.rest){
  drag(g,q,hz,dir*3);
  assert(SalonGame.correct(q),'Order '+L.id+' curl '+q.id);
  if(L.gust&&q.id%3===2){seal(g);spray++}
 }
 if(L.gust){seal(g);assert.equal(s.damp,0)}
 for(let i=0;i<3;i++)if(L.pins[i]>=0){
  const slot=slots[i];g.tool('clip',L.pins[i]);g.press(0,220,true);g.move(slot.x,slot.y);g.release();
  assert.equal(s.pins[i],L.pins[i]);clips++
 }
 assert(s.shootable,'Level '+L.id);assert(g.shoot());rest(g,.7,hz);
 const rec=g.result();assert.equal(s.phase,'win');assert(rec.stars===3&&rec.score>=92);
 assert.equal(rec.bends.length,s.locks.length);assert.deepEqual(rec.pins,L.pins);count++
}
{
 const g=create(),s=g.reset(19),a=s.locks[0],b=s.locks[2];
 drag(g,a);g.tool('spray');g.press(a.ax,a.ay);g.release();assert(a.set);
 g.tool('iron');drag(g,b);rest(g,11);
 assert.equal(s.sneezes,1);assert(SalonGame.correct(a));assert(!SalonGame.correct(b));
 assert(Math.abs(b.a)<.2);assert(!g.shoot());
 g.reset(1);const q=s.locks[0];
 g.press(q.ax,q.ay);g.release();assert.equal(s.turns,0);
 g.press(q.ax,q.ay);g.move(q.ax-40,q.ay);g.release(true);assert.equal(q.rest,0);
 g.reset(25);const t=s.L.tray.find(n=>!s.L.pins.includes(n));g.tool('clip',t);g.press(-102,-61);g.release();
 assert.equal(s.pinLeft,1);assert(s.mistakes>0)
}
console.log('PASS',count,'full appointments,',clips,'accessories,',spray,'mid-cut mist passes, sneeze, protection, cancellation and incorrect clip.');
