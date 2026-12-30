// Silent, independent replay. Public pointer gestures only. No progress writes.
function recordScreen(env,meta,makeGame,track){
 const {ctx:c,W,H}=env;
 let game,won=0,judge='',time=0,at=0,elapsed=0,marks=new Map(),lastInput=0,begin=-1,duration=0,finishedAt=-1;
 for(let e of track){if(typeof e==='number')duration+=e;else{lastInput=duration;if(begin<0)begin=duration}}
 const clock0=Math.max(0,begin),length=Math.max(duration,lastInput+.96)-clock0;
 const stage=createStage({...env,save(){},touch(){},stop(){},sfx(){},note(){},buzz(){},book:{p:{level:1,best:Array(36).fill(0)},mute:true}},meta,api=>{
  game=makeGame({...api,finish(stars,summary){if(finishedAt<0){won=stars;judge=summary;finishedAt=time}}});
  return {reset:n=>game.reset(n),step:dt=>{},input(){},draw:()=>game.draw()}
 });
 function reset(){game.reset(1);time=0;at=0;marks.clear();won=0;finishedAt=-1;judge='';elapsed=0}
 function feed(e){
   let [type,x,y,k=1]=e;
   game.input(type,x,y,k);
   if(type==='cancel'){marks.delete(k);return}
   if(type==='down')marks.set(k,{x,y,born:time,up:-1});
   let dot=marks.get(k);if(dot){dot.x=x;dot.y=y;if(type==='up')dot.up=time}
 }
 function advance(t){
  if(t<time-.045)reset();
  while(at<track.length){
   let e=track[at];
   if(typeof e==='number'){
    if(time+e>t+.000001)break;
    if(finishedAt<0||time-finishedAt<.925)game.step(e);
    time+=e
   }else{if(time>t+.000001)break;feed(e)}
   at++
  }
  if(at===track.length)while(t-time>.0001&&time<duration+1.4){
   const dt=Math.min(1/60,t-time);if(finishedAt<0||time-finishedAt<.925)game.step(dt);time+=dt
  }
 }
 function draw(p){
  const v=Math.min(1,Math.max(0,p));
  const t=clock0+length*v;
  if(v<elapsed-.01)reset();
  elapsed=v;advance(t);
  c.save();stage.draw(0);
  for(let m of marks.values()){
   let age=time-m.born,gone=m.up===-1?0:Math.min(1,Math.max(0,time-m.up)/.21);
   let r=(W>500?14:11)*(1+.48*gone+.29*Math.exp(-age*16));
   if(gone>.999||age<-.002)continue;
   c.save();c.globalAlpha=(1-gone)*.92;
   c.beginPath();c.arc(m.x,m.y,r,0,Math.PI*2);c.lineWidth=4.4;c.strokeStyle='#44281084';c.stroke();
   c.strokeStyle='#fff0b5';c.lineWidth=2.3;c.fillStyle='#ffefab39';c.fill();c.stroke();
   c.beginPath();c.arc(m.x,m.y,2,0,Math.PI*2);c.fillStyle='#fffde7';c.fill();c.restore()
  }
  c.restore();return {won,judge,time,at}
 }
 return {draw,length,reset,meta,check:()=>({won,judge,time,at,finishedAt,length})}
}