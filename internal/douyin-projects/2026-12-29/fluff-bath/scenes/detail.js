// Source fragments are marked and imported from the offline game by tools/station.py.
import { inkFill, assets, board, surface, readPng, friends, prime, releaseOld, poster, CoatWash, STEPS, restPose, portrait, face, sprig, imagePlate,
  sin, cos, PI, TAU, abs, exp, max, min, lim, sat, lerp, sqrt, round, floor, hypot, smooth, rng,
  shade, linear, disk, aura, form, bend, arc, rect, glint, heart, paw, label, fade, drop, leaf,
  logo, journalIcon, cap, bubble, scenery, waterLine, drawEffects } from '../bath.js';
// Detail uses the printed takes from tools/bake_audio.py. Two pressure levels
// per tool, four splash variations and one pet/reveal pair per visitor.
class BathAudio {
  constructor() {
    this.stage = 'mud';
    this.stages = ['mud', 'soap', 'rinse', 'dry'];
    this.enabled = true;
    this.sleeping = true;
    this.blocked = false;
    this.hooked = false;
    this.timer = null;
    this.bank = Object.create(null);
    this.when = Object.create(null);
    this.faults = Object.create(null);
    this.beds = [];
    this.variant = {bubble:0, plop:1};
    this.begin = () => { this.blocked = true; this.stopAll(); };
    this.end = () => { this.blocked = false; };
  }
  unlock() {
    if (!this.enabled || typeof dy.createInnerAudioContext !== 'function') return false;
    this.sleeping = false;
    if (!this.hooked && typeof dy.onAudioInterruptionBegin === 'function' &&
        typeof dy.onAudioInterruptionEnd === 'function') {
      dy.onAudioInterruptionBegin(this.begin);
      dy.onAudioInterruptionEnd(this.end);
      this.hooked = true;
    }
    return !this.blocked;
  }
  setEnabled(value) {
    this.enabled = !!value;
    if (!this.enabled) this.stopAll();
    else this.unlock();
  }
  setStage(stage) {
    if (this.stage !== stage) this.release();
    this.stage = stage;
  }
  trouble(key, error) {
    const t = performance.now();
    if (!(this.faults[key] > t)) console.warn('毛球澡堂音效未能播放', key, error);
    this.faults[key] = t + 3000;
  }
  retire(key) {
    const item = this.bank[key];
    if (!item) return;
    delete this.bank[key];
    try { item.audio.destroy(); }
    catch (error) { this.trouble(key, error); }
  }
  get(key, loop, t) {
    if (this.faults[key] > t) return null;
    let item = this.bank[key];
    if (item) return item;
    // Keep only recent clips. Browsing the whole album must not allocate a
    // decoder for every visitor, nor evict an active wash loop.
    const keys = Object.keys(this.bank);
    if (keys.length >= 9) {
      let oldest = null;
      for (const k of keys) {
        const other = this.bank[k];
        if (other.loop && other.playing) continue;
        if (!oldest || other.played < oldest.played) oldest = other;
      }
      if (oldest) this.retire(oldest.key);
    }
    try {
      const audio = dy.createInnerAudioContext();
      item = {key, audio, loop, playing:false, played:t, volume:-1};
      this.bank[key] = item;
      audio.onError(error => {
        if (this.bank[key] !== item) return;
        this.trouble(key, error);
        this.retire(key);
      });
      if (!loop) audio.onEnded(() => { item.playing = false; });
      audio.loop = loop;
      audio.src = (key==='plop1'||key==='duck'?'assets/fb_':'detail/assets/fb_') + key + '.mp3';
      return this.bank[key] || null;
    } catch (error) {
      this.trouble(key, error);
      this.retire(key);
      return null;
    }
  }
  play(key, volume, loop, t) {
    const item = this.get(key, loop, t);
    if (!item) return null;
    try {
      if (item.playing) item.audio.stop();
      item.played = t;
      item.audio.volume = item.volume = volume;
      item.playing = true;
      item.audio.play();
      return item;
    } catch (error) {
      this.trouble(key, error);
      this.retire(key);
      return null;
    }
  }
  stop(item) {
    if (!item || !item.playing || this.bank[item.key] !== item) return;
    item.playing = false;
    try { item.audio.stop(); }
    catch (error) { this.trouble(item.key, error); this.retire(item.key); }
  }
  release() {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    for (const item of this.beds) this.stop(item);
    this.beds.length = 0;
  }
  stopAll() {
    this.release();
    for (const key of Object.keys(this.bank)) this.stop(this.bank[key]);
    this.when = Object.create(null);
  }
  suspend() {
    this.sleeping = true;
    this.stopAll();
    for (const key of Object.keys(this.bank)) this.retire(key);
    if (this.hooked && typeof dy.offAudioInterruptionBegin === 'function' &&
        typeof dy.offAudioInterruptionEnd === 'function') {
      dy.offAudioInterruptionBegin(this.begin);
      dy.offAudioInterruptionEnd(this.end);
      this.hooked = false;
      this.blocked = false;
    }
  }
  guard() {
    // Only one pending check per stroke, including when the finger stops.
    this.timer = setTimeout(() => {
      this.timer = null;
      if (performance.now() - this.lastFlow > 220) this.release();
      else if (this.beds.length) this.guard();
    }, 245);
  }
  flow(active, speed, _x, progress) {
    if (!active || !this.enabled || this.sleeping || this.blocked || this.stages.indexOf(this.stage) < 0) {
      if (this.beds.length) this.release();
      return;
    }
    const t = this.lastFlow = performance.now();
    const s = Math.sqrt(Math.min(1, Math.max(0, speed || 0)));
    const wet = this.stage === 'soap', air = this.stage === 'dry';
    const target = Math.min(1, .93 * s + .07 * (progress || 0));
    if (!this.beds.length) {
      this.pressure = target;
      this.updated = t;
      this.guard();
    } else if (t - this.updated < 28) return;
    this.pressure += (target - this.pressure) * Math.min(1, (t - this.updated) / (air ? 98 : 64));
    this.updated = t;
    const level = wet ? .18 + .79 * s : air ? .704 + .27 * s : .69 + .26 * s;
    for (let i = 0; i < 2; i++) {
      const volume = level * Math.sqrt(i === 1 ? this.pressure : 1 - this.pressure);
      const key = this.stage + i, item = this.beds[i];
      if (!item || this.bank[key] !== item || !item.playing) {
        this.beds[i] = this.play(key, volume, true, t);
      } else if (Math.abs(item.volume - volume) > .018) {
        try { item.audio.volume = item.volume = volume; }
        catch (error) { this.trouble(key, error); this.retire(key); }
      }
    }
  }
  event(name, value = 0) {
    if (this.sleeping || this.blocked || !this.enabled) return;
    const t = performance.now(), k = Math.min(1, Math.max(0, value || 0));
    const gaps = {tap:56, switch:56, tick:76, plop:90, bubble:52, duck:360,
      step:245, puff:740, pet:455, collect:581, start:390};
    if (!gaps[name] || t - (this.when[name] ?? -1000) < gaps[name]) return;
    this.when[name] = t;
    let key = name, volume = 1;
    if (name === 'plop' || name === 'bubble') {
      const j = (this.variant[name] + (Math.random() < .36 ? 3 : 1)) % 4;
      this.variant[name] = j;
      key += j;
      volume = .48 + .52 * k;
    } else if (name === 'puff' || name === 'pet') {
      key += Math.min(29, Math.max(0, value | 0));
      if (name === 'puff') { this.release(); this.when.pet = t + 280; }
    } else if (name === 'step') {
      key += Math.max(0, this.stages.indexOf(this.stage));
    }
    this.play(key, volume, false, t);
  }
}

/* 毛球澡堂 · bath toys. Dimensions are local to the face of the nozzle. */
const BathTools=(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const {sin, cos, min, max} = Math;
  const clamp = a => max(0, min(1, a));
  const shell = ['#fff7dc','#fffff7','#fffef6','#ecf2eb','#adcdd7','#fcffed'];
  const gold = ['#ffb23c','#fff1a0','#ffcc50','#ff9637','#dd7435','#ffbc54'];
  const rose = ['#ffada9','#fff0df','#ffafa2','#ff8179','#d85361','#ffb592'];
  const sky = ['#8be3ff','#e5fdff','#8ddfff','#4aa9ee','#2a78ba','#80cef8'];
  const mint = ['#76eee1','#defff9','#78e7d4','#33bbb7','#268894','#7ce7d4'];
  const local = (c, x, y, angle, sx, sy) => {
    c.save(); c.translate(x, y);
    if (angle) c.rotate(angle);
    if (sx !== undefined) c.scale(sx, sy ?? sx);
  };
  function stops(g, colors) {
    colors.forEach((v,i)=>Array.isArray(v) ? g.addColorStop(v[0],v[1]) :
      g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  const line = (c,x,y,X,Y,colors) => stops(c.createLinearGradient(x,y,X,Y),colors);
  const vertical = (c,y,Y,colors) => line(c,0,y,0,Y,colors);
  const round = (c,x,y,r,colors) => stops(c.createRadialGradient(x,y,0,x,y,r),colors);
  function oval(c,x,y,rx,ry,fill,angle=0) {
    c.beginPath(); c.ellipse(x,y,rx,ry,angle,0,TAU); inkFill(c,fill);
  }
  function shape(c,d,color) {
    inkFill(c,color,new Path2D(d));
  }
  function stroke(c,d,color,w=1) {
    c.lineWidth = w; c.strokeStyle = color; c.stroke(new Path2D(d));
  }
  function slash(c,x,y,xx,yy,color,w) {
    c.strokeStyle=color; c.lineWidth=w; c.beginPath(); c.moveTo(x,y); c.lineTo(xx,yy); c.stroke();
  }

  /* The raised paw on the dryer is repeated as an imprint in the sponge. */
  function paw(c,x,y,r,color){
    local(c,x,y,0,r);
    shape(c,'M-.65 .34C-.59 .16-.33-.35 0-.35C.32-.35 .61 .14 .68 .37C.78 .73 .5 .88 .24 .8Q0 .72-.25 .8C-.59 .9-.83 .66-.65 .34Z',color);
    oval(c,-.78,-.19,.193,.268,color,-.42);
    oval(c, .78,-.19,.193,.268,color, .42);
    oval(c,-.29,-.65,.226,.304,color,-.21);
    oval(c, .29,-.65,.226,.304,color, .21);
    c.restore();
  }

  // Recessed pearlescent sprinkler plate, mounted at a slight angle inside the shell.
  function bubble(c,x,y,r,airy=false) {
    local(c,x,y,0,r);
    const ice=airy?['#ffffffdc','#c2efff57','#b2e8f993','#f2bceeac','#98d7faea']:
      ['#ffffff','#fffcff','#e0f8ff','#c5e8fa','#a7cde7'];
    oval(c,0,0,1,1,round(c,-.32,-.4,1.46,ice));
    oval(c,-.31,-.49,.35,.19,'#ffffff',-.54);
    oval(c,.19,-.62,.095,.09,'#ffffffd6');
    if(r>=3.5){
      c.strokeStyle='#fffaf4cf'; c.lineWidth=.095; c.beginPath(); c.arc(0,0,.88,.22,1.64); c.stroke();
      c.strokeStyle='#fffffbcb'; c.lineWidth=.065; c.beginPath(); c.arc(0,0,.96,2.42,5.95); c.stroke();
    }
    c.restore();
  }
  const frames={
    mud:[-39,-34,122,64], rinse:[-39,-34,122,64],
    soap:[-53,-43,106,88], dry:[-14,-31,105,103]
  };
  function stamp(c,stage) {
    const [x,y,w,h]=frames[stage];c.drawImage(assets[stage],x,y,w,h)
  }
  const sparkle='M0 -1Q.1 -.13 .79 0Q.1 .08 0 1Q-.1 .08-.79 0Q-.1-.13 0 -1Z';
  function glint(c,x,y,r,t,col='#fffef6') {
    const strength=.84+.16*sin(t*3.4);
    local(c,x,y,0,r*strength);
    shape(c,sparkle,col);
    c.restore();
  }
  function drop(c,x,y,w,h,a,rinse=false) {
    local(c,x,y,a,w,h);
    shape(c,'M0 -1C.2 -.6 1 -.12 1 .3C1 .7 .6 1 0 1Q-1 .97 -1 .3Q-1 0 0 -1Z',
      vertical(c,-1,1,rinse?['#63d7ed','#60e9ed','#23adce','#91ffed']:['#6ad4ff','#4fbdf9','#218fde','#7fdafd']));
    oval(c,-.3,-.04,.28,.34,'#ffffffdb',.06);
    oval(c,.57,.68,.19,.11,'#e6ffffcd',-.38);
    c.restore();
  }


  function icon(c,stage,x,y,size,t=0) {
    if(!Object.prototype.hasOwnProperty.call(frames,stage) || !(size>0))return;
    local(c,x,y,0,size/100);
    c.lineCap=c.lineJoin='round';
    if(stage==='soap') {
      local(c,0,3,-.30,.96); stamp(c,stage); c.restore();
      bubble(c,-13,-32+sin(t*2),7.7,true);
      bubble(c,-.2,-28+sin(2*t+1),3.45,true);
      bubble(c,37,23+sin(2*t+2),5.35,true);
      glint(c,19,-33,7.5,t);
      glint(c,-29,15,4.8,t+1);
    } else if(stage==='dry') {
      // Air curling away from the diffuser.
      stroke(c,'M-35 5Q-36 12 -44 14','#52c4ce',3.4);
      stroke(c,'M-31 10C-35 16 -37 28 -45 22','#78d8e2',3.3);
      stroke(c,'M-24 13Q-23 22 -31 29Q-35 34 -29 37Q-24 38 -24 32','#5bb6e0',3.5);
      glint(c,-13,24,5,t,'#ffbe61');
      local(c,-25,0,-.5,.85); stamp(c,stage);c.restore();
    } else {
      const rinse=stage==='rinse';
      local(c,-17,-10,.55,.974); stamp(c,stage); c.restore();
      drop(c,-39,11+1.5*sin(t*3+.4),4,6.7,.41,rinse);
      drop(c,-29,26+1.6*sin(t*3+2),4.7,8.1,.4,rinse);
      drop(c,-10,24+sin(t*3+.8),3.8,6.6,.27,rinse);
      if(rinse) {
        glint(c,27,-25,10,t,'#ffbd48');
        glint(c,39,-12,5.3,t+1,'#ffba44');
        glint(c,-17,38,5,t+.2,'#33bab0');
      } else {
        drop(c,-17,41+sin(t*3),2.65,4.6,.31);
      }
    }
    c.restore();
  }

  // Start each jet at a real hole on the rotating plate. The stream bends
  // slightly under gravity and widens as it approaches the hand's contact.
  function water(c,hx,hy,a,s,t,p,v,rinse){
    if(p<=.002)return;
    const ca=cos(a)*s,sa=sin(a)*s;
    const tint=rinse?'#91fff3':'#b0eaff';
    const power=clamp(p*1.35);
    // One shared pair of gradients keeps the ends of the streams translucent.
    const body=line(c,hx,hy,0,0,rinse?
      ['#5face947','#50cadb5c','#50deef6e','#70dbea32','#bbeaf000']:
      ['#50b7e34d','#3a9fe855','#58baf460','#83d0f444','#8acffa00']);
    const light=line(c,hx,hy,0,0,rinse?
      ['#e9ffffec','#95fbffb8','#cbfcff77','#e1ffff00']:
      ['#f4ffffed','#b3ecffc2','#cff5ff7d','#dcf8ff00']);
    c.save();
    c.globalAlpha*=power;
    for(let i=0;i<9;i++){
      const angle=i<6?(i+.5)*TAU/12:(i-6)*TAU/6;
      const dx=(i<6?21.4:12.4)*cos(angle), dy=1+(i<6?10.35:5.77)*sin(angle);
      const x0=hx+ca*dx-sa*dy,y0=hy+sa*dx+ca*dy;
      const x2=dx*1.31+3*sin(t*12+i*4), y2=(i<6?2:-5)+.43*dx+sin(t*14+.7*i)*2;
      const cx=(x0+x2)*.5-4+v*4,cy=(y0+y2)*.5-6+.12*dx;
      c.beginPath();c.moveTo(x0,y0); c.quadraticCurveTo(cx,cy,x2,y2);
      c.strokeStyle=body; c.lineWidth=3.8; c.stroke();
      c.strokeStyle=light; c.lineWidth=1.25+.3*sin(t*11+angle);c.stroke();
      // Fast specular streaks and glistening drops follow each curve.
      for(let j=0;j<2;j++){
        const u=(t*(2.24+.065*i)+.367*i+.5*j)%1, b=1-u;
        const ex=b*b*x0+2*b*u*cx+u*u*x2, ey=b*b*y0+2*b*u*cy+u*u*y2;
        const vx=2*(b*(cx-x0)+u*(x2-cx)), vy=2*(b*(cy-y0)+u*(y2-cy));
        const len=min(b,.11+.07*cos(i+j));
        slash(c,ex,ey,ex+vx*len,ey+vy*len,'#fbffffdb',1.14+.83*sin(i)*sin(i));
        if(j===0){
          const r=1.12+1.17*u;
          oval(c,ex,ey,r,1.52*r,tint,Math.atan2(-vx,vy));
          oval(c,ex-.3*r,ey-.36*r,.46*r,.56*r,'#fff');
        }
      }
    }
    c.restore();
  }

  function air(c,hx,hy,a,t,p,v){
    if(p<=.002)return;
    // Five light ribbons follow the air. No opaque block over the pet.
    local(c,hx,hy,a);
    c.globalAlpha*=p;
    for(let i=-2;i<=2;i++){
      const wave=t*15+i*.94;
      const d=63+v*5+sin(wave)*3-Math.abs(i)*5;
      const y=i*3.15;
      const Y=y*3.7+cos(wave)*4;
      const x0=-5,x1=-d*.41,x2=-d*.76;
      const y1=y+sin(wave)*6.5,y2=Y+cos(wave+1)*6.5;
      c.beginPath(); c.moveTo(x0,y);
      c.bezierCurveTo(x1,y1,x2,y2,-d,Y);
      const soft=line(c,-4,y,-d,Y,['#f7fcffca','#c5faff99','#b9f8ff00']);
      c.strokeStyle=soft; c.lineWidth=2.7; c.stroke();
      const u=(t*2.65+i*.36+2)%1,b=1-u;
      const px=b*b*b*x0+3*b*b*u*x1+3*b*u*u*x2-u*u*u*d;
      const py=b*b*b*y+3*b*b*u*y1+3*b*u*u*y2+u*u*u*Y;
      const speedY=3*(b*b*(y1-y)+2*b*u*(y2-y1)+u*u*(Y-y2));
      c.save();c.globalAlpha*=sin(Math.PI*u);
      slash(c,px,py,px-d*.21,py+speedY*.18,'#fffef3df',1.56);
      c.restore();
    }
    c.restore();
  }

  function draw(c,stage,x,y,side=1,t=0,power=1,velocity=0) {
    if(!Object.prototype.hasOwnProperty.call(frames,stage))return;
    const flip=side<0?-1:1;
    const p=clamp(power),v=max(-1,min(1,velocity))*flip;
    local(c,x,y,0,flip,1);
    c.lineCap=c.lineJoin='round';
    if(stage==='soap'){
      // Sponge compresses at the contact patch; the foam floats free.
      const squeeze=p*(.13+.085*Math.abs(v)+.029*sin(t*13));
      const k=.805;
      local(c,4-v*7,-3-squeeze*6,-.21+v*.19+sin(t*14)*p*.033,
        k*(1+.55*squeeze),k*(1-squeeze));
      stamp(c,stage); c.restore();
      for(let i=0;p>.002&&i<3;i++){
        const f=(t*(.85+.17*i)+.36*i)%1;
        const bx=-30+i*22+sin(f*5+i)*5-v*6;
        const by=-18-f*21+4*cos(f*5+i);
        c.save();c.globalAlpha*=p*sin(Math.PI*f);
        bubble(c,bx,by,3.4+1.46*cos(i*3)+f*2,true);
        c.restore();
      }
    } else if(stage==='dry'){
      const hx=50-5*v,hy=-35+sin(t*37)*p*.65;
      const a=-.59-.09*v+.021*sin(t*25)*p;
      air(c,hx,hy,a,t,p,v);
      local(c,hx,hy,a,.938); stamp(c,stage);c.restore();
    } else {
      const hx=44-5*v,hy=-73+2*p+sin(t*11)*p*.45;
      const a=.55+v*.094+.017*p*sin(t*9);
      const s=.938;
      local(c,hx,hy,a,s);stamp(c,stage);c.restore();
      water(c,hx,hy,a,s,t,p,v,stage==='rinse');
      if(stage==='rinse') {
        c.globalAlpha*=p;
        glint(c,hx+18,hy-14,7.4,t);
        glint(c,hx+26,hy-7,3.1,t+.64,'#fff2af');
      }
    }
    c.restore();
  }

  return {icon,draw};
})();

const STEPCOL=['#219cdb','#ee9134','#20bfb0','#f17678'];
const helpful=['按住滑动，冲掉泥巴','来回揉搓，打出泡泡','滑动花洒，冲净泡泡','来回吹风，吹蓬毛毛','要变身啦！'];
const stepsCN=['冲泥','打泡','冲净','吹干'];
function talk(g,z){
 if(z.stage==='done')return;
 const {idx,t,h,progress,transition}=z;
 let text=z.promptTime>0?z.prompt:helpful[min(4,idx)];
 if(z.hinted&&z.promptTime<=0)text=['还有一小块泥巴','这里也要搓一搓','这里还有泡泡','这里还有点湿'][idx];
 const y=124+(h-778)*.125+sin(t*2.63)*1.8;
 let w=max(147,39+text.length*19);
 g.save();g.translate(210,y);
 const a=1+.05*exp(-5*z.age)*sin(z.age*18);
 g.scale(a,a);
 rect(g,-w/2,-19,w,46,23,'#4275622a');
 rect(g,-w/2,-23,w,46,23,'#fffdf2ef');
 form(g,'M-13 22 C-5 23 -4 33 0 33 C5 33 4 23 14 22','#fffbec');
 arc(g,-w/2+24,0,20,19.8,3.48,4.67,'#fff',2.7);
 label(g,text,0,1,18.1,'#674735',800);
 if(transition>0)glint(g,w*.49,-14,9*transition,'#ffc72c',t);
 g.restore()
}
function progressStrip(g,z) {
 const {h,t,idx,bar}=z,i=min(3,idx);
 const y=h*.704,q=bar;
 g.save();g.translate(210,y);
 rect(g,-153,-10,306,22,12,'#37645256');
 rect(g,-153,-11,306,20,11,'#477c67db','#fffcd8e8',2.4);
 let fill=linear(g,0,-8,0,7,'#fff4a0','#ffce52','#ff982f');
 if(q>0) {
  let n=max(12,300*q);
  rect(g,-150,-8,n,14,7,fill);
  g.save();
  for(let j=-144+(t*20)%23;j<-166+n;j+=23) {
      g.strokeStyle='#fff8be4a';g.lineWidth=6;g.beginPath();g.moveTo(j,8);g.lineTo(j+9,-11);g.stroke()
  }g.restore();
  if(n>16)rect(g,-144,-6,n-10,3,1.5,'#fff7bcbe')
 }
 const x=-144+284*q;
 disk(g,x,1,15.2,15.6,'#956936b3');disk(g,x,-1.4,15.1,15.1,'#fffce9');
 paw(g,x,-1.8,10.3,-.18+.19*sin(4*t),'#ff9544');
 label(g,round(100*q)+'%',183,0,q>.99?14.6:15.6,'#fffdf5',900,'#467968',3.6);
 label(g,(i+1)+'/4',-183,0,15.6,'#fffdf5',900,'#467968',3.6);
 g.restore()
}
function toolRack(g,z){
 const {h,t,idx,age}=z;
 const y=h*.848,ht=min(117,h*.143);
 for(let i=0;i<4;i++){
   let on=idx===i,ok=i<idx,x=60+i*100;
   let dy=on?(-6+sin(t*4.4)*1.55 -7*exp(-7*age)*sin(16*age)):0;
   g.save();g.translate(x,y+dy);
   aura(g,1,ht/2+8,55,13,'#7b411f69');
   if(on){
     cap(g,0,0,89,ht+5,27,'#fffddd','#ffda75','#e9972d','#fff8e0',3.1,6.5);
     rect(g,-41.5,-ht/2+.6,83,ht-.7,24,null,'#ffab32',2.5);
     arc(g,-18,-ht*.27,19,21,3.31,4.22,'#fff8ddbb',2.9);
   }else{
     cap(g,0,0,84,ht-1,25,'#fffff8','#fff2d9','#dca66a','#fffdf3',2,5);
   }
   let lift=on?2*sin(3*t):0;
   g.save();if(!on)g.globalAlpha=ok?.71:.91;
   BathTools.icon(g,STEPS[i],0,-14+lift,on?67:59,t);
   g.restore();
   let color=on?'#874118':ok?'#539882':'#866754';
   label(g,stepsCN[i],0,ht*.301,on?17.3:16.6,color,900);
   if(ok){
     disk(g,31,-ht*.415,12,12,'#fffefa');
     disk(g,31,-ht*.415,10,10,'#35b799');
     g.save();g.translate(31,-ht*.415);
     form(g,'M-4 0 L-1 3 L5 -3',null,2.5,'white');g.restore()
   }
   if(on){
     glint(g,-37,-ht*.42,9+sin(t*3)*2,'#ffb333',-.22);
     glint(g,-37,-ht*.42,5+sin(t*3),'#fffde2',-.22)
   }
   g.restore()
 }
}
function showFinish(g,z){
 const {age,h,t,id,isNew}=z,p=friends[id];
 const y=h*.703;
 const v=smooth(0,.37,age);
 g.save();g.translate(210,y+17*(1-v));g.globalAlpha=v;
 cap(g,0,-5,252,47,23,'#fffdf3','#fff2d0','#4f948077','#fffdf7',1.6,3);
 paw(g,-91,-5,11,-.21,'#ed9346');
 label(g,p.species+'「'+p.name+'」',-2,-4,20,'#674230',900);
 glint(g,92,-6,10,'#ffb030',.16);
 g.restore();
 const y2=h*.79;
 label(g,p.line,210,y2,15.5,'#6d422a',700,'#ffe7ba',2.3);
 g.save();g.translate(210,107+(h-778)*.14);
 let text=z.emote>0?(p.mood||'好舒服呀！'):z.count===friends.length&&isNew?friends.length+'只毛球集齐啦！':isNew?'发现新毛球！':'又见面啦！';
 const half=max(93,17+text.length*8.3);
 rect(g,-half,-19,2*half,39,20,'#fffbeaf5');
 label(g,text,0,1,16.6,'#8c4c29',900);
 glint(g,-half-3,-2,8+2*cos(t*4),'#ffca37',-.24);
 glint(g,half+3,-2,8+2*sin(t*4),'#ffca37',.24);g.restore();
 const buttonsY=finishY(h);
 cap(g,94,buttonsY,137,62,31,'#fffef7','#ffedd4','#cc8d50','#fffdf5',2.3,5);
 g.save();g.translate(61,buttonsY);camera(g);g.restore();
 label(g,'拍张照',113,buttonsY+.5,18,'#704a35',900);
 cap(g,287,buttonsY,216,62,31,'#7ae2c0','#36b391','#24816a','#f0ffe7',2.3,6);
 label(g,'再洗一只',275,buttonsY+.3,21,'#fffef0',900,'#25876988',1.9);
 g.save();g.translate(345+sin(t*4)*2,buttonsY);
 form(g,'M-4 -6 L3 0 L-4 6',null,3.5,'#ffffed');g.restore();
}
function camera(g){
 form(g,'M-11 -7 H-6 L-4 -10 H4 L6 -7 H11 Q13 -7 13 -4 V7 Q13 10 10 10 H-10 Q-13 10 -13 7 V-4 Q-13 -7 -11 -7Z','#975c3e');
 disk(g,0,1,6,6,'#ffefca');disk(g,0,1,4.15,4.15,'#6fa7a4');
 disk(g,-1,0,1.5,1.5,'#fffadf');disk(g,8,-3,1.4,1.4,'#fff5e4');
}
function finishY(h){return h*.893}
function waitingMark(g,z) {
 if(z.idx>3||z.power>.05||z.finish>0||z.book)return;
 const {t,idle,hinted,cy,px}=z;
 if(idle<1.9)return;
 let a=smooth(1.9,2.55,idle),fx=210+px,fy=cy;
 if(hinted&&z.missed){
   fx+=z.missed.x;fy+=z.missed.y;
   let r=(t*1.35)%1;
   fade(g,a*(1-r),()=>arc(g,fx,fy,15+r*16,15+r*16,0,TAU,'white',3));
   fade(g,a,()=>{glint(g,fx,fy,10+1.5*sin(t*4),'#fff5be');glint(g,fx,fy,6,'white')});
   return
 }
 if(z.progress>.02)return;
 let k=(idle-1.9)%4.4;
 if(k>2.65)return;
 let u=smooth(0,.34,k)*smooth(2.65,2.25,k);
 let x=fx+67*sin(k*3.3-1.17),y=fy+48+9*cos(k*3.05);
 fade(g,u*.87,()=>{
   let path=new Path2D();
   for(let i=0;i<14;i++) {
     let v=k-i*.04;
     if(v<0)break;
     path.lineTo(fx+67*sin(v*3.3-1.17),fy+48+9*cos(v*3.05))
   }
   form(g,path,null,5,'#ffffff80');
   disk(g,x,y,13,13,'#fffceb5c');arc(g,x,y,13,13,0,TAU,'#ffffeaaf',2);
   g.save();g.translate(x,y);g.rotate(-.28);
   
   form(g,'M-5 22 L-5 4 C-5 -2 4 -2 4 4 L4 16 Q7 12 12 17 Q16 15 19 20 Q26 18 26 26 L24 40 Q23 45 17 45 H3 Q-3 45 -9 35 L-16 24 C-20 16 -11 14 -5 22Z','#fffefb',1.5,'#efbc7c');
   g.restore()
 })
}

const ALBUM_PAGE_SIZE=6;
function albumPages(){return max(1,Math.ceil(friends.length/ALBUM_PAGE_SIZE))}
function albumPos(i,h,page=0) {
 const alone=i%2===0&&page*ALBUM_PAGE_SIZE+i===friends.length-1;
 return {x:alone?210:126+i%2*168,y:h/2-171+146*floor(i/2)}
}
function albumHeader(h){return h/2-278}
function albumNavY(h){return h/2+234}
function albumNumber(i){return String(i+1).padStart(2,'0')}
function albumCard(g,z,i,id) {
 const q=albumPos(i,z.h,z.bookPage),p=friends[id],found=z.collected[id],t=z.t;
 const justFound=found&&z.stage==='done'&&id===z.id;
 g.save();g.translate(q.x,q.y);
 rect(g,-78,-63,156,133,21,'#bf792f3d');
 rect(g,-78,-67,156,133,21,'#fffffa',justFound?'#39b595':'#fff',justFound?3:1.4);
 g.save();
 rect(g,-73,-62,146,95,16,linear(g,0,-62,0,33,found?p.tint:'#ecdfc4',found?'#fff6d5':'#f9efd9'));
 
 if(found){
   const size=id===1||id===2?.245:id===25||id===26||id===29?.258:.27;
   g.translate(0,-8+sin(t*2.5+id)*1.2);g.scale(size,size);
   aura(g,0,124,133,21,'#86624440');
   if(assets.coats[id])portrait(g,id,t,assets.coats);
   else imagePlate(g,assets.clay,144);
 }else{
   g.translate(0,-11+sin(t*2+id)*1.2);g.scale(.298,.298);
   imagePlate(g,assets.clay,144);
   g.save();g.translate(-14,-102);sprig(g,t+id);g.restore();
   label(g,'?',0,-13,35,'#fff5d6',850)
 }
 g.restore();
 rect(g,-69,-58,28,19,10,justFound?'#259d80':'#fffdf3e8');
 label(g,albumNumber(id),-55,-48,12,justFound?'white':'#895b35',850);
 if(justFound)glint(g,54,-44,8+2*sin(3*t),'#ffb023',.22);
 label(g,found?p.species+' · '+p.name:'未遇见',0,49,15.4,found?'#694531':'#947249',800);
 g.restore()
}
function albumPager(g,z){
 const pages=albumPages(),y=albumNavY(z.h);
 if(pages>1){
   for(let dir of [-1,1]){
     const x=210+dir*107;
     cap(g,x,y,80,45,22,'#fffef1','#ffe5b9','#dfac67');
     g.save();g.translate(x,y);g.scale(dir,1);
     form(g,'M-4 -8 L5 0 L-4 8',null,3.6,'#93532b');
     g.restore()
   }
   label(g,(z.bookPage+1)+' / '+pages,210,y-6,18,'#805836',850);
   const pitch=min(17,106/pages);
   for(let i=0;i<pages;i++){
     const x=210+(i-(pages-1)*.5)*pitch,on=i===z.bookPage;
     rect(g,x-(on?6:3),y+10,on?12:6,6,3,on?'#2ab08c':'#ddc7a2')
   }
 }
 const note=!z.local?'滑动翻页，点头像看照片':z.count?'左右滑动翻页，点头像看照片':'洗完一只，就会在这里相遇';
 label(g,note,210,z.h/2+289,14,'#825939',650)
}
function drawAlbum(g,z){
 const {h,count,t,bookID}=z;
 rect(g,-400,-400,1220,h+800,0,'#18372fc2');
 cap(g,210,h/2,374,638,35,'#fffdf4','#ffefce','#c99659','#fffff5',3.6,6);
 let y=albumHeader(h);
 label(g,'毛球图鉴',164,y,25,'#704a31',900,'#704a31',.32);
 paw(g,82,y,14,-.14,'#eb8d36');
 rect(g,230,y-15,80,31,16,'#ebdbb9');
 label(g,count+' / '+friends.length,270,y+1,16,'#795337',850);
 cap(g,355,y-2,40,40,20,'#fffcf6','#fff6df','#dbbf8e');
 bend(g,349,y-8,355,y-2,361,y+4,'#845335',3);bend(g,361,y-8,355,y-2,349,y+4,'#845335',3);
 if(bookID>=0){
   const p=friends[bookID],cy=h/2;
   rect(g,39,cy-227,342,371,26,linear(g,0,cy-227,0,cy+115,p.tint,'#fffde7'),'#fffef5',3);
   for(let j=0;j<5;j++)glint(g,64+j*73,cy-177+cos(t+j*13)*18,6+sin(j+t)*2,'#fff');
   g.save();g.translate(210,cy-38+sin(t*3)*3);g.scale(.82,.82);
   aura(g,0,128,150,21,'#89432155');
   let s=restPose(t);s.grin=.4;s.blink=smooth(.98,1,cos(2.3*t));s.lookX=sin(t*1.6)*.6;
   if(assets.coats[bookID])portrait(g,bookID,t,assets.coats,s);
   else imagePlate(g,assets.clay,144);g.restore();
   rect(g,54,cy-212,52,29,14,'#fffdf4e8');
   label(g,albumNumber(bookID),80,cy-197,16,'#89562b',900);
   label(g,p.species+'「'+p.name+'」',210,cy+113,22,'#734932',850);
   label(g,p.line,210,cy+177,16,'#7d5740',650);
   cap(g,118,cy+246,136,55,26,'#fffdf2','#ffedce','#dfb57c');
   label(g,'返回图鉴',118,cy+246,17,'#6a4f39');
   cap(g,289,cy+246,146,55,26,'#67dcb9','#2db592','#268a72');
   label(g,'看大图',289,cy+246,17,'#fff');
   return
 }
 const offset=z.bookPage*ALBUM_PAGE_SIZE;
 for(let i=0;i<ALBUM_PAGE_SIZE&&offset+i<friends.length;i++)albumCard(g,z,i,offset+i);
 albumPager(g,z)
}
let printLayer;
function makePhoto(id){
 const w=480,h=600,p=friends[id],g=printLayer||(printLayer=surface(w,h,2.5,true));
 rect(g,0,0,w,h,0,'#fff9e9');
 g.save();rect(g,14,14,452,453,20,'#ccf0df');
 g.drawImage(assets.room,0,assets.room.height*.136,assets.room.width,assets.room.height*.538,14,14,452,453);
 aura(g,240,390,181,34,'#1569569a');
 arc(g,240,385,179,32,.02,3.16,'#eafff1',2);
 g.save();g.translate(240,243);g.scale(1.19,1.19);
 let s=restPose(.45);s.grin=.41;
 portrait(g,id,.45,assets.coats,s);g.restore();
 for(let j=0;j<10;j++) {
   const x=j%2?422-23*cos(j*13.4):58+23*cos(j*7.8),y=60+j*36.4;
   if(j%3===1)bubble(g,x,y,9+5*cos(j));
   else glint(g,x,y,9+4*cos(j*7.9),'#fffde4',.1)
 }
 for(let k=0;k<2;k++)heart(g,324+k*27,103-k*22,12-3*k,.2+.12*k);
 logo(g,242,425,.87);g.restore();
 label(g,p.species+'「'+p.name+'」',41,515,29,'#6b4834',950,null,0,'left');
 label(g,p.line,42,558,17.5,'#896149',650,null,0,'left');
 g.save();g.translate(414,528);g.rotate(.16);arc(g,0,0,34,34,0,TAU,'#e4944c',2.3);
 arc(g,0,0,29,29,0,TAU,'#e4944c',1);paw(g,0,-6,13,.13,'#ec9953');
 label(g,albumNumber(id),0,15,13,'#ca692b',850);g.restore();
 return board(g)
}

export async function makeDetail(api){
 const names=['mud','soap','rinse','dry'];
 await Promise.all(names.map(async key=>{
  if(!assets[key])assets[key]=await readPng('detail/assets/'+key+'.png')
 }));
 const {g:ctx,view,progress:record}=api;
 const audio=new BathAudio();
 const z={h:800,t:0,water:467,cy:365,px:0,fluff:0,jump:0,id:-1,count:0,local:true,collected:friends.map((_,k)=>!!record.found?.[k]),
 sound:record.sound!==false,book:false,bookID:-1,bookPage:0,fx:[],power:0,emote:0,guide:null,toast:'',toastTime:0,
 life:0,pointer:null,keyBrush:false,kx:0,ky:0,focus:false,active:false,side:1,toolX:210,toolY:361,x:210,y:361,
 vx:0,vy:0,vel:0,lookX:0,lookY:0,turn:0,sway:0,stage:'mud',idx:0,age:0,spin:0,ready:false};
let wash=null,previous=null,lastFrame=0;

 z.screen=view;z.collected=record.found;z.sound=true;z.local=true;
 let pending=-1,problem='',photo=null,press=null,awake=false;
 let pageGeneration=0;
 function save(){record.last=z.id;api.archive.changed()}
 function speak(message){z.hint=message}
 function notify(txt){z.toast=txt;z.toastTime=1.85}
 function prompt(txt){z.prompt=txt;z.promptTime=1.72;z.hinted=false}
 function header(g,z){
   logo(g,150,42,1.06);
   cap(g,332,43,119,46,23,'#fffffb','#fff1d7','#dcc38b');
   g.save();g.translate(300,43);journalIcon(g);g.restore();
   label(g,z.count+'/'+friends.length,351,43.5,17.3,'#69513a',900);
   if(!z.count)glint(g,383,26,5.55+.8*sin(4*z.t),'#ffbd34',.3)
 }
 const chips=Array.from({length:4},(_,i)=>'tool'+i),slots=Array.from({length:ALBUM_PAGE_SIZE},(_,i)=>'pet'+i);
 const zones=[];
 function place(key,x,y,w,h,visible){
  if(visible)zones.push({key,x,y,rx:max(w,52)/2,ry:max(h,52)/2})
 }
 function layout(){
  zones.length=0;
  
 const h=z.h,stay=!z.book,done=z.stage==='done';
 place('album',332,43,119,52,stay&&z.idx!==4);
 place('photo',94,finishY(h),137,63,stay&&done);place('again',287,finishY(h),216,64,stay&&done);
 place('closeBook',355,albumHeader(h)-2,50,50,!stay);
 place('backBook',118,h/2+246,137,56,!stay&&z.bookID>=0);place('albumPhoto',289,h/2+246,148,56,!stay&&z.bookID>=0);
 for(let i=0;i<4;i++)place(chips[i],60+i*100,h*.848,86,min(119,h*.147),stay&&z.idx<4);
 const grid=z.book&&z.bookID<0;
 place('prevPage',103,albumNavY(h),88,56,grid&&albumPages()>1);
 place('nextPage',317,albumNavY(h),88,56,grid&&albumPages()>1);
 for(let i=0;i<slots.length;i++){
    const id=z.bookPage*ALBUM_PAGE_SIZE+i,pt=albumPos(i,h,z.bookPage),p=friends[id];
    place(slots[i],pt.x,pt.y,156,134,grid&&!!p)
 }
  keepVisible()
 }
 function keepVisible(){
   const key=++pageGeneration;
   const ids=[z.id];
   if(z.book){
    const start=z.bookPage*ALBUM_PAGE_SIZE;
    for(let i=start;i<min(friends.length,start+ALBUM_PAGE_SIZE);i++)if(z.collected[i])ids.push(i)
   }
   const tasks=ids.filter(id=>id>=0&&!assets.coats[id]);
   if(tasks.length)Promise.all(tasks.map(id=>prime(id))).then(()=>{
      if(key===pageGeneration){releaseOld(ids);api.invalidate()}
      else releaseOld([z.id,z.bookID,pending,...Array.from({length:6},(_,i)=>6*z.bookPage+i)])
   }).catch(err=>{console.warn('[图鉴] 照片读取失败',err);notify('照片未载入，再点一次试试')});
   releaseOld([...ids,pending])
 }
 function hit(p){
   for(let i=zones.length-1;i>=0;i--){const a=zones[i];if(abs(p.x-a.x)<=a.rx&&abs(p.y-a.y)<=a.ry)return a.key}
   return ''
 }
 function stop(){
 z.active=false;z.pointer=null;z.keyBrush=false;z.vel=z.vx=z.vy=0;previous=null;
 if(z.ready)audio.flow(false,0,0,z.progress||0)
}
function toggleBook(on){
 if(z.idx===4)return;
 stop();z.book=on;z.bookID=-1;z.toastTime=0;
 if(on&&z.stage==='done')z.bookPage=floor(z.id/ALBUM_PAGE_SIZE);
 audio.unlock();audio.event('switch',.7);layout();
 if(on)announcePage();
}
function announcePage(){
 speak('毛球图鉴，第'+(z.bookPage+1)+'页，共'+albumPages()+'页。已收集'+z.count+'只')
}
function turnPage(delta){
 if(!z.book||z.bookID>=0||albumPages()<=1)return;
 z.bookPage=(z.bookPage+delta+albumPages())%albumPages();
 z.toastTime=0;
 audio.unlock();audio.event('switch',.55);layout();announcePage()
}
function showAlbumPet(id){
 if(!z.book||!friends[id])return;
 audio.unlock();
 if(!z.collected[id]){notify('洗完新毛球，就能见到它啦');audio.event('tap',.35);return}
 z.toastTime=0;z.bookPage=floor(id/ALBUM_PAGE_SIZE);z.bookID=id;
 audio.event('pet',id);layout();
 speak(friends[id].species+friends[id].name+'。'+friends[id].line);
}
function backToGrid(){
 if(z.bookID<0)return;
 const slot=slots[z.bookID%ALBUM_PAGE_SIZE];
 audio.unlock();audio.event('tap',.5);z.bookID=-1;z.toastTime=0;
 layout();announcePage();
}
function browseBook(delta){
 if(z.bookID<0){turnPage(delta);return}
 if(z.count<2)return;
 for(let step=1;step<friends.length;step++){
   const id=(z.bookID+step*delta+friends.length)%friends.length;
   if(z.collected[id]){showAlbumPet(id);return}
 }
}
 function takePicture(id){
   if(!assets.coats[id]){notify('正在冲印照片…');keepVisible();return}
   audio.event('tap',.75);stop();photo=makePhoto(id);z.flash=.82
 }
 function shutter(){
   const g=ctx,h=z.h;
   rect(g,-240,-400,900,h+800,0,'#19382ceb');
   const width=min(377,(h-137)*.8),height=width*1.25;
   const y=(h-height)/2-33;
   g.drawImage(photo,210-width/2,y,width,height);
   label(g,'截屏留住这张照片',210,y+height+30,17.6,'#fff6e3',850);
   cap(g,210,h/2+height/2+48,180,51,26,'#75dfbf','#33b391','#28826a');
   label(g,'返回澡堂',210,h/2+height/2+48,18,'#fffcef',850)
 }
 function click(key){
   const i=chips.indexOf(key);
   if(i>=0){
     
   audio.unlock();audio.event('tap',.45);
   prompt(i===z.idx?helpful[i]:i<z.idx?'这一步洗好啦！':'先'+['冲掉泥巴吧','把泡泡搓出来吧','把泡泡冲干净吧','把毛毛吹干吧'][z.idx]);
   if(i===z.idx){z.idle=1.96;z.aimDelay=0}
 
     return
   }
   const slot=slots.indexOf(key);
   if(slot>=0){showAlbumPet(z.bookPage*ALBUM_PAGE_SIZE+slot);return}
   switch(key){
    case 'photo': takePicture(z.id);break;
    case 'albumPhoto': takePicture(z.bookID);break;
    case 'album': toggleBook(true);break;
    case 'closeBook': toggleBook(false);break;
    case 'prevPage': turnPage(-1);break;
    case 'nextPage': turnPage(1);break;
    case 'backBook': backToGrid();break;
    case 'again': audio.event('start',.85);getGuest();break
   }
 }
 function resize(){
    z.h=view.h;z.water=z.h*.581;z.cy=z.water-97-z.fluff*26;
    stop();press=null;layout()
 }
 function getGuest(chosen=-1){
    if(pending>=0)return;
    const next=chosen<0?nextGuest():chosen;
    stop();z.ready=false;problem='';pending=next;press=null;
    const start=()=>{
     if(pending!==next)return;
     pending=-1;newGuest(next);z.ready=true;tick(.002);api.invalidate()
    };
    if(assets.coats[next])start();
    else prime(next).then(start).catch(err=>{
     console.warn('[毛球] 载入失败',err);
     pending=-1;problem='点一下，让毛球回来';z.retry=next
    })
 }
 function onRestore(){
   z.count=z.collected.filter(Boolean).length;
   if(z.id>=0&&z.collected[z.id]&&z.idx===0&&z.progress===0&&!z.active&&!z.book&&!z.lifeStarted&&z.count<friends.length&&z.ready){
     getGuest();return
   }
   if(z.id>=0&&z.collected[z.id]&&z.idx<4)z.isNew=false;
   layout();
 }
 const returning=[];
function nextGuest(){
 if(!z.collected[0])return 0;
 const missing=friends.map((_,i)=>i).filter(i=>!z.collected[i]);
 if(missing.length)return missing[floor(Math.random()*missing.length)];
 if(!returning.length)for(let i=0;i<friends.length;i++)returning.push(i);
 let at=floor(Math.random()*returning.length);
 if(returning.length>1&&returning[at]===record.last)at=(at+1)%returning.length;
 return returning.splice(at,1)[0]
}
function newGuest(next){
 stop();

 z.id=next;z.count=z.collected.filter(Boolean).length;
 z.isNew=!z.collected[next];wash=new CoatWash(next);
 Object.assign(z,{life:0,bar:0,fx:[],power:0,turn:0,sway:0,vel:0,px:0,jump:0,fluff:0,emote:0,open:0,flash:0,x:210,y:z.water-97,toolX:210,toolY:z.water-97,cy:z.water-97,lookX:0,lookY:0,toastTime:0,focus:false,petted:0,puffed:false,duck:0});
 step(0)
}
function step(idx){
 z.idx=idx;z.stage=STEPS[idx];z.age=z.idle=z.aimDelay=z.finish=z.promptTime=0;z.hinted=false;z.progress=z.bar=idx>=4?1:0;z.missed=null;
 z.transition=1;z.hitClock=0;z.tone=0;z.power=0;previous=null;
 wash.start(z.stage);
 audio.setStage(z.stage);layout();
 if(idx<=3){
   speak(helpful[idx]);if(idx>0){audio.event('step',1);api.vibrate();spark(210,z.cy-24,9,'twinkle',102)}
 }else if(idx===4){
   stop();z.focus=false;speak('毛球要炸毛啦！')
 }else{
   audio.event('collect',.8);
   speak('洗好啦，遇见了'+friends[z.id].species+friends[z.id].name);
   if(!z.local)notify('存储受限，图鉴仅本次可用')
 }
}
function spark(x,y,n,type,k=70){
 const cols=['#ffe168','#ff8f8c','#fffbe9','#70f7dd','#ffb154'];
 let R=Math.random;
 for(let i=0;i<n;i++){
  let a=(i+R())*TAU/n,d=k*(.42+.79*R()),l=.44+R()*.48;
  let px=x,py=y,vx=d*cos(a),vy=d*sin(a)-30,grav=120,
   color=cols[floor(R()*cols.length)],size=3+R()*5;
  if(type==='love'){px+=R()*28-14;vy=-74-R()*62;grav=26;size=7+R()*9;color=R()>.5?'#ff7375':'#ff9daa'}
  if(type==='twinkle'){px+=cos(a)*91;py+=sin(a)*94;size=5+R()*11;grav=33;vy-=25;color=R()<.66?'#ffcc43':'#fff9cf'}
  if(type==='blob'){vy-=120;l=.66+R()*.2;grav=630;size=2.2+R()*4}
  if(type==='confetti'){
    // Launch from the silhouette, keeping the expression readable.
    let side=cos(a)<0?-1:1;
    px+=side*(87+R()*39);py+=sin(a)*65-10;
    vx=side*(13+46*R());vy=-172-R()*185;size=4+R()*5;grav=518;l=1.07+R()*.48
  }
  if(type==='bubble'){px+=cos(a)*105;py+=sin(a)*101;size=3+R()*13;grav=-40;l=.94+R()*.61}
  z.fx.push({x:px,y:py,vx,vy,grav,rot:R()-.5,spin:R()*3-1.5,life:l,time:0,color,type,size})
 }
 if(z.fx.length>123)z.fx.splice(0,z.fx.length-123)
}
function puff(){
 z.puffed=true;z.collected[z.id]=true;z.count=z.collected.filter(Boolean).length;
 z.bookPage=floor(z.id/ALBUM_PAGE_SIZE);
 record.last=z.id;save();layout();
 spark(210,z.cy,32,'confetti',210);spark(210,z.cy,18,'twinkle',119);spark(210,z.cy,12,'bubble',137);
 audio.event('puff',z.id);api.vibrate();
}
function pet(x,y){
 if(hypot(x-210,y-z.cy)>159)return;
 if(z.petted<=0){
  z.emote=1.15;z.petted=.32;
  audio.event('pet',z.id,(x-210)/210);spark(x,y-15,4,'love',58)
 }
}
function eachSample(x,y,k,vx,vy){
 if(z.idx>=4||z.finish>0)return;
 let dx=x-(210+z.px),dy=y-z.cy;
 if(hypot(dx,dy*1.09)>150)return;
 const n=wash.brush(dx,dy,k,vx,vy);
 z.progress=wash.progress;
 if(n>.0002) {z.aimDelay=0;z.hinted=false}
 if(n>.0005&&z.t-z.hitClock>.093){
   z.hitClock=z.t;
   if(z.idx===0){spark(x,y+2,2,'blob',65);audio.event('plop',.43+z.vel*.38,dx/185)}
   if(z.idx===1||z.idx===2)audio.event('bubble',.4+z.vel*.44,dx/190);
   if(z.idx===3&&z.progress-z.tone>.14){audio.event('tick',.43,dx/195);z.tone=z.progress}
 }
 if(z.progress>=1) {
    z.finish=.38;
    if(z.idx===1){
      for(let c of wash.foam.cells)c.fill=1
    }
    z.hinted=false
 }
}
function workAt(x,y,amount=1){
 if(z.book||!z.ready)return;
 if(z.idx===5){pet(x,y);return}
 if(z.idx===4||z.finish>0)return;
 let dx=previous?x-previous.x:0,dy=previous?y-previous.y:0,
   d=hypot(dx,dy),n=max(1,Math.ceil(d/7.25));
 let speed=previous?lim(d/max(.004,z.t-previous.t),0,1150):0;
 if(d>0){
  z.vx=dx*speed/d;z.vy=dy*speed/d;
  z.vel=lerp(z.vel,min(1,speed/700),.43)
 }
 for(let j=1;j<=n;j++){
   eachSample(x-dx*(1-j/n),y-dy*(1-j/n),max(.17,amount/n,d/7.25/n),z.vx,z.vy)
 }
 previous={x,y,t:z.t}
}
function duckHit(p){
 if(hypot((p.x-390), (p.y-z.h*.508)*.83)>25)return false;
 z.duck=.74;spark(386,z.h*.492,3,'love',41);audio.event('duck');return true
}

 function startBrush(p){
   if(z.idx===4||duckHit(p))return;
   const {x,y}=p;
   z.pointer=p.id;z.focus=true;z.toolX=z.x=x;z.toolY=z.y=y;z.vel=0;z.active=true;z.side=x<228?1:-1;
   z.idle=z.promptTime=0;previous=null;z.lifeStarted=true;
   if(z.idx<4&&z.progress<.0001)audio.event('start',.47);
   workAt(x,y,1.42)
 }
 function input(kind,p){
   if(!awake)return;
   if(!z.ready){if(problem&&kind==='pointerup')getGuest(z.retry);return}
   if(kind==='pointerdown'){
     if(press||z.pointer!==null)return;
     const key=photo?'photoBack':hit(p);
     audio.unlock();
     press={x:p.x,y:p.y,id:p.id,key,book:z.book,canDrag:!z.book&&!photo&&chips.indexOf(key)===z.idx};
     if(!key&&!z.book&&!photo)startBrush(p);
     return
   }
   if(!press||press.id!==p.id)return;
   const dx=p.x-press.x,dy=p.y-press.y;
   if(kind==='pointermove'){
     if(press.canDrag&&dy< -12){
        press.canDrag=false;press.key='';startBrush(p);return
     }
     if(!z.active||z.pointer!==p.id||z.book||photo)return;
     z.x=p.x;z.y=p.y;z.focus=true;z.idle=0;
     if(z.idx<4)workAt(p.x,p.y,.32);else if(z.idx===5)pet(p.x,p.y);
     return
   }
   const down=press;press=null;
   if(kind==='pointercancel'){stop();z.focus=false;return}
   if(kind!=='pointerup')return;
   if(z.active){
     if(z.idx<4)workAt(p.x,p.y,.44);
     stop();z.idle=0;z.focus=false;return
   }
   if(photo){if(down.key==='photoBack'&&hypot(dx,dy)<16){photo=null;audio.event('tap',.5)}return}
   if(down.book&&z.book&&abs(dx)>47&&abs(dx)>1.25*abs(dy)&&(!down.key||slots.includes(down.key))){
      browseBook(dx<0?1:-1);return
   }
   if(hypot(dx,dy)>17)return;
   if(down.key&&down.key===hit(p))click(down.key);
   else if(!down.key&&z.book&&(p.x<21||p.x>399||abs(p.y-z.h/2)>327))toggleBook(false)
 }
 function tick(dt){
 z.t+=dt;z.toastTime-=dt;z.flash*=exp(-dt*10);
 if(z.book)return;
 z.age+=dt;z.life+=dt;z.promptTime-=dt;z.petted-=dt;z.emote=max(0,z.emote-dt);z.duck=max(0,z.duck-dt);
 if(z.active){
   if(z.idx<=3&&z.finish<=0){
     // Holding works locally, even when the browser stops sending moves.
     eachSample(z.x,z.y,min(2.4,dt*26),z.vx,z.vy);
   }
   z.toolX=lerp(z.toolX,z.x,1-exp(-dt*52));z.toolY=lerp(z.toolY,z.y,1-exp(-dt*52));
   if(z.toolX>333)z.side=-1;if(z.toolX<87)z.side=1
 }else z.idle+=dt;
 z.vel*=exp(-dt*6);z.vx*=exp(-dt*8);z.vy*=exp(-dt*8);
 z.transition=max(0,1-z.age*1.74);
 z.aimDelay+=dt;
 if(z.idx<4&&!z.hinted&&z.progress>.015&&z.aimDelay>(z.progress>.73?.85:2.65)&&z.finish===0){
    z.missed=wash.aim();z.hinted=true
 }
 z.power=lerp(z.power,z.active&&z.idx<4&&z.finish===0?1:0,1-exp(-dt*(z.active?21:12)));
 z.bar=lerp(z.bar,z.progress,1-exp(-dt*(z.finish>0?27:16)));
 if(z.finish>0){
  z.finish=max(0,z.finish-dt);
  if(z.finish===0)step(z.idx+1)
 }
 audio.flow(z.active&&z.idx<4&&!z.finish,z.vel,lim((z.x-210)/166,-1,1),z.progress);
 let t=z.t,idx=z.idx,
   sx=z.focus?lim((z.x-210)/92,-1,1):sin(t*1.7)*.19,sy=z.focus?lim((z.y-z.cy)/93,-1,1):sin(t*1.1)*.17;
 z.lookX=lerp(z.lookX,sx,1-exp(-dt*11));z.lookY=lerp(z.lookY,sy,1-exp(-dt*11));
 if(idx===4&&!z.puffed&&z.age>=.345)puff();
 if(idx===4&&z.age>=1.54){step(5);idx=5}
 let post=idx===4?max(0,z.age-.35):0,
  pet=z.emote>0?smooth(0,.13,1.15-z.emote)*smooth(0,.73,z.emote):0;
 z.fluff=idx===5?1:idx===4?smooth(0,.115,post):0;
 let jump=idx===4?max(0,sin(PI*post/.59))*smooth(.71,.6,post)*41:pet*9;
 z.jump=jump;
 z.open=lerp(z.open,idx===0?smooth(.32,.93,z.progress):1,1-exp(-dt*9));
 z.px=2.3*sin(t*1.81)+z.lookX*4+lim(z.vx*.003,-3,3)+pet*sin(t*22)*3;
 z.cy=z.water-97-z.fluff*26-jump+sin(t*2.52)*2.3+z.lookY*1.9+z.power*(idx===1?4.9:2);
 z.sway=.026*sin(t*2.21)+z.lookX*.056+pet*.075*sin(t*11)+z.power*lim(.000075*z.vx,-.071,.071);
 let burst=idx===4,charging=burst?smooth(0,.27,z.age)*(1-smooth(.34,.42,z.age)):0;
 let rebound=burst&&post>0?sin(21*post)*exp(-post*5.8):0;
 z.squash=charging*.22+pet*.065+sin(t*2.75)*.012+(idx===1?z.power*.042:0)+.033*rebound;
 // Let the high ears, quills and orange clear the speech bubble on short phones.
 const shortFit=z.id===29?.105:z.id===1||z.id===2?.088:
   z.id===3||z.id===21||z.id===25||z.id===26?.064:z.id===0||z.id===23?.044:.018;
 const compress=(1-smooth(706,797,z.h))*z.fluff*shortFit;
 z.lift=(1+rebound*(z.id===2||z.id===4?.18:.29))*(1-compress);
 z.cy+=compress*119;
 if(charging)z.cy+=charging*13;
 z.px+=charging*3.2*sin(t*47);
 let yawn=(!z.active&&z.idx===5)?smooth(.65,.95,sin(t*2.01))*.52:0;
 let grin=max(.05,yawn,pet,idx===1?z.power*(.28+.51*smooth(-.45,.61,sin(t*4.1))):0,idx<4&&z.finish?.81:0,burst?charging+.87*smooth(.28,.51,post)*smooth(1.1,.78,post):0);
 let dirty=idx===0?1-smooth(.17,.7,z.progress):0;
 z.pose={t,idle:!z.active,lookX:z.lookX,lookY:z.lookY,pet,grin,dirty,open:z.open,fluff:z.fluff,
  fold:compress*13+(burst?.79*smooth(.08,.33,z.age)*smooth(.88,.28,post):0),
  wind:idx===3?z.power*(.6+.37*sin(t*19)):0,blink:max(smooth(.982,1,cos(2.13*t+1.7)),charging,
   z.active&&idx!==3&&hypot(z.x-210,z.y+5-z.cy)<38?.99:0),surprise:burst?smooth(0,.12,post)*smooth(.52,.21,post):0,
  soak:idx===0?smooth(0,.38,z.progress):idx===1?.75:idx===2?1:idx===3?1-smooth(.71,1,z.progress):0};
 wash.update(dt);
 for(let p of z.fx) {
   p.time+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.grav*dt;
   if(p.type==='blob'&&p.y>z.water)p.time=p.life
 }
 z.fx=z.fx.filter(p=>p.time<p.life)
}


 function render(){
 if(!z.ready||!z.pose)return;
 const g=ctx;
 g.save();g.lineCap=g.lineJoin='round';
 scenery(g,z);
 g.save();g.translate(210+z.px,z.cy);g.rotate(z.sway);
 const birth=.965+.035*smooth(0,.45,z.life);
 g.scale((1+z.squash*.49)*z.lift*birth,(1-z.squash)*z.lift*birth);
 wash.body(g,z.pose);g.restore();
 waterLine(g,z);
 if(z.stage!=='done'&&z.idx<4)waitingMark(g,z);
 drawEffects(g,z);
 if(z.duck>0)fade(g,sat(z.duck*3),()=>{glint(g,376,z.h*.471,10,'#fffeea',z.t);glint(g,397,z.h*.465,7,'white')});
 if(z.idx<=3&&z.power>.02){
   fade(g,sat(z.power*1.6),()=>{
     BathTools.draw(g,z.stage,z.toolX,z.toolY,z.idx===1?1:z.side,z.t,z.power,lim(z.vx/730,-1,1))
   })
 }
 if(z.stage!=='done'){
  if(z.idx<4||z.age<.39)talk(g,z);
  progressStrip(g,z);toolRack(g,z);
 }else showFinish(g,z);
 header(g,z);
 if(z.book)drawAlbum(g,z);
 if(z.toastTime>0)fade(g,min(1,4*z.toastTime),()=>{
    let y=z.book?z.h*.52:z.h*.39;
    const w=28+z.toast.length*15.4;
    rect(g,210-w/2,y-20,w,40,20,'#343d32dc');
    label(g,z.toast,210,y+1,15,'#fffef0',750)
 });
 if(z.flash>.01)fade(g,z.flash,()=>rect(g,-200,-400,820,z.h+800,0,'#fff'));
 g.restore()
}

 function paint(){
   if(!z.ready){poster(ctx,view,problem);return}
   if(photo){
    shutter();
    if(z.flash>.01)fade(ctx,z.flash,()=>rect(ctx,0,0,420,z.h,0,'#fff'));
    return
   }
   render()
 }
 function resume(){
    awake=true;if(z.id<0&&pending<0)getGuest();
    layout();api.invalidate()
 }
 function pause(){
    awake=false;press=null;stop();z.focus=false;audio.suspend()
 }
 return {resize,paint,input,resume,pause,onRestore,ready(){return z.ready||!!problem},tick(dt){
    if(!z.ready)return;
    if(photo){z.flash*=exp(-dt*10);return}
    tick(dt)
 }}
}
