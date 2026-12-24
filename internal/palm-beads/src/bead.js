'use strict';
// Coordinates live in the pegboard plane. One step equals the spacing between
// adjacent pins. The camera projection, including tilt and scale, belongs to
// the caller. Sort static beads by increasing y, then paint falling beads.
window.BeadForm=(()=>{
  const TILT_X=.01920309, TILT_Y=-.3144141, LIGHT_X=.294, LIGHT_Y=.319;
  const images=()=>window.BeadImages.beads;
  const hot=t=>t<=0?0:t>=1?1:t;
  function shadow(ctx,x,y,lift=0,heat=0){
    const image=images();
    if(lift<=.01){
      // Contact core and low penumbra share a single draw when at rest.
      const d=.987-.047*hot(heat);
      ctx.drawImage(image,0,1280,64,80,x+.109-d,y+.081-d,2*d,2*d);
      return;
    }
    // Follow the light vector; at height, separate the penumbra from the
    // clear peg so a high bead never reads as an ink spot on the board.
    const alpha=ctx.globalAlpha;
    const d=.987+.162*lift;
    ctx.globalAlpha=alpha/(1.+.36*lift+.016*lift*lift);
    ctx.drawImage(image,lift<.55?0:64,1280,64,80,
      x+.109+lift*LIGHT_X-d,y+.081+lift*LIGHT_Y-d,2*d,2*d);
    ctx.globalAlpha=alpha;
  }
  function draw(ctx,id,x,y,lift=0,heat=0,seed=0){
    const image=images();
    const h=hot(heat);
    let row=0;
    if(h>.032){
      // Shrinking aperture, rising shoulder and squaring rim are independently
      // raycast at the twelve stages; the final continuous slab is drawn above.
      row=3+Math.max(1,Math.round(12*h));
    }else if(lift>.46){
      row=3;
    }else if(seed){
      const n=(Math.imul(seed,0x9e3779b1)>>>22)&3;
      row=n===3?0:n;
    }
    ctx.drawImage(image,id*64,row*80,64,80,
      x+lift*TILT_X-.64,y+lift*TILT_Y-.96,1.28,1.60);
  }
  return {shadow,draw};
})();
