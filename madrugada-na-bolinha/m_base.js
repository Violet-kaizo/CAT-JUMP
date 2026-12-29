/* ===== Noite 4: o SONHO (cenário 'basement') =====
   Pizzaria gigante em primeira pessoa. Acenda 3 luzes de dormir, pegue a chave-lua e fuja pela porta SAÍDA.
   MAESTRO patrulha com um facho de visão (esconda-se nos armários). CONVIDADOS só andam quando você não olha. */
(function(){
const CS=2.5,GW=40,GH=28,WH=3.4;
const sc=new THREE.Scene();
sc.background=new THREE.Color(0x140a26);sc.fog=new THREE.FogExp2(0x1a0f30,.034);
sc.add(new THREE.HemisphereLight(0x8a7ac8,0x1a1030,.8));
const lamp=new THREE.SpotLight(0xfff0d0,0,17,.45,.45,1.2);sc.add(lamp);sc.add(lamp.target);
function add(o,x,y,z){o.position.set(x,y,z);sc.add(o);return o}
/* ---------- planta ---------- */
const G=[];for(let y=0;y<GH;y++)G.push(new Array(GW).fill('#'));
const RID=[];for(let y=0;y<GH;y++)RID.push(new Array(GW).fill(-1));
const ROOMS=[['entrada',16,22,8,5,0xffd98a],['salão',10,10,20,10,0xff9ad5],['palco',14,4,12,5,0x9ab8ff],['cozinha',32,10,6,10,0x9affd0],['fliperama',2,10,6,8,0xb58aff],
  ['festa A',2,20,7,6,0xffb08a],['festa B',31,21,7,5,0xffe08a],['banheiros',2,2,8,5,0x8affee],['depósito',31,2,7,6,0xc0c0ff]];
const CORR=[[19,20,2,2],[19,9,2,1],[30,14,2,2],[8,13,2,2],[4,18,2,2],[34,20,2,1],[4,7,2,3],[34,8,2,2],[26,5,5,2],[10,4,4,2],[9,23,7,2],[24,23,7,2]];
function carve(x,y,w,h,id){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){G[j][i]='.';if(id>=0)RID[j][i]=id}}
ROOMS.forEach((r,i)=>carve(r[1],r[2],r[3],r[4],i));CORR.forEach(c=>carve(c[0],c[1],c[2],c[3],-1));
carve(18,1,4,2,9);/* sala da saída */
const DOORC=[[19,3],[20,3]];DOORC.forEach(c=>{G[c[1]][c[0]]='D'});
const wx=c=>(c+.5)*CS,cellOf=v=>Math.floor(v/CS);
const isWall=(cx,cy)=>cx<0||cy<0||cx>=GW||cy>=GH||G[cy][cx]==='#'||G[cy][cx]==='D';
/* obstáculos: círculos (mesas) e caixas (balcões, palco), em coordenadas do mundo */
const CIRC=[],AABB=[];
function aabbCells(x0,y0,x1,y1){AABB.push([x0*CS,y0*CS,(x1+1)*CS,(y1+1)*CS])}
[13,17,22,26].forEach(x=>[12,17].forEach(y=>CIRC.push([wx(x),wx(y),.85])));
CIRC.push([wx(5),wx(23),.85],[wx(34),wx(23),.85],[wx(4),wx(3),.5],[wx(7),wx(3),.5]);
aabbCells(15,5,24,5);aabbCells(3,10,6,10);aabbCells(33,12,36,12);aabbCells(33,17,36,17);aabbCells(32,3,33,3);aabbCells(35,3,36,3);
function propBlocked(x,z){
  for(const c of CIRC)if(Math.hypot(x-c[0],z-c[1])<c[2]+.28)return true;
  for(const b of AABB)if(x>b[0]-.28&&x<b[2]+.28&&z>b[1]-.28&&z<b[3]+.28)return true;
  return false;
}
function blocked(x,z){
  const r=.3;
  return isWall(cellOf(x-r),cellOf(z-r))||isWall(cellOf(x+r),cellOf(z-r))||isWall(cellOf(x-r),cellOf(z+r))||isWall(cellOf(x+r),cellOf(z+r))||propBlocked(x,z);
}
/* ---------- cenário do sonho ---------- */
const hex=c=>'#'+('000000'+c.toString(16)).slice(-6);
const rm=c=>{try{c.wrapS=c.wrapT=THREE.RepeatWrapping}catch(e){}return c};
function wallTex(col){return rm(canvasTex(256,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#120a2c');g.addColorStop(.55,hex(col));g.addColorStop(1,'#2c1c4c');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=32){c.fillStyle='rgba(255,255,255,.08)';c.fillRect(x,0,14,h*.66)}
  c.fillStyle='rgba(255,250,200,.85)';for(let i=0;i<26;i++){const x=KIT.R()*w,y=KIT.R()*h*.5,r=1+KIT.R()*4;c.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,q=k%2?r*.35:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.fill()}
  c.fillStyle='rgba(10,4,26,.55)';c.fillRect(0,h*.66,w,h*.34);c.fillStyle='#e8d8ff';c.fillRect(0,h*.65,w,4);
  for(let x=8;x<w;x+=64){c.strokeStyle='rgba(230,210,255,.3)';c.lineWidth=3;c.strokeRect(x,h*.72,48,h*.22)}KIT.noiseDots(c,w,h,2000,.2)}))}
function floorTex(col){return rm(canvasTex(128,128,(c,w,h)=>{c.fillStyle=hex(col);c.fillRect(0,0,w,h);c.fillStyle='rgba(10,4,30,.62)';c.fillRect(0,0,w/2,h/2);c.fillRect(w/2,h/2,w/2,h/2);c.fillStyle='rgba(10,4,30,.2)';c.fillRect(0,0,w,h);KIT.noiseDots(c,w,h,700,.3);c.strokeStyle='rgba(0,0,0,.35)';c.strokeRect(0,0,w/2,h/2);c.strokeRect(w/2,h/2,w/2,h/2)}))}
const wallMats=ROOMS.map(r=>mat(0xffffff,{roughness:.9,map:wallTex(r[5])}));wallMats.push(mat(0xffffff,{roughness:.9,map:wallTex(0x6a5ab0)}));
const mMetal=mat(0x8a90a8,{roughness:.35,metalness:.7}),mDark=mat(0x120c1c,{roughness:.8}),mWood=KIT.std(KIT.wood('dw','#6a3a5a',1,1)),mPorc=KIT.std(KIT.porcelain(),{roughness:.3}),mGold=mat(0xffd25a,{roughness:.25,metalness:.85,emissive:0x6a4000});
add(box(GW*CS,.1,GH*CS,mat(0x241a40,{roughness:.95})),GW*CS/2,-.06,GH*CS/2);add(box(GW*CS,.1,GH*CS,mat(0x0c0820,{roughness:1})),GW*CS/2,WH+.05,GH*CS/2);
ROOMS.forEach(r=>{const t=floorTex(r[5]);try{t.repeat.set(r[3],r[4])}catch(e){}add(box(r[3]*CS,.08,r[4]*CS,mat(0x9c9c9c,{roughness:.74,metalness:.03,map:t})),(r[1]+r[3]/2)*CS,0,(r[2]+r[4]/2)*CS)});
for(let y=0;y<GH;y++){let run=null;
  const flush=()=>{if(run){const n=run.x1-run.x0+1,m=wallMats[run.m];add(box(n*CS,WH,CS,m),(run.x0+n/2)*CS,WH/2,(y+.5)*CS);run=null}};
  for(let x=0;x<GW;x++){let near=-2;
    if(G[y][x]==='#'){for(let j=-1;j<=1&&near===-2;j++)for(let i=-1;i<=1;i++){const cx=x+i,cy=y+j;if(cx>=0&&cy>=0&&cx<GW&&cy<GH&&G[cy][cx]==='.'){near=RID[cy][cx]<0?ROOMS.length:RID[cy][cx];break}}}
    if(near===-2){flush();continue}
    if(run&&(run.m!==near||x-run.x0>=1))flush();
    if(!run)run={x0:x,x1:x,m:near};else run.x1=x}
  flush()}
const roomL=ROOMS.map(r=>{const L=new THREE.PointLight(r[5],.55,18,1.3);L.position.set((r[1]+r[3]/2)*CS,2.7,(r[2]+r[4]/2)*CS);sc.add(L);return L});
const exitL=new THREE.PointLight(0xffffff,1.3,12,1.2);exitL.position.set(20*CS,2.2,2*CS);sc.add(exitL);
/* estrelas no teto e lua */
const mStar=new THREE.MeshBasicMaterial({color:0xfff2b0});
const starGeo=new THREE.OctahedronGeometry(.07,0);
ROOMS.forEach(r=>{for(let i=0;i<r[3]*r[4]*.35;i++){const s=new THREE.Mesh(starGeo,mStar);s.scale.setScalar(.5+KIT.R());add(s,(r[1]+KIT.R()*r[3])*CS,WH-.05-KIT.R()*.12,(r[2]+KIT.R()*r[4])*CS)}});
const moon=add(sph(.95,emi(0xdde6ff,.85),24,18),25*CS,WH-.55,12*CS);moon.scale.y=.4;
const moonG=glowSprite(0xaabbff,5,.5);moonG.position.set(25*CS,WH-.8,12*CS);sc.add(moonG);
/* mesas de festa, louça flutuando e cadeiras no teto */
const TC=[0xff7a9a,0x7ac8ff,0xffd75a,0x9aff8a],FLOAT=[];
CIRC.forEach((c,i)=>{if(c[2]<.6)return;const cloth=mat(TC[i%4],{roughness:.85});
  add(KIT.lathe([[.001,.84],[.64,.83],[.68,.76],[.72,.42],[.7,.4]],cloth,20),c[0],0,c[1]);
  add(cyl(.3,.3,.03,mPorc,20),c[0],.87,c[1]);add(cyl(.17,.19,.17,mat(0xf6d9e6),16),c[0],.97,c[1]);add(cyl(.012,.012,.12,mGold,5),c[0],1.11,c[1]);
  const f=glowSprite(0xffc060,.3,.9);f.position.set(c[0],1.21,c[1]);sc.add(f);
  for(let k=0;k<3;k++){const p=new THREE.Group();p.add(cyl(.17,.12,.03,mPorc,14));p.add(at(sph(.07,mat(TC[(i+k)%4]),8,8),0,.07,0));p.position.set(c[0]+Math.sin(k*2+i)*.9,1.5+k*.35,c[1]+Math.cos(k*2+i)*.9);sc.add(p);FLOAT.push({o:p,y:p.position.y,p:i+k*2})}
  const ch=new THREE.Group();ch.add(box(.5,.07,.5,mWood));ch.add(at(box(.5,.6,.06,mWood),0,.3,-.22));[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>ch.add(at(box(.05,.45,.05,mWood),q[0]*.2,-.23,q[1]*.2)));
  ch.rotation.z=Math.PI;ch.rotation.y=i;add(ch,c[0]+.9,WH-.3,c[1]-.6);
});
/* palco com bolo gigante e cortinas */
add(box(10*CS,.7,CS,mWood),20*CS,.35,5.5*CS);
[[1.3,.6,0xf7c6da],[1.0,.5,0xfff0d0],[.7,.45,0xc6d8ff]].reduce((y,l,i)=>{add(cyl(l[0],l[0],l[1],mat(l[2],{roughness:.6}),32),wx(23),y+l[1]/2,wx(5));
  for(let k=0;k<14-i*3;k++){const a=k/(14-i*3)*TAU;add(sph(.09,mat(0xffffff,{roughness:.5}),8,6),wx(23)+Math.cos(a)*l[0],y+l[1],wx(5)+Math.sin(a)*l[0])}return y+l[1]},.7);
for(const s of[0,1])for(let k=0;k<5;k++)add(cyl(.14,.17,3.2,mat(0x9a1438,{roughness:.9}),10),(s?23.9+k*.11:16.1-k*.11)*CS,1.6,4.1*CS);
/* fliperamas, balcões e armários */
for(let i=0;i<4;i++){const cab=new THREE.Group();cab.add(at(box(.8,1.6,.6,mat(0x2a1a50,{roughness:.5})),0,.8,0));cab.add(at(box(.62,.46,.04,emi([0xff3a8a,0x3affc0,0xffe03a,0x3a8aff][i],1.5)),0,1.22,.31));cab.add(at(box(.82,.24,.66,emi([0xffe03a,0xff3a8a,0x3a8aff,0x3affc0][i],.8)),0,1.72,0));add(cab,wx(3+i),0,wx(10)-.2)}
for(let i=0;i<4;i++)for(const y of[12,17]){add(box(2.4,1.0,.8,mMetal),wx(33)+i*CS,.5,wx(y));if(i%2)add(cyl(.3,.24,.34,mMetal,14),wx(33)+i*CS,1.17,wx(y))}
for(let i=0;i<4;i++){const x=i<2?wx(32)+i*CS:wx(35)+(i-2)*CS;add(box(1.6,2.2,.8,mWood),x,1.1,wx(3));for(let k=0;k<3;k++)add(sph(.2,mPorc,10,8),x-.4+k*.4,2.42,wx(3))}
/* balões e relógios derretidos */
const BAL=[];for(let i=0;i<40;i++){const r=ROOMS[[1,1,1,5,6,0,1,4][i%8]],x=(r[1]+.6+KIT.R()*(r[3]-1.2))*CS,z=(r[2]+.6+KIT.R()*(r[4]-1.2))*CS,col=[0xff4a6a,0x4ac8ff,0xffe04a,0x7aff7a,0xc07aff][i%5];
  const b=new THREE.Group();b.add(KIT.ball(.24,mat(col,{roughness:.18,metalness:.25}),1,1.25,1));b.add(at(cone(.05,.08,mat(col),6),0,-.33,0));b.add(at(cyl(.004,.004,.8,mDark,3),0,-.74,0));add(b,x,2.2+KIT.R()*.7,z);BAL.push({m:b,y:b.position.y,p:KIT.R()*6})}
const face=canvasTex(128,128,(c,w,h)=>{c.fillStyle='#f2ead2';c.beginPath();c.arc(64,64,62,0,TAU);c.fill();c.fillStyle='#2a1a2a';c.font='bold 16px serif';c.textAlign='center';for(let i=1;i<=12;i++){const a=i/12*TAU;c.fillText(i,64+Math.sin(a)*48,70-Math.cos(a)*48)}c.lineWidth=5;c.strokeStyle='#2a1a2a';c.beginPath();c.moveTo(64,64);c.lineTo(64,28);c.moveTo(64,64);c.lineTo(90,76);c.stroke()});
const CLK=[];for(let i=0;i<14;i++){const r=ROOMS[[1,2,3,4,5,6,7,8,0,1,1,3,4,6][i]],c=new THREE.Mesh(new THREE.CircleGeometry(.5,28),new THREE.MeshBasicMaterial({map:face,side:THREE.DoubleSide}));
  c.scale.set(1,.6+KIT.R()*.9,1);add(c,(r[1]+.8+KIT.R()*(r[3]-1.6))*CS,WH-.75,(r[2]+.8+KIT.R()*(r[4]-1.6))*CS);CLK.push(c)}
/* porta de saída */
const exitDoor=new THREE.Group();exitDoor.position.set(20*CS,0,3.5*CS);sc.add(exitDoor);
exitDoor.add(at(box(2*CS,WH-.2,.3,KIT.std(KIT.patch('exitp',['#7a1b2b','#8a2535','#6a1522']),{metalness:.2})),0,(WH-.2)/2,0));
exitDoor.add(at(plane(2.2,.6,new THREE.MeshBasicMaterial({map:canvasTex(128,32,(c,w,h)=>{c.fillStyle='#2a1a08';c.fillRect(0,0,w,h);c.fillStyle='#ffdf6a';c.font='bold 22px monospace';c.fillText('SAÍDA',30,24)})})),0,2.5,.17));
exitDoor.add(at(sph(.12,mGold,10,8),.6,1.3,.2));
/* armários para se esconder: [célula x, y, lado: 1 = parede à esquerda, -1 = à direita] */
const LOCK=[[2,15,1],[10,16,1],[29,11,-1],[37,15,-1],[2,23,1],[37,25,-1],[9,6,-1],[31,6,1],[23,26,-1]].map(a=>{
  const x=a[2]>0?a[0]*CS+.42:(a[0]+1)*CS-.42,z=wx(a[1]),g=new THREE.Group(),lm=KIT.std(KIT.wood('lk','#4a2a6a',1,1));
  g.add(at(box(.7,2.1,1.0,lm),0,1.05,0));for(let k=0;k<5;k++)g.add(at(box(.04,.05,.6,mDark),a[2]*.36,1.45+k*.1,0));g.add(at(sph(.05,mGold,8,6),a[2]*.38,1.0,.3));g.add(at(cone(.3,.3,mGold,4),0,2.25,0));
  add(g,x,0,z);AABB.push([x-.35,z-.5,x+.35,z+.5]);return{x,z,side:a[2],ox:x+a[2]*.8}});
/* luzes de dormir */
const starShape=new THREE.Shape();for(let k=0;k<10;k++){const a=k*Math.PI/5+Math.PI/2,r=k%2?.17:.4;starShape[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
const starG3=new THREE.ExtrudeGeometry(starShape,{depth:.12,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2});starG3.center();
const LAMPSPOT=[[3,35,15],[4,5,14],[5,7,22],[6,32,22],[7,6,4],[8,34,5]];
const NL=[0,1,2].map(()=>{const g=new THREE.Group(),m=emi(0x4a3a80,1),star=M(starG3,m,false);star.position.y=1.45;g.add(star);g.add(at(cyl(.05,.05,1.1,mMetal,8),0,.55,0));g.add(at(cyl(.3,.36,.08,mMetal,18),0,.04,0));
  const gl=glowSprite(0xffe08a,1.8,0);gl.position.y=1.45;g.add(gl);const L=new THREE.PointLight(0xffe0a0,.12,11,1.4);L.position.y=1.7;g.add(L);sc.add(g);return{g,m,star,gl,L,lit:false,room:0,x:0,z:0}});
/* chave-lua */
const KEYSPOTS=[[36,18],[3,16],[36,4],[3,3],[4,25]];
const keyG=new THREE.Group();sc.add(keyG);
keyG.add(M(new THREE.TorusGeometry(.2,.055,10,26,4.7),mGold));keyG.add(at(box(.07,.5,.07,mGold),0,-.43,0));keyG.add(at(box(.18,.07,.07,mGold),.1,-.6,0));keyG.add(at(box(.13,.07,.07,mGold),.08,-.46,0));
{const beam=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,4,10,1,true),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}));beam.position.y=.8;keyG.add(beam);
keyG.add(glowSprite(0xffd070,1.3,.8));keyG.add(new THREE.PointLight(0xffd070,1,8,1.6))}

/* ---------- decoração do sonho: paredes, arcos com placas, teto, chão e brinquedos gigantes ---------- */
(function(){
  const {B,C,S,N,Pl,Tor,group,rod,mc,glow,art,decal,neon,pool,poolM,lights,pennants,gift,chair,frame,R}=DECO;
  const P=Math.PI,W=THREE,wd=mc(0x5a3050,.7),wd2=mc(0x32183a,.75),gold=mc(0xffd25a,.3,.8),white=mc(0xf2ecff,.55),iron=mc(0x6a7088,.4,.7),dk=mc(0x140c22,.85),
    red=mc(0xb0183a,.8),red2=mc(0x84102c,.85),cols=[0xff4a6a,0x4ac8ff,0xffd23f,0x5aff8a,0xb070ff],NAMES=['ENTRADA','SALÃO','PALCO','COZINHA','FLIPERAMA','FESTA A','FESTA B','BANHEIROS','DEPÓSITO','SAÍDA'];
  const txt=(g,s,x,y,px,col)=>{g.fillStyle=col;g.font='bold '+px+'px monospace';g.textAlign='center';g.fillText(s,x,y)};
  const px=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x*8,y*8,w*8,h*8)};/* pixel art: blocos de 8 */
  /* ----- quadros (um material por desenho) ----- */
  const POSTERS=[
    art('bs_nico',192,240,(g,w,h)=>{g.fillStyle='#e8dcb4';g.fillRect(0,0,w,h);txt(g,'VOCÊ VIU',w/2,32,26,'#8a1420');txt(g,'O NICO?',w/2,60,30,'#8a1420');px(g,7,9,10,11,'#c8b888');px(g,9,11,6,6,'#e8b48a');px(g,8,10,8,2,'#4a2a10');px(g,10,13,1,1,'#1a1010');px(g,13,13,1,1,'#1a1010');px(g,11,15,2,1,'#8a2a2a');px(g,9,17,6,3,'#2a5ad8');txt(g,'14 / 03 / 1987',w/2,190,18,'#2a1a10');txt(g,'SEXTA CADEIRA',w/2,218,17,'#2a1a10');KIT.noiseDots(g,w,h,900,.3)}),
    art('bs_pizza',192,240,(g,w,h)=>{g.fillStyle='#2a1450';g.fillRect(0,0,w,h);const c=(r,col)=>{g.fillStyle=col;g.beginPath();g.arc(96,112,r,0,TAU);g.fill()};c(74,'#c87a2a');c(62,'#f2c84a');for(const[x,y]of[[70,90],[118,84],[96,120],[66,132],[126,130]]){g.fillStyle='#b0281c';g.beginPath();g.arc(x,y,11,0,TAU);g.fill()}txt(g,'PIZZA',w/2,30,30,'#ffd23f');txt(g,'DE SONHO',w/2,218,24,'#ff8ac0')}),
    art('bs_cadeiras',192,240,(g,w,h)=>{g.fillStyle='#14304a';g.fillRect(0,0,w,h);txt(g,'CINCO SENTAM',w/2,30,20,'#fff');for(let i=0;i<6;i++){const x=2+(i%3)*8,y=6+Math.floor(i/3)*10,on=i<5;px(g,x,y+3,4,1,'#a8743a');px(g,x,y,1,7,'#a8743a');px(g,x+3,y+4,1,3,'#a8743a');if(on){px(g,x+1,y,2,2,'#e8b48a');px(g,x+1,y+2,2,1,['#ff4a6a','#4ac8ff','#ffd23f','#5aff8a','#b070ff'][i])}}txt(g,'UM ESPERA',w/2,226,20,'#ffd23f')}),
    art('bs_jogo',192,240,(g,w,h)=>{g.fillStyle='#08060f';g.fillRect(0,0,w,h);txt(g,'INSIRA',w/2,30,26,'#5aff8a');txt(g,'FICHA',w/2,218,26,'#5aff8a');const m=['..1....1..','...1..1...','..111111..','.11.11.11.','1111111111','1.111111.1','1.1....1.1','...11.11..'];m.forEach((l,j)=>[...l].forEach((ch,i)=>{if(ch==='1')px(g,7+i,10+j,1,1,'#ff5ac8')}))}),
    art('bs_festa',192,240,(g,w,h)=>{g.fillStyle='#f4a8c8';g.fillRect(0,0,w,h);txt(g,'HOJE TEM',w/2,32,24,'#4a1040');txt(g,'FESTA!',w/2,62,32,'#4a1040');px(g,6,17,12,6,'#fff4e8');px(g,6,20,12,1,'#ff4a6a');px(g,8,13,8,4,'#8ad8ff');for(let i=0;i<4;i++){px(g,9+i*2,11,1,2,'#fff');px(g,9+i*2,10,1,1,'#ff9a2a')}txt(g,'PARA SEMPRE',w/2,222,20,'#4a1040')})
  ];
  const sky=(key,eye)=>new W.MeshBasicMaterial({map:KIT.tx('deco_bs_ceu'+key,192,144,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#050a30');q.addColorStop(1,'#3a2a8a');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<50;i++){g.fillStyle='rgba(255,250,220,'+(.3+KIT.R()*.7)+')';g.fillRect(KIT.R()*w,KIT.R()*h,2,2)}
    if(eye){g.fillStyle='#f4eede';g.beginPath();g.ellipse(96,74,62,36,0,0,TAU);g.fill();g.fillStyle='#7a2ad0';g.beginPath();g.arc(96,74,26,0,TAU);g.fill();g.fillStyle='#08040c';g.beginPath();g.arc(96,74,13,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(105,65,5,0,TAU);g.fill()}
    else{g.fillStyle='#fff4c8';g.beginPath();g.arc(138,44,24,0,TAU);g.fill();g.fillStyle='#14185a';g.beginPath();g.arc(128,38,21,0,TAU);g.fill();g.fillStyle='#0c0a2a';for(let x=0;x<w;x+=24){const t=20+((x*7)%30);g.fillRect(x,h-t,22,t)}}})})
  const SKY=[sky('a',false),sky('b',true)];
  const NEON={};const sign=(t,col)=>NEON[t]||(NEON[t]=neon('bs_'+t,t,col||'#ff5ac8',256,64));
  const HEX=['#ffb04a','#ff5ac8','#6a9aff','#4affc0','#b070ff','#ff8a5a','#ffd23f','#4ae8ff','#a0a8ff','#ffdf6a'];
  const mirror=mc(0xb8d8ff,.1,.9);
  /* ----- peças de parede (no referencial da parede: x ao longo dela, z para dentro da sala) ----- */
  function windowW(g,v){B(g,1.5,1.2,.06,gold,0,1.95,.02);Pl(g,1.34,1.04,SKY[v],0,1.95,.062);B(g,.06,1.04,.03,gold,0,1.95,.075);B(g,1.34,.06,.03,gold,0,1.95,.075);B(g,1.66,.09,.2,white,0,1.3,.09);
    for(const s of[-1,1])for(let k=0;k<3;k++)C(g,.07,.11,1.6,k%2?red:red2,s*(.82+k*.1),1.85,.1,7)}
  function sconce(g,c){B(g,.14,.3,.05,gold,0,2.1,.03);rod(g,[0,2.1,.04],[0,2.16,.2],.018,gold);N(g,.14,.18,mc(c,.7),0,2.4,.2,12);S(g,.06,glow(0xffe0a0,2.4),0,2.28,.2);pool(g,1.5,2.2,poolM(c,.22),0,2.2,.012)}
  function poster(g,i,tilt){frame(g,.78,.98,POSTERS[i],0,1.95,.04,0,0x8a6a2a,tilt)}
  function shelves(g,kind){for(const y of[1.45,2.15]){B(g,2.0,.06,.34,wd,0,y,.18);for(const s of[-1,1])B(g,.05,.22,.3,wd2,s*.86,y-.13,.16)
      for(let i=0;i<5;i++){const x=-.78+i*.39;
        if(kind==='pan'){C(g,.15,.13,.18,i%2?iron:mc(0xc87a4a,.35,.8),x,y+.12,.19,14);C(g,.155,.155,.02,gold,x,y+.22,.19,14)}
        else{const s=.22+((i*7+y*10|0)%3)*.04;B(g,s,s,.26,mc(i%2?0x8a6a42:0x6a5036,.9),x,y+.03+s/2,.19,(R()-.5)*.4);if(i%2===0)S(g,.09,white,x,y+.03+s+.09,.19)}}}}
  function masks(g){B(g,2.0,1.3,.05,wd2,0,1.95,.03);for(let i=0;i<6;i++){const x=-.65+(i%3)*.65,y=2.27-Math.floor(i/3)*.62;const m=S(g,.2,white,x,y,.06,1,1.2,.45);for(const s of[-1,1])S(g,.04,dk,x+s*.07,y+.04,.15);if(i===4)S(g,.06,glow(0xff3a5a,2),x,y-.08,.14,1,.5,.3);else B(g,.12,.02,.02,red,x,y-.09,.15)}}
  function mirrorSink(g){Pl(g,.9,.8,mirror,0,1.85,.04);B(g,1.0,.06,.05,gold,0,2.28,.04);B(g,1.0,.06,.05,gold,0,1.42,.04);for(const s of[-1,1])B(g,.06,.92,.05,gold,s*.47,1.85,.04);
    B(g,1.1,.14,.45,white,0,.92,.24);C(g,.2,.14,.12,white,0,.86,.26,16);rod(g,[0,.99,.1],[0,1.16,.1],.025,iron);rod(g,[0,1.16,.1],[0,1.14,.24],.025,iron);C(g,.07,.09,.85,white,0,.43,.2)}
  function pennantW(g,c){pennants(g,[-1.2,2.75,.05],[1.2,2.75,.05],8,.3,cols);gift(g,.3,c,-.9,0,.24,.3);gift(g,.2,0xffd23f,-.55,0,.2,-.4)}
  const TAUr=P*2;
  /* ----- o que cada sala pendura nas paredes ----- */
  const PLAN=[
    [g=>poster(g,0,.04),g=>sconce(g,0xffb04a),g=>poster(g,4,-.05),g=>windowW(g,0)],
    [g=>windowW(g,0),g=>sconce(g,0xff5ac8),g=>poster(g,2,.03),g=>sconce(g,0xff5ac8),g=>windowW(g,1),g=>poster(g,0,-.07)],
    [g=>sconce(g,0x6a9aff),g=>{for(let k=-6;k<=6;k++)C(g,.11,.17,WH-.15,k%2?red:red2,k*.19,(WH-.15)/2,.1,8);B(g,2.6,.16,.3,gold,0,3.2,.14)}],
    [g=>shelves(g,'pan'),g=>sconce(g,0x4affc0),g=>shelves(g,'pan'),g=>windowW(g,0)],
    [g=>poster(g,3,.02),g=>sconce(g,0xb070ff),g=>poster(g,3,-.04),g=>poster(g,1,.05)],
    [g=>pennantW(g,0xff4a6a),g=>poster(g,4,.05),g=>sconce(g,0xff8a5a),g=>windowW(g,0)],
    [g=>pennantW(g,0x4ac8ff),g=>poster(g,2,-.05),g=>sconce(g,0xffd23f),g=>windowW(g,1)],
    [g=>mirrorSink(g),g=>sconce(g,0x4ae8ff),g=>mirrorSink(g)],
    [g=>shelves(g,'box'),g=>masks(g),g=>shelves(g,'box'),g=>sconce(g,0xa0a8ff),g=>poster(g,0,.09)]
  ];
  const locks=LOCK.map(l=>Math.floor(l.x/CS)+','+Math.floor(l.z/CS));
  const destino=(x,y,from)=>{const seen={},q=[[x,y]];while(q.length){const[a,b]=q.shift(),k=a+','+b;if(seen[k]||a<0||b<0||a>=GW||b>=GH||G[b][a]==='#')continue;seen[k]=1;if(G[b][a]==='D')return 9;const id=RID[b][a];if(id>=0){if(id!==from)return id;continue}q.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])}return -1};
  ROOMS.forEach((r,id)=>{
    const d=group(sc),x0=r[1],y0=r[2],w=r[3],h=r[4],cx=(x0+w/2)*CS,cz=(y0+h/2)*CS;
    /* lados: [comprimento, célula(k), vizinha(k), ponto no mundo(k em células), giro] */
    const SIDES=[[w,k=>[x0+k,y0],k=>[x0+k,y0-1],k=>[(x0+k)*CS,y0*CS],0],[w,k=>[x0+k,y0+h-1],k=>[x0+k,y0+h],k=>[(x0+k)*CS,(y0+h)*CS],P],
      [h,k=>[x0,y0+k],k=>[x0-1,y0+k],k=>[x0*CS,(y0+k)*CS],P/2],[h,k=>[x0+w-1,y0+k],k=>[x0+w,y0+k],k=>[(x0+w)*CS,(y0+k)*CS],-P/2]];
    let n=id,slot=0;
    SIDES.forEach(([len,cell,nb,pt,ry],si)=>{
      let k=0;
      while(k<len){
        const[a,b]=nb(k),open=b>=0&&G[b]&&G[b][a]==='.';
        if(open){let e=k;while(e+1<len){const[c,f]=nb(e+1);if(G[f]&&G[f][c]==='.')e++;else break}
          const run=(e-k+1),wid=run*CS,m=pt(k+run/2),g=group(d,m[0],0,m[1],ry),to=destino(a,b,id);
          if(wid<=CS*4){for(const s of[-1,1]){B(g,.22,2.95,.26,wd,s*(wid/2+.02),1.475,0);B(g,.3,.12,.34,gold,s*(wid/2+.02),.06,0);S(g,.14,gold,s*(wid/2+.02),3.02,0)}
            B(g,wid+.26,.22,.24,wd,0,2.96,0);for(let i=0;i<=Math.round(wid*3);i++)S(g,.045,glow(i%2?0xffd070:0xff6ac8,2.2),-wid/2+i*(wid/Math.round(wid*3)),2.84,.1);
            if(to>=0){B(g,1.7,.34,.04,dk,0,3.22,.05);Pl(g,1.66,.415,sign(NAMES[to],HEX[to]),0,3.21,.085)}}
          k=e+1;continue}
        const[ca,cb]=cell(k);
        if(b>=0&&G[b]&&G[b][a]==='D'){k++;continue}
        if(len>3&&k>0&&k<len-1&&slot++%2===0&&!locks.includes(ca+','+cb)){const m=pt(k+.5),g=group(d,m[0],0,m[1],ry);PLAN[id][n++%PLAN[id].length](g)}
        k++;
      }
    });
    /* teto: varais de lampadinhas e estrelas de papel */
    for(let j=1;j<h;j+=3){const z=(y0+j+.3)*CS,spans=Math.max(1,Math.round(w/5));for(let s=0;s<spans;s++){const a=(x0+w*s/spans)*CS+.1,b=(x0+w*(s+1)/spans)*CS-.1;lights(d,[a,WH-.06,z],[b,WH-.06,z],Math.round((b-a)*1.1),.34,[0xffd070,HEX[id]&&parseInt(HEX[id].slice(1),16),0xffffff])}}
    for(let i=0;i<Math.round(w*h/9);i++){const x=(x0+.5+R()*(w-1))*CS,z=(y0+.5+R()*(h-1))*CS,y=WH-.35-R()*.3;rod(d,[x,WH,z],[x,y,z],.004,iron,3);const m=glow(cols[i%5],.8);for(let t=0;t<2;t++){const o=N(d,.11,.16,m,x,y-.05+(t?-.1:0),z,4);if(t){o.rotation.x=P;o.position.y=y-.21}}}
    /* chão: tapete redondo no meio e confete */
    const rug=decal('bs_tapete'+id,256,256,(g)=>{const c=[HEX[id],'#1a0c34','#f2e8ff','#1a0c34',HEX[id],'#2c1450'];[126,108,96,88,56,44].forEach((rr,i)=>{g.fillStyle=c[i];g.beginPath();g.arc(128,128,rr,0,TAU);g.fill()});g.fillStyle='#ffd23f';g.beginPath();for(let k=0;k<10;k++){const a=k*P/5-P/2,q=k%2?16:40;g[k?'lineTo':'moveTo'](128+Math.cos(a)*q,128+Math.sin(a)*q)}g.fill();g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.42)';g.fillRect(0,0,256,256);g.globalCompositeOperation='source-atop';KIT.noiseDots(g,256,256,3000,.4);g.globalCompositeOperation='source-over'});
    const rs=Math.min(w,h)*CS*.36;Pl(d,rs,rs,rug,cx,.052,cz,0,-P/2);
    DECO.bake(d);
  });
  /* ----- brinquedos gigantes e móveis (com colisão) ----- */
  const solid=(x,z,hx,hz)=>AABB.push([x-hx,z-hz,x+hx,z+hz]);
  const prop=(cx,cy,fn,hx,hz)=>{const g=group(sc,wx(cx),0,wx(cy));fn(g);DECO.bake(g);if(hx)solid(wx(cx),wx(cy),hx,hz)};
  /* blocos que formam NICO */
  prop(28.55,19,g=>{[['N',1.32,.06],['I',.44,-.1],['C',-.44,.08],['O',-1.32,-.05]].forEach(([ch,x,a],i)=>{const k=group(g,x,0,0,a);B(k,.82,.82,.82,mc([0xb0203a,0x1a6ab0,0xb07a10,0x1a7a48][i],.7),0,.41,0);
      Pl(k,.64,.64,art('bloco'+ch,64,64,(c)=>{c.fillStyle='#d8ceb0';c.fillRect(0,0,64,64);c.strokeStyle='#3a2008';c.lineWidth=5;c.strokeRect(3,3,58,58);txt(c,ch,32,50,52,'#1a0c30')}),0,.41,-.415,P)})},1.75,.5);
  prop(10.2,10.2,g=>{gift(g,1.3,0xb070ff,0,0,0,.3);gift(g,.55,0xffd23f,.05,1.3,0,-.4)},.8,.8);
  prop(28.8,10.2,g=>{[[-.55,.1,2.3,0xff4a6a],[.05,-.2,1.7,0x4ac8ff],[.6,.15,2.0,0xffd23f]].forEach(([x,z,h,c])=>{C(g,.22,.22,h,mc(c,.5),x,h/2,z,18);for(let i=0;i<5;i++){const t=Tor(g,.225,.028,white,x,.2+i*h/5,z);t.rotation.x=P/2;t.rotation.y=.25}rod(g,[x,h,z],[x,h+.14,z],.012,dk);N(g,.09,.26,glow(0xffa030,2.6),x,h+.3,z,10);pool(g,1.2,1.2,poolM(0xffa030,.3),x,.06+x*.01,z,0,-P/2)})},.9,.5);
  /* relógio de pêndulo derretido */
  prop(10.1,19.1,g=>{const k=group(g,0,0,0,2.4);B(k,.7,1.5,.4,wd,0,.75,0);const t=group(k,.05,1.5,0);t.rotation.z=-.22;B(t,.82,.8,.44,wd,0,.4,0);Tor(t,.3,.04,gold,0,.42,.23);S(t,.29,white,0,.42,.2,1,1,.15);rod(t,[0,.42,.27],[.02,.62,.27],.014,dk);rod(t,[0,.42,.27],[.17,.33,.27],.018,dk);N(t,.34,.42,red,0,1.0,0,4);
    B(k,.42,.8,.03,dk,0,.72,.21);rod(k,[0,1.05,.24],[.08,.55,.24],.012,gold);S(k,.1,gold,.09,.52,.24,1,1,.3)},.45,.45);
  /* recepção da entrada */
  prop(16.55,22.05,g=>{B(g,2.3,1.0,.55,wd,.15,.5,0);B(g,2.45,.08,.68,gold,.15,1.04,0);for(let i=0;i<4;i++)B(g,.44,.62,.03,wd2,-.66+i*.54,.52,.29);C(g,.11,.13,.06,gold,-.4,1.11,.05,16);S(g,.09,gold,-.4,1.17,.05,1,.6,1);for(let i=0;i<5;i++)B(g,.16,.02,.24,white,.2+i*.012,1.09+i*.018,0,.2*i);
    C(g,.03,.05,.32,iron,.95,1.24,0);N(g,.17,.16,mc(0x2e7a56,.4,.4),.95,1.44,0,14);S(g,.05,glow(0xffe0a0,2.4),.95,1.36,0);B(g,.9,.3,.03,dk,.15,.76,.31);Pl(g,.86,.215,sign('BEM-VINDO','#ffd23f'),.15,.76,.33)},1.35,.36);
  /* forno da cozinha, com panelas penduradas */
  prop(37.05,10.15,g=>{B(g,1.6,2.2,.9,mc(0x8a4a3a,.9),0,1.1,0);for(let j=0;j<6;j++)for(let i=0;i<4;i++)B(g,.36,.26,.02,mc(j%2?0x9a5a44:0x7a3a2c,.9),-.57+i*.38+(j%2)*.04,.2+j*.36,.46);
    C(g,.46,.46,.06,iron,0,1.0,.48,22).rotation.x=P/2;C(g,.36,.36,.07,glow(0xff6a1a,2.2),0,1.0,.5,22).rotation.x=P/2;for(let i=-2;i<=2;i++)B(g,.04,.74,.03,dk,i*.13,1.0,.55);C(g,.18,.22,1.2,iron,.3,2.8,0,12);pool(g,2.6,2.0,poolM(0xff6a1a,.45),0,.06,1.3,0,-P/2)},.85,.5);
  prop(34.5,12,g=>{B(g,4.2,.05,.05,iron,0,2.55,0);for(const s of[-1,1])rod(g,[s*2.0,2.55,0],[s*2.0,WH,0],.015,iron);for(let i=0;i<9;i++){const x=-1.8+i*.45,l=.2+(i%3)*.12,y=2.55-l;rod(g,[x,2.55,0],[x,y,0],.01,dk,4);
      if(i%3===0){C(g,.17,.13,.12,iron,x,y-.06,0,14)}else if(i%3===1){const t=C(g,.16,.16,.04,mc(0xc87a4a,.35,.8),x,y-.14,0,14);t.rotation.x=P/2}else{rod(g,[x,y,0],[x,y-.2,0],.02,gold);S(g,.07,gold,x,y-.24,0,1,1,.5)}}});
  /* máquina de garra do fliperama */
  prop(2.1,17.1,g=>{const k=group(g,0,0,0,2.35);B(k,.95,.9,.85,mc(0xff4a8a,.4),0,.45,0);B(k,1.0,.08,.9,gold,0,.92,0);for(const a of[-1,1])for(const b of[-1,1])B(k,.05,1.0,.05,gold,a*.45,1.45,b*.4);B(k,.95,.3,.85,mc(0x3a2a8a,.4),0,2.1,0);Pl(k,.84,.21,sign('PEGUE!','#4affc0'),0,2.1,.43);
    for(let i=0;i<22;i++)S(k,.11,mc(cols[i%5],.6),(R()-.5)*.65,1.03+R()*.18,(R()-.5)*.55);rod(k,[.08,1.95,0],[.08,1.6,0],.008,iron);S(k,.045,iron,.08,1.6,0);for(let i=0;i<3;i++){const a=i*TAUr/3;rod(k,[.08,1.6,0],[.08+Math.cos(a)*.11,1.46,Math.sin(a)*.11],.01,iron)}B(k,.3,.12,.06,dk,-.2,.68,.44);rod(k,[.22,.7,.42],[.22,.84,.47],.015,iron);S(k,.045,glow(0xff3030,1.6),.22,.85,.47)},.65,.65);
  /* piscina de bolinhas */
  prop(7.55,24.95,g=>{for(const[x,z,a,b,c]of[[0,-.95,2.7,.2,0],[0,.95,2.7,.2,1],[-1.35,0,.2,1.7,2],[1.35,0,.2,1.7,3]]){B(g,a,.5,b,mc(cols[c],.7),x,.25,z);B(g,a+.02,.08,b+.04,mc(cols[c],.4),x,.53,z)}
    for(let i=0;i<120;i++)S(g,.12,mc(cols[i%5],.25),(R()-.5)*2.3,.12+R()*.28,(R()-.5)*1.55)},1.45,1.05);
  /* cavalinho de carrossel */
  prop(36.7,21.4,g=>{const k=group(g,0,0,0,-.8),pink=mc(0xff9ac8,.35);C(k,.62,.66,.14,mc(0x3a2a8a,.4),0,.07,0,24);for(let i=0;i<12;i++)S(k,.04,glow(i%2?0xffd070:0x6ac8ff,2),Math.cos(i*TAUr/12)*.64,.1,Math.sin(i*TAUr/12)*.64);C(k,.035,.035,WH,gold,0,WH/2,0,10);
    S(k,.3,white,0,1.1,0,1.6,.85,.75);rod(k,[.32,1.2,0],[.55,1.62,0],.13,white,10);S(k,.16,white,.62,1.72,0,1.3,.95,.85);for(const s of[-1,1]){N(k,.05,.14,pink,.56,1.9,s*.08,8);S(k,.028,dk,.72,1.76,s*.12)}
    for(let i=0;i<6;i++)S(k,.09,pink,.3+i*.05,1.22+i*.11,0,.8,1.1,.6);for(const[x,z,a]of[[.34,.13,.5],[.34,-.13,-.2],[-.34,.13,-.5],[-.34,-.13,.2]]){rod(k,[x,.98,z],[x+a*.35,.66,z],.055,white);rod(k,[x+a*.35,.66,z],[x+a*.25,.36,z],.045,white);S(k,.06,gold,x+a*.25,.34,z)}
    rod(k,[-.46,1.16,0],[-.72,.82,0],.08,pink);B(k,.34,.08,.46,red,-.02,1.36,0);N(k,.7,.34,red,0,WH-.3,0,12)},.7,.7);
  /* caixas empilhadas do depósito */
  prop(31.35,7.35,g=>{const bx=mc(0x8a6a42,.9),bx2=mc(0x6a5036,.9),tape=mc(0xc8a868,.6);[[0,0,0,.9],[.95,0,.1,.7],[0,.9,0,.66],[.9,.7,.1,.5],[-.1,1.56,.05,.45],[.1,0,-.85,.6]].forEach(([x,y,z,s],i)=>{const k=group(g,x,y,z,(R()-.5)*.5);B(k,s,s,s,i%2?bx:bx2,0,s/2,0);B(k,s*.16,.01,s+.01,tape,0,s,0);B(k,s*.16,s*.5,.01,tape,0,s*.75,s/2)})},1.15,1.0);
  /* balcões da cozinha: tampo, portas, puxadores e comida */
  [12,17].forEach(y=>{const g=group(sc,wx(33),0,wx(y)),lin=mc(0x39405a,.6,.5),mas=mc(0xd8b878,.85),top=mc(0xc8c4d8,.35),molho=mc(0xb0281c,.6),queijo=mc(0xf2c84a,.6);
    for(let i=0;i<4;i++){const x=i*CS;B(g,2.48,.07,.92,top,x,1.03,0);for(const s of[-1,1]){for(const dx of[-.58,.58]){B(g,1.02,.72,.02,lin,x+dx,.46,s*.41);B(g,.3,.04,.05,gold,x+dx,.74,s*.44)}B(g,2.4,.08,.04,dk,x,.05,s*.4)}
      if(i%2===0){const px_=x-.5+i*.2;C(g,.34,.34,.04,mas,px_,1.09,0,22);C(g,.28,.28,.02,molho,px_,1.115,0,22);C(g,.25,.25,.02,queijo,px_,1.125,0,22);for(let k=0;k<6;k++)C(g,.04,.04,.02,molho,px_+Math.cos(k*1.05)*.15,1.14,Math.sin(k*1.05)*.15,8);
        rod(g,[x+.25,1.12,-.2],[x+.75,1.12,.15],.055,wd);S(g,.13,white,x+.75,1.15,-.22,1,.8,1)}
      else{B(g,.5,.04,.34,wd,x-.65,1.09,.05,.2);for(let k=0;k<3;k++)S(g,.07,molho,x-.78+k*.13,1.16,.05);C(g,.09,.09,.26,white,x+.7,1.2,.1,10)}}
    DECO.bake(g)});
  /* gabinetes do fliperama com telas em pixel art */
  {const g=group(sc,0,0,wx(10)-.2),TELAS=[['..111..','.11111.','1.111.1','1111111','.1.1.1.'],['...1...','..111..','.11111.','11.1.11','1.....1'],['1.....1','.11111.','11.1.11','1111111','1.1.1.1'],['..1.1..','.11111.','.11111.','..111..','...1...']];
    TELAS.forEach((t,i)=>{const x=wx(3+i),col=['#ff5ac8','#5affc8','#ffe05a','#5aa8ff'][i];
      Pl(g,.6,.44,new W.MeshBasicMaterial({map:KIT.tx('deco_tela'+i,88,64,(c,w,h)=>{c.fillStyle='#06040e';c.fillRect(0,0,w,h);c.fillStyle=col;t.forEach((l,j)=>[...l].forEach((q,k)=>{if(q==='1')c.fillRect(23+k*6,14+j*6,6,6)}));c.fillStyle='#fff';c.fillRect(6,6,14,3);c.fillRect(68,6,14,3);for(let y=0;y<h;y+=3){c.fillStyle='rgba(0,0,0,.3)';c.fillRect(0,y,w,1)}})}),x,1.22,.335);
      const painel=B(g,.8,.06,.3,dk,x,.9,.4);painel.rotation.x=.25;rod(g,[x-.2,.92,.42],[x-.2,1.02,.45],.014,iron);S(g,.04,mc(0xff3040,.2),x-.2,1.04,.455);for(let k=0;k<3;k++)S(g,.032,mc(cols[(k+i)%5],.2),x+.05+k*.12,.945,.43,1,.5,1);
      for(const s of[-1,1])B(g,.03,1.4,.03,glow(parseInt(col.slice(1),16),1.6),x+s*.4,.85,.31);B(g,.26,.3,.02,iron,x,.42,.31);B(g,.04,.09,.01,glow(0xffd040,2),x,.45,.322)});
    DECO.bake(g)}
  /* palco: bateria, microfones e fundo pintado */
  prop(17,5,g=>{const k=group(g,0,.7,0);C(k,.34,.34,.34,red,0,.36,0,20).rotation.x=P/2;C(k,.3,.3,.36,white,0,.36,0,20).rotation.x=P/2;for(const s of[-1,1]){C(k,.18,.18,.22,red,s*.3,.78,0,18);C(k,.17,.17,.23,white,s*.3,.78,0,18);rod(k,[s*.65,0,0],[s*.65,1.0,0],.018,iron);C(k,.24,.24,.015,gold,s*.65,1.0,0,20)}});
  prop(22.6,5,g=>{for(const x of[-1.2,0,1.2]){rod(g,[x,.7,0],[x,1.9,0],.022,iron);C(g,.16,.18,.04,iron,x,.72,0,14);S(g,.07,dk,x,1.96,0);B(g,.03,.1,.03,iron,x,1.86,0)}});
  prop(20,5,g=>{B(g,8,.14,.14,iron,0,WH-.1,1.0);for(let i=0;i<6;i++){const x=-3.4+i*1.36;C(g,.1,.17,.28,dk,x,WH-.3,1.0,12).rotation.x=.6;S(g,.1,glow(cols[i%5],2),x,WH-.44,.9,1,.4,1);const cone_=new W.Mesh(new W.ConeGeometry(.55,2.3,16,1,true),new W.MeshBasicMaterial({color:cols[i%5],transparent:true,opacity:.05,blending:W.AdditiveBlending,depthWrite:false,side:W.DoubleSide}));cone_.userData.keep=1;cone_.position.set(x,WH-1.6,.55);cone_.rotation.x=.36;g.add(cone_)}});
  /* portas e escadas que não levam a lugar nenhum, boiando no teto */
  [[14,14,.4],[25,15,-1.1],[20,11,2.0]].forEach(([x,y,a],i)=>prop(x,y,g=>{const k=group(g,0,2.75,0,a);k.rotation.z=(i-1)*.5+.25;B(k,.7,1.1,.08,mc(cols[(i+1)%5],.6),0,0,0);B(k,.8,.08,.12,gold,0,.59,0);B(k,.08,1.14,.12,gold,-.39,0,0);B(k,.08,1.14,.12,gold,.39,0,0);S(k,.05,gold,.22,0,.07);for(let j=0;j<2;j++)B(k,.5,.36,.02,wd2,0,-.26+j*.52,.045)}));
  /* pegadas que brilham do salão até o palco */
  {const m=decal('pegada',64,64,(g)=>{g.fillStyle='#8affd8';g.beginPath();g.ellipse(32,38,13,20,0,0,TAU);g.fill();for(let i=0;i<4;i++){g.beginPath();g.arc(17+i*10,11+Math.abs(i-1.5)*4,5,0,TAU);g.fill()}});m.emissive.setHex&&m.emissive.setHex(0x2a8a70);
    const g=group(sc);for(let i=0;i<20;i++){const z=wx(18)-i*1.05,x=wx(19.5)+(i%2?.2:-.2)+Math.sin(i*.4)*.5;Pl(g,.24,.3,m,x,.056,z,0,-P/2)}DECO.bake(g)}
})();

DECO.bakeStatic(sc,CLK,20);
BAL.forEach(b=>DECO.bake(b.m));FLOAT.forEach(f=>DECO.bake(f.o));

/* ================= MAESTRO: regente de cabeça-lampião ================= */
const MAESTRO=(function(){
  const g=new THREE.Group(),
    coat=KIT.std(KIT.patch('coat3',['#4a2270','#572a82','#3a1a5a']),{roughness:.55,emissive:0x140828}),
    pants=KIT.std(KIT.tx('pin',128,128,(c,w,h)=>{c.fillStyle='#24142e';c.fillRect(0,0,w,h);c.fillStyle='#7a5a96';for(let x=6;x<w;x+=18)c.fillRect(x,0,3,h);KIT.noiseDots(c,w,h,500,.3)}),{emissive:0x0c0614}),
    shirt=mat(0xece4d2,{roughness:.8}),red=mat(0xb01030,{roughness:.45}),brass=mat(0xc89a3a,{roughness:.28,metalness:.9}),
    porc=KIT.std(KIT.porcelain(),{roughness:.35}),dark=mat(0x0c0712,{roughness:.4}),glass=new THREE.MeshStandardMaterial({color:0xffc860,roughness:.05,metalness:.2,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false});
  const body=new THREE.Group();g.add(body);
  const torso=KIT.lathe([[.001,2.12],[.12,2.1],[.27,1.97],[.25,1.82],[.16,1.55],[.135,1.36],[.19,1.2],[.001,1.16]],coat,24);torso.scale.z=.82;body.add(torso);
  body.add(at(KIT.ball(.17,pants,1.05,.75,.85),0,1.2,0));
  const belt=M(new THREE.TorusGeometry(.162,.022,8,28),dark);belt.rotation.x=Math.PI/2;belt.scale.y=.82;body.add(at(belt,0,1.3,0));body.add(at(box(.09,.065,.02,brass),0,1.3,.14));
  body.add(at(KIT.ball(.085,shirt,.95,2.9,.35),0,1.76,.19));
  for(let i=0;i<4;i++)body.add(at(KIT.ball(.05-i*.006,shirt,1.3,.55,.5),0,1.97-i*.07,.225));
  for(const s of[-1,1]){
    const lap=box(.07,.44,.022,dark);lap.position.set(s*.105,1.8,.2);lap.rotation.z=-s*.24;body.add(lap);
    const bw=cone(.062,.11,red,4);bw.position.set(s*.065,2.06,.22);bw.rotation.z=s*Math.PI/2;bw.scale.z=.55;body.add(bw);
    const tail=cone(.11,.98,coat,4);tail.position.set(s*.11,.8,-.17);tail.rotation.set(Math.PI+.16,Math.PI/4,s*.1);tail.scale.set(1,1,.28);body.add(tail);
    body.add(at(KIT.ball(.1,coat,1.1,.85,.95),s*.25,1.94,0));
    body.add(at(cyl(.095,.11,.035,brass,18),s*.27,2.02,0));
    for(let i=0;i<9;i++){const a=i/9*TAU;body.add(at(cyl(.008,.006,.09,brass,5),s*.27+Math.cos(a)*.1,1.965,Math.sin(a)*.1))}
    body.add(at(sph(.02,brass,8,6),s*.07,1.46,.13));
  }
  body.add(at(sph(.035,red,10,8),0,2.06,.235));
  for(let i=0;i<3;i++)body.add(at(sph(.024,brass,10,8),0,1.82-i*.13,.232-i*.028));
  /* pescoço de latão e colarinho alto */
  body.add(at(cyl(.045,.055,.2,brass,12),0,2.17,0));
  for(let i=0;i<9;i++){const a=i/9*TAU,c=cone(.035,.13,shirt,4);c.position.set(Math.cos(a)*.1,2.15,Math.sin(a)*.085);c.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5);body.add(c)}
  const head=new THREE.Group();head.position.set(0,2.46,0);g.add(head);
  const core=sph(.075,emi(0xffd86a,1.7),14,10);core.scale.y=1.5;head.add(at(core,0,-.02,-.09));
  const halo=glowSprite(0xffd060,1.25,.42);halo.position.z=-.08;head.add(halo);
  /* rosto de porcelana dentro do lampião */
  head.add(at(KIT.ball(.135,porc,1,1.18,.72),0,-.005,.045));
  const eyes=[-1,1].map(s=>{const e=new THREE.Group();e.position.set(s*.052,.035,.135);head.add(e);e.add(KIT.ball(.034,dark,1,1.15,.45));const p=KIT.eye(.01,0xffc030,4);p.position.z=.02;e.add(p);
    const br=box(.075,.016,.02,dark);br.position.set(s*.056,.092,.14);br.rotation.z=s*.42;head.add(br);
    head.add(KIT.tube([[s*.052,0,.145],[s*.058,-.05,.14],[s*.05,-.085,.125]],.0045,dark,10,4));return e});
  const grin=new THREE.Group();grin.position.set(0,-.085,.13);head.add(grin);grin.add(KIT.ball(.085,dark,1,.3,.3));KIT.teeth(grin,9,.14,.015,.022,.032,shirt,-1,.02);KIT.teeth(grin,9,.14,-.015,.022,.032,shirt,1,.02);
  head.add(KIT.tube([[.03,.15,.1],[.06,.08,.14],[.035,.055,.145],[.09,.01,.12]],.0035,dark,14,4));
  for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]]){head.add(at(cyl(.017,.017,.46,brass,8),x*.175,0,z*.175));head.add(at(sph(.03,brass,10,8),x*.175,-.255,z*.175))}
  for(const[x,z,r]of[[0,.175,0],[0,-.175,0],[.175,0,Math.PI/2],[-.175,0,Math.PI/2]]){const p=plane(.34,.43,glass);p.position.set(x,0,z);p.rotation.y=r;head.add(p)}
  for(const y of[-.23,.23]){head.add(at(box(.42,.04,.42,brass),0,y,0));head.add(at(box(.36,.02,.36,dark),0,y+(y<0?-.028:.028),0))}
  const roof=cone(.3,.14,brass,4);roof.rotation.y=Math.PI/4;head.add(at(roof,0,.32,0));
  const hat=new THREE.Group();hat.position.set(.03,.37,0);hat.rotation.z=-.13;head.add(hat);
  hat.add(at(cyl(.26,.27,.028,dark,24),0,.015,0));hat.add(at(cyl(.165,.145,.3,dark,24),0,.175,0));hat.add(at(cyl(.152,.149,.055,red,24),0,.06,0));
  const nota=new THREE.Group();nota.position.set(.14,.1,.07);hat.add(nota);nota.add(at(KIT.ball(.028,brass,1.2,.85,.6),0,0,0));nota.add(at(box(.008,.13,.008,brass),.028,.065,0));
  const arms=[-1,1].map(s=>({s,l:KIT.limb(g,.62,.66,.042,coat,.055,{jm:brass}),h:(()=>{const h=new THREE.Group();g.add(h);
    h.add(at(cyl(.052,.04,.07,shirt,12),0,.035,0));h.add(at(KIT.ball(.062,shirt,1,1.15,.65),0,-.045,0));
    for(let i=0;i<4;i++){const x=(i-1.5)*.029,a=cyl(.013,.011,.1,shirt,7);a.position.set(x*1.15,-.14,0);a.rotation.z=(i-1.5)*.13;h.add(a);h.add(at(sph(.013,shirt,7,6),x*1.3,-.19,0));const b=cyl(.01,.004,.11,shirt,7);b.position.set(x*1.35,-.238,.022);b.rotation.set(-.42,0,(i-1.5)*.13);h.add(b)}
    const th=cyl(.015,.008,.11,shirt,7);th.position.set(-s*.068,-.075,.02);th.rotation.z=-s*.9;h.add(th);return h})()}));
  const baton=new THREE.Group();g.add(baton);const bs=cyl(.007,.014,.66,shirt,8);bs.rotation.x=Math.PI/2;bs.position.z=.3;baton.add(bs);baton.add(sph(.032,brass,10,8));
  const tip=glowSprite(0xffe9a0,.14,.8);tip.position.z=.63;baton.add(tip);
  const legs=[-1,1].map(s=>({s,l:KIT.limb(g,.68,.68,.058,pants,.066,{jm:brass}),f:(()=>{const f=new THREE.Group();g.add(f);
    f.add(at(KIT.ball(.085,dark,1,.62,1.7),0,0,.03));f.add(at(box(.1,.05,.1,dark),0,-.03,-.08));
    f.add(KIT.tube([[0,0,.14],[0,.005,.24],[0,.07,.29],[0,.12,.25]],.022,dark,12,7));f.add(at(sph(.028,brass,8,6),0,.125,.25));f.add(at(KIT.ball(.05,shirt,1.1,.5,1),0,.05,.03));return f})()}));
  const A=new THREE.Vector3(),Tg=new THREE.Vector3(),Bd=new THREE.Vector3();
  const m={group:g,head,kind:'maestro',parts:{body,arms,legs,baton,grin,hat,halo,core},update(t,dt,p){
    p=p||{};const sc_=p.scare?1:0,w=p.walk||0,ph=p.phase||0,chase=p.chase||0;
    body.rotation.x=chase*.16+sc_*.1;body.position.y=Math.abs(Math.cos(ph))*.05*w;
    legs.forEach(q=>{const u=ph+(q.s>0?Math.PI:0),sw=Math.sin(u)*.42*w,lift=Math.max(0,Math.cos(u))*.2*w;
      A.set(q.s*.1,1.19,0);Tg.set(q.s*.17,.07+lift,sw);Bd.set(q.s*.25,0,1);q.l.set(A,Tg,Bd);q.f.position.copy(q.l.end);q.f.position.z+=.04});
    arms.forEach(q=>{const c=Math.sin(t*3.2+(q.s>0?0:1.6));
      A.set(q.s*.27,1.92+body.position.y,body.rotation.x*.6);
      if(sc_)Tg.set(q.s*(.42+Math.sin(t*31)*.03),2.15,.75);else if(chase)Tg.set(q.s*.32,1.75+c*.06,.95);
      else if(q.s>0)Tg.set(.5+Math.cos(t*3.2)*.16,1.8+c*.26,.45);else Tg.set(-.45,1.15+c*.04,.18);
      Bd.set(q.s,-.3,-.5);q.l.set(A,Tg,Bd);q.h.position.copy(q.l.end);if(q.s>0){baton.position.copy(q.l.end);baton.rotation.set(-.6+Math.sin(t*6.4)*.5*(1-chase),Math.cos(t*3.2)*.5,0);baton.visible=!sc_}});
    head.position.y=2.46+body.position.y+Math.sin(t*2)*.012;head.position.z=chase*.16;head.rotation.z=Math.sin(t*.9)*.14*(1-sc_)+sc_*Math.sin(t*29)*.12;head.rotation.y=(p.look||0);
    grin.scale.set(1+sc_*.25,sc_?2.6+Math.sin(t*40)*.5:1+chase*.9,1);
    nota.rotation.z=Math.sin(t*3.2)*.3;
    const hot=chase||sc_;core.material.emissive.setHex&&core.material.emissive.setHex(hot?0xff3a20:0xffd86a);halo.material.color.setHex&&halo.material.color.setHex(hot?0xff3020:0xffd060);
  }};
  m.update(0,0,{});return m;
})();
/* ================= CONVIDADOS: manequins de porcelana da festa ================= */
function makeGuest(k){
  const g=new THREE.Group(),cloth=KIT.std(KIT.patch('gst'+k,[['#b8325a','#c84a6c','#8a2248'],['#2a6ab8','#3a7ac8','#1a4a8a'],['#c88a1a','#d89a2a','#9a6a10']][k])),black=mat(0x07040a,{roughness:.2}),red=mat(0xc0142a,{roughness:.4}),hatM=mat([0xffd23f,0xff4a8a,0x4ae8a0][k],{roughness:.35}),
    porc=KIT.std(KIT.porcelain(),{roughness:.28}),jm=mat(0x9a7a62,{roughness:.45,metalness:.3}),hairM=mat([0x3a1a0e,0xd9a64a,0x14101a][k],{roughness:.5}),lace=mat(0xf2e8d8,{roughness:.85}),ribbon=mat([0x3a0a1a,0x0a1a40,0x4a1a08][k],{roughness:.35});
  g.add(KIT.lathe([[.001,1.44],[.11,1.42],[.19,1.28],[.155,1.13],[.105,1.0],[.14,.92],[.23,.78],[.34,.58],[.4,.45],[.36,.43]],cloth,30));
  for(let i=0;i<22;i++){const a=i/22*TAU;g.add(at(KIT.ball(.043,lace,1,.7,.7),Math.cos(a)*.385,.435,Math.sin(a)*.385))}
  for(let i=0;i<18;i++){const a=i/18*TAU,c=box(.012,.3,.012,lace);c.position.set(Math.cos(a)*.29,.62,Math.sin(a)*.29);c.rotation.set(Math.sin(a)*-.5,0,Math.cos(a)*.5);if(i%2===0)g.add(c)}
  const sash=M(new THREE.TorusGeometry(.115,.03,8,28),ribbon);sash.rotation.x=Math.PI/2;g.add(at(sash,0,1.0,0));
  for(const s of[-1,1]){const lp=KIT.ball(.07,ribbon,1.25,.7,.4);lp.position.set(s*.085,1.02,-.14);lp.rotation.z=s*.4;g.add(lp);const tl=box(.045,.34,.012,ribbon);tl.position.set(s*.06,.83,-.2);tl.rotation.set(.45,0,s*.22);g.add(tl);
    g.add(at(KIT.ball(.1,cloth,1,.95,.95),s*.19,1.3,0));const cuff=M(new THREE.TorusGeometry(.05,.018,6,18),lace);cuff.position.set(s*.25,1.25,0);cuff.rotation.set(Math.PI/2,s*.7,0);g.add(cuff)}
  for(let i=0;i<3;i++)g.add(at(sph(.026,mGold,10,8),0,1.3-i*.1,.19-i*.022));
  for(let i=0;i<14;i++){const a=i/14*TAU;g.add(at(KIT.ball(.045,lace,1,.45,1),Math.cos(a)*.105,1.44,Math.sin(a)*.105))}
  g.add(at(cyl(.045,.055,.1,jm,12),0,1.49,0));
  const head=new THREE.Group();head.position.set(0,1.68,0);g.add(head);head.add(KIT.ball(.19,porc,1,1.15,.95));
  const eyes=[-1,1].map(s=>{head.add(at(KIT.ball(.052,black,1,1.3,.45),s*.07,.035,.166));head.add(at(sph(.012,lace,8,6),s*.07-.016,.062,.19));
    const e=KIT.eye(.011,0xffffff,4);e.position.set(s*.07,.03,.194);head.add(e);head.add(at(KIT.ball(.032,red,1,.7,.2),s*.115,-.05,.15));
    for(let i=0;i<3;i++){const l=box(.004,.04,.004,black);l.position.set(s*(.07+(i-1)*.028),.112+(i===1?.008:0),.172);l.rotation.z=(1-i)*.45;head.add(l)}return e});
  head.add(at(KIT.ball(.016,porc,1,1,1.2),0,-.018,.182));
  const smile=M(new THREE.TorusGeometry(.085,.009,6,24,Math.PI*.85),black);smile.rotation.z=Math.PI*1.075;smile.position.set(0,-.045,.176);head.add(smile);
  const lips=at(KIT.ball(.028,red,1.5,.55,.3),0,-.128,.162);head.add(lips);
  const mouth=at(KIT.ball(.06,black,1,.05,.3),0,-.105,.17);head.add(mouth);
  head.add(KIT.tube([[.04,.215,.09],[.075,.12,.172],[.035,.075,.188],[.095,-.02,.176],[.12,-.09,.13]],.0038,black,18,4));
  head.add(KIT.tube([[.075,.12,.172],[.13,.1,.135],[.16,.13,.08]],.003,black,10,4));
  /* cabelo */
  head.add(at(KIT.ball(.195,hairM,1.04,.92,.94),0,.055,-.045));
  for(const s of[-1,1]){for(let i=0;i<5;i++){const c=M(new THREE.TorusGeometry(.04-i*.003,.017,7,14),hairM);c.position.set(s*(.19+(i%2)*.012),.03-i*.055,.02);c.rotation.y=s*.9;head.add(c)}
    const fr=KIT.ball(.085,hairM,1.15,.55,.6);fr.position.set(s*.085,.17,.125);fr.rotation.z=-s*.45;head.add(fr)}
  const hat=new THREE.Group();hat.position.set((k-1)*.05,.215,0);hat.rotation.z=(k-1)*.3-.1;head.add(hat);hat.add(at(cone(.1,.29,hatM,20),0,.125,0));hat.add(at(sph(.036,lace,10,8),0,.275,0));
  for(let i=0;i<10;i++){const a=i/10*TAU;hat.add(at(sph(.019,red,7,6),Math.cos(a)*.1,-.015,Math.sin(a)*.1))}
  const arms=[-1,1].map(s=>({s,l:KIT.limb(g,.36,.36,.03,porc,.04,{jm}),h:(()=>{const h=new THREE.Group();g.add(h);h.add(KIT.ball(.048,porc,1,1.15,.55));
    for(let i=0;i<4;i++){const f=cyl(.011,.008,.085,porc,7);f.position.set((i-1.5)*.023,-.075,0);f.rotation.z=(i-1.5)*.14;h.add(f)}const th=cyl(.013,.009,.065,porc,7);th.position.set(-s*.05,-.02,.01);th.rotation.z=-s*.95;h.add(th);return h})()}));
  for(const s of[-1,1]){g.add(at(cyl(.044,.038,.24,porc,12),s*.1,.33,0));g.add(at(sph(.042,jm,12,10),s*.1,.215,0));g.add(at(cyl(.037,.03,.15,porc,12),s*.1,.13,0));
    g.add(at(cyl(.036,.036,.07,lace,12),s*.1,.09,0));g.add(at(KIT.ball(.07,black,1,.6,1.6),s*.1,.04,.05));const st=box(.11,.014,.03,black);g.add(at(st,s*.1,.082,.05));g.add(at(sph(.012,mGold,6,5),s*.15,.085,.055))}
  /* poses: [mão esq, mão dir, inclinação da cabeça] */
  const P=[[[-.38,.85,.1],[.5,1.85,.12],.25],[[-.22,1.35,.62],[.22,1.35,.62],0],[[-.11,1.56,.22],[.11,1.56,.22],-.42],[[-.3,.82,.05],[.12,1.42,.68],.5],[[-.66,1.5,.05],[.66,1.5,.05],-.2]];
  const A=new THREE.Vector3(),Tg=new THREE.Vector3(),Bd=new THREE.Vector3();let cur=-1;
  const m={group:g,head,kind:'convidado',k,parts:{arms,eyes,mouth,smile,lips,hat},pose(i){cur=i;const q=P[i];arms.forEach((a,j)=>{A.set(a.s*.21,1.3,0);Tg.fromArray(q[j]);Bd.set(a.s,-1,-.4);a.l.set(A,Tg,Bd);a.h.position.copy(a.l.end)});head.rotation.z=q[2]},
    update(t,dt,p){p=p||{};if(p.scare){if(cur!==1)m.pose(1);head.rotation.z=Math.sin(t*30)*.2;mouth.scale.set(1.3,.9+Math.sin(t*36)*.15,.3);smile.visible=lips.visible=false}else{mouth.scale.set(1,.05,.3);smile.visible=lips.visible=true}
      eyes.forEach(e=>{e.userData.s.material.opacity=p.scare?.9:(p.near||0)*.7;e.visible=p.scare||p.near>.1})}};
  m.pose(k);return m;
}
const GUEST=[0,1,2].map(makeGuest);
[MAESTRO,...GUEST].forEach(m=>{ALL_MODELS.push(m);m.group.visible=false;scene.add(m.group)});
JUMP_DEF.maestro={m:()=>MAESTRO,sfx:'scareB',dur:1.9,rise:.3,d0:3.2,d1:.95,hy:-.04,fy:-2.4,col:0xff4a2a,zoom:9,pose:()=>({scare:1})};
JUMP_DEF.convidado={m:()=>GUEST[V.lastG||0],sfx:'scareR',dur:1.6,rise:.1,d0:2.0,d1:.7,hy:-.02,fy:-1.66,col:0xc8d8ff,zoom:10,pose:()=>({scare:1})};
DEATH_TXT.maestro='O Maestro pegou você. Fique fora do facho de luz dele. Se ele te vir, quebre a linha de visão e entre num armário.';
DEATH_TXT.convidado='Um convidado chegou perto. Eles só andam quando você não está olhando.';
/* facho de visão no chão */
const coneG=new THREE.CircleGeometry(7.5,24,Math.PI*1.5-.55,1.1);
const coneM=new THREE.MeshBasicMaterial({color:0xffd86a,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide});
const sight=new THREE.Mesh(coneG,coneM);sight.rotation.x=-Math.PI/2;sc.add(sight);
const headL=new THREE.PointLight(0xffd060,1.2,8,1.5);sc.add(headL);

/* ================= estado e regras ================= */
const V={},keys={};
let hud=null,joyEl=null,joy={x:0,y:0},drag=null,mapCv=null,mapT=0;
const seen=new Uint8Array(GW*GH);
function reset(){
  Object.assign(V,{en:{maestro:1,guests:1},x:wx(20),z:wx(24),yaw:0,pitch:0,bob:0,lights:0,hasKey:false,keyOn:false,doorOpen:false,bat:1,lampOn:false,msg:'',msgT:0,step:0,roll:0,glT:rand(18,30),hb:0,hidden:null,
    M:{x:wx(12),z:wx(12),dx:0,dz:1,state:'patrol',see:0,lost:0,goal:null,flow:null,pt:0,ph:0,wait:9},
    G:GUEST.map((m,i)=>({on:false,x:0,z:0,ry:0,seen:true,flow:null,pt:0,wake:i===0?26:1e9}))});
  seen.fill(0);keyG.visible=false;DOORC.forEach(c=>{G[c[1]][c[0]]='D'});exitDoor.position.y=0;
  const spots=LAMPSPOT.slice().sort(()=>Math.random()-.5);
  NL.forEach((n,i)=>{const s=spots[i];n.lit=false;n.room=s[0];n.x=wx(s[1]);n.z=wx(s[2]);n.g.position.set(n.x,0,n.z);n.m.emissive.setHex&&n.m.emissive.setHex(0x5a4aa0);n.m.emissiveIntensity=1;n.gl.material.opacity=.15;n.L.intensity=.15});
  roomL.forEach(L=>{L.intensity=.55});
}
function say(m,ms){V.msg=m;V.msgT=(ms||2400)/1000}
const walk=()=>{let ax=joy.x,az=joy.y;if(keys.KeyD||keys.ArrowRight)ax+=1;if(keys.KeyA||keys.ArrowLeft)ax-=1;if(keys.KeyS||keys.ArrowDown)az+=1;if(keys.KeyW||keys.ArrowUp)az-=1;const l=Math.hypot(ax,az);if(l>1){ax/=l;az/=l}return[ax,az]};
function toggleLamp(){if(V.bat<=0&&!V.lampOn){SFX.miss();return}V.lampOn=!V.lampOn;SFX.click()}
const near=(x,z,d)=>Math.hypot(V.x-x,V.z-z)<d;
function target(){
  if(V.hidden)return{t:'Sair do armário',k:'out'};
  const n=NL.find(n=>!n.lit&&near(n.x,n.z,1.8));if(n)return{t:'Acender a luz',k:'lamp',n};
  if(!V.doorOpen&&near(20*CS,3.5*CS,3.6))return{t:V.hasKey?'Abrir a porta':'Porta trancada',k:'door'};
  const l=LOCK.find(l=>near(l.ox,l.z,1.3));if(l)return{t:'Esconder',k:'hide',l};
  return null;
}
function lightLamp(n){n.lit=true;V.lights++;V.bat=1;n.m.emissive.setHex&&n.m.emissive.setHex(0xffd86a);n.m.emissiveIntensity=2.2;n.gl.material.opacity=.75;n.L.intensity=1.5;roomL[n.room].intensity=1.15;SFX.bell();flashScreen('rgba(255,230,150,.3)',120);
    if(V.G[V.lights])V.G[V.lights].wake=S.t+9;
    if(V.lights===3){const far=KEYSPOTS.map(k=>[wx(k[0]),wx(k[1])]).sort((a,b)=>Math.hypot(b[0]-V.x,b[1]-V.z)-Math.hypot(a[0]-V.x,a[1]-V.z));const k=far[Math.floor(Math.random()*2)];keyG.position.set(k[0],1.3,k[1]);keyG.visible=true;V.keyOn=true;say('A chave apareceu! Siga o facho dourado.',4200)}
    else say('Uma luz acesa. O sonho se mexeu… ('+V.lights+'/3)',3000)
}
function openDoor(){V.doorOpen=true;DOORC.forEach(c=>{G[c[1]][c[0]]='.'});SFX.bell();SFX.slam();say('A porta abriu! Atravesse a luz!',3200)}
function interact(){
  const a=target();
  if(!a){say(V.doorOpen?'Corra para a porta!':V.hasKey?'Leve a chave até a porta SAÍDA, atrás do palco.':V.keyOn?'A chave apareceu. Siga o facho dourado.':'Ache as estrelas apagadas e acenda.');return}
  if(a.k==='out'){V.hidden=null;SFX.creak(0);return}
  if(a.k==='hide'){const M_=V.M;V.hidden=a.l;V.lampOn=false;V.yaw=a.l.side>0?-Math.PI/2:Math.PI/2;V.pitch=0;SFX.creak(0);if(M_.state==='chase'&&M_.see>0){M_.caughtHide=a.l}return}
  if(a.k==='lamp'){lightLamp(a.n);return}
  if(a.k==='door'){if(!V.hasKey){say('Trancada. Falta a chave.');SFX.miss();return}openDoor()}
}
/* ---------- caminho e visão ---------- */
function flowFrom(cx,cy){
  const d=new Int16Array(GW*GH).fill(-1),q=[cy*GW+cx];d[q[0]]=0;
  for(let h=0;h<q.length;h++){const c=q[h],x=c%GW,y=(c-x)/GW;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const n=ny*GW+nx;if(d[n]>=0||G[ny][nx]==='#'||G[ny][nx]==='D')continue;d[n]=d[c]+1;q.push(n)}}
  return d;
}
function los(x0,z0,x1,z1){const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.7);for(let i=1;i<n;i++){const t=i/n;if(isWall(cellOf(lerp(x0,x1,t)),cellOf(lerp(z0,z1,t))))return false}return true}
/* anda um passo pelo campo de distâncias até (gx,gz) */
function follow(e,gx,gz,sp,dt){
  e.pt-=dt;const gc=cellOf(gz)*GW+cellOf(gx);
  if(e.pt<=0||!e.flow||e.gc!==gc){e.pt=.4;e.gc=gc;e.flow=flowFrom(cellOf(gx),cellOf(gz))}
  const cx=cellOf(e.x),cy=cellOf(e.z);let best=e.flow[cy*GW+cx],tx=gx,tz=gz;
  if(best>0)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const v=e.flow[ny*GW+nx];if(v>=0&&v<best){best=v;tx=wx(nx);tz=wx(ny)}}
  const dx=tx-e.x,dz=tz-e.z,l=Math.hypot(dx,dz);if(l<.05)return false;const s=Math.min(l,sp*dt);e.x+=dx/l*s;e.z+=dz/l*s;e.dx=dx/l;e.dz=dz/l;return true;
}
function newGoal(M_){const i=Math.floor(Math.random()*9),r=ROOMS[i];let x,z,k=0;do{x=(r[1]+.5+Math.floor(Math.random()*r[3]))*CS;z=(r[2]+.5+Math.floor(Math.random()*r[4]))*CS;k++}while(propBlocked(x,z)&&k<20);M_.goal=[x,z]}
function updMaestro(dt){
  const M_=V.M;
  if(M_.wait>0){M_.wait-=dt;return}
  const dx=V.x-M_.x,dz=V.z-M_.z,d=Math.hypot(dx,dz)||1,cos=(dx*M_.dx+dz*M_.dz)/d,range=V.lampOn?10:7.5;
  const sees=!V.hidden&&d<range&&(cos>Math.cos(.55)||d<1.9)&&los(M_.x,M_.z,V.x,V.z);
  if(M_.state==='patrol'){
    M_.see=clamp(M_.see+(sees?dt*(V.lampOn?2:1.25):-dt*.8),0,1);
    if(M_.see>=1){M_.state='chase';M_.lost=0;M_.caughtHide=null;SFX.scratch();SFX.distant(0);flashScreen('rgba(255,40,40,.3)',160)}
    if(!M_.goal||Math.hypot(M_.goal[0]-M_.x,M_.goal[1]-M_.z)<.6||!follow(M_,M_.goal[0],M_.goal[1],1.35+V.lights*.12,dt))newGoal(M_);
    if(d<.85&&!V.hidden){jumpscare('maestro');return}
  }else{
    const vis=!V.hidden&&d<13&&los(M_.x,M_.z,V.x,V.z);M_.see=vis?1:Math.max(0,M_.see-dt);
    if(vis){M_.lost=0;M_.last=[V.x,V.z]}else M_.lost+=dt;
    const goal=M_.caughtHide?[M_.caughtHide.ox,M_.caughtHide.z]:(vis||!M_.last?[V.x,V.z]:M_.last);
    follow(M_,goal[0],goal[1],2.45+V.lights*.08,dt);
    if(d<.95&&!V.hidden){jumpscare('maestro');return}
    if(V.hidden&&M_.caughtHide===V.hidden&&Math.hypot(M_.x-V.hidden.ox,M_.z-V.hidden.z)<.9){jumpscare('maestro');return}
    if(M_.lost>4.5||(V.hidden&&!M_.caughtHide&&M_.lost>1.8)){M_.state='patrol';M_.see=0;M_.goal=null;say('Ele perdeu você.',2000)}
  }
  M_.ph+=dt*(M_.state==='chase'?7:3.8);
}
function observed(x,z){
  const dx=x-V.x,dz=z-V.z,d=Math.hypot(dx,dz)||1;if(d>15)return false;
  const half=Math.atan(Math.tan((camera.fov||72)*Math.PI/360)*(camera.aspect||1))+.08;
  return (-Math.sin(V.yaw)*dx-Math.cos(V.yaw)*dz)/d>Math.cos(half)&&los(V.x,V.z,x,z);
}
function spawnGuest(q){
  let x,z,k=0;do{const i=Math.floor(Math.random()*GW),j=Math.floor(Math.random()*GH);if(G[j][i]!=='.'){k++;continue}x=wx(i);z=wx(j);k++;if(Math.hypot(x-V.x,z-V.z)>12&&Math.hypot(x-V.x,z-V.z)<30&&!observed(x,z)&&!propBlocked(x,z))break}while(k<600);
  if(x===undefined){x=wx(20);z=wx(12)}q.x=x;q.z=z;q.on=true;q.seen=true;
}
function updGuests(dt){
  V.G.forEach((q,i)=>{
    if(!q.on){if(S.t>=q.wake)spawnGuest(q);return}
    const obs=observed(q.x,q.z),d=Math.hypot(q.x-V.x,q.z-V.z);
    if(!obs&&!V.hidden){
      if(q.seen){q.seen=false;GUEST[i].pose(Math.floor(Math.random()*5))}
      if(follow(q,V.x,V.z,1.35+V.lights*.18,dt)){q.ry=Math.atan2(q.dx,q.dz);q.sfx=(q.sfx||0)-dt;if(q.sfx<=0&&d<10){q.sfx=.5;SFX.click()}}
    }else if(obs){if(!q.seen){q.seen=true;q.ry=Math.atan2(V.x-q.x,V.z-q.z);if(d<7)SFX.creak(0)}}
    if(d<.85&&!V.hidden&&!ADM.fzEn){V.lastG=i;jumpscare('convidado')}
  });
}
/* ---------- painel de ADM ---------- */
const farMaestro=()=>Object.assign(V.M,{x:wx(12),z:wx(12),state:'patrol',see:0,lost:0,goal:null,flow:null,wait:9,caughtHide:null});
const noGuests=()=>V.G.forEach((q,i)=>{q.on=false;q.wake=i===0?S.t+26:(i<=V.lights?S.t+9:1e9)});
/* um canto livre a alguns passos do jogador; front = na frente dele */
function admSpot(front){
  const d=flowFrom(cellOf(V.x),cellOf(V.z));let best=null,bs=-1e9;
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const v=d[j*GW+i];if(v<3||v>5)continue;const x=wx(i),z=wx(j);if(propBlocked(x,z))continue;
    const l=Math.hypot(x-V.x,z-V.z)||1,c=(-Math.sin(V.yaw)*(x-V.x)-Math.cos(V.yaw)*(z-V.z))/l,s=(front?c:-c)+(los(V.x,V.z,x,z)===front?1:0);
    if(s>bs){bs=s;best=[x,z]}}
  return best;
}
const admDream={
  title:'Noite 4 · Sonho',
  list:[['maestro','Maestro','#b06aff'],['guests','Convidados','#c8d8ff']],
  isOn:id=>!!V.en[id],
  reset:id=>{id==='maestro'?farMaestro():noGuests()},
  setOn(id,on){V.en[id]=on?1:0;this.reset(id)},
  call(id){V.en[id]=1;const p=admSpot(id==='maestro')||[wx(12),wx(12)];
    if(id==='maestro'){const l=Math.hypot(V.x-p[0],V.z-p[1])||1;Object.assign(V.M,{x:p[0],z:p[1],dx:(V.x-p[0])/l,dz:(V.z-p[1])/l,state:'chase',see:1,lost:0,goal:null,flow:null,last:[V.x,V.z],wait:1.5,caughtHide:null})}
    else{const q=V.G.find(q=>!q.on)||V.G[0];Object.assign(q,{x:p[0],z:p[1],on:true,seen:true,flow:null})}},
  status(id){
    if(id==='maestro'){const d=Math.round(Math.hypot(V.M.x-V.x,V.M.z-V.z));return(V.M.state==='chase'?'perseguindo':'rondando')+' · a '+d+' m'}
    return V.G.filter(q=>q.on).length+' de '+V.G.length+' no salão'},
  resume(){[MAESTRO,...GUEST].forEach(m=>{adopt(sc,m);m.group.scale.setScalar(1)});V.hidden=null;farMaestro();noGuests();if(S.t>S.cfg.dur-30)S.t=S.cfg.dur-60},
  info:()=>'Luzes '+V.lights+'/3 · chave '+(V.hasKey?'sim':'não')+' · porta '+(V.doorOpen?'aberta':'fechada'),
  tools:[['lamps','Acender as 3 luzes'],['key','Pegar a chave'],['exit','Ir até a saída'],['bat','Bateria cheia']],
  tool(id){
    if(id==='bat'){V.bat=1;return'Bateria cheia.'}
    NL.forEach(n=>{if(!n.lit)lightLamp(n)});
    if(id==='lamps')return'As 3 luzes estão acesas. A chave apareceu.';
    V.hasKey=V.keyOn=true;keyG.visible=false;
    if(id==='key')return'Você está com a chave.';
    if(!V.doorOpen)openDoor();
    for(let c=4;c<9;c++)if(!blocked(20*CS,wx(c))){V.x=20*CS;V.z=wx(c);break}
    V.yaw=V.pitch=0;V.hidden=null;farMaestro();noGuests();return'Porta aberta. É só andar para a frente.'}
};

/* ---------- HUD ---------- */
function buildHud(){
  if(hud)return;
  const st=document.createElement('style');st.id='bscss';
  st.textContent='.bshud .top{position:absolute;left:0;right:0;top:0;pointer-events:none}.bshud .map{position:absolute;right:max(14px,var(--sr,0px));top:100px;width:120px;height:84px;border:1px solid rgba(255,255,255,.3);border-radius:8px;background:rgba(8,4,20,.6);pointer-events:none;image-rendering:pixelated}'
  +'.bshud .msg{position:absolute;left:0;right:0;bottom:31%;text-align:center;font-size:.95rem;text-shadow:0 1px 5px #000;pointer-events:none;padding:0 16px}.bshud .msg.bad{color:#ff8a7a;font-weight:700;font-size:1.05rem}'
  +'.bshud .cross{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:rgba(255,255,255,.55);pointer-events:none}'
  +'.bshud .eyeb{position:absolute;left:50%;top:44%;transform:translateX(-50%);width:110px;height:8px;border-radius:6px;background:rgba(0,0,0,.6);overflow:hidden;pointer-events:none}.bshud .eyeb[hidden]{display:none}.bshud .eyeb i{display:block;height:100%;background:linear-gradient(90deg,#ffd23f,#ff2a1a)}'
  +'.bshud .slits{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(180deg,#05020a 0 30px,transparent 30px 44px)}.bshud .slits[hidden]{display:none}'
  +'.bshud .acts{position:absolute;right:max(14px,var(--sr,0px));bottom:calc(64px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;align-items:flex-end;z-index:2}.bshud .acts .btn{min-width:120px;min-height:54px;pointer-events:auto}'
  +'.bshud .joy{position:absolute;left:max(18px,var(--sl,0px));bottom:max(18px,env(safe-area-inset-bottom,0px));width:128px;height:128px;border-radius:50%;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.25);touch-action:none;pointer-events:auto;z-index:2}'
  +'.bshud .joy i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px;border-radius:50%;background:rgba(255,255,255,.3)}.stage:not(.touch) .bshud .joy{display:none}@media (orientation:portrait){.bshud .joy{bottom:calc(68px + env(safe-area-inset-bottom,0px))}}';
  document.head.appendChild(st);
  hud=document.createElement('div');hud.className='sethud nhud bshud';hud.hidden=true;
  hud.innerHTML='<div class="slits" id="bsSlits" hidden></div><div class="top"><div class="ntop"><span class="chip">Luzes <b id="bsL">0/3</b></span><span class="chip">Chave <b id="bsBox">não</b></span><span class="chip">Lanterna<span class="mbar"><i id="bsBat"></i></span></span></div></div>'
  +'<canvas class="map" id="bsMap" width="120" height="84"></canvas><div class="cross"></div><div class="eyeb" id="bsEye" hidden><i></i></div><div class="msg" id="bsMsg"></div>'
  +'<div class="joy" id="bsJoy"><i></i></div><div class="acts"><button type="button" class="btn go" id="bsAct">Agir (E)</button><button type="button" class="btn" id="bsLamp">Lanterna (F)</button></div>';
  stage.appendChild(hud);mapCv=$('bsMap');
  const w=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();f()});
  w('bsAct',interact);w('bsLamp',toggleLamp);
  joyEl=$('bsJoy');
  const jm=e=>{const r=joyEl.getBoundingClientRect();let dx=(e.clientX-r.left-r.width/2)/(r.width/2),dy=(e.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy.x=Math.abs(dx)<.12?0:dx;joy.y=Math.abs(dy)<.12?0:dy;joyEl.firstChild.style.transform='translate('+dx*38+'px,'+dy*38+'px)'};
  joyEl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{joyEl.setPointerCapture(e.pointerId)}catch(_){}joyEl._p=e.pointerId;jm(e)});
  joyEl.addEventListener('pointermove',e=>{if(joyEl._p===e.pointerId)jm(e)});
  const ju=e=>{if(joyEl._p===e.pointerId){joyEl._p=null;joy.x=joy.y=0;joyEl.firstChild.style.transform=''}};
  joyEl.addEventListener('pointerup',ju);joyEl.addEventListener('pointercancel',ju);
  stage.addEventListener('pointerdown',e=>{if(S.set!=='basement'||S.mode!=='play'||(e.target.closest&&e.target.closest('button,.joy,.overlay')))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
  window.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||S.set!=='basement')return;V.yaw-=(e.clientX-drag.x)*.0055;V.pitch=clamp(V.pitch-(e.clientY-drag.y)*.0045,-1.1,1.1);drag.x=e.clientX;drag.y=e.clientY});
  const up=e=>{if(drag&&drag.id===e.pointerId)drag=null};window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
  window.addEventListener('keydown',e=>{if(S.set==='basement')keys[e.code]=true});
  window.addEventListener('keyup',e=>{keys[e.code]=false});
  window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
}
function drawMap(){
  const c=mapCv.getContext('2d');c.clearRect(0,0,120,84);
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(seen[y*GW+x]&&G[y][x]!=='#'){c.fillStyle=G[y][x]==='D'?'#ffd23f':'#7a6ab0';c.fillRect(x*3,y*3,3,3)}
  c.fillStyle='#fff';c.fillRect(19*3,1*3,6,3);
  NL.forEach(n=>{if(seen[cellOf(n.z)*GW+cellOf(n.x)]){c.fillStyle=n.lit?'#ffe27a':'#b9a0ff';c.fillRect(n.x/CS*3-2,n.z/CS*3-2,5,5)}});
  if(V.keyOn&&!V.hasKey){c.fillStyle='#ffa800';c.fillRect(keyG.position.x/CS*3-2,keyG.position.z/CS*3-2,5,5)}
  c.fillStyle=c.strokeStyle='#ff4a6a';c.fillRect(V.x/CS*3-1.5,V.z/CS*3-1.5,3,3);c.beginPath();c.moveTo(V.x/CS*3,V.z/CS*3);c.lineTo(V.x/CS*3-Math.sin(V.yaw)*6,V.z/CS*3-Math.cos(V.yaw)*6);c.stroke();
}
regSet('basement',{
  scene:sc,adm:admDream,
  enter(n,cfg){
    buildHud();reset();camera.rotation.order='YXZ';
    ALL_MODELS.forEach(m=>{m.group.visible=false});
    [MAESTRO,...GUEST].forEach(m=>{adopt(sc,m);m.group.scale.setScalar(1)});
    lamp.intensity=0;hud.hidden=false;$('nightLbl').textContent='Noite 4';
    toast(cfg.intro,false,4600);
    setTimeout(()=>{if(S.set==='basement'&&S.mode==='play')toast('Fuja da luz do Maestro. Os convidados só andam sem você olhar.',false,4600)},5000);
  },
  exit(){if(hud)hud.hidden=true;camera.rotation.order='XYZ';for(const k in keys)keys[k]=false;joy.x=joy.y=0;drag=null;lamp.intensity=0;V.hidden=null},
  update(dt){
    if(!ADM.fzTime)S.t+=dt*.85;
    if(S.t>=S.cfg.dur){S.t=S.cfg.dur-.01;jumpscare('maestro');return}
    if(!V.hidden){
      const w=walk(),sp=3.1,fx=-Math.sin(V.yaw),fz=-Math.cos(V.yaw),rx=Math.cos(V.yaw),rz=-Math.sin(V.yaw);
      const mx=(rx*w[0]-fx*w[1])*sp*dt,mz=(rz*w[0]-fz*w[1])*sp*dt;
      if(!blocked(V.x+mx,V.z))V.x+=mx;if(!blocked(V.x,V.z+mz))V.z+=mz;
      const mv=Math.hypot(w[0],w[1]);V.bob+=dt*mv*8.5;V.step-=dt*mv;if(V.step<=0&&mv>.2){V.step=.44;SFX.step&&SFX.step(0)}
    }
    if(V.lampOn){V.bat=Math.max(0,V.bat-dt/55);if(V.bat<=0){V.lampOn=false;SFX.miss();say('A bateria acabou. Espere recarregar.')}}else V.bat=Math.min(1,V.bat+dt/45);
    const pcx=cellOf(V.x),pcy=cellOf(V.z);for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const x=pcx+i,y=pcy+j;if(x>=0&&y>=0&&x<GW&&y<GH&&i*i+j*j<=10)seen[y*GW+x]=1}
    if(V.keyOn&&!V.hasKey&&near(keyG.position.x,keyG.position.z,1.3)){V.hasKey=true;keyG.visible=false;SFX.bell();say('Você pegou a chave! Vá até a porta SAÍDA, atrás do palco.',4200)}
    if(V.doorOpen&&V.z<3*CS){win();return}
    if(!ADM.fzEn){
      if(V.en.maestro){updMaestro(dt);if(S.mode!=='play')return}
      if(V.en.guests){updGuests(dt);if(S.mode!=='play')return}
    }
    const M_=V.M,chase=M_.state==='chase';
    if(chase){V.hb-=dt;if(V.hb<=0){const d=Math.hypot(M_.x-V.x,M_.z-V.z);V.hb=clamp(d/16,.26,.9);SFX.beat();if(d<8)SFX.step(0)}}
    V.glT-=dt;if(V.glT<=0){V.glT=rand(20,35);V.roll=rand(-.22,.22);SFX.glitch();flashScreen('rgba(170,90,255,.2)',100)}
    V.roll*=Math.exp(-dt*1.2);V.msgT=Math.max(0,V.msgT-dt);
    /* animação */
    BAL.forEach(b=>{b.m.position.y=b.y+Math.sin(time*.8+b.p)*.18;b.m.rotation.z=Math.sin(time*.6+b.p)*.08});
    FLOAT.forEach(f=>{f.o.position.y=f.y+Math.sin(time*1.1+f.p)*.14;f.o.rotation.set(Math.sin(time*.7+f.p)*.3,time*.4+f.p,Math.cos(time*.9+f.p)*.3)});
    CLK.forEach((c,i)=>{c.rotation.y+=dt*(.25+i*.02);c.rotation.z=Math.sin(time*.5+i)*.3});
    NL.forEach((n,i)=>{n.star.rotation.y=time*(n.lit?.5:1.3)+i;n.star.position.y=1.45+Math.sin(time*2+i)*.05});
    keyG.rotation.y+=dt*1.6;keyG.position.y=1.35+Math.sin(time*2)*.1;
    exitDoor.position.y=lerp(exitDoor.position.y,V.doorOpen?WH:0,1-Math.exp(-3*dt));
    MAESTRO.group.visible=sight.visible=!!V.en.maestro;headL.visible=!!V.en.maestro;MAESTRO.group.position.set(M_.x,0,M_.z);MAESTRO.group.rotation.y=Math.atan2(M_.dx,M_.dz);
    MAESTRO.update(time,dt,{walk:M_.wait>0?0:1,phase:M_.ph,chase:chase?1:0,look:chase?0:Math.sin(time*1.3)*.25});
    sight.position.set(M_.x,.07,M_.z);sight.rotation.z=Math.atan2(M_.dx,M_.dz);coneM.color.setHex&&coneM.color.setHex(chase?0xff2a2a:M_.see>.3?0xff9a2a:0xffd86a);coneM.opacity=chase?.3:.17;
    headL.position.set(M_.x+M_.dx*.4,2.4,M_.z+M_.dz*.4);headL.color.setHex&&headL.color.setHex(chase?0xff3020:0xffd060);
    let nearG=0;
    V.G.forEach((q,i)=>{const g=GUEST[i].group;g.visible=q.on;if(!q.on)return;g.position.set(q.x,0,q.z);g.rotation.y=q.ry;const d=Math.hypot(q.x-V.x,q.z-V.z),n=clamp((7-d)/5,0,1);if(!q.seen)nearG=Math.max(nearG,n);GUEST[i].update(time,dt,{near:n,seen:q.seen})});
    mapT-=dt;if(mapT<=0){mapT=.2;drawMap()}
    $('bsL').textContent=V.lights+'/3';$('bsBox').textContent=V.hasKey?'sim':'não';$('bsBat').style.width=(V.bat*100).toFixed(0)+'%';
    const a=target(),ab=$('bsAct'),lab=a?a.t:'Agir (E)';if(ab.textContent!==lab)ab.textContent=lab;
    $('bsSlits').hidden=!V.hidden;
    $('bsEye').hidden=!(V.en.maestro&&M_.state==='patrol'&&M_.see>.05);$('bsEye').firstChild.style.width=(M_.see*100).toFixed(0)+'%';
    const bad=chase?(V.hidden?'Não faça barulho…':'O MAESTRO TE VIU! Corra ou esconda-se!'):nearG>.5?'Tem alguém chegando atrás de você.':'';
    const m=$('bsMsg');m.classList.toggle('bad',!!bad);m.textContent=bad||(V.msgT>0?V.msg:'');
  },
  view(dt){
    const h=V.hidden;
    camera.position.set(h?h.x+h.side*.3:V.x,h?1.55:1.62+Math.sin(V.bob)*.035,h?h.z:V.z);
    camera.rotation.set(V.pitch,V.yaw,V.roll+Math.sin(time*.3)*.01);
    lamp.position.copy(camera.position);
    const fx=-Math.sin(V.yaw)*Math.cos(V.pitch),fz=-Math.cos(V.yaw)*Math.cos(V.pitch),fy=Math.sin(V.pitch);
    lamp.target.position.set(V.x+fx*6,1.62+fy*6,V.z+fz*6);
    lamp.intensity=V.lampOn?1.3*(V.bat<.15?(Math.random()<.5?.4:1):1):0;
  },
  key(e,k){
    if(k==='KeyE'||k==='Enter'||k==='Space'){if(!e.repeat)interact();return true}
    if(k==='KeyF'){toggleLamp();return true}
    return false;
  }
});
if(window.__mod)Object.assign(window.__mod,{BASE:V,DREAM:{interact,blocked,NL,LOCK,keyG,observed,GUEST,MAESTRO},baseScene:sc,baseGrid:G,baseCS:CS,DOORC});
})();
