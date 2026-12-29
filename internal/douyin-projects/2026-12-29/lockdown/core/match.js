// State transitions ported from src/app.js. All shot decisions and scoring
// remain in the same Sim module as the offline edition.
import {Sim} from './engine.js';
import {Play} from './play.js';
import {HINTS} from './copy.js';
function freshSeed(){return Math.floor(Math.random()*4294967295)>>>0||3456789}
const clone=o=>JSON.parse(JSON.stringify(o));
export function startMatch(app,resume=false){
 const {session:s,user:u,sfx}=app;
 if(!resume){
   s.points=Sim.fill(s.points,Sim.bank(u.xp)+20-Sim.sum(s.points));
   u.last=s.points.slice();app.save('last');
 }
 const m=resume?clone(u.resume):Sim.create(u.rule,s.points,freshSeed(),u.keep,u.hard);
 if(resume){s.points=m.base.slice();u.rule=m.rule;u.keep=m.keep;u.hard=m.hard}
 const game=s.game={m,clock:0,age:0,phaseBounce:.42,wipe:-1,call:'',hint:'',options:[],phase:'',seq:null,marked:false};
 s.page='match';
 if(m.winner!==-1){finish(app);return}
 sfx.play('start');sfx.ambience(true);
 const queued=m.queued;delete m.queued;
 waitTurn(app);
 if(queued&&game.phase==='decide'){
   game.phaseBounce=queued.phase??.42;game.clock=queued.clock??0;
   pick(app,queued.k,true);
 }
}
export function stockMatch(app){
 const {user:u,session:s}=app,g=s.game;
 if(!g||g.phase==='replay'||g.phase==='done')return;
 if(g.phase==='live'&&!g.marked)u.resume={...g.pre,queued:{k:g.choice,phase:g.phaseBounce,clock:g.origin}};
 else u.resume=clone(g.m);
 app.save('resume');
}
function waitTurn(app){
 const {user:u,session:s,sfx}=app,g=s.game,m=g.m;
 if(m.winner!==-1){finish(app);return}
 const bonus=!!m.points,d=bonus?null:Sim.choices(m);
 if(bonus)m.bonusSide=m.last?-m.last.side:1;
 if(d&&m.bonusSide){d.side=m.bonusSide;delete m.bonusSide}
 g.phase=bonus?'upgrade':'decide';g.seq=null;g.age=0;g.marked=false;g.pre=null;
 g.choice=-1;g.total=bonus?4.25:m.turn===0?3.85:m.turn===1?2.92:2.17;
 if(bonus){
    g.call='临场 +1';g.hint='选一项能力，强化到本场结束';
    g.options=Sim.names;g.hot=Sim.recommend(m);sfx.play('level');
 }else{
    const matchPoint=m.score[m.off]+(m.rule===21?3:1)>=m.rule;
    g.call=m.off?'你来防':'你来攻';
    g.hint=(matchPoint?'赛点 · ':'')+HINTS[m.off][d.hint];
    g.options=m.off?Sim.defenses:['变向突破',m.rule===21?'后撤三分':'急停跳投','背身强打'];
    g.hot=d.best;
 }
 stockMatch(app);
}
export function pick(app,k,byAI=false){
 const g=app.session.game,m=g.m,sfx=app.sfx;
 if(app.session.page!=='match')return;
 if(g.phase==='upgrade'){
    if(!Sim.train(m,k))return;
    sfx.play('add',m.stats[0][k]-2);waitTurn(app);
    g.hint=Sim.names[k]+' +1　'+g.hint;
    return;
 }
 if(g.phase!=='decide'||![0,1,2].includes(k))return;
 g.wipe=-1;g.pre=clone(m);g.origin=g.clock;
 const event=Sim.resolve(m,k);
 event.readout={hint:g.pre.deck.hint,clock:g.clock,phase:g.phaseBounce};g.choice=k;
 if(!byAI)sfx.play('choose');
 g.seq=Play.plan(event,g.phaseBounce);
 g.phase='live';g.age=0;g.cue=0;g.marked=false;
 g.call=event.off?'防守中':'进攻中';
 g.hint=Sim.attackName(event)+' vs '+Sim.defenses[event.guard]+' · '+Math.round(event.shot*100)+'% 命中';
 stockMatch(app);
}
function impact(app,e){
 const g=app.session.game,m=g.m;
 if(g.phase!=='replay')stockMatch(app);
 const good=(e.score?e.off:e.def)===0;
 const next=e.finish?'比赛结束':m.off?'对手进攻':'你的球权';
 g.call=good?(e.score?'进球！':'防住了！'):(e.score?'丢球了':'没打进');
 const reason=e.read>.05?'同一招被识破':e.move===e.guard?'防守判断正确':e.effect>.1?'进攻找到空当':e.diff>=1?'进攻能力占优':e.diff<=-1?'防守能力占优':'一对一对抗';
 g.hint=reason+' · '+next;
 if(g.phase==='live'&&good&&(e.kind==='dunk'||e.result==='block'||e.finish))app.vibrate();
}
export function advance(app,dt){
 const {user:u,session:s,sfx}=app,g=s.game;
 if(!g||!['match','replay'].includes(s.page))return false;
 const m=g.m;g.clock+=dt;
 if(g.phase==='decide'||g.phase==='upgrade'){
   const rate=u.speed===1?1:u.speed===2?1.58:2.12,old=g.phaseBounce;
   g.phaseBounce=(old+dt*1.94*Math.min(rate,1.4))%1;
   if(old>g.phaseBounce)sfx.play('bounce');
   if(u.auto)g.age+=dt*rate;
   if(u.auto&&g.age>=g.total)pick(app,g.phase==='upgrade'?Sim.recommend(m):m.deck.auto,true);
 }else if(g.seq){
   const seq=g.seq,e=seq.e,replay=g.phase==='replay';
   let rate=replay?(g.age>=seq.hit-.29&&g.age<seq.hit+.21?.39:.91):u.speed;
   if(!replay&&u.speed===1&&(seq.dunk||seq.block)&&Math.abs(g.age-seq.hit)<.122)rate*=.66;
   g.age=Math.min(seq.end,g.age+dt*rate);
   while(g.cue<seq.cues.length&&g.age>=seq.cues[g.cue][0]){
     const fx=seq.cues[g.cue++][1];sfx.play(fx,e.off===0);
   }
   if(!g.marked&&g.age>=seq.mark){g.marked=true;impact(app,e)}
   if(!replay&&!e.finish&&seq.end-g.age<.125*rate)g.wipe=g.clock+(seq.end-g.age)/rate;
   if(g.age>=seq.end){
     if(replay){endReplay(app);return false}
     if(m.winner!==-1){finish(app);return false}
     g.wipe=g.clock;waitTurn(app);
   }
 }
 return true;
}
export function replay(app){
 const {session:s,sfx}=app,g=s.game,e=Sim.highlights(g.m);
 if(!e)return;
 s.page='replay';g.phase='replay';g.age=0;g.cue=0;g.marked=false;g.clock=0;g.wipe=-1;
 g.seq=Play.plan(e);g.call='慢动作';g.hint='第 '+e.turn+' 回合　'+Sim.attackName(e)+' vs '+Sim.defenses[e.guard];
 sfx.ambience(true);
}
export function endReplay(app){
 const s=app.session;s.game.phase='done';s.page='report';app.sfx.ambience(false);
}
export function finish(app){
 const {session:s,user:u,sfx}=app,g=s.game,m=g.m;
 if(g.phase==='done')return;
 g.phase='done';s.page='report';sfx.ambience(false);
 const won=m.winner===0,baseLevel=Sim.lev(u.xp),gain=Sim.expReward(m)+(m.hard&&won?18:0);
 u.xp+=gain;u.games++;u.wins+=won?1:0;u.streak=won?u.streak+1:0;u.record=Math.max(u.record,u.streak);
 u.history.push({rule:m.rule,a:m.score[0],b:m.score[1],hard:m.hard});u.history=u.history.slice(-12);
 u.resume=null;app.save('resume');
 const newLv=Sim.lev(u.xp),bonus=Sim.bank(u.xp)-Sim.bank(u.xp-gain);
 const [a,b]=m.player,top=a.conceded.indexOf(Math.max(...a.conceded));
 const advice=won?(a.stops?'你防住了 '+a.stops+' 球。':'进攻火力全开。')+(m.hard?'换一套加点，再冲连胜。':'点对手头像，挑战巅峰难度。'):
 '对手靠'+['突破','跳投','背打'][top]+'打进 '+a.conceded[top]+' 球。'+['多加速度和防守，优先封住突破路线。','试试贴外线，用防守和弹跳干扰出手。','提高力量，顶住背打，逼他离开篮下。'][top];
 g.report={won,gain,newLv,baseLevel,bonus,advice,highlight:Sim.highlights(m)};
 sfx.play(won?'win':'lose');
}
