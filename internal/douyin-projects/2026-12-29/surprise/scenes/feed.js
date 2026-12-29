// These three images live in the small main package. Start the interactive art
// before the decorative fabric. Keep decoded images for returns from detail.
const cover=new Image(),fabric=new Image(),label=new Image();
let live=null,started=false,heroReady=false,clothReady=false,textReady=false,heroError=false;
function ping(){if(live)live.invalidate()}
function start(app){
 live=app;
 if(started)return;
 started=true;
 cover.onload=()=>{heroReady=true;ping()};
 cover.onerror=()=>{heroError=true;ping()};
 fabric.onload=()=>{clothReady=true;ping()};
 label.onload=()=>{textReady=true;ping()};
 cover.src='welcome.png';
 fabric.src='linen.jpg';
 label.src='prompt.png';
}
function base(g,a){
 const W=a.canvas.width,H=a.canvas.height;
 g.setTransform(1,0,0,1,0,0);
 if(clothReady)g.drawImage(fabric,0,0,W,H);
 else {g.fillStyle='#ffe8e2';g.fillRect(0,0,W,H)}
 a.applyDesignTransform(g)
}
function pill(g,x,y,s,row){
 g.save();g.translate(x,y);g.scale(s,s);
 g.fillStyle='#c5225a';g.beginPath();g.moveTo(-163,-46);
 g.arcTo(209,-46,209,46,46);g.arcTo(209,46,-209,46,46);
 g.arcTo(-209,46,-209,-46,46);g.arcTo(-209,-46,209,-46,46);g.closePath();g.fill();
 if(textReady)g.drawImage(label,0,80*row,420,80,-210,-40,420,80);
 else {g.fillStyle='#fff';for(let i=-1;i<=1;i++){g.beginPath();g.arc(26*i,0,7,0,Math.PI*2);g.fill()}}
 g.restore()
}
function workshop(g,art,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);
 g.drawImage(art,0,0,860,232,-430,-510,860,232);
 g.drawImage(art,0,280,860,740,-430,-230,860,740);
 // The same type and small flanking beads are used on the cover.
 g.translate(0,-254);
 g.textAlign='center';g.textBaseline='middle';
 g.font='bold 38px "Microsoft YaHei",sans-serif';
 g.fillStyle='#8d2448';
 const name='惊喜工坊';
 for(let i=0;i<4;i++)g.fillText(name[i],(i-1.5)*50,1);
 for(const sign of [-1,1]){
   g.fillStyle='#b73860';g.beginPath();g.arc(sign*119,1,6,0,Math.PI*2);g.fill();
   g.fillStyle='#fff0de';g.beginPath();g.arc(sign*119,0,2.2,0,Math.PI*2);g.fill();
   g.strokeStyle='#cb7790';g.lineWidth=2.5;g.lineCap='round';g.beginPath();
   g.moveTo(sign*135,1);g.lineTo(sign*164,1);g.stroke()
 }
 g.restore()
}
export function createScene(){
 let host,rect,press;
 return {
  mount(a){host=a;start(a);a.invalidate()},
  unmount(){live=null;host=null;press=null;rect=null},
  loaded(){return !!rect&&(heroReady||(heroError&&textReady))},
  cancelPress(){press=null},
  render(g){
   base(g,host);const b=host.box;if(!b)return;
   if(!heroReady&&!(heroError&&textReady))return;
   const s=Math.min(1,(b.bottom-b.top)/900,(b.right-b.left)/440);
   const x=(b.left+b.right)/2,y=(b.top+b.bottom)/2;
   if(heroReady)workshop(g,cover,x,y,s);
   else pill(g,x,y,s,2);
   rect={x,y,s}
  },
  onPointer(t,p){
   if(t==='pointerdown')press=p;
   if(t==='pointercancel')press=null;
   if(t!=='pointerup'||!press||!rect)return;
   const q=press;press=null;
   if(Math.hypot(p.x-q.x,p.y-q.y)<25&&Math.abs(p.x-rect.x)<330*rect.s&&Math.abs(p.y-rect.y)<440*rect.s&&host.isPointInteractive(p))return 'enter-detail'
  }
 }
}

