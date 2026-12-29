// Files rendered from the offline edition's original Web Audio graph, 44.1 kHz.
export function makeAudio(user){
 const pool=[];
 let air=null,field=false,visible=false;
 function sound(name,loop=false){
   const audio=dy.createInnerAudioContext();
   audio.loop=loop;audio.autoplay=false;audio.volume=1;audio.obeyMuteSwitch=true;
   audio.onError(e=>console.warn('[court audio]',name,e.errMsg||e.errCode));
   audio.src=(name==='tick'||name==='choose'?'assets/':'detail/assets/audio/')+name+'.mp3';
   return audio;
 }
 function play(act,n=0){
   if(!user.sound||!visible)return;
   let key=act;
   if(act==='add')key+=Math.min(10,Math.max(0,n));
   if(act==='cheer'&&n)key+='1';
   if(['bounce','shoe','swish'].includes(act))key+=['','1','2'][Math.floor(Math.random()*3)];
   const i=pool.findIndex(p=>p.key===key);
   let channel;
   if(i>=0){channel=pool.splice(i,1)[0];channel.audio.stop()}
   else{
     if(pool.length>=7){const stale=pool.shift();stale.audio.stop();stale.audio.destroy()}
     channel={key,audio:sound(key)};
   }
   pool.push(channel);channel.audio.play();
 }
 function sync(){
   if(!visible||!user.sound)for(const c of pool)c.audio.stop();
   if(user.sound&&visible&&field){
     if(!air)air=sound('crowd',true);
     air.play();
   }else if(air)air.pause();
 }
 function ambience(on){if(field!==on){field=on;sync()}}
 function show(on){visible=on;sync()}
 function toggle(){user.sound=!user.sound;sync();play('tick')}
 return {play,show,toggle,ambience,sync};
}
