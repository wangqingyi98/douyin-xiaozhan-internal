/* 毛球澡堂 · procedural foley. A gesture opens the mixer, no media files. */
(() => {
  'use strict';

  const rate = 24000, tau = Math.PI * 2;
  const unit = x => Math.max(0, Math.min(1, Number(x) || 0));
  const pan = x => Math.max(-1, Math.min(1, Number(x) || 0));
  const ease = x => (x = unit(x), x * x * (3 - 2 * x));
  const samples = seconds => new Float32Array(Math.ceil(seconds * rate));
  function random(seed) {
    let state = seed | 0;
    return (a = 0, b = 1) => {
      state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
      return a + (b - a) * ((state >>> 0) / 4294967296);
    };
  }

  // A stack of soft-edged noise bands. Normalize each band so the low end
  // can still be balanced when the same gesture goes from shower to dryer.
  function noise(n, rng, bands) {
    const out = new Float32Array(n), layer = new Float32Array(n);
    for (const [low, high, gain] of bands) {
      const a = 1 - Math.exp(-tau * low / rate);
      const b = 1 - Math.exp(-tau * high / rate);
      let s = 0, l = 0, m = 0, h = 0, k = 0;
      for (let i = 0; i < n; i++) {
        const x = rng(-1, 1);
        l += a * (x - l);
        m += a * (x - l - m);
        h += b * (x - l - m - h);
        k += b * (h - k);
        layer[i] = k;
        s += k * k;
      }
      const w = gain * Math.sqrt(n / Math.max(.001, s));
      for (let i = 0; i < n; i++) out[i] += w * layer[i];
    }
    return out;
  }

  // Air trapped in a water droplet rings higher as the bubble shrinks.
  // Fast attacks give the little plastic "pock" on the skin of a soap film.
  function ping(y, when, f, end, life, strength, attack = .00055, bend = .004) {
    const start = Math.round(rate * when);
    const n = Math.min(y.length - start, Math.ceil(rate * 6 * life));
    const fall = Math.exp(-1 / (life * rate));
    const glide = Math.exp(-1 / (bend * rate));
    let phase = 0, step = tau * (f - end) / rate, tail = tau * end / rate;
    for (let i = 0; i < n; i++) {
      phase += tail + step;
      step *= glide;
      y[start + i] += Math.sin(phase) * strength * ease(i / (attack * rate)) * ease((n - i) / 32);
      strength *= fall;
    }
  }

  function bed(key) {
    const soap = key === 'soap', air = key === 'dry', rinse = key === 'rinse';
    const rng = random(soap ? 732421 : air ? 34079 : rinse ? 114937 : 80217);
    const n = Math.round(rate * (soap ? 1.847 : air ? 1.609 : rinse ? 1.955 : 2.119));
    const seam = Math.round(.078 * rate), size = n + seam;
    const y = noise(size, rng, air
      ? [[73, 237, .032], [245, 675, .028], [525, 1540, .013], [1100, 2880, .007]]
      : soap
        ? [[176, 403, .009], [484, 1180, .006], [1280, 3160, .007]]
        : [[108, 365, .012], [360, 870, .008], [748, 1960, .009], [1460, 4480, rinse ? .011 : .008]]);
    if (soap) {
      // Very short fizz at the top, plus a soft, irregular low squelch.
      const fizz = noise(size, rng, [[1300, 4450, 1]]);
      for (let j = 0; j < 688; j++) {
        const at = Math.floor(rng(0, size)), len = Math.floor(rng(38, 156));
        const weight = rng(.004, .018);
        for (let k = 0; k < len && at + k < size; k++) {
          y[at + k] += fizz[at + k] * weight * ease(k / 9) * (1 - k / len) ** 2;
        }
      }
      for (let j = 0; j < 188; j++) {
        const f = rng(308, 1720);
        ping(y, rng(0, size / rate), f * 1.8, f, rng(.0014, .0049), rng(.012, .068), .00044, .0018);
      }
    } else if (!air) {
      // A soft bed of hundreds of impacts keeps the spray liquid between
      // the larger, gesture-synchronised droplets.
      for (let j = 0; j < 254; j++) {
        const f = rng(208, 960) * (rinse ? 1.22 : .91);
        ping(y, rng(0, size / rate), f, f * rng(1.28, 1.99), rng(.007, .017), rng(.008, .053), .001, .01);
      }
    }
    let gust = 0, ripple = 0;
    for (let i = 0; i < size; i++) {
      const t = i / rate;
      gust = .9992 * gust + .0008 * rng(-1, 1);
      ripple = .987 * ripple + .013 * rng(-1, 1);
      const drift = (air ? 5 : soap ? 14 : 9) * gust + (air ? .62 : 1.95) * ripple;
      const rub = soap ? .64 + .33 * Math.sin(12 * t + Math.cos(7 * t)) : .91;
      y[i] *= Math.max(.25, rub + drift);
      if (air) {
        const p = tau * 146 * t + .15 * Math.sin(19 * t);
        y[i] += .012 * Math.sin(p) + .010 * Math.sin(2 * p) + .0048 * Math.sin(4 * p);
      }
    }
    for (let i = 0; i < seam; i++) {
      const a = ease(i / seam) * Math.PI / 2;
      y[i] = Math.cos(a) * y[n + i] + Math.sin(a) * y[i];
    }
    return y.subarray(0, n);
  }

  function droplet(id) {
    const rng = random(538151 + id * 72335);
    const foam = id < 6, mud = id >= 12;
    const f = foam ? [381, 495, 781, 582, 932, 643][id] : mud ? rng(106, 171) : rng(293, 744);
    const y = samples(mud ? .24 : .175);
    const hiss = noise(y.length, rng, mud
      ? [[155, 530, .125], [560, 2220, .049]]
      : [[890, 2780, .056], [1940, 5280, .032]]);
    const life = mud ? .017 : foam ? .002 : .0063;
    for (let i = 0; i < y.length; i++) {
      const t = i / rate;
      y[i] = hiss[i] * ease(t / .00075) * Math.exp(-t / life);
    }
    if (mud) {
      ping(y, 0, f * 2.48, f * .74, .018, .38, .00094, .009);
      ping(y, .008, f * 1.06, f * 2.12, .024, .29, .0031, .014);
      ping(y, .036, f * 1.77, f * 3.15, .016, .22, .0031, .013);
      for (let j = 0; j < 12; j++) {
        const q = rng(220, 1260);
        ping(y, rng(.003, .11), q, q * rng(1.16, 1.81), rng(.004, .013), rng(.017, .079));
      }
    } else if (foam) {
      ping(y, 0, f * 2.48, f * .96, .0051, .35, .00036, .00165);
      ping(y, .0017, f * .59, f * 1.18, id & 1 ? .011 : .0155, .41, .0013, .0053);
      ping(y, 0, 3006, 2480, .0018, .17, .00021);
      ping(y, .015, f * 2, f * 1.51, .004, .062);
    } else {
      ping(y, .0004, f * .63, f * 1.58, .021, .39, .00135, .013);
      ping(y, 0, f * 1.63, f * 2.26, .0053, .104);
      ping(y, .005, f * .44, f * .7, .014, .13);
    }
    return y;
  }

  function touch() {
    const y = samples(.14);
    ping(y, 0, 580, 398, .016, .32);
    ping(y, 0, 1170, 932, .0085, .29);
    ping(y, 0, 2413, 1843, .0041, .16);
    ping(y, .012, 240, 193, .013, .115);
    return y;
  }
  function bell() {
    const y = samples(1.36);
    // Two detuned tines over the hollow body of the bath toy.
    ping(y, 0, 336, 329.63, .086, .20, .002);
    ping(y, 0, 666, 659.26, .201, .217, .0035);
    ping(y, .003, 657.01, 657.01, .24, .103, .0067);
    ping(y, 0, 1331, 1324.2, .091, .089, .0014);
    ping(y, .003, 2492, 2491, .036, .036);
    return y;
  }
  function puff() {
    const rng = random(29973), y = samples(.515);
    const fluff = noise(y.length, rng, [[90, 389, .072], [344, 970, .043], [1093, 2700, .036]]);
    for (let i = 0; i < y.length; i++) {
      const t = i / rate;
      const gust = ease(t / .027) * Math.exp(-t / .069);
      const plume = .54 * ease((t - .035) / .076) * ease((.355 - t) / .218);
      y[i] = fluff[i] * (gust + plume) * ease((.515 - t) / .05);
    }
    ping(y, .004, 294, 85, .042, .35, .0065, .026);
    ping(y, .031, 148, 457, .037, .285, .009, .046);
    ping(y, .097, 279, 683, .038, .153, .012, .048);
    for (let j = 0; j < 15; j++) {
      const f = rng(264, 898);
      ping(y, rng(.03, .22), f * 2.4, f, .007, rng(.031, .125));
    }
    return y;
  }

  // Each pet gets an individual call with its own pitch contour and
  // breath pattern. Time, pitch and mouth opening move independently.
  function meow() {
    // Closed-mouth hum, then the three resonances shift from ee to ow.
    const rng = random(17497), y = samples(.503);
    const air = noise(y.length, rng, [[760, 2200, .041], [130, 560, .052]]);
    const resonance = (hz, centre, width) => 1 / (1 + ((hz - centre) / width) ** 2);
    let phase = 0, jitter = 0, wobble = 0;
    for (let i = 0; i < y.length; i++) {
      const t = i / rate, u = i / y.length;
      const ee = ease((u - .089) / .27) * ease((.824 - u) / .43);
      const ow = ease((u - .29) / .33) * ease((1 - u) / .26);
      const f1 = 531 + 309 * ow, f2 = 1763 + 865 * ee - 814 * ow;
      const f3 = 2971 + 776 * ease((u - .19) / .35) * ease((.92 - u) / .39) - 989 * ow;
      const root = 308 + 340 * ease((u - .09) / .284) - 111 * ease((u - .43) / .45)
        - 222 * ease((u - .55) / .39) - 84 * ease((u - .85) / .11);
      jitter += .037 * (rng(-1, 1) - jitter);
      wobble += .007 * (rng(-1, 1) - wobble);
      const hz = 1.16 * root * (1 + (.004 + .044 * ee) * Math.sin(57 * t)
        + .178 * jitter + .47 * wobble + .013 * Math.cos(111 * t));
      phase += tau * hz / rate;
      let v = 0;
      for (let h = 1; h <= 12 && h * hz < 8500; h++) {
        const f = h * hz;
        const gain = (h === 1 ? .55 : .31 / h) + resonance(f, f1, 296) + .73 * resonance(f, f2, 381)
          + .49 * resonance(f, f3, 345) + .14 * resonance(f, 4533, 362);
        v += gain * Math.sin(h * phase + .2 * h * h) / Math.sqrt(h);
      }
      const purr = 1 + (.087 + .27 * ease((u - .56) / .31)) * Math.sin(t * 237) + .066 * Math.sin(t * 59);
      const level = ease(u / .14) * ease((1 - u) / .44) * (.44 + .61 * ee + .35 * ow);
      const hum = Math.sin(phase * .5);
      v *= .12 * (1 + air[i] * 1.2 + jitter * .44 + wobble * .85);
      v += air[i] * (.35 + .5 * u) + (.036 * hum + .009 * Math.sin(phase * 1.5)) * ease((u - .64) / .21);
      y[i] = .052 * hum * ease(u / .09) * ease((.314 - u) / .103)
        + .534 * Math.tanh(v * purr * 1.27) * level * (.4 + .6 * ease((u - .103) / .205));
    }
    return y;
  }
  const calls = [
    null,
    [[0, .16, 348, 700, 426, .23, .85], [.216, .221, 412, 589, 302, .34, .71]],
    [[0, .105, 634, 935, 763, .55, .81], [.125, .091, 669, 986, 843, .54, .74], [.272, .14, 741, 1066, 935, .56, .68]],
    [[0, .184, 149, 303, 171, .34, .95], [.211, .203, 194, 252, 132, .54, .78]],
    [[0, .129, 279, 512, 313, .52, .75], [.145, .338, 303, 766, 474, .58, .91]]
  ];
  // [timbre, syllables...]. Each syllable has a start/duration (ms), a
  // three-point pitch contour (Hz), time of the bend and its relative gain.
  // Entries start at 5. The last sound belongs to the bath duck.
  const visitors = [
    ['coo', [0,215,248,418,282,.32,1], [232,192,322,526,441,.68,.80]], // panda
    ['woof',[0,166,301,545,211,.20,1], [205,208,351,616,241,.22,.89]], // shiba
    ['chirp',[0,104,494,721,378,.27,.78], [119,104,624,852,490,.34,.77], [249,162,492,899,651,.74,.93]], // raccoon
    ['moo', [0,486,167,267,152,.34,1]], // calf
    ['purr',[0,298,151,274,194,.61,.82], [324,142,174,389,131,.26,.79]], // koala
    ['reed',[0,177,469,692,586,.62,.65], [175,312,546,766,410,.28,.90]], // fawn
    ['oink',[0,121,212,451,194,.43,.84], [157,260,261,672,216,.48,.94]], // piglet
    ['baa',[0,443,272,481,266,.38,.94]], // lamb
    ['growl',[0,146,153,279,150,.39,.84], [179,295,226,439,161,.36,.91]], // tiger
    ['snort',[0,305,122,247,139,.73,.93], [325,138,157,193,148,.25,.67]], // bear
    ['roar',[0,495,121,305,121,.34,1]], // lion
    ['hoot',[0,228,457,570,445,.18,.91], [282,161,395,461,376,.29,.78]], // owl
    ['reed',[0,148,281,601,471,.55,.91], [175,238,316,685,265,.56,.89]], // penguin
    ['tweet',[0,98,1132,1811,1051,.39,.83], [129,80,1234,1781,1206,.35,.73], [266,124,1219,2054,1561,.65,.88]], // chick
    ['woof',[0,129,254,439,224,.39,.77], [148,112,316,472,227,.38,.80], [291,175,278,469,218,.27,.93]], // seal
    ['coo',[0,134,415,606,512,.56,.79], [150,211,541,950,526,.48,.90]], // otter
    ['sniff',[0,117,330,424,250,.39,.72], [145,139,310,457,275,.41,.69], [307,136,507,849,463,.43,.93]], // hedgehog
    ['brass',[0,453,203,543,261,.49,.92]], // elephant
    ['chirp',[0,138,536,792,649,.48,.79], [181,261,518,813,397,.21,.96]], // red panda
    ['tweet',[0,72,786,1218,1008,.51,.89], [77,92,931,1396,1036,.51,.83], [208,110,737,1222,785,.4,.91]], // hamster
    ['chirp',[0,74,745,999,573,.25,.88], [95,67,803,1085,619,.18,.83],
      [207,75,811,1259,740,.73,.83], [301,119,931,1333,804,.58,.90]], // squirrel
    ['miaow'], // Siamese
    ['purr',[0,192,157,229,148,.25,.76], [203,275,371,633,246,.34,.94]], // snow leopard
    ['sparkle',[0,162,459,729,637,.65,.77], [165,285,630,943,461,.39,.83]], // unicorn
    ['tweet',[0,119,1866,2050,971,.14,.86], [161,139,1608,1971,883,.17,.83], [322,108,1211,1513,728,.15,.71]], // bat
    ['quack',[0,207,315,438,277,.21,.89], [240,134,332,479,274,.22,.77]]
  ];
  // Harmonic colour, subharmonic, air, vibrato speed and depth, pulse depth.
  const colours = {
    coo:    [.41,.13,.64,10,.036,.06],
    woof:   [.96,.55,1.8,15,.049,.16],
    chirp:  [.48,.25,.83,23,.063,.24],
    moo:    [1.2,.28,.56,6,.021,.045],
    purr:   [.78,.36,.96,27,.034,.37],
    reed:   [.97,.20,1.08,13,.059,.18],
    snort:  [.75,.52,1.58,15,.036,.18],
    oink:   [1.15,.38,1.43,21,.056,.29],
    baa:    [1.0,.19,.98,12,.104,.32],
    growl:  [1.02,.64,1.48,18,.068,.23],
    roar:   [1.29,.76,1.87,26,.068,.28],
    hoot:   [.10,.08,.53,7,.017,.04],
    tweet:  [.13,.10,.61,19,.029,.05],
    sniff:  [.51,.22,1.63,16,.038,.13],
    brass:  [1.21,.32,.94,13,.068,.14],
    sparkle:[.22,.06,.46,12,.035,.10],
    quack:  [1.25,.08,.66,32,.021,.18]
  };
  function guestVoice(id) {
    const [kind, ...notes] = visitors[id - 5], rng = random(4774 + id * 54713);
    const y = samples(.518);
    if (kind === 'miaow') {
      // A short lilting call followed by the kitten's little nasal trill.
      const source = meow();
      for (let i = 0; i < y.length; i++) {
        const u = i / y.length, k = i * (1.16 + .13 * ease(u / .4) - .2 * ease((u - .47) / .49));
        const j = Math.floor(k);
        if (j + 1 < source.length) y[i] = source[j] + (k - j) * (source[j + 1] - source[j]);
      }
      ping(y, .355, 364, 632, .038, .126, .014, .042);
      return y;
    }
    const [colour, sub, air, hz, depth, amp] = colours[kind];
    const breath = noise(y.length, rng, [[230, 790, .022], [930, 3190, .023]]);
    for (const [start, ms, from, top, to, pivot, volume] of notes) {
      let phase = 0, jitter = 0;
      for (let i = 0; i < ms * 24; i++) {
        const k = start * 24 + i, t = i / rate, u = i / (ms * 24);
        const glide = ease(u / pivot), tail = ease((u - pivot) / (1 - pivot));
        const f = from + glide * (top - from) + tail * (to - top);
        const jaw = ease(u / .31) * ease((1 - u) / .4);
        const buzz = Math.sin(tau * hz * t + .46 * Math.sin(32 * t));
        jitter += .047 * (rng(-1, 1) - jitter);
        phase += tau * f / rate * (1 + depth * buzz + air * jitter * .071);
        const v = Math.sin(phase), o = Math.sin(phase * 2 + .5);
        let tone = .125 * v + .119 * sub * Math.sin(phase * .5)
          + colour * ((.042 + .049 * jaw) * o + .055 * Math.sin(phase * 3 + .8)
          + .031 * jaw * Math.sin(phase * 4) + .019 * Math.sin(phase * 5));
        if (kind === 'moo') tone = .094 * v + .125 * o + .062 * Math.sin(3 * phase) * jaw;
        if (kind === 'sniff') tone *= start < 300 ? .53 : .94;
        if (kind === 'hoot') tone *= 1.14;
        if (kind === 'growl' || kind === 'woof') tone += .058 * Math.sin(phase * 1.5 + jaw) * jaw;
        if (kind === 'brass') tone += .064 * Math.sin(phase * 4.1 + .87 * v);
        if (kind === 'roar') tone = Math.tanh(tone * 3.8 + .41 * Math.sin(phase * 1.5)) * .28;
        if (kind === 'oink') tone += .079 * Math.sin(phase * 2.5 + 1.45 * v);
        if (kind === 'quack') tone = .078 * v + .086 * o + .14 * Math.sin(phase * 3 + .49 * v)
          + .078 * Math.sin(phase * 4.013 + .87 * v) + .054 * Math.sin(phase * 5);
        if (kind === 'sparkle') tone += .05 * Math.sin(phase * 1.498) + .025 * Math.sin(phase * 2.52);
        const env = volume * ease(u / (kind === 'woof' ? .10 : .19)) * ease((1 - u) / .37);
        y[k] = env * (1 + amp * buzz) * (tone + breath[k] * air * (.85 + .63 * u));
      }
    }
    if (kind === 'sparkle') {
      ping(y, .022, 1318, 1318, .114, .109, .006);
      ping(y, .131, 1661, 1661, .101, .117, .007);
      ping(y, .279, 1975, 1975, .087, .105, .006);
    }
    // Equalise short squeaks and longer calls without making the highest
    // calls piercing. The same source buffers are used for both editions.
    let energy = 0, peak = 0;
    for (const s of y) { energy += s * s; peak = Math.max(peak, Math.abs(s)); }
    const gain = Math.min(.316 / peak, (kind === 'tweet' ? .045 : .061) * Math.sqrt(y.length / energy));
    for (let i = 0; i < y.length; i++) y[i] *= gain;
    return y;
  }
  function voice(id) {
    if (id > 4) return guestVoice(id);
    if (id === 0) return meow();
    const y = samples(.495), rng = random(22937 + id * 53738);
    const breath = noise(y.length, rng, [[490, 1460, .028], [1030, 3600, .018]]);
    const low = id === 3, trill = id === 4;
    for (const [start, len, from, top, to, pivot, volume] of calls[id]) {
      const at = Math.floor(start * rate);
      let phase = 0;
      for (let i = 0; i < rate * len; i++) {
        const t = i / rate, u = t / len;
        const f = from + (top - from) * ease(u / pivot) - (top - to) * ease((u - pivot) / (1 - pivot));
        const vib = (trill ? .074 : low ? .037 : .026) * Math.sin(tau * t * (trill ? 17 : 8.7));
        phase += tau / rate * f * (1 + vib + .082 * breath[i] + .011 * Math.sin(tau * 22 * t));
        const mouth = ease((u + .01) / .31) * ease((.93 - u) / .39);
        const strength = ease(u / .19) * ease((1 - u) / .46) * volume;
        const flutter = 1 + (low ? .19 : trill ? .20 : .041) * Math.sin(tau * t * (low ? 28 : 17));
        const vowel = (.151 - .044 * mouth) * Math.sin(phase)
          + (.019 + .069 * mouth) * Math.sin(2 * phase + .1)
          + (.013 + (low ? .072 : .026) * mouth) * Math.sin(3 * phase + .42)
          + (low ? .034 : .016) * mouth * Math.sin(4 * phase)
          + .012 * mouth * Math.sin(5 * phase);
        const bark = id === 1 ? .025 * mouth * (Math.sin(3 * phase) + .58 * Math.sin(4 * phase) + .91 * Math.sin(phase * .5)) : 0;
        const shimmer = trill ? .045 * Math.sin(phase * 1.5 + .39 * Math.sin(phase * 1.5))
          + .028 * Math.sin(phase * .5) + .014 * Math.sin(phase * 3 + .4) : 0;
        const hiss = (id === 1 ? 1.76 : 1.24) * breath[at + i] * (.71 + .78 * u ** 2);
        y[at + i] += strength * flutter * (vowel + bark + shimmer + hiss);
      }
    }
    return y;
  }

  const beds = ['mud', 'soap', 'rinse', 'dry'];
  const bank = new Map();
  function pcm(id) {
    if (!bank.has(id)) {
      const y = typeof id === 'number' ? (id < 16 ? droplet(id) : voice(id - 16))
        : id === 'tap' ? touch() : id === 'bell' ? bell() : id === 'puff' ? puff() : bed(id);
      bank.set(id, y);
    }
    return bank.get(id);
  }
  let warming = false;
  function whenIdle(fn, timeout) {
    if (window.requestIdleCallback) window.requestIdleCallback(fn, {timeout});
    else if (window.setTimeout) window.setTimeout(fn, 16);
  }
  function warm() {
    if (warming) return;
    warming = true;
    const keys = ['tap', 6, 12, 'mud', 7, 8, 9, 10, 11, 13, 14, 15, 'bell',
      0, 1, 2, 3, 4, 5, 'soap', 'rinse', 'dry', 'puff', 16, 17, 18, 19, 20];
    for (let id = 21; id <= 46; id++) keys.push(id);
    const schedule = () => whenIdle(() => {
      pcm(keys.shift());
      if (keys.length) schedule();
    }, 110);
    schedule();
  }

  function mixer(ctx, clock) {
    const rng = random(576843), buffers = new Map(), playing = new Set();
    const bus = ctx.createGain(), low = ctx.createBiquadFilter(), high = ctx.createBiquadFilter();
    low.type = 'lowpass'; low.frequency.value = 7900; low.Q.value = -4;
    high.type = 'highpass'; high.frequency.value = 62; high.Q.value = -3;
    const soft = ctx.createWaveShaper(), volume = ctx.createGain();
    soft.curve = Float32Array.from({length: 1537}, (_, i) => .824 * Math.tanh(2 * (i / 768 - 1)));
    bus.connect(high); high.connect(low); low.connect(soft); soft.connect(volume); volume.connect(ctx.destination);
    // Early tile reflections only, so tiny taps stay crisp even at high speed.
    for (const [ms, amount] of [[5.7, .105], [11.9, .069], [23.5, .048], [36.9, .030]]) {
      const bounce = ctx.createDelay(.05), wet = ctx.createGain();
      bounce.delayTime.value = ms / 1000; wet.gain.value = amount;
      bus.connect(bounce); bounce.connect(wet); wet.connect(high);
    }
    function spawn(id, gain, x, speed, t, loop = false) {
      let buffer = buffers.get(id);
      if (!buffer) {
        const w = pcm(id);
        buffer = ctx.createBuffer(1, w.length, rate);
        buffer.getChannelData(0).set(w);
        buffers.set(id, buffer);
      }
      const src = ctx.createBufferSource(), amp = ctx.createGain();
      src.buffer = buffer; src.playbackRate.value = speed;
      const pos = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      src.connect(amp);
      if (pos) {
        pos.pan.value = pan(x);
        amp.connect(pos); pos.connect(bus);
      } else amp.connect(bus);
      amp.gain.value = gain * (pos ? 1 : Math.SQRT1_2);
      src.loop = loop;
      const item = {src, gain: amp.gain, pos: pos && pos.pan, t};
      playing.add(item);
      src.onended = () => {
        playing.delete(item);
        src.disconnect(); amp.disconnect();
        if (pos) pos.disconnect();
      };
      src.start(t, loop ? rng(0, buffer.duration * .94) : 0);
      return item;
    }

    let stage = 'mud', active = null, audible = true, nextHit = 0, lastId = -1;
    const last = Object.create(null);
    const fresh = (key, t, gap) => {
      if (t - (last[key] ?? -1) < gap) return false;
      last[key] = t;
      return true;
    };
    function release(t, fast = false) {
      if (!active) return;
      const {src, gain} = active, wind = stage === 'dry' && !fast;
      gain.cancelScheduledValues(t);
      gain.setTargetAtTime(0, t, wind ? .041 : .015);
      if (wind) src.playbackRate.setTargetAtTime(.59, t, .07);
      src.stop(t + (wind ? .27 : .094));
      active = null;
    }
    function setStage(key) {
      if (stage === key) return;
      release(clock(), key === 'burst');
      stage = key;
      nextHit = 0;
    }
    function enable(value) {
      const t = clock();
      audible = !!value;
      if (!audible) {
        active = null;
        for (const v of playing) {
          v.gain.cancelScheduledValues(t);
          v.gain.setTargetAtTime(0, t, .004);
          v.src.stop(t + .032);
        }
        playing.clear();
      }
      volume.gain.cancelScheduledValues(t);
      volume.gain.setTargetAtTime(audible ? 1 : 0, t, .006);
    }
    function drop(kind, strength, x, t) {
      const foam = kind === 'bubble', mud = kind === 'plop';
      const first = foam ? 0 : mud ? 12 : 6;
      const count = mud ? 4 : 6;
      let id = first + Math.floor(rng(0, count));
      if (id === lastId) id = first + (id + 1 - first) % count;
      lastId = id;
      const pitch = rng(.82, 1.21) * (1.16 - .32 * strength);
      const gain = (mud ? .256 : foam ? .293 : .285) * (.53 + strength * .72) * rng(.68, 1.18);
      spawn(id, gain, x, pitch, t);
      if (strength > .46 && rng() < .39) {
        spawn(first + (id + 2 - first) % count, gain * .43, x + rng(-.17, .17),
          pitch * rng(1.03, 1.42), t + rng(.014, .029));
      }
    }
    function flow(on, speed, x, progress) {
      const t = clock();
      if (!audible || !on || !beds.includes(stage)) {
        release(t);
        return;
      }
      const s = Math.sqrt(unit(speed)), done = unit(progress), p = .43 * pan(x);
      const dry = stage === 'dry', foam = stage === 'soap', rinse = stage === 'rinse';
      if (active && t - active.last > .254) release(t, true);
      if (!active) {
        active = spawn(stage, 0, p, dry ? .63 : .9, t, true);
        if (fresh('contact', t, .112)) {
          if (dry) spawn('tap', .23, p, .71, t);
          else drop(foam ? 'bubble' : 'water', .68, p, t);
          nextHit = t + .069;
        }
      }
      const a = active;
      a.last = t;
      const loudness = dry ? .704 + .27 * s : foam ? .18 + .79 * s : .69 + .26 * s;
      const hz = dry ? .87 + .165 * s + .073 * done : foam ? .72 + .42 * s : .89 + .17 * s + .085 * done;
      a.gain.cancelScheduledValues(t);
      a.gain.setTargetAtTime(loudness * (a.pos ? 1 : Math.SQRT1_2), t, dry ? .043 : .016);
      a.src.playbackRate.setTargetAtTime(hz, t, dry ? .096 : .051);
      if (a.pos) a.pos.setTargetAtTime(p * .76, t, .029);
      // Renew a short lease. A lost pointerup or paused rendering cannot
      // leave the blower running, even on a suspended animation timeline.
      a.gain.setTargetAtTime(0, t + .118, .042);
      a.src.stop(t + .44);
      if (!dry && t >= nextHit) {
        const amount = rng(.18, .83) * (.48 + .62 * s);
        if (foam) {
          if (fresh('bubble', t, rng(.049, .085))) drop('bubble', amount, p, t + rng(.001, .009));
        } else {
          drop('water', amount, p + rng(-.124, .124), t + rng(.001, .009));
          if (rinse || rng() < .49) {
            spawn(6 + Math.floor(rng(0, 6)), rng(.039, .102), p + rng(-.22, .22),
              rng(.77, 1.42), t + rng(.009, .038));
          }
        }
        nextHit = t + (foam ? rng(.048, .123) / (.34 + .7 * s) : rng(.048, .131) / (.51 + .65 * s));
      }
    }

    function event(key, value = 0, x = 0) {
      if (!audible) return;
      const t = clock(), p = .52 * pan(x), k = unit(value);
      const animal = Math.min(29, Math.max(0, value | 0));
      const chime = (offset, pitch, strength, side = 0) => spawn('bell', strength, p + side, pitch, t + offset);
      switch (key) {
        case 'duck':
          if (fresh(key, t, .36)) {
            drop('water', .57, p, t);
            spawn(46, .54, p, rng(.96, 1.075), t + .024);
          }
          break;
        case 'bubble': case 'plop':
          if (fresh(key, t, key === 'plop' ? .090 : rng(.046, .097))) drop(key, k, p, t);
          break;
        case 'tick':
          if (fresh(key, t, .076)) spawn('tap', .164, p, 1.15 + .65 * k, t);
          break;
        case 'tap': case 'switch':
          if (fresh('button', t, .056)) {
            spawn('tap', .339, p, rng(.93, 1.1), t);
            if (key === 'switch') spawn(1, .17, p, 1.34, t + .049);
          }
          break;
        case 'start':
          if (fresh(key, t, .39)) {
            drop('water', .72, p, t);
            chime(.053, .749, .248, -.08);
            chime(.166, 1, .243, .08);
          }
          break;
        case 'step':
          if (fresh(key, t, .245)) {
            const f = [.749, .841, 1, 1.122, 1.26, 1.26][['mud', 'soap', 'rinse', 'dry', 'burst', 'done'].indexOf(stage)] || 1;
            chime(.005, f, .251, -.093);
            chime(.107, f * 1.498, .191, .117);
          }
          break;
        case 'puff':
          if (fresh(key, t, .74)) {
            release(t, true);
            spawn('puff', .73, p, 1, t);
            chime(.109, 1.498, .177, -.21);
            chime(.188, 2, .121, .21);
            spawn(16 + animal, .69, p, 1, t + .279);
            last.pet = t + .28;
          }
          break;
        case 'pet':
          if (fresh(key, t, .455)) {
            spawn('tap', .157, p, .69, t);
            spawn(16 + animal, .52, p, rng(.85, 1.085), t + .033);
          }
          break;
        case 'collect':
          if (fresh(key, t, .581)) {
            chime(0, .749, .295, -.16);
            chime(.088, 1, .263, .008);
            chime(.181, 1.26, .222, .13);
            chime(.319, 1.498, .197, .185);
          }
          break;
      }
    }
    return {setStage, enable, flow, event};
  }

  class BathAudio {
    constructor() {
      this.enabled = true;
      this.stage = 'mud';
      this.ctx = null;
      this.player = null;
      this.sleeping = true;
      warm();
      // Creating an output device can take several animation frames. Prepare a
      // silent suspended context between frames. Only unlock() can start it.
      whenIdle(() => {
        if (this.ctx || !this.enabled || window.document?.hidden || !this.prepare()) return;
        if (this.ctx.state === 'running' && this.ctx.suspend) this.ctx.suspend()?.catch(() => {});
      }, 630);
    }
    prepare() {
      try {
        if (!this.player || this.ctx.state === 'closed') {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return false;
          const ctx = this.ctx = new AC({latencyHint: 'interactive'});
          this.player = mixer(ctx, () => ctx.currentTime);
          this.player.setStage(this.stage);
        }
        return true;
      } catch { return false; }
    }
    unlock() {
      if (!this.enabled || !this.prepare()) return false;
      try {
        const wake = this.sleeping;
        if (wake) {
          this.sleeping = false;
          this.player.enable(true);
        }
        if ((wake || this.ctx.state !== 'running') && this.ctx.resume) this.ctx.resume()?.catch(() => {});
        return true;
      } catch { return false; }
    }
    setEnabled(value) {
      if (this.enabled === !!value) return;
      this.enabled = !!value;
      if (this.enabled) this.unlock();
      if (this.player) this.player.enable(this.enabled);
    }
    setStage(stage) {
      this.stage = stage;
      if (this.player) this.player.setStage(stage);
    }
    flow(on, speed, x, progress) {
      if (this.enabled && this.player && !this.sleeping) this.player.flow(on, speed, x, progress);
    }
    event(name, value, x) {
      if (this.enabled && this.player && !this.sleeping) this.player.event(name, value, x);
    }
    suspend() {
      this.sleeping = true;
      if (this.player) this.player.enable(false);
      if (this.ctx && this.ctx.state === 'running' && this.ctx.suspend) this.ctx.suspend()?.catch(() => {});
    }

    // Render the very same cues for a local recording or an audio regression test.
    // Each entry is [time in seconds, public method name, ...arguments].
    static async render(events, duration, sampleRate = 48000) {
      const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!AC) return null;
      const ctx = new AC(2, Math.ceil(duration * sampleRate), sampleRate);
      let time = 0, enabled = true;
      const engine = mixer(ctx, () => time);
      for (const [t, name, ...args] of events) {
        if (!Number.isFinite(t) || t < time || t >= duration) continue;
        time = t;
        if (name === 'setEnabled') engine.enable(enabled = !!args[0]);
        else if (name === 'suspend') engine.enable(false);
        else if (name === 'unlock') engine.enable(enabled);
        else if (name === 'event' || name === 'flow' || name === 'setStage') engine[name](...args);
      }
      return ctx.startRendering();
    }
  }
  window.BathAudio = BathAudio;
})();
