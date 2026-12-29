import {Sim} from './engine.js';
import {createCloudProgress} from '../cloud-progress.js';
const flags=['auto','keep','hard','sound'], counts=['xp','games','wins','streak','record'];
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const validStats=x=>Array.isArray(x)&&x.length===5&&x.every(n=>integer(n)&&n>=4&&n<=10);
const validRecord=x=>x&&integer(x.a)&&integer(x.b)&&Sim.rules.includes(x.rule)&&typeof x.hard==='boolean';
const pair=(x,check)=>Array.isArray(x)&&x.length===2&&x.every(check);
const timeline=x=>x&&[0,1].includes(x.off)&&[0,1,2].includes(x.move)&&[0,1,2].includes(x.guard)&&
  ['make','miss','steal','block'].includes(x.result)&&pair(x.stats,validStats)&&pair(x.before,integer)&&pair(x.after,integer);
function validMatch(m){
 if(!m)return m===null;
 const stats=p=>p&&['tries','hits','blocks','steals','maxRun','dunks','stops','triples'].every(key=>integer(p[key]))&&
   ['types','conceded'].every(key=>p[key]?.length===3&&p[key].every(integer));
 const legs=x=>Array.isArray(x)&&x.every(i=>[0,1,2].includes(i));
 return Sim.rules.includes(m.rule)&&validStats(m.base)&&integer(m.seed)&&integer(m.turn)&&
    [-1,0,1].includes(m.winner)&&[0,1].includes(m.off)&&[0,1].includes(m.points)&&
    pair(m.score,integer)&&pair(m.stats,validStats)&&pair(m.recent,legs)&&pair(m.defRecent,legs)&&pair(m.player,stats)&&
    Array.isArray(m.picks)&&m.picks.length<4&&m.picks.every(x=>integer(x)&&x<5)&&Array.isArray(m.history)&&
    m.history.length<=80&&m.history.every(timeline)&&(!m.last||timeline(m.last))&&
    (!m.deck||['auto','bot','best','hint'].every(t=>[0,1,2].includes(m.deck[t])))&&
    (!m.queued||[0,1,2].includes(m.queued.k));
}
function isProfile(p){
 return p&&p.version===1&&Sim.rules.includes(p.rule)&&flags.every(k=>typeof p[k]==='boolean')&&counts.every(k=>integer(p[k]))&&
   [1,2,3].includes(p.speed)&&p.wins<=p.games&&Array.isArray(p.history)&&p.history.length<=12&&p.history.every(validRecord)&&
   (p.last===null||validStats(p.last)&&Sim.sum(p.last)<=Sim.bank(p.xp)+20)&&validMatch(p.resume);
}
export function profile(redraw){
 const user={version:1,rule:5,keep:false,hard:false,auto:true,sound:true,speed:1,xp:0,games:0,wins:0,streak:0,record:0,history:[],last:null,resume:null};
 const touched=new Set();
 const progress=createCloudProgress(()=>user,p=>{
   if(!isProfile(p))throw new Error('存档版本或数据异常，保留原记录');
   for(const k of ['rule','speed',...flags,'resume','last'])if(!touched.has(k))user[k]=p[k];
   if(user.games===user.wins)user.streak+=p.streak;
   user.record=Math.max(p.record,user.record,user.streak);
   user.games+=p.games;user.wins+=p.wins;user.xp+=p.xp;
   user.history=p.history.concat(user.history).slice(-12);
   redraw();
 });
 return {user,load:progress.start,save(...props){for(const p of props)touched.add(p);progress.changed();}};
}
