/* Local, persistent lather cells + short-lived spray. Geometry is in pet-local pixels. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = n => Math.max(0, Math.min(1, n));
  const bounded = n => Math.min(1, Math.max(-1, n));
  const CELLS = 5;
  const SPRAY_LIMIT = 86;
  const FLOAT_LIMIT = 11;
  const TILE = 128;
  let atlas;

  function randomSource(seed) {
    let s = (seed | 0) || 1;
    return function rand() {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return (s >>> 0) / 4294967296;
    };
  }

  function disk(g, x, y, r, color) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fillStyle = color;
    g.fill();
  }
  function arc(g, x, y, r, from, to, width, color) {
    g.beginPath();
    g.arc(x, y, r, from, to);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  }
  function gradient(g, x, y, r, stops) {
    const gr = g.createRadialGradient(x, y, 0, 0, 0, r);
    for (const p of stops) gr.addColorStop(p[0], p[1]);
    return gr;
  }
  function sheen(g, x, y, r, strength) {
    g.save();
    g.translate(x,y);
    g.scale(r,r);
    g.globalAlpha *= strength;
    arc(g, 0, 0, .77, 3.67, 4.48, .118, '#ffffff');
    disk(g, -.15, -.75, .052, '#ffffff');
    disk(g, -.55, -.42, .096, '#ffffff');
    arc(g, 0, 0, .82, .61, 1.57, .055, '#fcfff9');
    g.restore();
  }
  function puff(g, x, y, r, warm, micro) {
    g.save();
    g.translate(x,y);
    g.scale(r,r);
    disk(g,0,0,1,gradient(g,-.34,-.52,1,[
      [0,'#fffef8'], [.34, '#ffffff'], [.61, warm ? '#fdf6ff' : '#f2fcff'],
      [.84, warm ? '#e8e8fb' : '#d9f2fa'], [.95, warm ? '#dfdff1' : '#cce8f2'],
      [1,'#d9f4f7c0']
    ]));
    if (micro) {
      arc(g,0,0,.94,2.89,5.22,.088,'#ffffffdf');
      sheen(g,0,0,1,.8);
    }
    g.restore();
  }
  function film(g, warm) {
    const rg = gradient(g, .17, .13, .99, [
      [0,'#ffffff08'], [.55,'#b2edff19'], [.76,'#adcefc35'],
      [.91,warm ? '#ffd3e998' : '#aefff895'], [.97,'#fff9f7e0'], [1,'#f6fbffe6']
    ]);
    disk(g,0,0,.99,rg);
    const lower = g.createLinearGradient(-.86,0,.85,.4);
    lower.addColorStop(0, '#7ceff47a');
    lower.addColorStop(.35, '#c2e6ffb5');
    lower.addColorStop(.62, '#ffadddcd');
    lower.addColorStop(.85, '#ffeda1b0');
    lower.addColorStop(1, '#9ce8f191');
    arc(g,0,0,.86,-.54,3.14,.134,lower);
    arc(g,0,0,.9,2.9,4.93,.084,'#ffffffe2');
    arc(g,0,0,.67,3.83,4.34,.148,'#ffffffec');
    arc(g,0,0,.69,3.41,3.59,.086,'#ffffffe2');
    arc(g,0,0,.71,.82,1.32,.09,'#fff7f8b0');
    arc(g,0,0,.8,.14,.63,.053,'#ffffffdf');
    disk(g, .48, .6, .083, '#ffffffff');
    disk(g,-.06,-.66,.068,'#fff');
    disk(g, .56,-.54,.105,'#ffffff79');
  }

  // Render materials once. A tile spans 2.6 local radii, including its transparent gutter.
  function materials() {
    if (atlas) return atlas;
    function surface(w,h) {
      if (typeof document === 'undefined' || !document.createElement)
        return new OffscreenCanvas(w,h);
      const c = document.createElement('canvas');
      c.width=w;
      c.height=h;
      return c;
    }
    const sheet = surface(TILE*4,TILE*7);
    const g = sheet.getContext('2d',{willReadFrequently:true});
    const rand = randomSource(49287);
    function tile(id, paint) {
      g.save();
      g.translate((id % 4 + .5)*TILE, ((id>>2) + .5)*TILE);
      g.scale(TILE / 2.6,TILE / 2.6);
      g.lineCap = 'round';
      paint();
      g.restore();
    }
    for (let i = 0; i < CELLS; i++) {
      tile(i, () => {
        const warm = i === 1 || i === 3;
        const petals = [];
        const count = 4 + (i & 1);
        for (let j = 0; j < count; j++) {
          const a = (j + rand() * .25) * TAU / count + i;
          const r = .36 + rand() * .27;
          petals.push([(1.05-r)*Math.cos(a), (1.05-r)*Math.sin(a), r]);
        }
        for (const p of petals) {
          if (p[1] >= -.17) puff(g,p[0],p[1],p[2], warm, false);
        }
        puff(g,0,0,.89,warm,false);
        for (const p of petals) {
          if (p[1] < -.17) puff(g,p[0],p[1],p[2], false, false);
        }
        for (let j = 0; j < 10; j++) {
          const a = rand() * TAU, d = .37 + rand()*.62;
          const x = Math.cos(a)*d, y = Math.sin(a)*d, r = .027 + rand()*.08;
          disk(g,x,y,r,'#acd5e777');
          disk(g,x-.013,y-.018,r*.87,'#ffffffd9');
        }
        const a = i * 2.2, x = Math.cos(a) * .66, y = Math.sin(a) * .66;
        puff(g,x,y,.24,warm,true);
        puff(g,x + .23,y - .19,.135,false,false);
      });
    }
    tile(5, () => disk(g,0,0,1.26,gradient(g,0,0,1.26,[
      [0,'#38638072'],[.61,'#36709660'],[1,'#3175a000']
    ])));
    tile(6, () => film(g,false));
    tile(7, () => film(g,true));
    tile(8, () => {
      disk(g,0,0,.99,gradient(g,.28,.31,1,[
        [0,'#fcffffef'],[.42,'#d1f8ffbb'],[.88,'#87d3ebef'],[1,'#e7fdff']
      ]));
      sheen(g,0,0,1,.98);
      disk(g, -.41, -.5, .22,'#fff');
    });
    tile(9, () => {
      disk(g,0,0,1,gradient(g,-.46,-.4,1,[
        [0,'#ebc49b'],[.36,'#bb8051'],[.81,'#99603dcc'],[1,'#774933b0']
      ]));
      disk(g,-.39,-.45,.21,'#ffebc6b9');
    });
    tile(10, () => {
      disk(g,0,0,1.2,gradient(g,0,0,1.2,[
        [0,'#ffffffdb'], [.5,'#fffed971'], [1,'#ffdda000']
      ]));
      g.beginPath();
      g.moveTo(0,-1.2);
      g.bezierCurveTo(.1,-.27,.17,-.11,.81,0);
      g.bezierCurveTo(.17,.1,.1,.27,0,1.2);
      g.bezierCurveTo(-.1,.27,-.17,.1,-.81,0);
      g.bezierCurveTo(-.17,-.1,-.1,-.27,0,-1.2);
      g.fillStyle='#fff';
      g.fill();
    });
    tile(11, () => {
      disk(g,0,0,1,'#f9feff');
      arc(g,0,0,.86,.07,2.2,.16,'#cdf1ff');
    });
    // Bake three soft shade levels to preserve the round volume beneath the foam.
    const source=surface(TILE*4,TILE*2);
    source.getContext('2d',{willReadFrequently:true}).drawImage(sheet,0,0);
    for(let i=0;i<3;i++) {
      for(let n=0;n<CELLS;n++) {
        const id=12+i*CELLS+n;
        tile(id, () => {
          g.drawImage(source,(n&3)*TILE,(n>>2)*TILE,TILE,TILE,-1.3,-1.3,2.6,2.6);
          g.globalCompositeOperation='source-atop';
          g.fillStyle = ['#65a2b51d','#6096b338','#497e9f50'][i];
          g.fillRect(-1.28,-1.28,2.56,2.56);
          g.fillStyle = gradient(g,-.35,-.51,1.1,[[0,'#fffdfce3'],[.32,'#ffffff79'],[.97,'#ffffff00']]);
          g.fillRect(-1.28,-1.28,2.56,2.56);
        });
      }
    }
    atlas = sheet;
    return sheet;
  }
  function stamp(g,id,x,y,r,ry=r) {
    g.drawImage(atlas,(id & 3)*TILE,(id >> 2)*TILE,TILE,TILE,
      x-r*1.3,y-ry*1.3,r*2.6,ry*2.6);
  }

  class BathFoam {
    constructor(seed=1) {
      materials();
      this.reset(seed);
    }
    reset(seed=1) {
      const rand = this.rand = randomSource(seed);
      this.cells = [];
      this.drops = [];
      this.bubbles = [];
      this.stage = 'mud';
      this.progress = 0;
      this.dew = 0;
      this.air = .3;
      this.froth = .55;
      // Jittered hex packing follows the head; shrink individual cells near the face.
      for (let j = -7; j <= 6; j++) {
        for (let i = -7; i <= 7; i++) {
          const x = (i + (j & 1)*.5)*17.5 + (rand() - .5)*9;
          const y = j*15.4 + (rand() - .5)*8;
          const crest = clamp(1-Math.abs(x)/46)*clamp(-y/66);
          const dist = Math.hypot(x,y*1.1);
          const edge = 97 + 7*crest - dist;
          if (edge < -1 || y > 89) continue;
          const toEye = Math.hypot(Math.abs(x)-36, y+5) - 15.2;
          const toMouth = Math.hypot(.84*x,y-15) - 14.2;
          const r = Math.min(13 + 5*crest + rand()*7, edge + (y < -74 ? 17 + 4*crest : 13),
            101 - y, toEye*.95, toMouth*.96);
          if (r < 4.1) continue;
          const shade = Math.min(3,Math.max(0,Math.floor(.8+dist*.012+y*.015+x*.005+(rand()-.5)*.7)));
          this.cells.push({
            x,y,r, fill:0, size:0, pushX:0, pushY:0, slide:0, spent:false,
            id: (shade ? 12+(shade-1)*CELLS : 0) + Math.floor(rand()*CELLS), phase:rand()*TAU,
            order:rand()*.8 + .3*r/20 - .1*y/110,
            trim:rand(), glint:rand(), vanish:.876 + rand()*.089
          });
        }
      }
      this.cells.sort((a,b)=>a.order-b.order);
    }
    // Lifetimes, travel and fall speeds are measured in seconds.
    _drop(x,y,vx,vy,r,id,life) {
      if (this.drops.length >= SPRAY_LIMIT) return;
      this.drops.push({x,y,vx,vy,r,id,life,max:life});
    }
    _float(x,y,vx,vy,r) {
      if (this.bubbles.length >= FLOAT_LIMIT) return;
      const rand = this.rand;
      const life = 1.14 + rand() * 1.41;
      this.bubbles.push({
        x,y,vx:vx + (rand()-.5)*47, vy:-24-rand()*38 + vy, r, life,max:life,
        phase:rand()*TAU, id:rand() < .38 ? 7 : 6
      });
    }
    _burst(x,y,r) {
      const rand = this.rand;
      for(let j = 0; j < 5; ++j) {
        const a = (j + rand()*.58)*TAU/5;
        const dx = Math.cos(a), dy = Math.sin(a), speed = 42 + rand()*49;
        this._drop(x + dx*r, y + dy*r, dx*speed, dy*speed - 24,
          .87 + rand() * 1.55, j === 1 ? 10 : 11, .16 + rand()*.13);
      }
    }
    work(stage,x,y,amount=1,vx=0,vy=0) {
      if (!(amount > 0) || !Number.isFinite(x+y)) return;
      const rand = this.rand;
      const fx = bounded(vx/500), fy = bounded(vy/500);
      const speed = clamp(Math.hypot(fx,fy));
      const mix = Math.min(4,amount);
      if (stage === 'soap' || stage === 'rinse') {
        const scrub = stage === 'soap';
        let newLather = 0;
        for (const c of this.cells) {
          const dx = c.x-x, dy = c.y-y;
          const d2 = dx*dx + dy*dy;
          if (d2 > 56*56 || (!scrub && !c.fill)) continue;
          const d = Math.sqrt(d2);
          const strength = clamp((49-d)/18);
          if (scrub) {
            if (!strength) continue;
            const was = c.fill;
            c.fill = Math.min(1, c.fill + (.12 + .46*mix) * strength);
            newLather += c.fill - was;
            c.spent = false;
            const spring = .37*strength;
            c.pushX += (fx*4 + dx*.088 - c.pushX)*spring;
            c.pushY += (fy*4 + dy*.088 - c.pushY)*spring;
          } else {
            const rinse = clamp((47 + c.r*.38-d)/13);
            if (!rinse) continue;
            c.fill = Math.max(0,c.fill - (.36+1.38*mix)*rinse);
            c.pushX += (fx*5 + .14*dx - c.pushX)*rinse*.57;
            c.pushY += (4+fy*2.8 - c.pushY)*rinse*.54;
            if (!c.fill && !c.spent) {
              c.spent = true;
              if (c.size > .47 && c.trim < .24) this._burst(c.x,c.y,c.r*.46);
              if (c.size > .47 && c.trim > .89) this._float(c.x,c.y,fx*22,0,c.r*.5);
            }
          }
        }
        if (scrub) {
          this.air += mix*(.026+.05*speed) + newLather*.075;
          if (this.air >= 1) {
            this.air %= 1;
            this._float(x+(rand()-.5)*43,y-rand()*28,fx*22,fy*6,4.3+rand()*10.2);
          }
          this.froth += mix*(.3+.85*speed) + newLather*.21;
          const n = Math.min(5, Math.floor(this.froth));
          this.froth %= 1;
          for(let j=0; j<n; ++j) {
            const a = rand()*TAU;
            this._drop(x+Math.cos(a)*15,y+Math.sin(a)*11, Math.cos(a)*64 + fx*61,
              Math.sin(a)*48-48 + fy*18, 1.2 + rand()*2.1, 11, .24+rand()*.21);
          }
          return;
        }
        for (const b of this.bubbles) {
          if (b.life > .12 && (b.x-x)**2+(b.y-y)**2 < 37*37) b.life = .095;
        }
      }
      if (stage !== 'mud' && stage !== 'rinse' && stage !== 'dry') return;
      const drying = stage === 'dry';
      const left = 1 - this.progress;
      this.dew += mix*(drying ? (.143+.32*speed)*(.17+.83*left) : 1.22+.75*speed);
      const count = Math.min(9,Math.floor(this.dew));
      this.dew %= 1;
      for (let j = 0; j < count; ++j) {
        const dx = rand()*2-1, dy = rand();
        const muddy = stage === 'mud' && rand() < .045 + .24*left;
        const id = muddy ? 9 : !drying && rand()<.21 ? 11 : 8;
        this._drop(x+dx*19,Math.min(97,y + (rand()-.55)*18),
          dx*(drying?135:95)+fx*(drying?134:75),
          (drying ? -20 : -37) - dy*(drying?65:143) + fy*44,
          (drying?1.45:1.04) + rand()**2*(muddy?3.2:3.18),
          id,(drying?.28:.27)+rand()*.28);
      }
    }
    update(dt, stage, progress=0) {
      dt = Math.min(.1, Math.max(0,dt));
      const stageChanged = stage !== this.stage;
      this.stage = stage;
      this.progress = clamp(progress);
      if (stage !== 'soap' && stage !== 'rinse' && stageChanged) {
        for (const c of this.cells) c.fill=c.size=c.pushX=c.pushY=c.slide=0;
        this.bubbles.length=0;
        this.drops.length=0;
        this.dew=0;
      }
      if (stage === 'soap' || stage === 'rinse') {
        const decay = Math.exp(-dt*10.3);
        const grow = 1 - Math.exp(-dt*15.3);
        const shrink = 1 - Math.exp(-dt*20.3);
        for (const c of this.cells) {
          if (stage === 'rinse' && progress > c.vanish) c.fill = 0;
          if (!c.fill && c.size < .01) {
            c.size=c.slide=c.pushX=c.pushY=0;
            continue;
          }
          c.pushX *= decay;
          c.pushY *= decay;
          if (!c.fill) c.slide += dt * 98;
          else c.slide *= decay;
          c.size += (Math.sqrt(c.fill) - c.size)*(c.fill?grow:shrink);
        }
      }
      if (stage === 'burst' || stage === 'done') return;
      for (let i=this.bubbles.length-1; i>=0; --i) {
        const b = this.bubbles[i];
        b.life -= dt;
        if (stage === 'rinse' && progress>.88) b.life=Math.min(b.life,.17);
        b.vx *= Math.exp(-dt*1.08);
        const drift = b.y>-47 && b.y<60 && Math.abs(b.x)<64 ?
          (b.x<0?-1:1)*clamp(1-Math.abs(b.y+4)/61)*84 : 0;
        b.x += (drift+b.vx + 11*Math.sin(4*b.life+b.phase))*dt;
        b.y += b.vy*dt;
        if (b.life<=0 || b.y < -192 || Math.abs(b.x)>191) {
          this._burst(b.x,b.y,b.r);
          this.bubbles.splice(i,1);
        }
      }
      let keep=0;
      for (const p of this.drops) {
        p.life -= dt;
        p.vy += dt*(p.id === 11 || p.id === 10 ? 205 : 534);
        p.x += p.vx*dt;
        p.y += p.vy*dt;
        if (p.life>0 && p.y<=105 && Math.abs(p.x)<205) this.drops[keep++]=p;
      }
      this.drops.length=keep;
    }
    draw(g,t=0) {
      const foam = this.stage === 'soap' || this.stage === 'rinse';
      if (!foam && !this.drops.length && !this.bubbles.length) return;
      g.save();
      const alpha = g.globalAlpha;
      if (foam) {
        // Keep shadows under the whole bank, then light the individual lobes.
        for (const c of this.cells) {
          if (c.size<.035) continue;
          const wiggle = Math.sin(t*2.3+c.phase);
          c.cx = c.x+c.pushX + .73*wiggle;
          c.cy = c.y+c.pushY + c.slide + .81*Math.sin(t*2.8+c.phase);
          c.cr = c.r*c.size*(1 + .024*wiggle);
          stamp(g,5,c.cx+.8,c.cy+2.65,c.cr*1.12);
        }
        for (const c of this.cells) {
          if (c.size>=.035) stamp(g,c.id,c.cx,c.cy,c.cr,c.cr*(.99+Math.min(.2,c.slide*.024)));
        }
        for (const c of this.cells) {
          if (c.size<.22) continue;
          if (c.trim<.18) {
            const br = c.cr*(.3+c.trim*2.5);
            const x = c.cx + Math.cos(c.phase)*c.cr*.45;
            const y = c.cy - .31*c.cr;
            stamp(g,c.trim<.15?6:7,x,y,br);
          }
          if (c.glint<.115) {
            const s = Math.sin(2.38*t+c.phase);
            if (s>.45) stamp(g,10,c.cx-.33*c.cr,c.cy-.47*c.cr,(s-.45)*.99*c.cr);
          }
        }
      }
      for (const b of this.bubbles) {
        const wobble = Math.sin(5*t + b.phase);
        const grow = clamp((b.max-b.life)*8);
        const inflate = 1 + clamp(1-b.life*9)*.14;
        const r = b.r*grow*inflate;
        const eyeDist=Math.hypot(Math.abs(b.x)-36,b.y+5);
        g.globalAlpha = alpha*clamp((b.y+193)/22)*(.2+.8*clamp((eyeDist-10)/(b.r+9)));
        stamp(g,b.id,b.x,b.y,r*(1+.041*wobble),r*(1-.041*wobble));
        if (r > 8) {
          const glint = Math.max(0,Math.sin(5.7*t+b.phase));
          if (glint > .05) stamp(g,10,b.x-.62*r,b.y-.66*r,r*.43*glint);
        }
      }
      for (const p of this.drops) {
        const shrink = clamp(p.life/p.max*1.75);
        const r = p.r*(.5+.5*shrink);
        g.globalAlpha = alpha*shrink;
        const stretch = p.id===8 || p.id===9 ? Math.min(.76,Math.abs(p.vy)*.0033) : 0;
        stamp(g,p.id,p.x,p.y,r,r*(1+stretch));
      }
      g.restore();
    }
  }

  window.BathFoam = BathFoam;
})();

