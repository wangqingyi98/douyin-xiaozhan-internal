/* 毛球澡堂 · bath toys. Dimensions are local to the face of the nozzle. */
(() => {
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
    c.fillStyle = fill; c.beginPath(); c.ellipse(x,y,rx,ry,angle,0,TAU); c.fill();
  }
  function shape(c,d,color) {
    c.fillStyle = color; c.fill(new Path2D(d));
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
  function shower(c,rinse) {
    const skin=rinse?mint:sky;
    const dark=rinse?'#207f91':'#256aa6';
    const pale=rinse?'#a9f6dd':'#c7edff';
    const ink=rinse?'#176a7c':'#1d508a';
    const edge=rinse?'#3abeb4':'#458ac8';
    // The milk-white ferrule sits behind the handle grip.
    local(c,14,-10,.18);
    shape(c,'M46 -6.5L57 -6Q62 -5 62 0Q62 6 56 6L45 6Z',vertical(c,-6,6,shell));
    oval(c,58,0,3.5,5.6,vertical(c,-6,6,[pale,dark,ink,edge]));
    oval(c,59,0,2.4,4,vertical(c,-4.3,3.8,[ink,dark,pale]));
    stroke(c,'M57 -4Q58 -6 60 -3','#fbfff7',1);
    shape(c,'M-6 -8Q7 -9 16 -7Q29 -6 41 -9L51 -10Q59 -10 58 -1L57 4Q56 11 51 11Q29 8 9 9L-6 11Z',line(c,20,-8,22,10,shell));
    shape(c,'M13 -7Q31 -6 44 -9L50 -10C54 -10 55 -5 55 .5Q55 11 51 11C38 10 28 9 12 9C16 5 16 -4 13 -7Z',line(c,32,-9,33,11,skin));
    stroke(c,'M17 -6Q31 -5 48 -8','#ffffffbd',1.6);
    stroke(c,'M19 8.4L41 9.2',pale,1);
    for(let x=37;x<50;x+=4){
      stroke(c,'M'+x+' -5q3 6 .8 11',dark+'59',1.9);
      stroke(c,'M'+(x+.7)+' -5q3 6 .6 10.2','#ffffff8f',1);
    }
    stroke(c,'M20 -4Q23 1 20 8',edge,1.8);
    stroke(c,'M19 -4Q22 1 19 8','#ffffffd4',1.1);
    // Small thumb control.
    oval(c,28,1,6.4,3.8,dark+'a2',-.11);
    oval(c,28,.45,6,3.2,vertical(c,-3,3.7,shell),-.11);
    oval(c,29,.3,4,2.8,vertical(c,-2,3,gold),-.11);
    oval(c,28.2,-1,2,.72,'#fffce6',-.11);
    c.restore();

    // Domed crown seen in profile.
    shape(c,'M-32 0C-32 -13 -17 -28 4 -28Q19 -28 29 -20Q39 -17 41 -12Q44 -7 35 1L26 9Z',
      round(c,-9,-26,46,['#f8ffff',skin[1],skin[2],skin[3],dark]));
    stroke(c,'M-25 -15C-17 -26 3 -30 21 -23','#f9ffffc9',1.6);
    shape(c,'M-32 -5C-33 -19 -5 -24 15 -19Q34 -15 33 -3L32 1L-32 2Z',
      line(c,-32,-9,32,-12,['#b3dfea','#fff9ec','#fffcf0','#d4e9e2','#99c0c8']));
    oval(c,0,-2.8,33.25,19.2,vertical(c,-21.8,13,['#ffffed','#fffcf1','#edf9f5','#bfdad9','#89bccc']));
    oval(c,.3,-.1,33,18.6,line(c,-18,-15,13,16,['#fffff7','#fcfcf1','#eaf7ef','#c4d9d6','#fffdee']));
    oval(c,.1,.25,29.55,16.05,vertical(c,-15.8,16.3,[dark,edge,skin[2],'#f7fff3']));
    oval(c,0,.8,28.1,14.95,vertical(c,-14.2,15.8,[skin[2],skin[1],pale,skin[2],skin[3]]));
    oval(c,-.1,1.25,25.95,13.5,line(c,-10,-12,11,13,[skin[2],pale,skin[2],skin[3]]));
    stroke(c,'M-26 10C-35 4 -33 -2 -28 -7','#ffffffc5',1.4);
    stroke(c,'M-19 -13Q-12 -16 -4 -16.3','#ffffff',1.3);
    stroke(c,'M-13 16Q-4 19 8 17.4','#ffffffd9',1.05);
    oval(c,-23,-12,3.5,1.1,'#ffffffd1',-.32);

    // Alternating rows create a dense tactile pattern that reads at 50 px.
    for(const [count,rx,ry,phase] of [[12,21.4,10.35,.5],[6,12.4,5.77,0]]){
      for(let i=0;i<count;i++){
        const a=TAU*(i+phase)/count,x=rx*cos(a),y=1+ry*sin(a);
        oval(c,x,y+.55,2.4,1.65,'#efffffdb');
        oval(c,x,y,2.3,1.55,edge);
        oval(c,x-.22,y-.2,1.72,1.05,ink);
        oval(c,x-.1,y+.4,1,.34,'#ffffff65');
      }
    }
    oval(c,0,1.3,6.6,4,dark+'7c');
    oval(c,0,1,6.35,3.85,vertical(c,-2.8,5,shell));
    oval(c,0,1.35,4.6,2.9,vertical(c,-1.6,4.3,gold));
    oval(c,-1,.15,1.85,.58,'#fff9c6',-.15);
  }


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
  function pore(c,x,y,r,aspect=.65) {
    // A well, pale on its lower rim, burnt apricot towards the top.
    oval(c,x,y+.75,r+.25,r*aspect+.48,'#fff4adab');
    oval(c,x,y,r,r*aspect,vertical(c,y-r*aspect,y+r*aspect,[
      '#bc5724','#e7812d','#f6a330','#ffca48'
    ]));
    if(r>2.7)oval(c,x-.2,y-r*.15,r*.65,r*.19,'#d4662e60');
  }
  function sponge(c) {
    // Curved cushion, amber side wall.
    const top='M-40 -4C-43 -21 -33 -29 -19 -29C-6 -28 5 -25 19 -29C34 -31 41 -22 41 -11C42 5 36 16 23 16Q1 13 -16 17C-32 19 -39 11 -40 -4Z';
    shape(c,'M-40 -8L41 -9L40 12C40 26 31 32 20 31Q3 28 -18 32C-29 33 -40 28 -40 15Z',
      line(c,-40,1,40,14,['#dd7833','#ffa533','#ffb337','#ff982d','#d16c34','#f39c43']));
    shape(c,'M-40 -5L41 -9L40 12C40 26 31 32 20 31Q3 28 -18 32C-29 33 -40 28 -40 15Z',
      vertical(c,7,34,['#ffd146','#ffbb3235','#ff891515','#f8871455','#e26225a8']));
    stroke(c,'M-33 27Q-27 32 -18 31Q-9 29 7 29','#ffde7061',1.9);
    stroke(c,'M23 30C33 30 38 23 39 16','#ffce5885',1.4);

    // Deterministic grain. No random number generation in the animation loop.
    let state=120973;
    const rand=()=>((state=Math.imul(state,16807)>>>0)/4294967296);
    for(let i=0;i<190;i++){
      const x=rand()*74-37,y=rand()*15+11;
      if((x>30&&y>21)||(x< -30&&y>23))continue;
      const r=rand()*.77+.24;
      oval(c,x,y,r*.82,r,i%3===0?'#ffe76f7c':'#c2511d44');
    }
    for(const [x,y,r] of [[-34,16,2.5],[-27,24,1.5],[-19,21,3.8],[-8,24,1.9],[0,19,2],[12,21,2.9],[17,26,1.1],[25,20,2],[32,15,3],[36,9,1.4]]) {
      pore(c,x,y,r*.83,.98);
    }

    // Lemon-yellow, softly bevelled upper surface.
    shape(c,top,vertical(c,-29,18,['#fff5a3','#ffe265','#ffb82c','#ff941e','#ffbd2d']));
    local(c,0,-1,0,.973,.93);
    shape(c,top,round(c,-22,-28,76,['#fffabd','#ffef88','#ffdb4d','#ffc735','#ffb125']));
    c.save(); c.clip(new Path2D(top));
    for(let i=0;i<710;i++){
      const x=rand()*80-40,y=rand()*48-29,r=rand()*.78+.17;
      oval(c,x,y,r,r*(.5+.32*rand()),i%3===0?'#ffffe881':'#f28a1836');
    }
    c.restore();c.restore();
    stroke(c,'M-38 -4Q-42 -29 -19 -27Q-2 -24 10 -26','#fff8b8c2',2.7);
    stroke(c,'M-35 6Q-30 16 -17 14','#ffef8f9c',1.3);
    stroke(c,'M20 -27Q34 -30 38 -17','#fffad286',1.8);
    for(const [x,y,r,a] of [
      [-31,-9,3.8],[-20,-16,5.1],[-11,-21,1.3],[-28,-19,1.75],[-24,-4,1.7],[-30,2,2],
      [-16,5,4.4],[-9,-3,2.3],[-8,9,1.25],[2,7,1.65],[10,1,1.8],[5,-19,2.8],
      [19,-17,4.6],[26,-6,2.55],[31,-14,1.8],[31,-20,1],[17,5,4.55],[26,9,1.3],
      [34,0,3.75,.74],[-14,-9,1.15],[15,-6,1.23],[1,-23,1.2]
    ]) pore(c,x,y,r,a);
    local(c,1,-7,.22,1,.84);
    paw(c,0,.92,8.7,'#fff5ac');
    paw(c,0,0,8.7,vertical(c,-8,8,['#c96621','#ed8b25','#f8aa2c','#ffbf40']));
    c.restore();
    // Foam collars on opposite corners keep the middle easy to recognize.
    for(const [x,y,r] of [
      [-34,-23,8.2],[-23,-28,8.5],[-39,-15,6.9],[-30,-22,5.1],[-14,-27,4.6],
      [-35,-9,4.15],[-41,-7,3.1],[-8.8,-26.5,2.55],[-27,-16,3.45],[-30,-13,1.65],
      [-36,-25,4.8],[39,6,6.7],[35,14,8.75],[25,15.6,6.6],[21,22,3.55],[40,17.6,5.2],
      [29,19.9,4.7],[37,2,3.7],[15.5,14,2.4],[30,8,2.95],[42,1,2.2]
    ])bubble(c,x,y,r);
  }


  function dryer(c) {
    // Thumb grip and its little flexible cable loop.
    stroke(c,'M50 53C49 68 65 66 62 57','#b86560',4);
    stroke(c,'M50 53C49 68 65 66 62 57','#ffc3a4',2.3);
    shape(c,'M43 44L63 44L62 54Q61 59 57 59L46 58Q41 57 43 53Z',line(c,42,53,62,55,shell));
    shape(c,'M35 13L65 10C72 23 63 32 64 49C64 53 60 55 52 54L45 53Q39 52 40 46C43 28 36 24 35 13Z',
      line(c,40,28,65,31,rose));
    shape(c,'M35 13L65 10C69 21 65 29 64 39C60 33 46 32 41 40C39 24 36 24 35 13Z',
      vertical(c,17,38,['#913441','#c8465277','#ff817900']));
    stroke(c,'M43 47Q45 37 43 33','#ffeddebe',1.7);
    stroke(c,'M41 48Q52 52 63 51','#d55b5dca',1.1);
    stroke(c,'M41 49Q52 53 61 52','#ffd8bf9a',1);
    oval(c,53,38,4.3,7.8,'#ffdfcd85',.1);
    oval(c,53,37,4.4,7.4,'#c45459',.1);
    oval(c,53,35,4,5.5,line(c,49,34,57,36,mint),.1);
    slash(c,51.7,32.6,50.9,35,'#fffef0dc',1.2);

    // Outer trim at the air intake.
    oval(c,65,0,17.5,22.7,vertical(c,-23,23,shell));
    oval(c,72,0,11.3,18.1,vertical(c,-18,18,rose));
    for(let i=-1;i<=1;i++) {
      const x=79.7-Math.abs(i);
      slash(c,x-3,i*5+.65,x+.3,i*5+.65,'#fff4d586',2.6);
      slash(c,x-3,i*5,x+.3,i*5,'#b3434f',2.25);
    }
    // Cropped teardrop barrel, with pink bounce light along the underside.
    const barrel='M12 -13C28 -13 34 -25 52 -25C69 -25 75 -13 75 0C75 16 66 25 51 25C35 25 29 15 14 15Z';
    shape(c,barrel,vertical(c,-25,25,['#ffe1d4','#ffb1a0','#ff968b','#ff7976','#dc515b','#c94653','#ff9991']));
    shape(c,barrel,round(c,39,-18,38,['#fff5dfce','#ffdfc881','#ffb49f1a','#ff726c00']));
    stroke(c,'M36 -20Q52 -29 64 -20','#fff6e48c',1.6);
    stroke(c,'M23 -8Q30 -9 38 -15Q48 -21 54 -20','#fff3e0b5',3.3);
    oval(c,59,-19,2.5,1.26,'#fffee9db',.33);
    stroke(c,'M29 17Q51 30 63 21','#ffcca58a',1.4);
    // Raised paw, with a narrow contact shadow.
    local(c,50,1,.09);
    paw(c,0,1.25,11.6,'#b0494d9a');
    paw(c,0,.4,11.6,vertical(c,-11.5,11,['#ffeac9','#fff1d7','#f8b595','#ec8a80']));
    paw(c,-.3,-.6,10.85,vertical(c,-11,10,['#fffff9','#fffdf3','#ffebce']));
    c.restore();

    // Ivory neck, dark inside of the barrel and a softly reflected lip.
    shape(c,'M11 -14L20 -14Q31 -2 22 15L11 15Z',vertical(c,-14,15,shell));
    stroke(c,'M19 -13Q30 1 21 14','#fcfff6d4',1.35);
    shape(c,'M-1 -12.6Q8 -12 15 -14Q25 -2 16 15L0 12.6Z',vertical(c,-13,15,rose));
    stroke(c,'M-1 -9.5L14 -10','#fff6dfa9',1.9);
    oval(c,0,0,6.65,13.2,vertical(c,-13,13,['#fff0dc','#ffa389','#ee5250','#e34250','#ffae86']));
    oval(c,.5,.4,4.99,10.75,vertical(c,-10,11,['#702f46','#853048','#b64452','#ff8680']));
    for(let i=-1;i<=1;i++)slash(c,-2.1+Math.abs(i),4*i+1,3,4*i-1,'#672639d1',1.55);
    stroke(c,'M-5 -4C-5 -10 0 -16 3 -10','#fff7dac5',1.33);
    stroke(c,'M-3.7 10Q-.1 16 4.5 8','#ffd7c690',1.05);
  }

  // Prepare each toy once. The same small translucent image is used in the
  // toolbar and as the moving hand piece; water and air animate independently.
  const cache=new Map();
  const dpi=3;
  const frames={
    mud:[-39,-34,122,64], rinse:[-39,-34,122,64],
    soap:[-53,-43,106,88], dry:[-14,-31,105,103]
  };
  function stamp(c,stage) {
    const [x,y,w,h]=frames[stage];
    let pic=cache.get(stage);
    if(!pic) {
      pic=document.createElement('canvas'); pic.width=w*dpi;pic.height=h*dpi;
      const g=pic.getContext('2d',{willReadFrequently:true});
      g.scale(dpi,dpi);g.translate(-x,-y);g.lineJoin=g.lineCap='round';
      if(stage==='dry') dryer(g);
      else if(stage==='soap') sponge(g);
      else shower(g,stage==='rinse');
      // Broad low-opacity chromatic occlusion, baked once.
      const cut=document.createElement('canvas');cut.width=pic.width;cut.height=pic.height;
      const k=cut.getContext('2d',{willReadFrequently:true});
      k.shadowColor=stage==='soap'?'#ba713b52':stage==='dry'?'#9843524d':'#396f9955';
      k.shadowOffsetY=dpi*2.3; k.shadowBlur=dpi*3.1;
      k.drawImage(pic,0,0);
      pic=cut;
      cache.set(stage,pic);
    }
    c.drawImage(pic,x,y,w,h);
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

  window.BathTools={icon,draw};
})();

