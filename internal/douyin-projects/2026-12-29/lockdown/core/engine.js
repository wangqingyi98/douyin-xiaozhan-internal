/* Pure, serializable half-court simulation. Rendering never advances the dice. */
const Sim = (() => {
  const clamp = (x,a,b)=>Math.max(a,Math.min(x,b));
  const rules = [3,5,7,11,13,21];
  const names = ['速度','力量','投射','弹跳','防守'];
  const rival = [7,8,5,7,6];
  const peak = [8,9,7,8,8];
  const styles = ['变向突破','后撤跳投','背身强打'];
  const defenses = ['堵突破','贴外线','顶背打'];
  const thresholds = [0,35,110,225,380,590,865,1200,1650,2200];
  const ranks = ['板凳新秀','轮换球员','首发球员','街区主力','单挑高手','球场核心','城市之星','单挑王者','王牌球星','球场传奇'];
  const lev = xp=>thresholds.filter(n=>n<=xp).length;
  const bank = xp=>10 + Math.min(4,lev(xp)-1);
  const expReward = m=>Math.round((27 + (m.rule===21?11:m.rule)*5.0)*(m.winner===0?1.36:1));
  const sum = a=>a.reduce((n,i)=>n+i,0);
  const step = (a,i,n=1)=>a.map((v,k)=>k===i?v+n:v);
  const preset = [
    {title:'三分射手', desc:'外线开火', order:[2,2,0,2,2,4,0,2,2,4,0,3,1,4]},
    {title:'暴扣猛将', desc:'强攻篮筐', order:[1,3,0,3,1,3,0,3,1,3,1,4,0,3]},
    {title:'防守尖兵', desc:'锁死对位', order:[4,0,4,3,4,1,4,0,4,4,1,3,0,1]}
  ];
  function fill(stats,remaining,mode=-1){
    const res=stats.slice();
    let order=mode<0?[4,0,1,2,3,2,0,4,3,1,4,0,2,3]:preset[mode].order;
    for(const k of order){
      if(!remaining)break;
      if(res[k]<10){res[k]++;remaining--}
    }
    while(remaining>0&&Math.min(...res)<10){res[res.indexOf(Math.min(...res))]++;remaining--}
    return res;
  }
  const role = s=>s[3]>=8&&s[1]>=7?'暴扣猛将':s[2]>=8?'三分射手':s[4]>=8?'防守尖兵':s[0]>=8?'闪电后卫':s[1]>=8?'低位霸王':s[3]>=8?'弹跳达人':'全能锋卫';
  function random(m){
    let x=m.seed|0;
    x^=x<<13; x^=x>>>17; x^=x<<5;
    m.seed=x>>>0;
    return m.seed/4294967296;
  }
  function weighted(m,weights) {
    let r=random(m)*sum(weights);
    for(let i=0;i<weights.length;i++){r-=weights[i];if(r<0)return i}
    return weights.length-1;
  }
  function create(rule,stats,seed,keep=false,hard=false){
    seed=seed>>>0 || 139218133;
    return {rule,seed,origin:seed,keep,hard,stats:[stats.slice(),(hard?peak:rival).slice()],base:stats.slice(),score:[0,0],off:1,turn:0,
      points:0,picks:[],series:0,recent:[[],[]],defRecent:[[],[]],last:null,player:[0,1].map(()=>({
        tries:0,hits:0,triples:0,blocks:0,steals:0,dunks:0,stops:0,maxRun:0,types:[0,0,0],conceded:[0,0,0]})),
      winner:-1,deck:null,history:[]};
  }
  function ability(a,attack){
    const [v,p,s,j,d]=a;
    return attack?[.51*v+.22*p+.27*j,.88*s+.12*v,.6*p+.22*j+.18*s]
                 :[.51*d+.32*v+.17*j,.60*d+.24*j+.16*v,.56*p+.26*d+.18*j];
  }
  const counter=[[-.185,.128,.035],[.115,-.188,.128],[-.018,.134,-.187]];
  function probability(m,move,guard,who=m.off){
    const a=m.stats[who], d=m.stats[1-who];
    let diff=ability(a,true)[move]-ability(d,false)[move];
    const base=[.576,m.rule===21?.398:.503,.574][move];
    const repetition=m.recent[who].slice(-2).filter(t=>t===move).length;
    const read=repetition===2?.058:repetition*.012;
    const effect=counter[move][guard];
    const elite=move===0&&a[0]>=8?.028:move===1&&a[2]>=8?.026:move===2&&a[1]>=8?.026:0;
    const lockdown=guard===move&&d[4]>=8?.033:0;
    const shot=clamp(base + .062*diff + effect - read + elite - lockdown,.115,.93);
    return {shot,diff,effect,read,elite,lockdown};
  }
  const freq=(a,v)=>a.slice(-4).filter(n=>n===v).length;
  const keys=[0,1,2];
  function choices(m) {
    if(m.deck||m.winner!==-1||m.points)return m.deck;
    const offense = m.off===0;
    // Both sides react to prior choices. Opponent commits before any user input.
    const bias=offense ? keys.map(i=>1+.85*freq(m.recent[0],i)+.33*Math.max(0,ability(m.stats[0],true)[i]-5)) :
      keys.map(i=>[1.6,.94,1.5][i]*Math.exp(2.15*(.51-probability(m,i,0).read-.15*freq(m.defRecent[0],i)-.037*freq(m.recent[1],i)) + (m.rule===21&&i===1?.22:0)));
    const bot=weighted(m,bias);
    const chance=offense?.73:.67 + .017*(m.stats[0][4]-4);
    const hint = random(m)<chance ? bot:(bot+1+(random(m)<.5?0:1))%3;
    const weights=keys.map(i=>i===hint?chance:(1-chance)/2);
    const value=keys.map(i=>sum(keys.map(k=>{
      const {shot}=offense?probability(m,i,k):probability(m,k,i);
      let worth=m.rule===21&&((offense?i:k)===1)?1.5:1;
      if(m.rule===21&&21-m.score[m.off]<=2)worth=1;
      return (offense?shot*worth:1-shot*worth)*weights[k];
    })));
    const best=value.indexOf(Math.max(...value));
    const auto=weighted(m,value.map(v=>Math.exp((v-value[best])*10)));
    m.deck={bot,hint,auto,best,side:random(m)<.5?-1:1};
    return m.deck;
  }
  function resolve(m,input) {
    if(m.points||m.winner!==-1||!keys.includes(input))throw new Error('当前回合不能出手');
    const deck=choices(m);
    const off=m.off,def=1-off,move=off===0?input:deck.bot,guard=off===1?input:deck.bot;
    const a=m.stats[off], d=m.stats[def];
    const {shot,diff,effect,read,elite,lockdown}=probability(m,move,guard);
    const made=random(m)<shot;
    const stopped=move===guard;
    const f=random(m), strength=ability(a,true)[move];
    let kind=move===0?'layup':move===1?'jumper':'fade';
    if(move!==1 && random(m)<clamp(.27+.079*(a[3]-6)+.049*(a[1]-6)+(move===0?.08:-.06)+effect*.65+(a[3]>=8?.11:0),.06,.88))kind='dunk';
    if(move===2&&kind==='fade'&&random(m)<.48)kind='hook';
    const three=move===1 && (m.rule===21||random(m)<.52);
    const block=clamp(.18+(stopped?.13:0)+.04*(d[3]-6)+.019*(d[4]-6)-(move===1?.05:0)+(d[3]>=8?.07:0),.035,.62);
    const steal=clamp(.122+(stopped?.067:0)+.025*(d[4]-6)+.014*(d[0]-a[0])+(move===1?-.056:.02),.025,.34);
    const result=made?'make':f<steal?'steal':f<steal+block?'block':'miss';
    const score=made?(m.rule===21?(three?3:2):1):0;
    const ps=m.player[off], opp=m.player[def], before=m.score.slice();
    if(result!=='steal')ps.tries++;
    if(result==='steal')opp.steals++;
    if(result==='block')opp.blocks++;
    if(made){
      ps.hits++; ps.types[move]++;opp.conceded[move]++;
      if(three)ps.triples++;
      if(kind==='dunk')ps.dunks++;
      ps.hot=(ps.hot||0)+1; m.series=ps.hot; ps.maxRun=Math.max(m.series,ps.maxRun);
      m.score[off]+=score;
      if(m.score[off]>=m.rule)m.winner=off;
    }else{ps.hot=0;opp.stops++;m.series=0}
    if(!made||!m.keep)m.off=def;
    m.turn++;
    m.recent[off]=[...m.recent[off],move].slice(-5);
    m.defRecent[def]=[...m.defRecent[def],guard].slice(-5);
    const event = {turn:m.turn,off,def,move,guard,kind,three,result,score,side:deck.side,seed:Math.floor(random(m)*1e8),
      before,after:m.score.slice(),run:m.series,shot,diff,effect,read,strength,elite,lockdown,stats:m.stats.map(a=>a.slice()),finish:m.winner!==-1};
    m.last=event;
    m.history.push(event);
    if(m.history.length>80)m.history.shift();
    m.deck=null;
    if(m.winner===-1 && m.turn%4===0 && m.picks.length<3) m.points=1;
    return event;
  }
  function recommend(m){
    const count=m.player[0].conceded;
    let weight= [1+.3*count[0],1+.49*count[2],1+.17*m.player[0].stops,1+.18*count[0],1+.38*count[1]+.24*count[0]];
    m.recent[0].forEach(v=>weight[[0,2,1][v]]+=.19);
    weight=weight.map((w,i)=>m.stats[0][i]>=10?-1:w+(m.stats[0][i]===7?.4:0));
    return weight.indexOf(Math.max(...weight));
  }
  function train(m,k){
    if(!m.points||!Number.isInteger(k)||k<0||k>4||m.stats[0][k]>=10)return false;
    m.stats[0][k]++;m.picks.push(k);m.points=0;
    return true;
  }
  const rulestr=r=>r===21?'抢 21 分':'抢 '+r+' 球';
  const attackName=e=>e.move===1?(e.three?'后撤三分':'急停中投'):e.move===0?'变向突破':'背身单打';
  function headline(e){
    if(e.result==='steal')return '闪电抢断';
    if(e.result==='block')return e.kind==='dunk'?'拒绝隔扣':e.move===0?'追身大帽':'正面封盖';
    if(e.result==='miss')return e.move===e.guard?'干扰成功':'弹框而出';
    return e.kind==='dunk'?(e.move===0?'单手暴扣':'转身暴扣'):e.kind==='layup'?'拉杆上篮':e.kind==='hook'?'转身勾手':e.kind==='fade'?'后仰跳投':e.three?'三分命中':'急停中投';
  }
  const highlights=m=>m.history.slice().sort((a,b)=>quality(b)-quality(a))[0];
  function quality(e){
    const mine= (e.score?e.off:e.def)===0;
    return (mine?6:0)+(e.finish?1.75:0)+(e.result==='block'?4:e.result==='steal'?2:e.score?(e.kind==='dunk'?5:e.three?3:2):0)+e.turn*.003;
  }
  return {rules,names,rival,peak,styles,defenses,lev,bank,expReward,preset,fill,role,create,choices,probability,resolve,recommend,train,thresholds,ranks,rulestr,headline,attackName,highlights,sum,step};
})();

export {Sim};
