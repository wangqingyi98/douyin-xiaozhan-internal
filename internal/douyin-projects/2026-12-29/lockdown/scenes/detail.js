import {loadPicture} from '../core/ui.js';
import {Sim} from '../core/engine.js';
import {showHome,homeAction} from '../core/home.js';
import {base,prep,remaining,setup} from '../core/setup.js';
import {startMatch,stockMatch,pick,advance,replay,endReplay,finish} from '../core/match.js';
import {live,court} from '../core/live.js';
import {report,help,records,intermission} from '../core/report.js';

let sky,drawCourt;
export async function prepareScene(){
 if(!sky)sky=await loadPicture('detail/assets/sky.png');
 if(!drawCourt)drawCourt=court(sky);
}
export function createScene(app){
 const {session:s,user:u,sfx}=app;
 function enter(){
   if(u.resume&&u.resume.winner>=0){startMatch(app,true);return}
   if(u.resume){s.page='resume';s.game=null}
   else prep(app);
 }
 function save(){
   if(s.game&&['match','pause','quit'].includes(s.page))stockMatch(app);
 }
 function mount(){
   if(app.fromFeed&&['help','records'].includes(s.page))s.page=s.previous||'home';
   if(app.fromFeed&&s.page==='home')enter();
   app.fromFeed=false;
   sfx.ambience(s.page==='match'||s.page==='replay');
 }
 function render(g){
   switch(s.page){
     case 'home':showHome(app,g,false);break;
     case 'setup':setup(app,g);break;
     case 'help':help(app,g);break;
     case 'records':records(app,g);break;
     case 'resume':case 'pause':case 'quit':intermission(app,g);break;
     case 'report':report(app,g);break;
     case 'match':case 'replay':live(app,g,drawCourt);break;
   }
 }
 function restore(){
   if(s.page==='setup'){
     if(u.resume){enter();return}
     if(!s.selected)s.points=u.last?.slice()||base();
   }
 }
 function action(id,n){
   if(homeAction(app,id,n))return;
   if(id==='pick'){pick(app,n);return}
   if(id==='plus'||id==='minus'){
     const inc=id==='plus'?1:-1,v=s.points[n]+inc;
     if(v<4||v>10||(inc===1&&remaining(app)<1))return;
     s.selected=true;s.points[n]=v;
     sfx.play('add',v-2);return;
   }
   if(id==='start'||id==='again'||id==='load'){
     startMatch(app,id==='load');return;
   }
   if(id==='replay'){replay(app);return}
   if(id==='stopclip'){endReplay(app);return}
   sfx.play('tick');
   switch(id){
     case 'join':enter();break;
     case 'home':s.page='home';s.game=null;sfx.ambience(false);break;
     case 'records':case 'help':s.previous=s.page;s.page=id;break;
     case 'back':s.page=s.previous||'home';break;
     case 'difficulty':u.hard=!u.hard;app.save('hard');break;
     case 'preset':s.points=Sim.fill(base(),Sim.bank(u.xp),n);s.selected=true;sfx.play('choose');break;
     case 'reset':s.points=base();s.selected=true;break;
     case 'control':
       u.auto=!u.auto;app.save('auto');
       if(s.page==='match'&&!s.game.seq)s.game.age=0;
       break;
     case 'speed':u.speed=u.speed%3+1;app.save('speed');break;
     case 'redo':prep(app);break;
     case 'pause':
       if(s.game.marked&&s.game.m.winner!==-1){finish(app);break}
       save();s.page='pause';sfx.ambience(false);break;
     case 'continue':s.page='match';sfx.ambience(true);break;
     case 'resume':s.page='resume';break;
     case 'quit':s.page='quit';break;
     case 'abandon':
       u.resume=null;app.save('resume');s.page='home';s.game=null;sfx.ambience(false);break;
   }
 }
 return {
   mount,render,restore,action,
   update(dt){return advance(app,dt)},
   sleep:save,
   unmount(){save();sfx.ambience(false);sfx.show(false);sfx.show(true)}
 };
}
