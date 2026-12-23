'use strict';
// Milk settles outward from the actual pour. Distance is in simulation cells,
// independent of the display scale. The pigment map only enters at the finish.
const trail=new Float32Array(N*N);
const S=400,settled=layer(S);
const bloomPixels=settled.createImageData(S,S);
const arrival=new Float32Array(S*S),density=new Float32Array(S*S);
const tones=new Uint8ClampedArray(S*S*3);
let bloomReady=false,bloomDrawn=-1;
function clearBloom(){
  trail.fill(0);
  bloomDrawn=-1;bloomReady=false;
}
function spreadDistance(){
  const d=new Float32Array(N*N);
  for(let k=0;k<d.length;k++)d[k]=trail[k]>.08?2*(1-trail[k]):N*2;
  // Approximate the distance to milk by relaxed 8-neighbour propagation.
  for(const sign of [1,-1]){
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      const k=sign===1?j*N+i:d.length-1-j*N-i;
      if(i)d[k]=Math.min(d[k],d[k-sign]+1);
      if(j){
        const above=k-N*sign;
        d[k]=Math.min(d[k],d[above]+1);
        if(i)d[k]=Math.min(d[k],d[above-sign]+1.4142);
        if(i<N-1)d[k]=Math.min(d[k],d[above+sign]+1.4142);
      }
    }
  }
  return d;
}
function smooth(t){
  const v=sat(t);return v*v*(3-2*v);
}
function prepareBloom(){
  const d=spreadDistance(),pigment=stencil.getImageData(0,0,S,S).data;
  const portrait=isRole();
  let farthest=1;
  for(let k=0;k<d.length;k++)if(border[k]>.75&&d[k]>farthest)farthest=d[k];
  const distanceScale=1/Math.min(125,Math.max(52,farthest));
  // Bake all light, contact shadows and arrival times once. The reveal
  // only composites these colors. Neither the guide nor the raw cup changes.
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const a=x-S/2,b=y-S/2,rad=Math.sqrt(a*a+b*b),i=y*S+x;
    if(rad>=199){density[i]=0;continue}
    const k=Math.floor(y*N/S)*N+Math.floor(x*N/S);
    const swirl=mist[k]*.44+oil[k]*.38+(baseColor[k]-.18)*.7;
    const foam=trail[k],cream=sat((color[k]-.34)*1.67);
    const distance=d[k],spread=Math.exp(-distance*.078);
    const noise=grain[k]*.46+Math.random()-.5;
    const wet=foam*.47+cream*.53;
    const edge=1-smooth((rad+swirl*8+2*noise-161-11*spread)/36);
    const q=4*i+3,ink=pigment[q]/255;
    const lines=portrait?sat(1.135*ink-.04):ink;
    const veil=smooth((rad+swirl*6-148)/46);
    // Crema is displaced into a thin amber thread on the rim of a stroke.
    // Differentiate the actual surface as well as the ink so foam highlights
    // follow the player's hand even when it strays off the source contour.
    const lip=(color[k+1]-color[k-1])*.57+(color[k+N]-color[k-N])*.43;
    const shade=(pigment[q-4]-pigment[q+4]+pigment[q-4*S]-pigment[q+4*S])/510;
    const bead=sat(1-Math.abs(distance-2.8+swirl)*.37)*(1-cream);
    const ridge=wet*(1-.58*lines);
    const milk=.783+.124*spread+.131*ridge+.022*cream+.062*swirl-.061*bead;
    const dark=sat(lines*(1.029-.105*ridge));
    const f=sat(milk*(1-dark)+.03*dark-.176*veil);
    const light=noise*(7+8*dark+8*veil)+1.6*mist[k]+lip*(24-15*dark)+shade*17;
    tones[i*3]=64+f*(289-97*f)+light;
    tones[i*3+1]=23+f*(206+20*f)+light;
    tones[i*3+2]=8+f*(83+125*f)+light*.9;
    density[i]=edge*(.905+.064*spread+.031*wet);
    const travel=sat(distance*distanceScale);
    arrival[i]=Math.max(0,Math.min(.71,
      .638*Math.pow(travel,.76)+swirl*.063+noise*.015+.081*dark-.052*wet));
  }
  bloomReady=true;
}
function showStencil(){
  if(!bloomReady)prepareBloom();
  if(bloomDrawn!==reveal){
    const data=bloomPixels.data;
    for(let i=0;i<density.length;i++){
      if(!density[i]){data[4*i+3]=0;continue}
      const t=smooth((reveal-arrival[i])/.285);
      if(t<=0){data[4*i+3]=0;continue}
      const head=4*t*(1-t);
      // A transient pale foam front settles into fine dark coffee edges.
      data[4*i]=tones[3*i]+(255-tones[3*i])*.77*head;
      data[4*i+1]=tones[3*i+1]+(235-tones[3*i+1])*.77*head;
      data[4*i+2]=tones[3*i+2]+(203-tones[3*i+2])*.77*head;
      data[4*i+3]=255*t*density[i];
    }
    settled.putImageData(bloomPixels,0,0);
    bloomDrawn=reveal;
  }
  ctx.save();ctx.translate(239,250);
  ctx.beginPath();ctx.arc(0,0,R-1,0,TAU);ctx.clip();
  ctx.drawImage(settled.canvas,-R,-R,R*2,R*2);
  ctx.globalAlpha=.72*smooth(reveal);
  ctx.drawImage(topcoat.canvas,-R,-R,2*R,2*R);ctx.restore();
}
