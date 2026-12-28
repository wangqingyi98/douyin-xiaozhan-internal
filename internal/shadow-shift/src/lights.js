(function(root){
'use strict';
const S=root.ShiftSpace,{W,H,V,clamp,project,contains,bounds,hull}=S;
const {sin,PI}=Math;
const names={sun:['太阳'],lamp:['左灯','右灯'],car:['黄车','蓝车'],mirror:['直射','反光']};
const rowTitle={sun:'拖动太阳',lamp:'调节灯高',car:'拦停车灯',mirror:'移动光源'};
const yellow='#ffdb7d',cool='#89e1ff';
function sources(L,u,mask){
 const lights=[];
 if(L.light==='sun'){
  const d=2*u-1;
  lights.push({id:0,kind:'sun',d:[1.19*d,-1.57+.49*d*d,1],color:yellow,tint:'#3c3045'});
  return lights
 }
 for(let i=0;i<2;i++){
  if(!(mask&(1<<i)))continue;
  const left=i===0,q=left?1:-1;
  const lamp={id:i,kind:L.light,color:left?yellow:cool,tint:left?'#322347':'#222f50'};
  if(L.light==='lamp'){
   // The lift changes elevation. Off-axis point lights cause a different
   // magnification for each commuter and a visibly broader shadow fan.
   lamp.at=[left?-237:657,-230,329+u*377];
   lamp.marker=[left?27:W-27,14]
  }else if(L.light==='car'){
   // Collimated headlight, clipped by the two sides of its moving beam.
   const y=33+301*(left?u:1-u),x=left?-21:W+21;
   const slope=.215+.114*sin(2*PI*u+.79*i+L.id*.27);
   const beamY=t=>y+t*slope;
   lamp.d=[-q*1.36,-slope*1.36/V,1];
   lamp.marker=[left?5:415,y];lamp.vehicle=true;
   lamp.beam=bounds(hull([[x,beamY(0)-23],[x,beamY(0)+23],[x+q*476,beamY(476)+125],[x+q*476,beamY(476)-125]]))
  }else{
   // Reflect the lamp across the vertical pane. Endpoints of the mirror
   // bound the rays that can actually reach a point on the pavement.
   const wall=L.side>0?398:22;
   const physical=[L.side>0?43:377,-200+534*u,410+.16*(u-.5)*250];
   lamp.at=left?physical:[2*wall-physical[0],physical[1],physical[2]];
   lamp.marker=[physical[0],physical[1]*V];
   if(!left){
    lamp.reflected=true;lamp.wall=wall;lamp.physical=physical;
    const edge=L.side>0?-6:426,ny=lamp.at[1]*V;
    const far=y=>ny+(y-ny)*(edge-lamp.at[0])/(wall-lamp.at[0]);
    lamp.beam=bounds(hull([[wall,5],[wall,H-24],[edge,far(5)],[edge,far(H-24)]]))
   }
  }
  lights.push(lamp)
 }
 return lights
}
function lit(lamp,x,y,pad=0){
 return x>=3&&x<=W-3&&y>=2&&y<=H-2&&(!lamp.beam||contains(lamp.beam,x,y,pad))
}
function mirrorPath(lamp,point){
 const q=lamp.at,mu=(lamp.wall-q[0])/(point[0]-q[0]);
 return [lamp.wall,(q[1]+(point[1]-q[1])*mu)*V,q[2]+(point[2]-q[2])*mu]
}
function relevant(L,lamp){
 return L.light!=='mirror'||lamp.reflected
}
root.ShiftLights={sources,lit,relevant,mirrorPath,names,rowTitle};
})(globalThis);
