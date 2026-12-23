"""Optional rebuild. Compile tools/surface.as.ts then embed the wasm image.
asc tools/surface.as.ts -o surface.wasm -O3 --runtime stub --initialMemory 96 --noAssert
python tools/embed_surface.py surface.wasm
"""
import sys
from pathlib import Path
from base64 import b64encode
data=Path(sys.argv[1]).read_bytes()
if data[:4]!=b'\0asm':
    raise ValueError("Expected WebAssembly")
kernel="""'use strict';
// Generated from tools/surface.as.ts. A browser with no WebAssembly or a
// restrictive file policy uses the same solver in surface.js instead.
const flowKernel=(()=>{
  try {
    if(typeof WebAssembly==='undefined')return null;
    const bytes=Uint8Array.from(atob('@@DATA@@'), c=>c.charCodeAt(0));
    const k=new WebAssembly.Instance(new WebAssembly.Module(bytes),{}).exports;
    let pos=65536;
    const take=(Type,n)=>{
      const a=new Type(k.memory.buffer,pos,n);
      pos+=a.byteLength;
      return a;
    };
    if(k.memory.buffer.byteLength<96*65536||!k.transport||!k.shade)return null;
    return {k,take};
  }catch{return null}
})();
"""
(Path(__file__).resolve().parents[1]/'games/cappuccino/kernel.js').write_text(kernel.replace('@@DATA@@',b64encode(data).decode()),encoding='utf8')
