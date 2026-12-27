const ALBUM_PAGE_SIZE=6;
function albumPages(){return max(1,Math.ceil(friends.length/ALBUM_PAGE_SIZE))}
function albumPos(i,h,page=0) {
 const alone=i%2===0&&page*ALBUM_PAGE_SIZE+i===friends.length-1;
 return {x:alone?210:126+i%2*168,y:h/2-171+146*floor(i/2)}
}
function albumHeader(h){return h/2-278}
function albumNavY(h){return h/2+234}
function albumNumber(i){return String(i+1).padStart(2,'0')}
function albumCard(g,z,i,id) {
 const q=albumPos(i,z.h,z.bookPage),p=friends[id],found=z.collected[id],t=z.t;
 const justFound=found&&z.stage==='done'&&id===z.id;
 g.save();g.translate(q.x,q.y);
 rect(g,-78,-63,156,133,21,'#bf792f3d');
 rect(g,-78,-67,156,133,21,'#fffffa',justFound?'#39b595':'#fff',justFound?3:1.4);
 g.save();
 rect(g,-73,-62,146,95,16,linear(g,0,-62,0,33,found?p.tint:'#ecdfc4',found?'#fff6d5':'#f9efd9'));
 g.clip();
 if(found){
   const size=id===1||id===2?.245:id===25||id===26||id===29?.258:.27;
   g.translate(0,-8+sin(t*2.5+id)*1.2);g.scale(size,size);
   aura(g,0,124,133,21,'#86624440');
   portrait(g,id,t,assets.coats);
 }else{
   g.translate(0,-11+sin(t*2+id)*1.2);g.scale(.298,.298);
   imagePlate(g,assets.clay,144);
   g.save();g.translate(-14,-102);sprig(g,t+id);g.restore();
   label(g,'?',0,-13,35,'#fff5d6',850)
 }
 g.restore();
 rect(g,-69,-58,28,19,10,justFound?'#259d80':'#fffdf3e8');
 label(g,albumNumber(id),-55,-48,12,justFound?'white':'#895b35',850);
 if(justFound)glint(g,54,-44,8+2*sin(3*t),'#ffb023',.22);
 label(g,found?p.species+' · '+p.name:'未遇见',0,49,15.4,found?'#694531':'#947249',800);
 g.restore()
}
function albumPager(g,z){
 const pages=albumPages(),y=albumNavY(z.h);
 if(pages>1){
   for(let dir of [-1,1]){
     const x=210+dir*107;
     cap(g,x,y,80,45,22,'#fffef1','#ffe5b9','#dfac67');
     g.save();g.translate(x,y);g.scale(dir,1);
     form(g,'M-4 -8 L5 0 L-4 8',null,3.6,'#93532b');
     g.restore()
   }
   label(g,(z.bookPage+1)+' / '+pages,210,y-6,18,'#805836',850);
   const pitch=min(17,106/pages);
   for(let i=0;i<pages;i++){
     const x=210+(i-(pages-1)*.5)*pitch,on=i===z.bookPage;
     rect(g,x-(on?6:3),y+10,on?12:6,6,3,on?'#2ab08c':'#ddc7a2')
   }
 }
 const note=!z.local?'浏览器限制存储，本次打开期间有效':z.count?'点头像看照片，进度保存在本机':'洗完一只，就会在这里相遇';
 label(g,note,210,z.h/2+289,14,'#825939',650)
}
function drawAlbum(g,z){
 const {h,count,t,bookID}=z;
 rect(g,0,0,420,h,0,'#18372fc2');
 cap(g,210,h/2,374,638,35,'#fffdf4','#ffefce','#c99659','#fffff5',3.6,6);
 let y=albumHeader(h);
 label(g,'毛球图鉴',164,y,25,'#704a31',900,'#704a31',.32);
 paw(g,82,y,14,-.14,'#eb8d36');
 rect(g,230,y-15,80,31,16,'#ebdbb9');
 label(g,count+' / '+friends.length,270,y+1,16,'#795337',850);
 cap(g,355,y-2,40,40,20,'#fffcf6','#fff6df','#dbbf8e');
 bend(g,349,y-8,355,y-2,361,y+4,'#845335',3);bend(g,361,y-8,355,y-2,349,y+4,'#845335',3);
 if(bookID>=0){
   const p=friends[bookID],cy=h/2;
   rect(g,39,cy-227,342,371,26,linear(g,0,cy-227,0,cy+115,p.tint,'#fffde7'),'#fffef5',3);
   for(let j=0;j<5;j++)glint(g,64+j*73,cy-177+cos(t+j*13)*18,6+sin(j+t)*2,'#fff');
   g.save();g.translate(210,cy-38+sin(t*3)*3);g.scale(.82,.82);
   aura(g,0,128,150,21,'#89432155');
   let s=restPose(t);s.grin=.4;s.blink=smooth(.98,1,cos(2.3*t));s.lookX=sin(t*1.6)*.6;
   portrait(g,bookID,t,assets.coats,s);g.restore();
   rect(g,54,cy-212,52,29,14,'#fffdf4e8');
   label(g,albumNumber(bookID),80,cy-197,16,'#89562b',900);
   label(g,p.species+'「'+p.name+'」',210,cy+113,22,'#734932',850);
   label(g,p.line,210,cy+177,16,'#7d5740',650);
   cap(g,118,cy+246,136,55,26,'#fffdf2','#ffedce','#dfb57c');
   label(g,'返回图鉴',118,cy+246,17,'#6a4f39');
   cap(g,289,cy+246,146,55,26,'#67dcb9','#2db592','#268a72');
   label(g,'保存照片',289,cy+246,17,'#fff');
   return
 }
 const offset=z.bookPage*ALBUM_PAGE_SIZE;
 for(let i=0;i<ALBUM_PAGE_SIZE&&offset+i<friends.length;i++)albumCard(g,z,i,offset+i);
 albumPager(g,z)
}
function makePhoto(id){
 const w=480,h=600,p=friends[id],g=surface(w,h,2.5,true);
 rect(g,0,0,w,h,0,'#fff9e9');
 g.save();rect(g,14,14,452,453,20,'#ccf0df');g.clip();
 g.drawImage(assets.room,0,assets.room.height*.136,assets.room.width,assets.room.height*.538,14,14,452,453);
 aura(g,240,390,181,34,'#1569569a');
 arc(g,240,385,179,32,.02,3.16,'#eafff1',2);
 g.save();g.translate(240,243);g.scale(1.19,1.19);
 let s=restPose(.45);s.grin=.41;
 portrait(g,id,.45,assets.coats,s);g.restore();
 for(let j=0;j<10;j++) {
   const x=j%2?422-23*cos(j*13.4):58+23*cos(j*7.8),y=60+j*36.4;
   if(j%3===1)bubble(g,x,y,9+5*cos(j));
   else glint(g,x,y,9+4*cos(j*7.9),'#fffde4',.1)
 }
 for(let k=0;k<2;k++)heart(g,324+k*27,103-k*22,12-3*k,.2+.12*k);
 logo(g,242,425,.87);g.restore();
 label(g,p.species+'「'+p.name+'」',41,515,29,'#6b4834',950,null,0,'left');
 label(g,p.line,42,558,17.5,'#896149',650,null,0,'left');
 g.save();g.translate(414,528);g.rotate(.16);arc(g,0,0,34,34,0,TAU,'#e4944c',2.3);
 arc(g,0,0,29,29,0,TAU,'#e4944c',1);paw(g,0,-6,13,.13,'#ec9953');
 label(g,albumNumber(id),0,15,13,'#ca692b',850);g.restore();
 return g.canvas
}

