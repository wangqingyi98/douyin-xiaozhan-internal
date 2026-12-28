// Near-field sounds for the tea, straw and tumbler. All PCM is made on-device.
(function (w) {
'use strict';
const sr = 24000, tau = 2 * Math.PI, doc = w.document;
const unit = x => Math.max(0, Math.min(1, Number(x) || 0));
const pan = x => .86 * (unit(.5 + (+x || 0) / 360) - .5);
function rand(seed) {
  return () => {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0;
    return seed / 2147483648;
  };
}
const vary = rand(314159);
// Seconds, peak gain, minimum repetition interval, pitch spread.
const cues = {
  tap: [.103,.123,.055,.07], start: [.239,.198,.14,.04], reset: [.214,.156,.12,.07],
  ice: [.169,.221,.056,.124], glass: [.398,.236,.081,.035],
  bump: [.154,.238,.081,.104], release: [.198,.217,.38,.055],
  warn: [.258,.183,.21,.071], slurp: [.312,.196,.146,.092],
  block: [.232,.276,.155,.052], shake: [.473,.182,.23,.049],
  tilt: [.486,.17,.39,.072], gulp: [.567,.319,.26,.074],
  caught: [.497,.328,.32,.047], lose: [.352,.155,.27,.0], win: [.895,.197,.33,.0],
  eddy: [1.153], tube: [1.429]
};

// Build independent grains in short blocks. A whole ice impact or splash
// only costs a single audio source at playback, regardless of droplet count.
function score(name) {
  const roll = rand(23281 + 331 * name.length + 571 * name.charCodeAt(0));
  const n = Math.round(cues[name][0] * sr);
  const cross = cues[name].length === 1 ? 1680 : 0;
  const data = new Float32Array(n + cross), jobs = [];
  function layer(time, duration, render) {
    const base = Math.round(sr * time), end = Math.min(data.length - base, Math.ceil(duration * sr));
    if (end <= 0) return;
    let i = 0;
    jobs.push(count => {
      const used = Math.min(end - i, count);
      render(base,i,i + used); i += used;
      return i === end ? used : -used;
    });
  }
  // Exponentially damped mode, useful for the inharmonic partials of glass.
  function mode(t, hz, d, a) {
    const k = tau * hz / sr, r = Math.exp(-1 / (sr * d)), c = 2 * r * Math.cos(k), r2 = r * r;
    let y = a * Math.sin(k), z = 0;
    layer(t, d * 5.4, (base,start,end) => {
      let A=y, B=z;
      for (let i=start; i<end; ++i) {
        const v = A; A = c * A - r2 * B; B = v;
        data[base + i] += v * Math.min(1, i / 15);
      }
      y=A; z=B;
    });
  }
  // Pressure increases as an entrained air pocket contracts. Tiny grains
  // have a higher resonant frequency and much shorter tails than large ones.
  function plip(t, hz, d, a, rise = .72) {
    const r = Math.exp(-1 / (sr * d)), b = Math.exp(-1 / (sr * d * .83)), k = tau * hz / sr;
    const attack = 1 / Math.min(49, sr * d * .22);
    let phase = 0, bend = 1;
    layer(t, d * 5, (base,start,end) => {
      let angle=phase, shift=bend, amp=a;
      for (let i=start; i<end; ++i) {
        angle += k * (1 + rise * (1 - shift));
        amp *= r; shift *= b;
        data[base + i] += Math.min(1, i * attack) * Math.sin(angle) * amp;
      }
      phase=angle; bend=shift; a=amp;
    });
  }
  function drops(t, length, count, hz, d, a) {
    for (let i = 0; i < count; ++i) {
      const v = (i + .5 + roll() * .48) / count, f = 1.06 + .57 * roll();
      plip(t + v * length, hz * f, d / f, a * (.78 + .38 * roll()), .68 + .34 * roll());
    }
  }
  // A band-limited rush with a slowly changing envelope.
  function air(t, hz, d, a, attack = .002) {
    const h = 1 - Math.exp(-tau * hz / sr), l = 1 - Math.exp(-tau * hz * .25 / sr);
    const r = Math.exp(-1 / (sr * d)), f = 1 / (attack * sr);
    let upper = 0, lower = 0, flow = 0;
    layer(t, d * 5, (base,start,end) => {
      let hi=upper,lo=lower,tide=flow,amp=a;
      for (let i=start; i<end; ++i) {
        const x = roll(); hi += h * (x - hi); lo += l * (x - lo);
        tide += .008 * (roll() - tide); amp *= r;
        data[base + i] += (hi - lo) * amp * (.65 + 6 * Math.abs(tide)) * Math.min(1, i * f);
      }
      upper=hi; lower=lo; flow=tide; a=amp;
    });
  }
  function clink(t, gain, pitch, rim) {
    const modes = rim ? [[716,.037,.22],[1459,.081,.45],[1493,.064,.2],[2515,.041,.23],
      [3634,.026,.15],[5316,.015,.055]] : [[638,.009,.13],[1733,.013,.35],[2218,.018,.27],
      [3423,.011,.35],[4861,.009,.18],[6040,.004,.09]];
    for (const [hz, d, a] of modes) mode(t, hz * pitch, d, a * gain);
    air(t, 5800, .004, gain * 1.28, .0004);
    plip(t + .006, 344 * pitch, .008, gain * .22, .26);
  }
  function sip(t, hz, gain) {
    air(t, 1650, .051, .91 * gain, .021);
    plip(t, hz, .022, .55 * gain, .48);
    drops(t + .003, .082, 6, hz * 1.86, .007, .256 * gain);
    drops(t + .018, .053, 4, hz * 4.73, .004, .123 * gain);
  }
  switch (name) {
    case 'eddy':
      for (let i = 0; i < 13; i++) air(.101 * i, 714 + 189 * roll(), .044, .45, .031);
      drops(0,1.24,52,476,.006,.096); drops(0,1.24,51,1260,.004,.041);
      drops(0,1.24,17,314,.011,.129);
      break;
    case 'tube':
      for (let i = 0; i < 27; i++) {
        const t = i * .056, a = .84 + .39 * roll();
        air(t, 1960, .031, .67 * a, .014);
        drops(t, .054, 3, 725, .006, .199 * a);
        drops(t, .054, 2, 1438, .004, .081 * a);
        if (i % 3 === 1) sip(t + roll() * .029, 314 + 82 * roll(), .51 + .25 * roll());
      }
      break;
    case 'tap':
      plip(.001,491,.009,.48,.48); air(.001,1890,.012,.69); mode(.004,284,.011,.28);
      break;
    case 'start':
      plip(.002,335,.017,.51,.77); plip(.052,612,.014,.19,.59);
      air(.006,1245,.035,.83,.012); drops(.008,.117,12,823,.006,.08);
      break;
    case 'reset':
      air(.002,1155,.041,1.57,.013); drops(.015,.116,11,648,.007,.20); clink(.036,.25,.87,false);
      break;
    case 'glass':
      clink(.001,1,1,true); clink(.014,.39,.92,false);
      drops(.008,.058,8,740,.006,.058);
      break;
    case 'ice':
      clink(.001,1,1,false); clink(.024,.38,1.107,false);
      air(.007,1560,.028,.68); drops(.007,.064,11,988,.006,.103);
      break;
    case 'bump':
      air(.001,909,.014,1.17); plip(.001,403,.025,.54,-.62);
      plip(.021,318,.014,.28,.83); drops(.018,.061,9,741,.006,.105);
      break;
    case 'release':
      plip(.001,286,.017,.46,1.04); plip(.057,766,.012,.28,.69);
      air(.001,1333,.033,.9,.012); drops(.005,.093,12,859,.005,.11);
      break;
    case 'warn':
      air(.001,1962,.059,1.33,.055);
      plip(.027,578,.015,.21,.34); plip(.111,811,.016,.27,.32);
      drops(.061,.11,12,1160,.005,.068);
      break;
    case 'slurp':
      sip(.002,389,.72); sip(.081,298,.78); sip(.148,367,.94);
      air(.069,2870,.053,.63,.026);
      break;
    case 'block':
      clink(.001,.57,1.06,false); air(.001,948,.026,1.6);
      plip(.009,475,.016,.73,-.64); plip(.031,285,.012,.25,.47); mode(.01,144,.034,.35);
      break;
    case 'shake':
      for (const t of [.001,.141,.247]) {
        air(t,1106,.06,1.05,.029); drops(t,.11,13,563,.008,.192);
      }
      clink(.047,.48,.97,true); clink(.195,.56,1.1,false); clink(.288,.31,.95,true);
      break;
    case 'tilt':
      air(.01,954,.118,1.35,.111); drops(.012,.364,29,406,.009,.154);
      drops(.011,.346,17,863,.005,.091); clink(.124,.19,.9,true); clink(.198,.27,.87,false);
      break;
    case 'gulp':
      air(.004,993,.149,1.36,.053); drops(.004,.39,37,579,.007,.139);
      sip(.006,271,.5); sip(.092,234,.58); sip(.186,195,.87); sip(.314,275,.57);
      plip(.16,174,.057,.37,.48); plip(.322,223,.036,.33,-.39);
      break;
    case 'caught':
      air(.003,1681,.086,1.16,.041);
      for (let i = 0; i < 5; ++i) sip(.043 * i, 266 + i * 62, .44 + i * .124);
      plip(.227,307,.025,.75,1.42); mode(.241,213,.027,.29);
      drops(.256,.085,13,1080,.007,.117);
      break;
    case 'lose':
      air(.002,1370,.034,.52);
      plip(.001,381,.026,.44,.47); plip(.127,227,.038,.39,.21);
      break;
    case 'win':
      for (const [t, hz] of [[.002,659.26],[.121,830.61],[.248,987.77],[.391,1318.5]]) {
        mode(t,hz,.093,.39); mode(t,1.012 * hz,.072,.112);
        mode(t,2.61 * hz,.047,.087); mode(t,3.72 * hz,.026,.036);
        air(t,3410,.006,.35); plip(t + .008,.53 * hz,.013,.155,.41);
      }
      break;
  }
  let index = 0, cursor = 0, peak = .000001;
  return {
    data, n, done: false,
    build(limit) {
      let budget = limit;
      while (index < jobs.length && budget > 0) {
        const used = jobs[index](Math.min(1024,budget));
        if (used > 0) index++;
        budget -= Math.abs(used);
      }
      if (index < jobs.length || budget <= 0) return false;
      const stop = Math.min(n, cursor + budget);
      for (let j = cursor; j < stop; j++) {
        let v = data[j];
        if (cross) {
          // Wrap the undipped tail into the first samples to join the loop.
          if (j < cross) v += (data[j + n] - v) * (1 - j / cross);
        } else {
          if (j >= 195) v += data[j - 195] * .077;
          if (j >= 428) v += data[j - 428] * .051;
          v *= Math.min(1, j / 17, (n - j - 1) / 313);
        }
        data[j] = v;
        peak = Math.max(peak, Math.abs(v));
      }
      cursor = stop;
      if (cursor !== n) return false;
      this.peak = peak; this.done = true; jobs.length = 0;
      return true;
    }
  };
}

const bank = new Map(), pending = new Map(), beds = new Map(), active = new Map(), last = new Map();
const todo = ['start','tap','bump','ice','glass','eddy','warn','tube','slurp','block','caught','win','release','reset','shake','lose','tilt','gulp'];
let ctx, bus, asleep = true, armed = false, muted = false, held = false, warming = false;
let fault = false, timer = 0, lastTick = -1, trapped = false, restTime = 0;
function build(name, count) {
  if (bank.has(name)) return true;
  if (!pending.has(name)) pending.set(name, score(name));
  const job = pending.get(name);
  return job.done || job.build(count);
}
function pcm(name) {
  if (bank.has(name)) return bank.get(name);
  build(name, Infinity);
  const {data, n, peak} = pending.get(name);
  const buffer = ctx.createBuffer(1, n, sr), dest = buffer.getChannelData(0);
  for (let i=0; i<n; i++) dest[i] = data[i] / peak;
  bank.set(name, buffer); pending.delete(name);
  return buffer;
}
function voice(key, loop, gain, pitch, x) {
  const n = ctx.createBufferSource(), g = ctx.createGain();
  n.buffer = pcm(key); n.loop = loop; g.gain.value = gain; n.playbackRate.value = pitch;
  n.connect(g);
  const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  if (p) { p.pan.value = pan(x); g.connect(p); p.connect(bus); }
  else g.connect(bus);
  n.onended = () => {
    n.disconnect(); g.disconnect(); if (p) p.disconnect();
    active.delete(n);
  };
  n.start(ctx.currentTime);
  return {node:n, gain:g.gain, rate:n.playbackRate, pan:p && p.pan};
}
function loops() {
  if (asleep || !ctx) return;
  for (const name of ['eddy','tube']) {
    if (!beds.has(name) && (pending.get(name)?.done || bank.has(name))) {
      beds.set(name,voice(name,true,0,1,0));
    }
  }
}
function warm() {
  if (fault || muted || doc?.hidden || warming || !todo.length || !(w.AudioContext || w.webkitAudioContext)) return;
  warming = true;
  const run = safe(deadline => {
    warming = false;
    if (muted || doc?.hidden) return;
    const start = w.performance.now();
    do {
      if (build(todo[0], 4096)) todo.shift();
    } while (todo.length && (!deadline || deadline.didTimeout || deadline.timeRemaining() > 1.4) && w.performance.now() - start < 1.8);
    loops(); warm();
  });
  if (w.requestIdleCallback) w.requestIdleCallback(run, {timeout:38});
  else w.setTimeout(run, 17);
}
function glide(param, value, time) { param.setTargetAtTime(value,ctx.currentTime,time); }
function stopShots() {
  for (const [node,{gain}] of active) {
    try { glide(gain,0,.0036); node.stop(ctx.currentTime+.025); } catch (_) {}
  }
  active.clear(); last.clear();
}
function sleep() {
  if (!ctx || asleep) return;
  asleep = true; trapped = false;
  glide(bus.gain,0,.005);
  for (const b of beds.values()) glide(b.gain,0,.004);
  stopShots();
  timer = w.setTimeout(() => {
    if (!asleep || !ctx || ctx.state === 'closed') return;
    try { Promise.resolve(ctx.suspend()).catch(() => {}); } catch (_) {}
  },49);
}
function wake() {
  if (!armed || muted || fault || held || doc?.hidden) return;
  if (!ctx || ctx.state === 'closed') {
    const Context = w.AudioContext || w.webkitAudioContext;
    if (!Context) return;
    ctx = new Context(); bus = ctx.createGain(); bus.gain.value = 0; bus.connect(ctx.destination);
    beds.clear(); active.clear(); last.clear(); asleep = true;
  }
  if (ctx.state !== 'running') Promise.resolve(ctx.resume()).catch(() => {});
  if (!asleep) return;
  w.clearTimeout(timer);
  asleep = false; lastTick = -1; restTime = ctx.currentTime;
  glide(bus.gain,.92,.005); loops(); warm();
}
function play(name, strength = 1, detail = {}) {
  if (asleep || !ctx || !Object.prototype.hasOwnProperty.call(cues,name) || cues[name].length < 2) return;
  const t = ctx.currentTime, force = unit(strength);
  const hit = name === 'ice' || name === 'bump';
  if (hit && force < .055) return;
  if (name === 'ice' && detail?.kind === 'rim') name = 'glass';
  const [,level,interval,spread] = cues[name];
  if (t - (last.get(name) ?? -2) < interval) return;
  if (name === 'reset' || name === 'start' || name === 'win' || name === 'caught') {
    stopShots(); trapped = false;
  }
  // Some WebViews defer onended notifications, even though the PCM is over.
  for (const [node,v] of active) if (v.end <= t) active.delete(node);
  if (active.size >= 8 || (hit && active.size >= 5)) return;
  last.set(name,t); restTime = t;
  const surface = name === 'bump' && detail?.kind === 'rim' ? .89 : 1;
  const volume = level * surface * (hit ? Math.pow(force,.69) : .34 + .66 * Math.sqrt(force));
  const rate = surface * (1 + vary() * spread + (hit ? .06 * (.5-force) : 0));
  const b = voice(name,false,volume,rate,detail?.x || 0);
  active.set(b.node,{gain:b.gain,end:t+b.node.buffer.duration/rate});
}
function mix(key, volume, speed, x, time) {
  const b = beds.get(key);
  if (!b) return;
  glide(b.gain,volume,time); glide(b.rate,speed,.061);
  if (b.pan) glide(b.pan,pan(x),.055);
}
function tick(dt, s) {
  if (!s || asleep || !ctx) return;
  const now = ctx.currentTime;
  if (now - lastTick < .026) return;
  lastTick = now;
  if (s.phase !== 'play') {
    mix('eddy',0,1,0,.042); mix('tube',0,1,0,.026); trapped = false;
    if (now - restTime > 1.27) sleep();
    return;
  }
  restTime = now;
  const q = s.pearl, danger = unit(s.danger), trap = unit(q.trap);
  if (trapped && trap < .056) { trapped = false; play('release',.78,q); }
  if (trap > .45) trapped = true;
  // Rapid motion sheds a wake, slowly drifting ice should be silent.
  const velocity = unit((Math.hypot(q.vx,q.vy)-16)/312);
  let ice = 0;
  for (const f of s.ice || []) ice = Math.max(ice,unit((Math.hypot(f.vx,f.vy)-27)/247));
  const tilt = s.tilt ? unit(Math.hypot(s.tilt.x,s.tilt.y)) : 0;
  const wake = unit((s.down ? 1:.67) * Math.sqrt(velocity) + .27 * ice + .28 * tilt);
  let draw = 0, pitch = 1, x = 0;
  for (const straw of s.straws || []) {
    const gap = Math.hypot(straw.x-q.x,straw.y-q.y);
    const near = unit(1-(gap-26)/144), pressure = unit(straw.power), seal = unit(straw.blocked);
    const pull = pressure * (.15 + .78 * near + .13 * danger) * (1-.91 * seal) + unit(straw.warning) * .058;
    if (pull > draw) {
      draw = pull; x = straw.x;
      pitch = .82 + .15 * pressure + .25 * near + .12 * trap - .35 * seal;
    }
  }
  if (s.rim && unit(s.rim.power) * (.48 + .42 * danger) > draw) {
    draw = unit(s.rim.power) * (.48 + .42 * danger);
    x = 159 * Math.cos(s.rim.angle); pitch = .68 + .12 * danger;
  }
  mix('eddy',.119 * wake,.69 + .46 * velocity + .15 * ice,q.x,.039);
  mix('tube',.198 * unit(draw),pitch,x,.027);
}
function safe(fn) {
  return (...args) => {
    if (fault) return;
    try { fn(...args); } catch (_) {
      fault = true;
      try { bus.disconnect(); Promise.resolve(ctx.close()).catch(() => {}); } catch (_) {}
    }
  };
}
w.PearlSound = {
  enable: safe(on => { muted = !on; if (muted) sleep(); else { warm(); wake(); } }),
  unlock: safe(() => { armed = true; held = false; wake(); }),
  suspend: safe(() => { held = true; sleep(); }),
  tick: safe(tick), event: safe(play)
};
doc?.addEventListener('visibilitychange',safe(() => { if (doc.hidden) sleep(); }));
w.addEventListener?.('pagehide',safe(sleep));
safe(warm)();
})(globalThis);
