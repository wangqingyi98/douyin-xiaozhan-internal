// node build.cjs <four projects root> <output.html>
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../douyin-crafts/2026-12-29'));
const target = path.resolve(process.argv[3] || 'four-crafts.html');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const entries = [
  ['blue-kiln', '一窑青花', '拉坯绘青花，守火等开窑', '烧瓷'],
  ['lacquer-fan', '一水一漆扇', '水面梳漆，提扇留纹', '漆扇'],
  ['cloisonne', '掐丝点蓝', '弯丝成花，填釉磨光', '景泰蓝'],
  ['tie-dye', '棉线里开花', '收线浸染，拆线展布', '扎染']
];
const types = {'.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.ttf':'font/ttf'};
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
async function pack([id,title,hint,kind]) {
  const base = path.join(root,id);
  const resources = {};
  for(const folder of ['faces','detail/assets','fonts']) {
    for(const file of fs.readdirSync(path.join(base,folder)).sort()) {
      const mime = types[path.extname(file)];
      if (!mime) continue;
      const name = folder+'/'+file;
      resources[name] = 'data:'+mime+';base64,'+fs.readFileSync(path.join(base,name)).toString('base64');
    }
  }
  const compiled = await esbuild.build({
    absWorkingDir:base, entryPoints:['main.js'], write:false, bundle:true, minify:true,
    format:'iife', platform:'browser', target:'es2020', legalComments:'inline',
    define:{ dy:'window.craftHost', Image:'window.CraftImage', FontFace:'window.CraftFontFace', fetch:'window.craftFetch' },
    plugins:[{name:'local-progress',setup(build){
      // Keep the source tree and mechanics intact. The offline edition has no platform account.
      build.onLoad({filter:/cloud-progress\.js$/},()=>({contents:
        'export const createCloudProgress=(snapshot,restore)=>window.craftHost.progress(snapshot,restore);', loader:'js'}));
    }}]
  });
  const code = compiled.outputFiles[0].text;
  return {id,title,hint,kind,resources,code};
}
(async()=>{
  const games = await Promise.all(entries.map(pack));
  const licenses = [...new Set(entries.flatMap(([id]) => {
    const dir=path.join(root,id,'fonts');
    return fs.readdirSync(dir).filter(f=>f.startsWith('OFL-')).sort().map(f=>fs.readFileSync(path.join(dir,f),'utf8'));
  }))];
  const out = read('shelf.html')
    .replace('/*GAMES*/[]',()=>json(games))
    .replace('/*RUNTIME*/""',()=>json(read('runtime.js')))
    .replace('/*LICENSES*/""',()=>json(licenses.join('\n\n')));
  fs.writeFileSync(target,out);
  console.log(path.basename(target),fs.statSync(target).size,'bytes',games.map(g=>g.id+' '+Object.keys(g.resources).length).join(', '));
})().catch(e=>{console.error(e);process.exitCode=1});