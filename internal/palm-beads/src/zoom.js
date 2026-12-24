'use strict';
(() => {
  const viewer = document.getElementById('viewer');
  const get = id => viewer.querySelector('#' + id);
  const frame = get('frame'), image = get('large'), note = get('viewNote');
  const minus = get('minus'), plus = get('plus'), scale = get('scale');
  const fingers = new Map();
  let z = 1, x = 0, y = 0, tap = null;
  viewer.setAttribute('aria-labelledby', 'viewTitle');
  viewer.setAttribute('aria-describedby', 'viewNote');
  frame.tabIndex = 0;
  frame.setAttribute('role', 'group');
  frame.setAttribute('aria-label', '大图，用加减键缩放，方向键移动');
  image.style.transformOrigin = '0 0';
  scale.title = '还原大小';

  // Store offsets in frame units so rotating the phone preserves the crop.
  function render() {
    x = Math.min(0, Math.max(1 - z, x));
    y = Math.min(0, Math.max(1 - z, y));
    image.style.transform = 'translate(' + x * 100 + '%,' + y * 100 + '%) scale(' + z + ')';
    image.style.cursor = z === 1 ? 'zoom-in' : fingers.size ? 'grabbing' : 'grab';
    const value = Math.round(z * 100) + '%';
    if (scale.textContent !== value || !scale.hasAttribute('aria-label')) {
      scale.textContent = value;
      scale.setAttribute('aria-label', '当前 ' + value + '，点按还原大小');
    }
    if ((z === 1 && document.activeElement === minus) || (z === 4 && document.activeElement === plus)) {
      scale.focus({preventScroll:true});
    }
    minus.disabled = z === 1;
    plus.disabled = z === 4;
    const tip = z === 1 ? '点按放大，也可用双指或滚轮缩放' : '拖动查看细节，点按图片还原';
    if (note.textContent !== tip) note.textContent = tip;
  }
  // Move the same part of the image from the old focal point to the new one.
  function zoom(next, u = .5, v = .5, du = 0, dv = 0) {
    next = Math.max(1, Math.min(4, next));
    x = u + du - (u - x) * next / z;
    y = v + dv - (v - y) * next / z;
    z = next;
    render();
  }
  function reset() {
    for (const id of fingers.keys()) {
      if (frame.hasPointerCapture(id)) frame.releasePointerCapture(id);
    }
    fingers.clear();
    tap = null;
    zoom(1);
  }
  function gesture() {
    const [a,b] = fingers.values();
    if (!b) return {x:a.clientX, y:a.clientY, d:1};
    return {
      x:(a.clientX + b.clientX) / 2, y:(a.clientY + b.clientY) / 2,
      d:Math.max(2, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))
    };
  }
  frame.addEventListener('pointerdown', e => {
    if (e.button !== 0 || fingers.size >= 2) return;
    frame.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,e);
    tap = fingers.size === 1 ? e : null;
    render();
  });
  const travel = e => Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY);
  frame.addEventListener('pointermove', e => {
    if (!fingers.has(e.pointerId)) return;
    if (tap && travel(e) < 5) return;
    tap = null;
    const from = gesture();
    fingers.set(e.pointerId,e);
    const to = gesture(), r = frame.getBoundingClientRect();
    zoom(z * to.d / from.d, (from.x - r.left) / r.width, (from.y - r.top) / r.height,
      (to.x - from.x) / r.width, (to.y - from.y) / r.height);
  });
  function end(e) {
    if (!fingers.delete(e.pointerId)) return;
    if (e.type === 'pointerup' && tap && travel(e) < 5) {
      const r = frame.getBoundingClientRect();
      zoom(z === 1 ? 2.5 : 1, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    } else render();
    tap = null;
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) frame.addEventListener(type,end);
  frame.addEventListener('wheel', e => {
    e.preventDefault();
    const r = frame.getBoundingClientRect();
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? r.height : 1);
    zoom(z * Math.exp(-dy * (e.ctrlKey ? .01 : .0025)), (e.clientX-r.left)/r.width, (e.clientY-r.top)/r.height);
  }, {passive:false});

  plus.onclick = () => zoom(z + .5);
  minus.onclick = () => zoom(z - .5);
  scale.onclick = reset;
  get('back').onclick = () => viewer.close();
  viewer.addEventListener('close', () => { if (!viewer.open) reset(); });
  viewer.addEventListener('click', e => {
    if (e.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) viewer.close();
  });
  viewer.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    switch (e.key) {
      case '+': case '=': zoom(z + .5); break;
      case '-': zoom(z - .5); break;
      case '0': reset(); break;
      case 'ArrowLeft': x += .12; render(); break;
      case 'ArrowRight': x -= .12; render(); break;
      case 'ArrowUp': y += .12; render(); break;
      case 'ArrowDown': y -= .12; render(); break;
      default: return;
    }
    e.preventDefault();
  });

  window.openBeadView = (src,title) => {
    get('viewTitle').textContent = title || '成品参考';
    image.setAttribute('aria-label', get('viewTitle').textContent);
    if (src !== image) {
      const ctx = image.getContext('2d');
      ctx.clearRect(0, 0, image.width, image.height);
      ctx.drawImage(src, 0, 0, image.width, image.height);
    }
    reset();
    if (!viewer.open) viewer.showModal();
  };
})();
