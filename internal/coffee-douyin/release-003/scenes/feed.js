export function createScene(){
 let app,photo,type,loaded=0,press=null,frame=0;
 function load(src){
   const img=new Image();
   img.onload=()=>{loaded++;if(app)app.invalidate()};
   img.src=src;return img;
 }
 function layout(){
   const b=app.box, h=b.bottom-b.top, cx=360;
   const scale=Math.min(1,h/1040,(b.right-b.left)/465);
   const cy=(b.top+b.bottom)/2-14*scale;
   return {cx,cy,scale};
 }
 function heart(g,x,y,r){
   g.beginPath();
   for(let i=0;i<=40;i++){
     const a=i*Math.PI/20;
     const px=x+r*Math.pow(Math.sin(a),3),py=y-r*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;
     if(i===0)g.moveTo(px,py);else g.lineTo(px,py);
   }
   g.fillStyle='#fff9dd';g.fill();g.lineWidth=2;g.strokeStyle='#b36735';g.stroke();
 }
 return {
  mount(a){app=a;app.store.hearts=app.store.hearts||[];photo=load('cup.jpg');type=load('type.png')},
  unmount(){app=null},loaded(){return loaded===2},cancelPress(){press=null},
  update(dt){frame=Math.max(0,frame-dt);return frame>0},
  onPointer(t,p){
    if(!app.box||loaded<2)return;
    if(t==='pointerdown'){press={x:p.x,y:p.y,t:performance.now()};return}
    if(t==='pointercancel'){press=null;return}
    if(t!=='pointerup'||!press)return;
    const a=press;press=null;
    if(Math.hypot(p.x-a.x,p.y-a.y)>22||performance.now()-a.t>750||!app.isPointInteractive(p))return;
    const {cx,cy,scale}=layout(),x=(p.x-cx)/scale,y=(p.y-cy)/scale;
    if(Math.abs(x)<214&&Math.abs(y-470)<56)return 'enter-detail';
    if(Math.hypot(x,y)<310){
      const f=Math.min(1,181/Math.max(1,Math.hypot(x,y)));
      const h=app.store.hearts;h.push([x*f,y*f-8]);if(h.length>8)h.shift();
      frame=.36;app.vibrate();app.invalidate();
    }
  },
  render(g){
    g.setTransform(1,0,0,1,0,0);g.fillStyle='#21110b';g.fillRect(0,0,app.canvas.width,app.canvas.height);
    if(!app.box||loaded<2)return;
    app.applyDesignTransform(g);
    const {cx,cy,scale}=layout();
    g.save();g.translate(cx,cy);g.scale(scale,scale);
    g.drawImage(photo,-391.2,-541,819.2,1040);
    function label(n,y,w){g.drawImage(type,0,n*150,1280,150,-w/2,y-w*75/1280,w,w*150/1280)}
    const hearts=app.store.hearts;
    label(1,-457,566);label(0,-392,640);g.fillStyle='#21110be8';g.fillRect(-213,337,426,63);label(hearts.length?7:2,369,696);
    hearts.forEach(([x,y],i)=>heart(g,x,y,22+(i===hearts.length-1?Math.sin(frame/.36*Math.PI)*10:0)));
    g.fillStyle='#ffd08a';g.beginPath();g.arc(-157,470,54,Math.PI/2,Math.PI*1.5);g.arc(157,470,54,-Math.PI/2,Math.PI/2);g.closePath();g.fill();
    label(3,470,626);g.restore();
  }
 };
}

