// The matte exactly covers the offscreen eye texture, including its transparent corners.
export function applyEyeMatte(g,stencil) {
 g.save();
 g.globalCompositeOperation='destination-in';
 g.drawImage(stencil,0,0);
 g.restore()
}
