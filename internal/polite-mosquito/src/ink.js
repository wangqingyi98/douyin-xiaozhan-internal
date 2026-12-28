(function(root){
'use strict';
function tools(c){
 const paths=new Map(),{PI,sin,cos}=Math;
 function el(x,y,rx,ry=rx,fill,edge,w=1,angle=0){
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,PI*2);
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
 function path(s,fill,edge,w=1){
  let a=paths.get(s);
  if(!a){a=new Path2D(s);paths.set(s,a)}
  if(fill){c.fillStyle=fill;c.fill(a)}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(a)}
  return a;
 }
 function line(col,w,...v){
  c.beginPath();c.moveTo(v[0],v[1]);
  if(v.length===8)c.bezierCurveTo(...v.slice(2));else if(v.length===6)c.quadraticCurveTo(...v.slice(2));
  else c.lineTo(v[2],v[3]);
  c.strokeStyle=col;c.lineWidth=w;c.stroke();
 }
 function stops(g,list){list.forEach((x,i)=>Array.isArray(x)?g.addColorStop(...x):g.addColorStop(i/(list.length-1),x));return g}
 function grad(x,y,X,Y,...colors){return stops(c.createLinearGradient(x,y,X,Y),colors)}
 function glow(x,y,r,...colors){return stops(c.createRadialGradient(x,y,.05,x,y,r),colors)}
 function ball(x,y,rx,ry,colors,edge,w=1){
  c.save();c.translate(x,y);c.scale(rx,ry);
  el(0,0,1,1,glow(-.31,-.46,1.56,...colors));
  c.restore();
  if(edge)el(x,y,rx,ry,null,edge,w);
 }
 function spark(x,y,r,col,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
  path('M0 -1 Q.1 -.12 .72 0 Q.1 .11 0 1 Q-.1 .11 -.72 0 Q-.1 -.12 0 -1Z',col);
  c.restore();
 }
 return {c,path,line,grad,glow,el,ball,PI,sin,cos,spark};
}
root.SipInk={tools};
})(globalThis);
