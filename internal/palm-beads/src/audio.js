/* Original bead-and-board foley. All buffers are computed locally. */
(() => {
  'use strict';
  const RATE = 24000, TAU = 2 * Math.PI;
  const clamp = x => Math.min(1, Math.max(0, +x || 0));
  const fade = x => .5 - .5 * Math.cos(Math.PI * clamp(x));
  function random(seed) {
    let state = seed >>> 0;
    return (a = 0, b = 1) => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return a + (b - a) * (state / 4294967296);
    };
  }
  // Pink paper, a polished iron and tiny plastic caps all have different
  // contact spectra. Cascade two Butterworth sections and calibrate the RMS.
  function band(n, lo, hi, rng) {
    const v = new Float32Array(n);
    for (let i = 0; i < n; i++) v[i] = rng(-1, 1) + rng(-1, 1);
    for (const [hz, high] of [[lo, true], [hi, false]]) {
      const w = TAU * hz / RATE, c = Math.cos(w), a = Math.sin(w) * Math.SQRT1_2;
      const g = .5 * (1 + (high ? c : -c)) / (1 + a);
      const b = high ? -2 * g : 2 * g, j = -2 * c / (1 + a), k = (1 - a) / (1 + a);
      let p = 0, q = 0;
      for (let i = 0; i < n; i++) {
        const x = v[i], y = g * x + p;
        p = b * x - j * y + q;
        q = g * x - k * y;
        v[i] = y;
      }
    }
    let energy = 0;
    for (let i = 0; i < n; i++) energy += v[i] * v[i];
    const gain = Math.sqrt(n / (energy || 1));
    for (let i = 0; i < n; i++) v[i] *= gain;
    return v;
  }
  function mode(t, hz, decay, attack = .00019, droop = .021) {
    return Math.sin(TAU * hz * (t + .0038 * droop * (1 - Math.exp(-t / .0038))))
      * (1 - Math.exp(-t / attack)) * Math.exp(-t / decay);
  }
  function layered(n, rng, layers) {
    const y = new Float32Array(n);
    for (const [lo, hi, a] of layers) {
      const x = band(n, lo, hi, rng);
      for (let i = 0; i < n; i++) y[i] += a * x[i];
    }
    return y;
  }
  // A hollow bead hits acrylic, rebounds and briefly skims the peg. The
  // resonances of the tray stay low even on the high, bright beads.
  function bead(tiny, seed) {
    const rng = random(seed), n = Math.round(RATE * .089);
    const y = new Float32Array(n), body = band(n, 920, 5650, rng), dust = band(n, 710, 5700, rng);
    const pitch = rng(.79, 1.22), q = rng(.88, 1.10), d = rng(.89, 1.12);
    const rebound = Math.floor(rng(.011, .021) * RATE), k = rng(.12, .22);
    let energy = 0;
    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      const ring = .41 * mode(t, 1560 * pitch, .0049 * d)
        + .205 * mode(t, 2510 * pitch, .0038 * d)
        + .13 * mode(t, 3960 * pitch, .0028 * d)
        + .073 * mode(t, 5580 * pitch, .0018 * d);
      const tap = .210 * mode(t, 352 * q, .0092) + .10 * mode(t, 549 * q, .0064)
        + .094 * mode(t, 817 * q, .006) + .081 * mode(t, 193 * q, .012, .0009, .045);
      const p = (tiny ? .38 : .70) * ring + (tiny ? .42 : .95) * tap
        + .216 * body[i] * (1 - Math.exp(-t / .00015)) * Math.exp(-t / .0029)
        + .044 * dust[i] * (1 - Math.exp(-t / .00075)) * Math.exp(-t / .007);
      energy += p * p;
      y[i] += p;
      if (!tiny && i + rebound < n) {
        y[i + rebound] += k * (ring + .12 * mode(t, 922, .0049));
        y[i] += dust[i] * .028 * (1 - Math.exp(-t / .005)) * Math.exp(-t / .013);
      }
    }
    const norm = (tiny ? 4.3 : 5.3) * Math.SQRT1_2 / Math.sqrt(energy);
    for (let i = 0; i < n; i++) y[i] *= norm * fade((n - i) / 350);
    return y;
  }
  function touch(heavy) {
    const n = Math.round(RATE * .185), y = new Float32Array(n);
    const dust = band(n, heavy ? 110 : 450, heavy ? 1130 : 3900, random(32));
    const bump = Math.round(.023 * RATE);
    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      if (heavy) {
        const v = .35 * mode(t, 147, .023, .0021, .09)
          + .22 * mode(t, 267, .016, .0009, .05) + .18 * mode(t, 435, .010, .00045, .08);
        y[i] += v + .141 * dust[i] * (1 - Math.exp(-t / .0008)) * Math.exp(-t / .008);
        if (i + bump < n) y[i + bump] += .17 * v;
      } else {
        y[i] = .13 * mode(t, 680, .013) + .19 * mode(t, 1280, .01)
          + .06 * mode(t, 2332, .005) + .086 * dust[i] * Math.exp(-t / .005);
      }
    }
    return y;
  }
  function sing() {
    const y = new Float32Array(Math.round(RATE * 1.66));
    for (let i = 0; i < y.length; i++) {
      const t = i / RATE;
      y[i] = (.068 * mode(t, 987.766, .34, .005, 0) + .014 * mode(t, 1984.5, .078, .0021, 0)
        + .003 * mode(t, 3710, .044, .0017, 0) + .021 * mode(t, 986.2, .42, .016, 0))
        * fade((y.length - i) / (RATE * .38));
    }
    return y;
  }
  function material(kind) {
    const iron = kind === 'iron', paper = kind === 'paper', peel = kind === 'peel';
    const rng = random(iron ? 913 : peel ? 914 : 915);
    const n = Math.round((paper ? .62 : iron ? 1.77 : 1.41) * RATE);
    const seam = paper ? 0 : Math.round(.07 * RATE), len = n + seam;
    const mix = layered(len, rng, iron
      ? [[120, 485, .051], [380, 1340, .035], [1400, 3950, .025], [3700, 8100, .012]]
      : [[440, 1470, .030], [1450, 5010, .029], [4320, 9420, .009], [112, 447, .016]]);
    if (!iron) {
      // Small, short paper creases have independent attack and decay times.
      const pop = band(len, 610, 4860, rng);
      for (let j = 0; j < (peel ? 288 : 66); j++) {
        const start = Math.floor(rng(0, len)), gain = rng(.007, .076), tau = rng(.0015, .0068);
        for (let k = 0; k < 690 && start + k < len; k++) {
          const s = k / RATE;
          mix[start + k] += gain * pop[start + k] * (1 - Math.exp(-s / .00068)) * Math.exp(-s / tau);
        }
      }
    }
    const edge = paper && band(len, 160, 775, rng);
    let pulse = 0, flutter = 0;
    for (let i = 0; i < len; i++) {
      const t = i / RATE, u = i / n;
      pulse = .998 * pulse + .002 * rng(-1, 1);
      flutter = .982 * flutter + .018 * rng(-1, 1);
      const shape = .82 + .108 * Math.sin(t * 17) + .079 * Math.sin(t * 37 + 1.4);
      mix[i] *= Math.max(.20, shape + 4.1 * pulse + 1.4 * flutter);
      if (paper) {
        mix[i] *= fade(t / .094) * fade((.62 - t) / .13);
        const s = t - .515;
        if (s > 0) mix[i] += .116 * edge[i] * (1 - Math.exp(-s / .005)) * Math.exp(-s / .026) * fade((n - i) / 650);
      }
    }
    for (let i = 0; i < seam; i++) {
      const a = TAU * i / (4 * seam);
      mix[i] = Math.cos(a) * mix[n + i] + Math.sin(a) * mix[i];
    }
    return mix.subarray(0, n);
  }
  function engine(ctx, clock) {
    const rng = random(126725), buffers = new Map();
    const bus = ctx.createGain(), level = ctx.createGain(), output = ctx.createGain();
    const high = ctx.createBiquadFilter(), low = ctx.createBiquadFilter();
    high.type = 'highpass'; high.frequency.value = 55; high.Q.value = -3;
    low.type = 'lowpass'; low.frequency.value = 10600; low.Q.value = -3;
    const limiter = ctx.createWaveShaper();
    limiter.curve = Float32Array.from({length: 1025}, (_, i) => .794 * Math.tanh(1.23 * (i / 512 - 1)));
    bus.connect(high); high.connect(low); low.connect(limiter); limiter.connect(level); level.connect(output);
    output.connect(ctx.destination);
    // Very early reflections only. No feedback, no music bed.
    for (const [ms, volume] of [[3.1,.118],[5.9,.089],[9.8,.059],[17.2,.040],[24.6,.029]]) {
      const delay = ctx.createDelay(.03), echo = ctx.createGain();
      delay.delayTime.value = ms / 1000; echo.gain.value = volume;
      bus.connect(delay); delay.connect(echo); echo.connect(high);
    }
    function sound(key) {
      if (buffers.has(key)) return buffers.get(key);
      const y = typeof key === 'number' ? bead(key >= 8, 141241 + key * 859)
        : key === 'tap' ? touch(false) : key === 'press' ? touch(true)
        : key === 'bell' ? sing() : material(key);
      const a = ctx.createBuffer(1, y.length, RATE);
      a.getChannelData(0).set(y);
      buffers.set(key, a);
      return a;
    }
    function voice(key, volume, pan, speed, start, loop = false) {
      const source = ctx.createBufferSource(), amp = ctx.createGain();
      source.buffer = sound(key); source.playbackRate.value = speed;
      source.loop = loop; amp.gain.value = volume;
      source.connect(amp);
      const pos = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (pos) {
        pos.pan.value = Math.max(-1,Math.min(1,pan));
        amp.connect(pos); pos.connect(bus);
      } else {
        amp.gain.value *= Math.SQRT1_2;
        amp.connect(bus);
      }
      const handle = {source, gain:amp.gain, pan:pos && pos.pan};
      source.onended = () => {
        source.disconnect(); amp.disconnect();
        if (pos) pos.disconnect();
      };
      source.start(start, loop ? rng(0,source.buffer.duration * .75) : 0);
      return handle;
    }
    let active, lastDown = -9, lastUp = -9, lastGlint = -9, lastUI = -9;
    let lastImpact = -9, nextImpact = -9, lastId = -1, enabled = true;
    let cluster = 0, length = .5, density = .8;
    const pan = x => (clamp(x ?? .5) - .5) * .85;
    function stop(at = clock()) {
      if (!active) return;
      const t = Math.max(at, active.start);
      const v = active.voice;
      v.gain.cancelScheduledValues(t);
      v.gain.setTargetAtTime(0, t, .015);
      v.source.stop(t + .095);
      active = null;
    }
    function glide(key, speed, x) {
      const t = clock(), iron = key === 'iron';
      if (active && (active.key !== key || t - active.last > .235)) stop(t);
      if (!active) {
        if (iron && t - lastDown > .18) {
          voice('press', .74, pan(x), rng(.94,1.03), t);
          lastDown = t;
        }
        active = {key, voice:voice(key,0,pan(x),1,t,true), last:t, start:t};
      }
      const v = active.voice, a = Math.sqrt(clamp(speed));
      const volume = iron ? .105 + .82 * a : 1.05 * a;
      v.gain.cancelScheduledValues(t);
      v.gain.setTargetAtTime(volume * (v.pan ? 1 : Math.SQRT1_2), t, .016);
      v.gain.setTargetAtTime(0, t + .076, .035);
      v.source.playbackRate.setTargetAtTime((iron ? .79 : .70) + a * (iron ? .32 : .57), t, .044);
      if (v.pan) v.pan.setTargetAtTime(pan(x),t,.028);
      // The stop time is renewed on every animation frame. A missed pointer-up
      // or a backgrounded tab cannot leave an infinite noise source playing.
      v.source.stop(t + .34);
      active.last = t;
    }
    function drop(count, x) {
      if (!(count > 0)) return;
      const t = clock(), p = pan(x);
      if (t < nextImpact) return;
      const first = t - lastImpact > .122, tiny = !first;
      let id = Math.floor(rng(0,8));
      if (id === lastId) id = (id + 3) % 8;
      lastId = id;
      const amount = Math.min(1, Math.log(1 + count) / 3.9);
      // Modulate the pace across a sweep. Break the display's 16 ms clock grid
      // with tiny offsets on the smaller impacts, never on the first contact.
      if (first || t > cluster + length) {
        cluster = t; length = rng(.39,.88); density = rng(.72,1.24);
      }
      const phase = clamp((t - cluster) / length);
      const arc = .59 + .41 * Math.sin(Math.PI * phase);
      const vol = first ? rng(.77,.90) : rng(.38,.79) * arc * (.81 + .23 * amount);
      const hit = first ? t : t + rng(.0001,.008);
      voice(id + (tiny ? 8 : 0),vol,p,rng(.91,1.03) + .11 * phase,hit);
      if (count > 1 && (first || rng() < .23 + .37 * amount)) {
        voice(8 + (id + 5) % 8,vol * rng(.21,.41),p + rng(-.15,.15),rng(.92,1.15),hit + rng(.004,.013));
      }
      lastImpact = t;
      nextImpact = t + rng(.011,.043) * (1 - .23 * amount) / (arc * density);
    }
    function accent() {
      const t = clock();
      if (t - lastGlint < .068) return;
      if (t - lastImpact > .045) voice(2 + Math.floor(rng(0,5)),.8,rng(-.15,.15),rng(1.03,1.15),t);
      if (t - lastGlint > .30) voice('bell',.215,rng(-.17,.17),1.249,t + .018);
      lastGlint = t;
    }
    function finish() {
      const t = clock();
      if (t - lastUp < .4) return;
      stop(t);
      voice('press',.23,.02,1.07,t);
      for (const [delay, pitch, gain, side] of [[.073,1,1,-.16],[.17,1.4983,.78,.075],[.327,2,.57,.21]]) {
        voice('bell',gain*1.22,side,pitch,t + delay);
      }
      lastUp = t;
    }
    function enable(on) {
      enabled = !!on;
      const t = clock();
      if (!enabled) stop(t);
      level.gain.cancelScheduledValues(t);
      level.gain.setTargetAtTime(enabled ? 1 : 0, t, .006);
    }
    function ui() {
      const t = clock();
      if (t - lastUI < .07) return;
      voice('tap',.44,0,rng(.94,1.07),t);
      lastUI = t;
    }
    function sheet() {
      const t = clock();
      stop(t);
      const v = voice('paper',.93,.27,1,t);
      if (v.pan) v.pan.linearRampToValueAtTime(-.25,t+.60);
    }
    const actions = {
      drop, accent, sheet, finish, ui, stop:() => stop(),
      rub:(speed,x) => glide('iron',speed,x),
      peel:(speed,progress) => glide('peel',speed,1-clamp(progress))
    };
    function call(name, args) {
      if (name === 'setEnabled') enable(args[0]);
      else if (enabled && Object.hasOwnProperty.call(actions,name)) actions[name](...args);
    }
    return {call,output,sound};
  }
  let ctx = null, mixer = null, enabled = true, waiting = false, activated = false;
  function warm() {
    if (waiting || !mixer) return;
    waiting = true;
    const keys = [0,8,1,9,'tap','press','paper','bell','iron','peel',2,10,3,11,4,12,5,13,6,14,7,15];
    function next() {
      if (!mixer || !keys.length) { waiting = false; return; }
      try { mixer.sound(keys.shift()); } catch { waiting = false; return; }
      if (keys.length) schedule();
    }
    function schedule() {
      if (window.requestIdleCallback) window.requestIdleCallback(next, {timeout:150});
      else window.setTimeout(next,40);
    }
    schedule();
  }
  function prepare() {
    if (!enabled) return false;
    try {
      if (!mixer || ctx.state === 'closed') {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC({latencyHint:'interactive'});
        mixer = engine(ctx, () => ctx.currentTime);
        if (!activated && ctx.state === 'running' && ctx.suspend) {
          const idle = ctx.suspend();
          if (idle && idle.catch) idle.catch(() => {});
        }
        warm();
      }
      return true;
    } catch {
      mixer = null;
      return false;
    }
  }
  function unlock() {
    const first = !activated;
    activated = true;
    if (!prepare()) return false;
    try {
      if ((first || ctx.state !== 'running') && ctx.resume) {
        const resumed = ctx.resume();
        if (resumed && resumed.catch) resumed.catch(() => {});
      }
      return true;
    } catch {
      mixer = null;
      return false;
    }
  }
  function fire(name, args) {
    if (!mixer || (!activated && name !== 'setEnabled')) return;
    try { mixer.call(name,args); } catch { /* Sound never blocks a gesture. */ }
  }
  function setEnabled(value) {
    enabled = !!value;
    if (enabled && (activated || navigator.userActivation?.isActive)) unlock();
    fire('setEnabled',[enabled]);
  }
  // The demo can render the real pointer-driven cues on a deterministic
  // timeline without capturing system audio. Event shape: [seconds,name,...args].
  async function render(events, duration, rate = 48000) {
    const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!AC) return null;
    const offline = new AC(2, Math.ceil(duration * rate), rate);
    let now = 0;
    const audio = engine(offline, () => now);
    for (const [time,name,...args] of events) {
      if (!Number.isFinite(time) || time < 0 || time >= duration) continue;
      now = time;
      audio.call(name,args);
    }
    return offline.startRendering();
  }
  const api = {
    unlock, setEnabled, render,
    get enabled() { return enabled; },
    getContext:() => ctx,
    get output() { return mixer && mixer.output; },
    connect(dst) { if (!mixer) return null; return mixer.output.connect(dst); }
  };
  for (const k of ['drop','accent','sheet','rub','peel','stop','finish','ui']) {
    api[k] = (...args) => fire(k,args);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) api.stop(); });
  window.BeadAudio = api;
  // Cold starts can stall the first drag on some desktops. Prepare the quiet,
  // suspended context on an idle frame. The user still activates sound.
  if (window.requestIdleCallback && !document.hidden) {
    window.requestIdleCallback(() => { if (!activated && !document.hidden) prepare(); }, {timeout:1300});
  }
})();

