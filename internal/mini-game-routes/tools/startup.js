// The demo is local. Only the first guest needs to finish decoding before play.
function loadImg(src){
 return new Promise((resolve,reject)=>{
    const i=new Image();
    i.onload=()=>resolve(i);
    i.onerror=()=>reject(new Error('图像未能读入'));
    i.src=src
 })
}
const waiting=[],artUsed=[];
let pendingNext=null,turning=false,albumChoice=0;
function touchAsset(id){
 const at=artUsed.indexOf(id);
 if(at>=0)artUsed.splice(at,1);
 artUsed.push(id)
}
function releaseOldArt(){
 if(artUsed.length<=12)return;
 const first=z.bookPage*ALBUM_PAGE_SIZE;
 const canDrop=id=>id!==z.id&&id!==pendingNext&&id!==z.bookID&&(!z.book||id<first||id>=first+ALBUM_PAGE_SIZE);
 for(let i=0;i<artUsed.length&&artUsed.length>12;){
   const id=artUsed[i];
   if(!canDrop(id)){i++;continue}
   artUsed.splice(i,1);
   assets.coats[id]=null;ears[id]=null
 }
}
function getArt(id){
 if(assets.coats[id]){touchAsset(id);return Promise.resolve(id)}
 if(!waiting[id])waiting[id]=Promise.all([loadImg(DATA.coats[id][0]),loadImg(DATA.coats[id][1]),loadImg(DATA.ears[id])])
   .then(row=>{
     assets.coats[id]=row.slice(0,2);ears[id]=row[2];
     waiting[id]=null;touchAsset(id);releaseOldArt();return id
   },e=>{waiting[id]=null;throw e});
 return waiting[id]
}
function warmBook(){
 const start=z.bookPage*ALBUM_PAGE_SIZE;
 for(let id=start;id<Math.min(friends.length,start+ALBUM_PAGE_SIZE);id++){
   if(z.collected[id])getArt(id).catch(()=>{})
 }
}
function reserveGuest(){
 if(pendingNext===null)pendingNext=nextGuest();
 getArt(pendingNext).catch(()=>{})
}
async function goNext(){
 if(turning||z.stage!=='done'||z.book)return;
 turning=true;
 try{
   if(pendingNext===null)pendingNext=nextGuest();
   const id=pendingNext;
   if(!assets.coats[id])await getArt(id);
   if(z.book||z.stage!=='done')return;
   pendingNext=null;newGuest(id);render()
 }catch(e){
   pendingNext=null;notify('毛球还没准备好，请再点一次')
 }finally{turning=false}
}
async function init(){
 audio.setEnabled(z.sound);
 assets.coats=new Array(friends.length);
 const first=nextGuest();
 const [room,clay]=await Promise.all([loadImg(DATA.room),loadImg(DATA.clay),getArt(first)]);
 Object.assign(assets,{room,clay});
 document.documentElement.style.setProperty('--bg','url("'+DATA.room+'")');
 save();fit();newGuest(first);z.ready=true;tick(.001);render();byID('load').hidden=true;
