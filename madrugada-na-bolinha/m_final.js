/* ===== Noite 6: A ÚLTIMA FESTA (cenário 'final') =====
   Monte o bolo do Dono: uma fatia aparece a cada hora. Enquanto isso ele tenta:
   PORTAS (segure a porta do lado certo), MÃOS (toque nelas antes que roubem uma fatia),
   MÁSCARA na vitrine (sorrindo: feche os olhos; zangada: lanterna) e APAGÃO (reacenda as 5 velas).
   Ponto de salvamento às 5 AM. */
(function(){
const sc=new THREE.Scene();sc.background=new THREE.Color(0x05020a);sc.fog=new THREE.FogExp2(0x08040e,.05);
const hemi=new THREE.HemisphereLight(0x6a5a90,0x1a0c08,.6);sc.add(hemi);
const bulb=new THREE.PointLight(0xffc890,.95,11,1.4);bulb.position.set(0,2.9,.8);sc.add(bulb);
const candleL=new THREE.PointLight(0xff9a3a,1.1,5,1.6);candleL.position.set(0,1.6,.6);sc.add(candleL);
const hallL=[-1,1].map(s=>{const l=new THREE.PointLight(0x8a2038,.7,7,1.4);l.position.set(s*5.4,2.3,-.5);sc.add(l);return l});
const winL=new THREE.PointLight(0x3a5aff,.7,6,1.5);winL.position.set(0,2.4,-3.9);sc.add(winL);
const lamp=new THREE.SpotLight(0xfff2d0,0,14,.42,.5,1.2);lamp.position.set(0,1.5,2.4);lamp.target.position.set(0,1.7,-3);sc.add(lamp,lamp.target);
const add=(o,x,y,z)=>{o.position.set(x,y,z);sc.add(o);return o};
const V3=KIT.V;

/* ---------- salão de festa ---------- */
const mWall=KIT.std(KIT.tx('fwall',256,256,(c,w,h)=>{for(let x=0;x<w;x+=64){c.fillStyle='#4a1c34';c.fillRect(x,0,32,h);c.fillStyle='#32142c';c.fillRect(x+32,0,32,h)}
  c.fillStyle='rgba(255,210,110,.55)';for(let y=20;y<h*.62;y+=48)for(let x=16;x<w;x+=64){c.beginPath();c.arc(x+(y%96?32:0),y,4,0,TAU);c.fill()}
  c.fillStyle='#26140c';c.fillRect(0,h*.66,w,h*.34);c.fillStyle='#b08a3c';c.fillRect(0,h*.65,w,5);for(let x=0;x<w;x+=64){c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=4;c.strokeRect(x+8,h*.72,48,h*.22)}KIT.noiseDots(c,w,h,2600,.3);KIT.blotch(c,w,h,14,'rgba(0,0,0,.45)')},2,1),{roughness:.95});
const mFloor=KIT.std(KIT.wood('ffl','#3e2416',3,3),{roughness:.5,metalness:.15}),mTableW=KIT.std(KIT.wood('ftb','#6a3a1e',1,1),{roughness:.5});
const mIron=KIT.std(KIT.grime('firon','#4a4e58',1),{metalness:.7,roughness:.45}),mDark=mat(0x0d080c,{roughness:.9}),mGold=mat(0xd8aa44,{roughness:.3,metalness:.85}),mWhite=mat(0xf6f0e4,{roughness:.6}),mCurtain=KIT.std(KIT.patch('cur',['#7a0f26','#8a1430','#640a1e']),{roughness:.95});
add(box(11.4,.1,7,mFloor),0,-.05,0);add(box(11.4,.1,7,mDark),0,3.45,0);
add(box(2.9,3.5,.2,mWall),-2.75,1.75,-3.1);add(box(2.9,3.5,.2,mWall),2.75,1.75,-3.1);add(box(2.6,1.0,.2,mWall),0,.5,-3.1);add(box(2.6,.6,.2,mWall),0,3.2,-3.1);
add(box(8.4,3.5,.2,mWall),0,1.75,3.4);
[-1,1].forEach(s=>{
  add(box(.2,3.5,2.0,mWall),s*4.1,1.75,-2.2);add(box(.2,3.5,3.4,mWall),s*4.1,1.75,1.8);add(box(.2,.8,1.4,mWall),s*4.1,3.1,-.5);
  add(box(.26,2.75,.12,mGold),s*4.0,1.37,-1.24);add(box(.26,2.75,.12,mGold),s*4.0,1.37,.24);
  add(box(1.7,3.4,.1,mWall),s*5.0,1.7,-1.35);add(box(1.7,3.4,.1,mWall),s*5.0,1.7,.4);add(box(.1,3.4,1.8,mDark),s*5.85,1.7,-.5);
});
/* vitrine com cortinas */
add(box(2.8,.12,.34,mGold),0,1.0,-3.0);add(box(2.8,.12,.3,mGold),0,2.9,-3.0);
[-1,1].forEach(s=>{add(box(.1,1.9,.3,mGold),s*1.32,1.95,-3.0);for(let k=0;k<4;k++)add(cyl(.09,.13,2.15,mCurtain,9),s*(1.43+k*.15),1.93,-2.9+(k%2)*.07)});
add(box(2.6,1.9,.05,mat(0x0a1030,{roughness:.2,metalness:.4})),0,1.95,-4.4);
{const st=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.7),new THREE.MeshBasicMaterial({map:canvasTex(256,176,(c,w,h)=>{for(let i=0;i<34;i++){const x=8+KIT.R()*(w-16),y=8+KIT.R()*(h-16),r=2+KIT.R()*5,q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(235,242,255,1)');q.addColorStop(1,'rgba(150,180,255,0)');c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2)}}),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));st.position.set(0,1.95,-4.3);sc.add(st)}
/* faixa, bandeirolas, balões e presentes */
add(plane(2.9,.42,new THREE.MeshStandardMaterial({map:canvasTex(512,72,(c,w,h)=>{c.fillStyle='#e8d8a8';c.fillRect(0,0,w,h);c.font='bold 40px monospace';c.textAlign='center';const t='FELIZ ANIVERSÁRIO';[...t].forEach((ch,i)=>{c.fillStyle=['#b01030','#1a5ab0','#1a8a50','#b07a10'][i%4];c.fillText(ch,42+i*27,50)});KIT.noiseDots(c,w,h,1200,.35);KIT.blotch(c,w,h,8,'rgba(60,30,10,.5)')}),roughness:.9})),0,3.18,-2.96);
for(let i=0;i<22;i++){const u=i/21,x=-4+u*8,f=cone(.11,.24,mat([0xd8304a,0x2a7ad8,0xe8b42a,0x2aa86a][i%4],{roughness:.7}),3);f.rotation.x=Math.PI;add(f,x,3.02-Math.sin(u*Math.PI*3)**2*.18,-1.7)}
const BAL=[];[[-3.5,-2.6],[-3.1,-2.7],[3.4,-2.6],[3.0,-2.75],[-3.6,1.2],[3.6,1.2]].forEach((p,i)=>{const b=new THREE.Group();b.add(KIT.ball(.26,mat([0xd8304a,0x2a7ad8,0xe8b42a][i%3],{roughness:.15,metalness:.3}),1,1.22,1));b.add(at(cyl(.004,.004,1.4,mWhite,3),0,-1.02,0));add(b,p[0],2.3+(i%2)*.3,p[1]);BAL.push({b,y:b.position.y,p:i*1.7})});
[[-3.2,-2.3,.55,0x2a7ad8],[-2.6,-2.5,.36,0xe8b42a],[3.1,-2.3,.6,0x2aa86a],[2.5,-2.55,.34,0xd8304a]].forEach(p=>{add(box(p[2],p[2],p[2],mat(p[3],{roughness:.6})),p[0],p[2]/2,p[1]);add(box(p[2]*1.02,p[2]*1.02,.07,mGold),p[0],p[2]/2,p[1]);add(box(.07,p[2]*1.02,p[2]*1.02,mGold),p[0],p[2]/2,p[1])});
/* portas de ferro */
const doors={};
[-1,1].forEach(s=>{const g=new THREE.Group();add(g,s*3.98,3.9,-.5);g.add(box(.12,2.75,1.42,mIron));for(let i=0;i<5;i++)g.add(at(box(.18,.07,1.42,mDark),0,-1.1+i*.55,0));
  for(let i=0;i<8;i++)g.add(at(sph(.03,mGold,6,6),-s*.08,-1.2+(i>>1)*.8,i%2?.6:-.6));doors[s<0?'L':'R']={g,s,k:0,held:false}});
/* mesa e bolo */
add(KIT.lathe([[.001,.94],[1.25,.93],[1.3,.88],[1.34,.7],[1.33,.66]],mCurtain,40),0,0,.45).scale.z=.55;
add(cyl(.12,.3,.9,mTableW,16),0,.45,.45);
add(cyl(.55,.55,.035,mGold,40),0,.965,.45);add(cyl(.09,.14,.08,mGold,16),0,.935,.45);
const sliceG=new THREE.CylinderGeometry(.46,.46,.2,10,1,false,0,TAU/5-.06),creamG=new THREE.CylinderGeometry(.47,.47,.045,10,1,false,0,TAU/5-.05);
const SLICES=[0,1,2,3,4].map(i=>{const g=new THREE.Group();g.add(M(sliceG,mat([0xf2c4d6,0xf6e6b8,0xc4dcf4,0xd4f0c4,0xe4c8f0][i],{roughness:.7})));g.add(at(M(creamG,mWhite),0,.115,0));
  const am=(TAU/5-.06)/2;g.add(at(sph(.045,mat(0xc0102a,{roughness:.3}),10,8),Math.sin(am)*.32,.17,Math.cos(am)*.32));g.rotation.y=i*TAU/5;add(g,0,1.085,.45);
  const ghost=M(sliceG,new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.13,depthWrite:false}),false);ghost.rotation.y=i*TAU/5;add(ghost,0,1.085,.45);g.userData.ghost=ghost;return g});
const CANDLES=[[-.86,.72],[-.66,.22],[0,.99],[.66,.22],[.86,.72]].map(p=>{const g=new THREE.Group();add(g,p[0],.95,p[1]);g.add(at(cyl(.05,.065,.04,mGold,10),0,.02,0));g.add(at(cyl(.022,.024,.22,mWhite,8),0,.15,0));
  const fl=KIT.ball(.022,emi(0xffb030,5),1,1.9,1);fl.position.y=.31;g.add(fl);const gl=glowSprite(0xff9a30,.34,.75);gl.position.y=.31;g.add(gl);return{g,fl,gl,lit:true,p:V3(p[0],1.22,p[1])}});

DECO.bakeStatic(sc,sc.children.filter(o=>o.material&&o.material.blending===THREE.AdditiveBlending));
DECO.bake(doors.L.g);DECO.bake(doors.R.g);
BAL.forEach(q=>DECO.bake(q.b));

/* ---------- detalhes da festa ---------- */
const fnDeco=(function(){
  const d=DECO.group(sc),{B,C,S,N,Pl,Tor,group,rod,mc,glow,art,decal,neon,pool,poolM,lights,gift,chair,frame,R}=DECO;
  const P=Math.PI,wd=mc(0x5a3218,.55),wd2=mc(0x3a2010,.7),gold=mGold,white=mWhite,dk=mc(0x140a10,.85),
    cols=[0xd8304a,0x2a7ad8,0xe8b42a,0x2aa86a,0x8a3ab0];
  /* ===== as seis cadeiras: cinco da festa e a do Nico, vazia ===== */
  [[-1.95,0],[-1.38,1],[-.82,2],[1.42,3],[1.99,4]].forEach(([x,i])=>{chair(d,wd,x,-2.66,(i-2)*.05);
    const h=N(d,.085,.22,mc(cols[i],.55),x,1.28,-2.83,14);h.rotation.z=(R()-.5)*.35;S(d,.028,white,x-h.rotation.z*.1,1.4,-2.83);
    C(d,.11,.11,.014,white,x+.02,.495,-2.62,18);C(d,.045,.05,.06,mc(cols[(i+2)%5],.6),x+.02,.53,-2.62,12)});
  chair(d,mc(0x2a4a8a,.6),.84,-2.62,-.08,.82);
  Pl(d,.3,.12,art('nico_card',128,52,(g,w,h)=>{g.fillStyle='#f4ecd4';g.fillRect(0,0,w,h);g.strokeStyle='#b08a3c';g.lineWidth=5;g.strokeRect(3,3,w-6,h-6);g.fillStyle='#2a1a10';g.font='bold 28px monospace';g.textAlign='center';g.fillText('NICO',w/2,36)}),.83,.69,-2.73,-.08);
  pool(d,1.1,1.1,poolM(0x9ab8ff,.38),.84,.015,-2.55,0,-P/2);
  /* ===== quadros em pixel art ===== */
  const retrato=(key,bg,hair,shirt,hat,nome)=>art('rt_'+key,96,128,(g,w,h)=>{const q=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x*6,y*6,a*6,b*6)};
    q(0,0,16,22,'#f0e4c4');q(1,1,14,16,bg);q(4,13,8,4,shirt);q(5,12,6,1,shirt);
    if(nome){q(5,5,6,7,'#e8b48a');q(4,4,8,2,hair);q(4,6,1,4,hair);q(11,6,1,4,hair);q(6,8,1,1,'#1a1010');q(9,8,1,1,'#1a1010');q(7,10,2,1,'#8a2a2a');q(7,2,2,2,hat);q(8,1,1,1,hat);q(6,3,4,1,hat)}
    else{q(5,5,6,7,'#1a1018');q(4,4,8,2,'#0c0810');g.strokeStyle='#c81a24';g.lineWidth=5;g.beginPath();g.moveTo(26,30);g.lineTo(72,78);g.moveTo(72,30);g.lineTo(26,78);g.stroke()}
    g.fillStyle='#2a1a10';g.font='bold 15px monospace';g.textAlign='center';g.fillText(nome||'?????',w/2,122);KIT.noiseDots(g,w,h,500,.22);KIT.blotch(g,w,h,4,'rgba(70,40,10,.4)')});
  [[-2.3,2.18,retrato('bia','#8ac8e8','#3a1a0a','#d8304a','#e8b42a','BIA'),.04],[-2.3,1.45,retrato('leo','#e8a8c0','#c87818','#2a7ad8','#2aa86a','LÉO'),-.05],
   [-2.95,1.75,retrato('duda','#b8e0a0','#1a1010','#8a3ab0','#d8304a','DUDA'),.06],[2.3,2.18,retrato('rafa','#f0d080','#5a2a10','#2aa86a','#2a7ad8','RAFA'),-.04],
   [2.3,1.45,retrato('juju','#c0a8e8','#e0b040','#d8304a','#8a3ab0','JUJU'),.05],[2.95,1.75,retrato('sem','#5a5060','#222','#33303a','#444',null),-.13]
  ].forEach(([x,y,m,a])=>frame(d,.44,.59,m,x,y,-2.97,0,0x8a6a2a,a));
  /* relógio de parede */
  Tor(d,.25,.035,gold,2.62,2.8,-2.95);Pl(d,.46,.46,art('relogio_f',128,128,(g)=>{g.fillStyle='#f4ecd4';g.beginPath();g.arc(64,64,62,0,TAU);g.fill();g.fillStyle='#2a1a10';g.font='bold 15px monospace';g.textAlign='center';for(let i=1;i<=12;i++){const a=i/12*TAU;g.fillText(i,64+Math.sin(a)*49,69-Math.cos(a)*49)}}),2.62,2.8,-2.955);
  /* colunas douradas nos cantos */
  for(const s of[-1,1]){B(d,.22,3.45,.22,wd2,s*3.96,1.72,-2.96);for(const y of[.12,1.18,3.3])B(d,.28,.07,.28,gold,s*3.96,y,-2.96)}
  /* ===== lampadinhas, serpentinas e lanternas de papel ===== */
  for(const s of[-1,1]){lights(d,[s*3.95,3.25,-2.95],[s*3.95,3.25,-1.35],10,.16,[0xffd070,0xff6a8a,0x6ac8ff]);lights(d,[s*3.95,3.25,.4],[s*3.95,3.25,3.2],14,.22,[0xffd070,0x6aff9a,0xff6a8a]);
    lights(d,[s*3.95,3.3,-2.9],[s*1.7,3.38,-2.9],10,.34,[0xffd070,0xff6a8a,0x6ac8ff,0x6aff9a]);
    /* serpentinas de papel crepom */
    [[s*3.9,3.3,-2.8],[s*3.9,3.3,-.2]].forEach((q,k)=>{const m=mc(cols[(k*2+(s>0?1:0))%5],.8);let a=[s*.2,3.4,-1.1];for(let i=1;i<=12;i++){const u=i/12,b=[s*.2+(q[0]-s*.2)*u,3.4+(q[2]*0+q[1]-3.4)*u-Math.sin(u*P)*.42,-1.1+(q[2]+1.1)*u];
      const o=rod(d,a,b,.028,m,4);o.scale.z=.18;a=b}});
    /* lanternas de papel */
    [[s*2.45,2.95,-1.55,0],[s*1.6,3.12,-.55,1]].forEach(([x,y,z,k])=>{const c=[0xff5a6a,0xffc040,0x5ab8ff,0x8aff8a][(s>0?2:0)+k];rod(d,[x,3.45,z],[x,y+.2,z],.006,dk,3);S(d,.19,glow(c,.75),x,y,z,1,.86,1);for(let i=0;i<4;i++){const t=Tor(d,.19,.008,wd2,x,y,z);t.rotation.y=i*P/4;t.scale.y=.86}C(d,.06,.06,.04,gold,x,y+.17,z);C(d,.05,.05,.04,gold,x,y-.17,z);rod(d,[x,y-.18,z],[x,y-.34,z],.014,mc(c,.8),4)});
    /* arandelas nas paredes laterais */
    for(const z of[-2.0,1.1,2.6]){B(d,.05,.22,.14,gold,s*3.97,2.2,z);rod(d,[s*3.96,2.2,z],[s*3.82,2.26,z],.014,gold);N(d,.09,.13,mc(0x8a1430,.7),s*3.82,2.44,z,12);S(d,.04,glow(0xffd090,2.4),s*3.82,2.34,z);
      pool(d,.9,1.3,poolM(0xffa050,.2),s*3.985,2.35,z,-s*P/2)}
    /* quadros nas paredes laterais */
    frame(d,.8,.56,art('lat_'+s,192,136,(g,w,h)=>{g.fillStyle=s<0?'#2a3a6a':'#6a2a3a';g.fillRect(0,0,w,h);g.fillStyle='#ffd23f';g.font='bold 22px monospace';g.textAlign='center';g.fillText(s<0?'PARABÉNS':'FESTA 1987',w/2,30);
      const q=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x*8,y*8,a*8,b*8)};if(s<0){q(7,9,10,5,'#f2c4d6');q(7,8,10,1,'#fff4e8');for(let i=0;i<4;i++){q(8+i*2.4,6,.6,2,'#fff');q(8+i*2.4,5,.6,1,'#ff9a2a')}}else{for(let i=0;i<6;i++){const x=2+i*3.6;q(x,11,2,3,i<5?['#d8304a','#2a7ad8','#2aa86a','#e8b42a','#8a3ab0'][i]:'#141018');q(x,8.5,2,2.4,i<5?'#e8b48a':'#141018')}}KIT.noiseDots(g,w,h,700,.25)}),s*3.97,1.75,1.75,-s*P/2,0x8a6a2a,s*.03);
  }
  /* ===== mesa ===== */
  const trim=Tor(d,1.33,.022,gold,0,.7,.45);trim.rotation.x=P/2;trim.scale.y=.55;
  for(let i=0;i<26;i++){const a=i/26*TAU;S(d,.032,gold,Math.cos(a)*1.335,.655,.45+Math.sin(a)*.735)}
  [[-1.0,.46,0],[1.0,.46,1],[-.34,1.0,2],[.34,1.0,3]].forEach(([x,z,i])=>{const r=i<2?.15:.12;C(d,r,r,.012,white,x,.947,z,20);Tor(d,r*.7,.006,mc(cols[i],.5),x,.956,z).rotation.x=P/2;rod(d,[x+r+.04,.95,z-.07],[x+r+.04,.95,z+.09],.008,mc(0xc8ccd4,.3),4)});
  [[-.98,.2,3],[.98,.2,0],[-1.12,.62,1],[1.12,.62,2]].forEach(([x,z,i])=>{C(d,.048,.036,.11,mc(cols[i],.35),x,.997,z,12);rod(d,[x,1.0,z],[x+.05,1.12,z-.03],.006,white,3)});
  Pl(d,2.3,1.2,decal('confete_mesa',256,128,(g,w,h)=>{const c=['#ffd23f','#6ac8ff','#ff6a8a','#6aff9a','#fff'];for(let i=0;i<120;i++){const x=KIT.R()*w,y=KIT.R()*h;if(Math.hypot((x-128)/128,(y-64)/64)>.9)continue;g.fillStyle=c[i%5];g.save();g.translate(x,y);g.rotate(KIT.R()*3);g.fillRect(-2,-1,4+KIT.R()*3,2);g.restore()}}),0,.942,.45,0,-P/2);
  /* ===== chão ===== */
  Pl(d,4.6,3.2,decal('tapete_f',256,180,(g)=>{const c=['#220812','#6a5222','#140a20','#220812','#6a5222','#1c0610'];[1,.92,.86,.6,.52,.47].forEach((k,i)=>{g.fillStyle=c[i];g.beginPath();g.ellipse(128,90,126*k,88*k,0,0,TAU);g.fill()});g.globalCompositeOperation='source-atop';KIT.noiseDots(g,256,180,2600,.35);KIT.blotch(g,256,180,12,'rgba(0,0,0,.45)');g.globalCompositeOperation='source-over'}),0,.006,.35,0,-P/2);
  const conf=decal('confete_chao',256,256,(g,w,h)=>{const c=['#ffd23f','#6ac8ff','#ff6a8a','#6aff9a','#fff'];for(let i=0;i<150;i++){g.fillStyle=c[i%5];g.save();g.translate(KIT.R()*w,KIT.R()*h);g.rotate(KIT.R()*3);g.fillRect(-2,-1,3+KIT.R()*4,2);g.restore()}});
  [[-2.4,.5],[2.4,.9],[-1.6,-1.7],[1.9,-1.6],[0,2.0]].forEach(([x,z],i)=>Pl(d,1.7,1.7,conf,x,.01+i*.001,z,i,-P/2));
  [[-2.75,1.45,0],[2.6,.55,2],[-1.5,-1.9,4],[1.25,-1.65,1]].forEach(([x,z,i])=>{const h=N(d,.09,.24,mc(cols[i],.55),x,.09,z,12);h.rotation.z=P/2-.38;h.rotation.y=i*1.3});
  /* presentes e mesinhas nos cantos da frente */
  gift(d,.5,0x8a3ab0,-3.55,0,.95,.3);gift(d,.34,0xe8b42a,-3.52,.5,.95,-.4);gift(d,.3,0xd8304a,-3.05,0,1.35,.7);
  gift(d,.55,0x2a7ad8,3.55,0,.9,-.25);gift(d,.3,0x2aa86a,3.5,.55,.92,.5);
  const mz=group(d,-3.5,0,2.2);B(mz,.8,.05,.8,white,0,.78,0);C(mz,.05,.08,.76,wd,0,.39,0);C(mz,.26,.14,.2,mc(0xc8e0f0,.1,.5),0,.9,0,20);C(mz,.24,.24,.02,mc(0xc81a3a,.15),0,.985,0,20);for(let i=0;i<5;i++){const a=i*1.26;C(mz,.045,.035,.1,mc(cols[i],.35),Math.cos(a)*.33,.855,Math.sin(a)*.33,10)}
  const mz2=group(d,3.5,0,2.2);B(mz2,.8,.05,.8,white,0,.78,0);C(mz2,.05,.08,.76,wd,0,.39,0);[[.28,.16,0xf2c4d6],[.2,.14,0xfff0d0],[.13,.12,0xc6d8ff]].reduce((y,[r,h,c])=>{C(mz2,r,r,h,mc(c,.6),0,y+h/2,0,22);for(let i=0;i<10;i++)S(mz2,.026,white,Math.cos(i*.63)*r,y+h,Math.sin(i*.63)*r);return y+h},.805);
  DECO.bake(d);
  /* peças vivas */
  const hands=[.085,.05].map((w,i)=>{const g=DECO.group(sc,2.62,2.8,-2.94+i*.006);B(g,i?.018:.028,i?.19:.13,.008,dk,0,i?.08:.05,0);return g});
  const alarm=[-1,1].map(s=>{const m=emi(0x5a0a10,1),o=DECO.group(sc,s*3.9,2.98,-.5);DECO.S(o,.1,m,0,0,0,.7,1,1);const gl=glowSprite(0xff2a2a,1.3,0);gl.position.x=-s*.1;o.add(gl);DECO.B(o,.08,.05,.26,mGold,s*.02,-.11,0);return{m,gl}});
  return{hands,alarm};
})();

/* ================= O DONO ================= */
const DONO=(function(){
  const g=new THREE.Group(),suit=KIT.std(KIT.fur('suit','#8a7448'),{bumpScale:.035}),tan=KIT.std(KIT.fur('muz','#c4a878'),{bumpScale:.02}),bone_=mat(0xd8d0b4,{roughness:.4}),
    iron=mat(0x5a5e68,{roughness:.32,metalness:.9}),dark=mat(0x23232b,{roughness:.45,metalness:.75}),black=mat(0x050203,{roughness:.6}),red=mat(0x8a0f1c,{roughness:.5}),
    stuff=mat(0xd8d2c0,{roughness:1}),thread=mat(0x14090a,{roughness:.8}),wires=[0xc0202a,0x2060c0,0xc0a020].map(c=>mat(c,{roughness:.35}));
  const body=new THREE.Group();body.position.y=.95;g.add(body);
  /* carcaça rasgada: esfera com uma fenda na frente */
  const shell=M(new THREE.SphereGeometry(.56,40,28,Math.PI*.5+.55,TAU-1.1),suit);shell.material.side=THREE.DoubleSide;shell.scale.set(1.04,1.12,.9);shell.position.y=.55;body.add(shell);
  /* bordas do rasgo: fiapos de pelúcia e pontos soltos */
  for(const s of[-1,1])for(let i=0;i<13;i++){const y=.08+i*.078,k=Math.sqrt(Math.max(.05,1-Math.pow((y-.55)/.63,2))),a=s*.55,x=Math.sin(a)*.57*k,z=Math.cos(a)*.51*k;
    const f=cone(.035,.1+KIT.R()*.07,suit,5);f.position.set(x-s*.015,y,z);f.rotation.z=s*(1.35+KIT.R()*.5);body.add(f);
    if(i%3===1){const st=cyl(.006,.006,.11,thread,5);st.position.set(x+s*.04,y,z+.012);st.rotation.z=1.2*s;body.add(st)}}
  for(let i=0;i<8;i++){const v=cyl(.06,.06,.075,iron,12);body.add(at(v,0,.08+i*.135,-.03));body.add(at(cyl(.035,.035,.14,dark,8),0,.15+i*.135,-.03))}
  for(let i=0;i<5;i++){const r=M(new THREE.TorusGeometry(.33-i*.022,.024,8,28,Math.PI*1.35),bone_);r.rotation.set(Math.PI/2,0,-Math.PI*.175);r.position.set(0,.28+i*.145,.02);body.add(r)}
  for(let i=0;i<9;i++){const a=(i-4)*.055;body.add(KIT.tube([[a,.95,.05],[a*3,.6+(i%3)*.09,.3+(i%2)*.09],[a*2+(i%2?.1:-.1),.18,.22],[a,-.02,.08]],.011,wires[i%3],22,5))}
  for(let i=0;i<10;i++){const s=i%2?1:-1,y=.14+i*.09,k=Math.sqrt(Math.max(.05,1-Math.pow((y-.55)/.63,2)));body.add(at(KIT.ball(.03+KIT.R()*.035,stuff),s*(.26+KIT.R()*.04),y,.42*k))}
  const eng=new THREE.Group();eng.position.set(-.1,.3,.16);body.add(eng);for(const[x,r]of[[0,.085],[.14,.055]]){const t=M(new THREE.TorusGeometry(r,.018,6,14),mGold);eng.add(at(t,x,0,0));for(let i=0;i<8;i++){const a=i/8*TAU;eng.add(at(box(.028,.028,.03,mGold),x+Math.cos(a)*(r+.02),Math.sin(a)*(r+.02),0))}}
  const heart=at(sph(.085,emi(0xff5a20,2),16,12),0,.68,.17);body.add(heart);heart.add(glowSprite(0xff5a20,.65,.5));
  for(let i=0;i<3;i++){const r=M(new THREE.TorusGeometry(.11,.009,6,20),iron);r.rotation.set(i*1.05,i*.8,0);body.add(at(r,0,.68,.17))}
  /* gola, gravata e crachá */
  for(let i=0;i<20;i++){const a=i/20*TAU;body.add(at(KIT.ball(.07,tan,1,.55,.8),Math.cos(a)*.27,1.13,Math.sin(a)*.24))}
  const tag=at(cyl(.11,.11,.025,mGold,24),.37,.82,.34);tag.rotation.set(Math.PI/2,0,-.78);body.add(tag);body.add(at(KIT.ball(.05,red,1,1,.3),.38,.82,.355));
  body.add(at(KIT.ball(.34,suit,1.3,.62,.9),0,.02,0));
  for(const s of[-1,1])body.add(at(KIT.ball(.19,s<0?dark:suit,1,1,1),s*.55,.84,0));
  /* cabeça */
  const head=new THREE.Group();head.position.y=2.12;g.add(head);
  head.add(KIT.ball(.46,suit,1.07,.96,.93));
  head.add(at(KIT.ball(.22,tan,1.25,.82,.9),.02,-.11,.33));
  const sock=[-1,1].map(s=>{head.add(at(KIT.ball(.14,black,1,1.1,.5),s*.17,.09,.372));const rim=M(new THREE.TorusGeometry(.135,.028,8,28),s<0?iron:suit);rim.scale.y=1.1;head.add(at(rim,s*.17,.09,.425));
    const red_=KIT.eye(.038,0xff2010,4),wht=KIT.eye(.038,0xffe6b0,3);[red_,wht].forEach(e=>{e.position.set(s*.17,.09,.45);head.add(e)});wht.visible=false;
    const br=KIT.ball(.1,suit,1.55,.34,.6);br.position.set(s*.18,.265,.4);br.rotation.z=s*.32;head.add(br);
    for(let i=0;i<3;i++){const d=sph(.011,thread,6,5);head.add(at(d,s*(.11+i*.05),-.09-(i%2)*.035,.525))}return{red_,wht,br,s}});
  /* metade do rosto exposta: crânio de metal */
  head.add(at(KIT.ball(.2,bone_,.9,1.1,.55),-.24,-.04,.31));
  for(let i=0;i<6;i++)head.add(at(sph(.016,iron,8,6),-.42+i*.015,.17-i*.075,.31+Math.sin(i*.6)*.04));
  head.add(KIT.tube([[-.1,.4,.25],[-.2,.24,.4],[-.12,.16,.43],[-.33,.02,.4],[-.3,-.18,.34]],.007,thread,24,5));
  head.add(at(KIT.ball(.085,black,1.3,.85,.7),.01,-.04,.53));head.add(at(sph(.016,mGold,8,6),-.02,-.015,.59));
  head.add(KIT.tube([[.01,-.1,.54],[.01,-.17,.52]],.008,thread,4,5));
  const jaw=new THREE.Group();jaw.position.set(0,-.18,.12);head.add(jaw);
  jaw.add(at(KIT.ball(.3,tan,1.02,.36,.95),0,-.13,.1));head.add(at(KIT.ball(.24,black,1.1,.45,.8),0,-.23,.2));
  jaw.add(at(KIT.ball(.09,red,1.2,.3,1.6),0,-.05,.2));
  const up=new THREE.Group();head.add(up);KIT.teeth(up,11,.52,-.21,.43,.11,bone_,-1,.14);const dn=new THREE.Group();jaw.add(dn);KIT.teeth(dn,9,.44,-.04,.37,.1,bone_,1,.12);
  for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.34,.37,0);head.add(e);
    if(s>0){e.add(at(KIT.ball(.2,suit,1,1,.5),.04,.09,0));e.add(at(KIT.ball(.12,red,1,1,.35),.04,.09,.085))}
    else{e.add(at(cyl(.035,.035,.22,iron,10),-.04,.08,0));e.add(at(sph(.06,dark,10,8),-.04,.2,0));const arc=M(new THREE.TorusGeometry(.17,.035,8,20,Math.PI*.8),suit);arc.rotation.z=1.5;e.add(at(arc,-.04,.1,0));e.add(KIT.tube([[0,0,0],[-.14,.2,.05],[-.25,.05,.08]],.012,wires[0],14,5))}}
  const hat=new THREE.Group();hat.position.set(.09,.43,.02);hat.rotation.z=-.22;head.add(hat);hat.add(at(cone(.17,.48,KIT.std(KIT.patch('phat',['#1a5ab0','#e8b42a','#1a8a50'])),22),0,.24,0));hat.add(at(sph(.065,red,14,10),0,.5,0));
  const brim=M(new THREE.TorusGeometry(.17,.022,8,24),stuff);brim.rotation.x=Math.PI/2;hat.add(at(brim,0,.01,0));
  const arms=[-1,1].map(s=>({s,l:KIT.limb(g,.62,.62,s<0?.085:.1,suit,.11,s<0?{m2:iron,k2:.62,jm:dark}:{jm:dark}),h:(()=>{const h=new THREE.Group();g.add(h);
    h.add(at(cyl(.09,.075,.09,dark,14),0,.07,0));h.add(KIT.ball(.14,s<0?dark:suit,1,.95,.65));if(s>0)h.add(at(KIT.ball(.085,tan,1,1,.35),0,-.01,.075));
    for(let i=0;i<4;i++){const x=(i-1.5)*.07,a=cyl(.032,.026,.15,s<0?iron:suit,9);a.position.set(x*1.1,-.15,0);a.rotation.z=(i-1.5)*.14;h.add(a);h.add(at(sph(.03,dark,9,7),x*1.25,-.225,0));
      const f=cone(.025,.21,bone_,9);f.position.set(x*1.32,-.31,.045);f.rotation.set(Math.PI-.45,0,(i-1.5)*.14);h.add(f)}
    const th=cone(.03,.22,bone_,9);th.position.set(-s*.16,-.12,.05);th.rotation.set(Math.PI-.3,0,-s*1.0);h.add(th);return h})()}));
  const legs=[-1,1].map(s=>({s,l:KIT.limb(g,.52,.52,.125,suit,.12,{m2:iron,k2:.58,jm:dark}),f:(()=>{const f=new THREE.Group();g.add(f);f.add(KIT.ball(.17,suit,1.05,.62,1.45));
    for(let i=0;i<3;i++){f.add(at(KIT.ball(.065,tan,1,.75,1),(i-1)*.1,-.02,.21));const c=cone(.024,.11,bone_,8);c.rotation.x=Math.PI*.55;f.add(at(c,(i-1)*.1,-.035,.3))}
    f.add(at(cyl(.08,.1,.1,dark,14),0,.11,-.06));return f})()}));
  const A=V3(0,0,0),Tg=V3(0,0,0),Bd=V3(0,0,0);
  const m={group:g,head,kind:'dono',parts:{body,arms,legs,jaw,hat,heart},update(t,dt,p){
    p=p||{};const sc_=p.scare?1:0,w=p.walk||0,re=p.reach||0,sit=p.sit||0,calm=p.calm||0;
    body.position.y=.95-sit*.45+Math.abs(Math.sin(t*5))*.06*w+Math.sin(t*1.5)*.012;body.rotation.x=(p.lean||0)+sc_*.12;body.rotation.z=Math.sin(t*5)*.06*w;
    const bk=1+Math.sin(t*(calm?1.4:5))*.14;heart.scale.setScalar(bk);eng.children.forEach(c=>{c.rotation.z=t*(calm?.3:1.6)});
    head.position.y=2.12-sit*.45+(body.position.y-.95+sit*.45);head.position.z=(p.lean||0)*.5+sc_*.14;
    head.rotation.y=(p.look||0)+Math.sin(t*.8)*.12*(1-sc_);head.rotation.z=calm?.24:Math.sin(t*.55)*.14+(sc_?Math.sin(t*31)*.14:0);head.rotation.x=calm?.16:sc_*-.08;
    jaw.rotation.x=sc_?.7+Math.sin(t*39)*.12:(p.jaw||0)*.45+Math.max(0,Math.sin(t*2.1))*.04;
    sock.forEach(q=>{q.red_.visible=!calm;q.wht.visible=!!calm;q.br.rotation.z=calm?-q.s*.18:q.s*(.32+sc_*.25);q.red_.userData.s.material.opacity=.45+.3*Math.sin(t*7)+sc_*.3});
    arms.forEach(q=>{A.set(q.s*.55,body.position.y+.82,0);
      if(sc_)Tg.set(q.s*(.66+Math.sin(t*33)*.04),1.95+q.s*.06,.85);else if(calm)Tg.set(q.s*.26,.85,.55);
      else Tg.set(q.s*lerp(.8,.45,re),lerp(.72,1.7,re)+Math.sin(t*5+(q.s>0?0:Math.PI))*.16*w,lerp(.08,.85,re)+Math.sin(t*5+(q.s>0?Math.PI:0))*.22*w);
      Bd.set(q.s,-.2,-.5);q.l.set(A,Tg,Bd);q.h.position.copy(q.l.end)});
    legs.forEach(q=>{const u=t*5+(q.s>0?Math.PI:0);A.set(q.s*.24,body.position.y+.08,0);Tg.set(q.s*.28,.12+Math.max(0,Math.cos(u))*.18*w,Math.sin(u)*.32*w+sit*.6);Bd.set(q.s*.3,0,1);q.l.set(A,Tg,Bd);q.f.position.copy(q.l.end).add(Bd.set(0,0,.1))});
  }};
  m.update(0,0,{});return m;
})();
ALL_MODELS.push(DONO);DONO.group.visible=false;scene.add(DONO.group);
DEATH_TXT.dono='O Dono pegou você.';
JUMP_DEF.dono={m:()=>DONO,sfx:'scareB',dur:2,rise:.3,d0:3.4,d1:.9,hd0:2.6,hd1:1.4,sc:.8,hy:-.1,fy:-2.3,col:0xff3a2a,zoom:9,pose:()=>({scare:1})};
/* máscaras da vitrine */
function mask(kind){
  const g=new THREE.Group(),angry=kind==='angry',m=angry?mat(0xc0222a,{roughness:.35,emissive:0x300408}):mat(0xf6f0e4,{roughness:.3,emissive:0x2a2418}),k=mat(0x08040a,{roughness:.4});
  g.add(KIT.ball(.5,m,1,1.14,.34));
  [-1,1].forEach(s=>{const e=angry?KIT.ball(.11,k,1.15,.5,.3):M(new THREE.TorusGeometry(.09,.022,8,20,Math.PI),k);e.position.set(s*.18,.13,.18);if(angry)e.rotation.z=s*.4;g.add(e);
    const b=box(.27,.05,.04,k);b.position.set(s*.18,.29,.16);b.rotation.z=angry?s*.55:-s*.14;g.add(b);
    if(!angry)g.add(at(KIT.ball(.07,mat(0xff7a8a,{roughness:.6}),1,.7,.2),s*.3,-.04,.155))});
  const mo=M(new THREE.TorusGeometry(.22,.04,8,28,Math.PI),k);mo.rotation.z=angry?0:Math.PI;mo.position.set(0,angry?-.32:-.12,.17);g.add(mo);
  if(angry)KIT.teeth(g,7,.34,-.16,.19,.08,mWhite,-1);else KIT.teeth(g,8,.36,-.16,.19,.06,mWhite,-1,.02);
  /* enfeites: moldura rachada, fitas e olhos que brilham */
  const rim=M(new THREE.TorusGeometry(.5,.035,10,44),mGold);rim.scale.y=1.14;g.add(at(rim,0,0,.03));
  [-1,1].forEach(s=>{const pup=KIT.eye(.022,angry?0xffd23a:0xff3a2a,4);pup.position.set(s*.18,.125,.25);g.add(pup);
    g.add(KIT.tube([[s*.48,.1,0],[s*.66,-.15,.05],[s*.56,-.45,0],[s*.7,-.68,.04]],.018,mat(angry?0x3a0a0a:0x7a1430,{roughness:.4}),20,6))});
  g.add(KIT.tube([[.05,.56,.1],[.14,.4,.17],[.06,.3,.19],[.17,.17,.18]],.006,k,16,4));
  g.visible=false;sc.add(g);return g;
}
const MASK={smile:mask('smile'),angry:mask('angry')};
/* mãos mecânicas */
function makeHand(){
  const g=new THREE.Group(),glove=KIT.std(KIT.fur('suit','#8a7448')),bm=mat(0xd8d0b4,{roughness:.5});
  g.add(at(KIT.ball(.14,glove,1,.55,1.1),0,.14,0));{const wr=at(cyl(.075,.09,.14,mIron,10),0,.14,-.17);wr.rotation.x=Math.PI/2;g.add(wr)}
  for(let i=0;i<3;i++)g.add(KIT.tube([[(i-1)*.03,.15,-.22],[(i-1)*.07,.2,-.34],[(i-1)*.12,.02,-.42]],.008,mat([0xc0202a,0x2060c0,0xc0a020][i]),10,4));
  const e=KIT.eye(.026,0xff2010,4);e.position.set(0,.235,.02);g.add(e);
  const F=[0,1,2,3,4].map(i=>{const th=i===4,r=new THREE.Group();r.position.set(th?.13:(i-1.5)*.066,.14,th?0:.12);r.rotation.y=th?1.25:(i-1.5)*.2;g.add(r);
    const a=new THREE.Group();r.add(a);const s1=cyl(.026,.026,.14,bm,8);s1.rotation.x=Math.PI/2;a.add(at(s1,0,0,.07));a.add(sph(.033,mIron,8,6));
    const b=new THREE.Group();b.position.z=.14;a.add(b);b.add(sph(.03,mIron,8,6));const s2=cone(.026,.17,bm,8);s2.rotation.x=Math.PI/2;b.add(at(s2,0,0,.085));return{a,b}});
  g.visible=false;sc.add(g);return{g,F,anim(t,k){F.forEach((f,i)=>{const u=t*14+i*1.3;f.a.rotation.x=-.5-Math.max(0,Math.sin(u))*.45*k;f.b.rotation.x=1.15-Math.max(0,Math.sin(u+.9))*.35*k})}};
}
const HANDS=[0,1,2].map(makeHand);
const eyesA=[-1,1].map(s=>{const e=KIT.eye(.05,0xff2010,5);e.visible=false;sc.add(e);return e});

/* ================= estado ================= */
const V={};let P=null,hud=null,HH=null,HC=null,endT=0;
const hour=()=>Math.min(5,Math.floor(S.t/60));
const HINT={door:'Ele entrou pela porta. Segure a porta do lado das batidas até ele desistir.',hands:'As mãos chegaram. Toque duas vezes em cada uma antes que alcancem a mesa.',
  maskS:'A máscara sorria: feche os olhos e não acenda a lanterna.',maskA:'A máscara estava zangada: aponte a lanterna para ela.',candles:'No apagão, toque nas cinco velas antes que os olhos cheguem.'};
function reset(){
  Object.assign(V,{placed:0,given:0,next:6,last:'',eyes:false,lampOn:false,lampHold:0,msg:'',cp:false,yaw:0,yawT:0,ending:false,en:{doorL:1,doorR:1,hands:1,smile:1,angry:1,candles:1}});
  P=null;endT=0;
  ['L','R'].forEach(k=>{const d=doors[k];d.held=false;d.k=0;d.g.position.y=3.9});
  CANDLES.forEach(c=>{c.lit=true});HANDS.forEach(h=>{h.g.visible=false});MASK.smile.visible=MASK.angry.visible=false;eyesA.forEach(e=>{e.visible=false});
}
function start(type,side){
  side=side||(Math.random()<.5?'L':'R');V.last=type;const h=hour();
  P={type,side,t:0,state:'tell',held:0,hit:0,banged:0};
  if(type==='door'){P.state='walk';P.walkT=rand(3,3.8);P.W=Math.max(1.9,3-h*.22)}
  else if(type==='hands'){P.state='crawl';P.W=Math.max(6.5,9-h*.4);const n=h>=3?3:2;
    P.hands=HANDS.slice(0,n).map((q,i)=>{const s=(i+(side==='L'?0:1))%2?1:-1;q.g.visible=true;return{q,hp:2,x0:s*(camera.aspect<1?1.25-i*.12:2.6-i*.2),z0:i===2?-2.2:-.9+i*.5,fly:0,dead:false}});SFX.scratch();SFX.clank(0)}
  else if(type==='mask'){P.face=Math.random()<.5?'smile':'angry';P.W=Math.max(2.7,4.2-h*.25);P.state='show';SFX.knock();V.lampOn=false}
  else if(type==='candles'){P.state='dark';P.W=Math.max(6,9-h*.55);CANDLES.forEach(c=>{c.lit=false});SFX.breaker(0);SFX.glitch()}
}
function attack(hint){
  if(!P||P.dead)return;P.dead=true;V.eyes=false;DEATH_TXT.dono=HINT[hint];jumpscare('dono');
}
const done=(m)=>{P=null;V.next=[6,5.5,4.8,4.2,3.6,2.8][hour()]+Math.random()*2;if(m)toast(m,false,1800)};
function hold(side,v){if(S.mode!=='play')return;const d=doors[side];if(v&&!d.held){SFX.slam();S.shake=Math.max(S.shake,.2)}else if(!v&&d.held)SFX.clank(0);d.held=v;if(v){doors[side==='L'?'R':'L'].held=false;V.eyes=false}}
function closeEyes(v){V.eyes=v}
function lampT(){V.lampOn=!V.lampOn;V.lampHold=V.lampOn?4:0;SFX.click()}
function place(){
  if(V.placed>=V.given||S.mode!=='play'){SFX.miss();return}
  V.placed++;SFX.bell();flashScreen('rgba(255,220,140,.25)',120);
  toast('Fatia no lugar! '+V.placed+'/5',false,1800);
}
function hitHand(i){
  if(!P||P.type!=='hands')return;const h=P.hands[i];if(!h||h.dead)return;
  h.hp--;h.fly=.4;SFX.hit();S.shake=Math.max(S.shake,.15);
  if(h.hp<=0){h.dead=true;SFX.flinch(0)}
}
function light(i){
  const c=CANDLES[i];if(!P||P.type!=='candles'||c.lit)return;c.lit=true;SFX.click();tone(500+i*110,.3,{type:'triangle',v:.16});
  if(CANDLES.every(q=>q.lit))done('A luz voltou.');
}
const typeOn=t=>t==='door'?V.en.doorL||V.en.doorR:t==='mask'?V.en.smile||V.en.angry:V.en[t];
function spawn(t){
  let side;if(t==='door'&&!(V.en.doorL&&V.en.doorR))side=V.en.doorL?'L':'R';
  start(t,side);
  if(t==='mask'&&!(V.en.smile&&V.en.angry))P.face=V.en.smile?'smile':'angry';
}
function updThreat(dt){
  if(ADM.fzEn)return;
  if(!P){if(S.t<S.cfg.dur-7){V.next-=dt;if(V.next<=0){const h=hour();const all=(h<1?['door','hands']:h<2?['door','hands','mask']:['door','hands','mask','candles']).filter(typeOn);const pool=all.filter(x=>x!==V.last);const from=pool.length?pool:all;if(from.length)spawn(from[Math.floor(Math.random()*from.length)]);else V.next=3}}return}
  P.t+=dt;const sx=P.side==='L'?-1:1,d=doors[P.side];
  if(P.type==='door'){
    if(P.state==='walk'){if(Math.floor(P.t*2.4)!==P.step){P.step=Math.floor(P.t*2.4);SFX.step(sx*.9)}if(P.t>=P.walkT){P.state='at';P.t=0;SFX.knock()}}
    else if(P.state==='at'){
      if(d.held&&d.k>.7){P.held+=dt;P.open=Math.max(0,(P.open||0)-dt*.3);if(Math.floor(P.t*3.2)!==P.step){P.step=Math.floor(P.t*3.2);SFX.slam();S.shake=Math.max(S.shake,.22)}
        if(P.held>=2.6){P.state='leave';P.t=0;SFX.distant(sx)}}
      else{P.open=(P.open||0)+dt;if(P.open>=P.W){P.state='attack';P.t=0}}
    }else if(P.state==='leave'){if(P.t>1.1)done('Ele desistiu da porta.')}
    else if(P.state==='attack'){if(P.t>.4)attack('door')}
  }else if(P.type==='hands'){
    let alive=0;
    for(const h of P.hands){
      h.fly=Math.max(0,h.fly-dt);if(h.dead)continue;alive++;
      if(h.fly>0){P.t-=0}
    }
    if(!alive){done('As mãos fugiram.');return}
    if(P.t>=P.W){
      if(V.placed>0){V.placed--;V.given--;V.regive=8;SFX.miss();flashScreen('rgba(255,40,40,.35)',150);toast('Uma mão roubou uma fatia!',true,2600);done()}else attack('hands');
    }
  }else if(P.type==='mask'){
    const sm=P.face==='smile';
    if(P.state==='show'){
      if(sm){if(V.lampOn&&P.t>.5){P.state='attack';P.t=0}else if(V.eyes){P.held+=dt;if(P.held>=1.2){P.state='leave';P.t=0}}}
      else if(V.lampOn&&!V.eyes){P.held+=dt;if(P.held>=1){P.state='leave';P.t=0;V.lampOn=false;SFX.flinch(0)}}
      if(P.state==='show'&&P.t>=P.W){P.state='attack';P.t=0}
      if(Math.floor(P.t*1.6)!==P.step){P.step=Math.floor(P.t*1.6);SFX.beat()}
    }else if(P.state==='leave'){if(P.t>.8&&!V.eyes)done()}
    else if(P.state==='attack'){if(P.t>.35)attack(sm?'maskS':'maskA')}
  }else if(P.type==='candles'){
    if(Math.floor(P.t*(1+P.t/P.W*2))!==P.step){P.step=Math.floor(P.t*(1+P.t/P.W*2));SFX.beat()}
    if(P.t>=P.W)attack('candles');
  }
}

/* ================= poses ================= */
function poseAll(t,dt){
  const o=DONO.group;let vis=false;
  const put=(x,y,z,ry,p)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);DONO.update(t,dt,p);vis=true};
  if(V.ending){const u=ease(clamp(endT/2,0,1));put(0,0,lerp(-2.6,-1.2,u),0,{sit:u,calm:endT>1.2?1:0,walk:1-u})}
  else if(P&&P.type==='door'){
    const sx=P.side==='L'?-1:1,face=-sx*1.25;
    if(P.state==='walk'){const u=clamp(P.t/P.walkT,0,1);if(u>.55)put(sx*lerp(5.6,4.7,(u-.55)/.45),0,-.5,face,{walk:1,lean:.1})}
    else if(P.state==='at')put(sx*(doors[P.side].held?4.55:lerp(4.6,3.7,clamp((P.open||0)/P.W,0,1))),0,-.5,face,{reach:clamp((P.open||0)/P.W+.2,0,1),jaw:.4,lean:.15,look:Math.sin(t*3)*.3,knock:1});
    else if(P.state==='leave')put(sx*(4.6+P.t),0,-.5,-face,{walk:1});
    else if(P.state==='attack')put(sx*lerp(3.7,1.4,clamp(P.t/.4,0,1)),0,lerp(-.5,1,P.t/.4),face*.6,{reach:1,jaw:1,scare:1});
  }else if(P&&P.type==='candles'){put(0,0,lerp(-2.7,-.9,clamp(P.t/P.W,0,1)),0,{reach:clamp(P.t/P.W,0,1),jaw:.3,lean:.1})}
  o.visible=vis;
  /* máscara */
  for(const k in MASK){const m=MASK[k];m.visible=!!(P&&P.type==='mask'&&P.face===k);if(!m.visible)continue;
    let u=ease(clamp(P.t/.5,0,1)),y=lerp(.6,1.95,u),z=-3.35,s=1;
    if(P.state==='leave'){y=lerp(1.95,.4,clamp(P.t/.6,0,1))}
    if(P.state==='attack'){const a=clamp(P.t/.35,0,1);z=lerp(-3.35,1.5,a);s=1+a}
    if(P.state==='show'){z+=Math.min(.45,P.t/P.W*.45);y+=Math.sin(t*2)*.04}
    m.position.set(Math.sin(t*1.3)*.08,y,z);m.scale.setScalar(1.5*s*(1+(P.state==='show'?Math.sin(t*(k==='angry'?22:3))*.012:0)));m.rotation.z=Math.sin(t*(k==='angry'?17:1.1))*(k==='angry'?.05:.16)}
  /* mãos */
  HANDS.forEach((q,i)=>{const h=P&&P.type==='hands'&&P.hands[i];q.g.visible=!!(h&&!h.dead);if(!q.g.visible)return;
    const u=clamp(P.t/P.W,0,1),tx=(h.x0<0?-1:1)*(.3+i*.12),tz=.95-i*.12;
    let x=lerp(h.x0,tx,u),z=lerp(h.z0,tz,u),y=u<.8?0:lerp(0,.95,(u-.8)/.2);
    if(u<.8)y=Math.abs(Math.sin(t*9+i))*.05+(u>.6?0:0);
    y+=h.fly>0?Math.sin(h.fly/.4*Math.PI)*.35:0;
    /* sobe na mesa: antes da borda anda pelo chão, depois escala */
    if(u>=.55&&u<.8)y=lerp(0,.93,(u-.55)/.25);else if(u>=.8)y=.95;
    q.g.position.set(x,y,z);q.g.scale.setScalar(1.35);q.g.rotation.set(u>=.55&&u<.8?-.9:0,Math.atan2(tx-h.x0,tz-h.z0),h.fly*3);q.anim(t+i,h.fly>0?.2:1);h.pos=h.pos||V3(0,0,0);h.pos.set(x,y+.2,z)});
  /* olhos do apagão */
  eyesA.forEach(e=>{e.visible=false});
  CANDLES.forEach((c,i)=>{c.fl.visible=c.gl.visible=c.lit;if(c.lit){const f=1+Math.sin(t*17+i*3)*.12;c.fl.scale.set(f,1.9/f,f)}});
  SLICES.forEach((g,i)=>{g.visible=i<V.placed;g.userData.ghost.visible=i>=V.placed&&i<V.given});
}

/* ---------- HUD ---------- */
function buildHud(){
  if(hud)return;
  const st=document.createElement('style');
  st.textContent='.fnhud .lids{position:absolute;inset:0;background:#030105;opacity:0;pointer-events:none;transition:opacity .15s;z-index:1}.fnhud .lids.on{opacity:.985}.fnhud .ntop,.fnhud .nwarn,.fnhud .nbar{position:relative;z-index:2}.fnhud .nbar .btn{min-width:0;flex:1 1 30%;max-width:190px}@media (orientation:landscape){.fnhud .nbar{flex-wrap:nowrap;margin-right:132px;gap:6px}.fnhud .nbar .btn{flex:1 1 0;padding:0 4px;font-size:.78rem}.fnhud .nbar .btn.go{font-size:.86rem}}.fnhud .nbar .btn.ready{animation:hotp .5s infinite alternate;background:#ffd23f;color:#1a1008}';
  document.head.appendChild(st);
  hud=document.createElement('div');hud.className='sethud nhud fnhud';hud.hidden=true;
  hud.innerHTML='<div class="lids" id="fnLids"></div><div class="ntop"><span class="chip">Bolo <b id="fnC">0/5</b></span><span class="chip">Fatias na mão <b id="fnH">0</b></span></div><div class="nwarn" id="fnW"></div>'
  +'<div class="nbar"><button type="button" class="btn" id="fnL">◀ Segurar porta</button><button type="button" class="btn alt" id="fnE">Fechar os olhos</button><button type="button" class="btn" id="fnR">Segurar porta ▶</button><button type="button" class="btn" id="fnF">Lanterna (F)</button><button type="button" class="btn go" id="fnP">Colocar fatia (C)</button></div>';
  stage.appendChild(hud);
  KIT.hold($('fnL'),v=>hold('L',v));KIT.hold($('fnR'),v=>hold('R',v));KIT.hold($('fnE'),closeEyes);
  $('fnF').addEventListener('click',lampT);$('fnP').addEventListener('click',place);
  HH=KIT.hots(hud,3,'red','Bater na mão',hitHand);HC=KIT.hots(hud,5,'','Acender vela',light);
}
function syncHud(){
  $('fnC').textContent=V.placed+'/5';$('fnH').textContent=V.given-V.placed;
  $('fnP').classList.toggle('ready',V.given>V.placed);$('fnF').textContent=V.lampOn?'Apagar (F)':'Lanterna (F)';
  $('fnLids').classList.toggle('on',V.eyes);
  let w='';
  if(V.ending)w='Parabéns…';
  else if(P){const L=P.side==='L'?'ESQUERDA':'DIREITA';
    if(P.type==='door')w=P.state==='walk'?'Passos do lado '+(P.side==='L'?'esquerdo':'direito')+'…':P.state==='at'?(doors[P.side].held?'Segure!':'BATIDAS NA '+L+'!'):'';
    else if(P.type==='hands')w='As mãos querem o bolo! Toque nelas!';
    else if(P.type==='mask'&&P.state==='show')w=P.face==='smile'?'Ele SORRI. Feche os olhos!':'Ele está ZANGADO. Lanterna nele!';
    else if(P.type==='candles')w='Apagão! Acenda as velas!';
  }else if(S.t>=S.cfg.dur-7&&V.placed<5)w='Coloque todas as fatias para a festa acabar.';
  if($('fnW').textContent!==w)$('fnW').textContent=w;
  HH.forEach((b,i)=>{const h=P&&P.type==='hands'&&P.hands[i];if(h&&!h.dead&&h.pos)KIT.pin(b,h.pos);else b.hidden=true});
  HC.forEach((b,i)=>{if(P&&P.type==='candles'&&!CANDLES[i].lit)KIT.pin(b,CANDLES[i].p);else b.hidden=true});
}

/* ---------- painel de ADM ---------- */
const isAtk=id=>!!P&&(id==='doorL'||id==='doorR'?P.type==='door'&&P.side===id.slice(-1):id==='smile'||id==='angry'?P.type==='mask'&&P.face===id:P.type===id);
const admParty={
  title:'Noite 6 · A última festa',
  list:[['doorL','Porta esquerda','#ff3a2a'],['doorR','Porta direita','#ff3a2a'],['hands','Mãos','#c8a070'],['smile','Máscara sorrindo','#ffd23f'],['angry','Máscara zangada','#ff5a4a'],['candles','Apagão das velas','#4be8ff']],
  isOn:id=>!!V.en[id],
  reset:id=>{if(isAtk(id)){if(P.type==='candles')CANDLES.forEach(c=>{c.lit=true});done()}},
  setOn(id,on){V.en[id]=on?1:0;if(!on)this.reset(id)},
  call(id){V.en[id]=1;CANDLES.forEach(c=>{c.lit=true});P=null;V.lampOn=false;
    if(id==='doorL'||id==='doorR')start('door',id.slice(-1));
    else if(id==='smile'||id==='angry'){start('mask');P.face=id}
    else start(id)},
  status:id=>isAtk(id)?'atacando':'esperando',
  resume(){adopt(sc,DONO);P=null;V.next=5;V.eyes=V.lampOn=false;doors.L.held=doors.R.held=false;CANDLES.forEach(c=>{c.lit=true});HANDS.forEach(h=>{h.g.visible=false})},
  info:()=>'Bolo '+V.placed+'/5 · fatias na mão '+(V.given-V.placed),
  tools:[['slice','Dar uma fatia'],['cake','Completar o bolo'],['five','Ir para as 5 AM']],
  tool(id){
    if(id==='slice'){if(V.given>=5)return'As 5 fatias já saíram.';V.given++;return'Uma fatia na mão.'}
    if(id==='cake'){V.given=V.placed=5;return'Bolo completo. Falta chegar às 6 AM.'}
    S.t=S.cfg.checkpointAt;return'5 AM.'}
};

/* ---------- ciclo do cenário ---------- */
regSet('final',{
  scene:sc,adm:admParty,
  enter(n,cfg){
    buildHud();reset();camera.rotation.order='YXZ';
    ALL_MODELS.forEach(m=>{m.group.visible=false});adopt(sc,DONO);
    hud.hidden=false;$('nightLbl').textContent='Noite 6';
    toast(cfg.intro,false,4200);
    if(progress.checkpoint&&cfg.checkpointAt){S.t=cfg.checkpointAt;V.cp=true;V.placed=4;V.given=4;toast('Ponto de salvamento: você volta às 5 AM.',false,4200)}
  },
  exit(){if(hud){hud.hidden=true;HH.concat(HC).forEach(b=>{b.hidden=true})}camera.rotation.order='XYZ';V.eyes=false;doors.L.held=doors.R.held=false},
  update(dt){
    if(V.ending){endT+=dt;if(endT>4.5){V.ending=false;win();return}}
    else{
      if(!ADM.fzTime)S.t+=dt;
      if(!V.cp&&S.t>=S.cfg.checkpointAt){V.cp=true;progress.checkpoint=1;writeSave(progress);toast('Ponto de salvamento: 5 AM',false,3200)}
      if(V.regive>0){V.regive-=dt}
      const due=Math.min(5,hour()+1);
      if(V.given<due&&!(V.regive>0)){V.given++;SFX.hit();toast('Uma fatia apareceu. Coloque no bolo!',false,2400)}
      if(S.t>=S.cfg.dur){
        S.t=S.cfg.dur;
        if(V.placed>=5){V.ending=true;endT=0;P=null;V.eyes=false;V.lampOn=false;doors.L.held=doors.R.held=false;CANDLES.forEach(c=>{c.lit=true});HANDS.forEach(h=>{h.g.visible=false});SFX.bell();
          [523,523,587,523,698,659].forEach((f,i)=>tone(f,.55,{type:'triangle',v:.2,delay:.5+i*.45}))}
        else if(P)updThreat(dt);
      }else updThreat(dt);
      if(S.mode!=='play')return;
    }
    if(V.lampOn){V.lampHold-=dt;if(V.lampHold<=0)V.lampOn=false}
    for(const k in doors){const d=doors[k];d.k=lerp(d.k,d.held?1:0,1-Math.exp(-13*dt));d.g.position.y=lerp(3.9,1.37,d.k)+(P&&P.type==='door'&&P.side===k&&P.state==='at'&&d.held?Math.sin(time*46)*.025:0)}
    const dark=P&&P.type==='candles'?CANDLES.filter(c=>!c.lit).length/5:0;
    hemi.intensity=.6*(1-dark*.8);bulb.intensity=(Math.random()<.02?.5:.95)*(1-dark);candleL.intensity=1.1*(1-dark*.9)+Math.sin(time*13)*.06;
    hallL.forEach((l,i)=>{const on=P&&P.type==='door'&&(P.side==='L')===(i===0)&&P.state!=='leave';l.intensity=on?1.3+Math.sin(time*20)*.5:.6});
    fnDeco.alarm.forEach((q,i)=>{const on=P&&P.type==='door'&&(P.side==='L')===(i===0)&&P.state!=='leave',k=on&&Math.sin(time*11)>0;q.m.emissive.setHex&&q.m.emissive.setHex(k?0xff2a2a:0x5a0a10);q.m.emissiveIntensity=k?3:1;q.gl.material.opacity=k?.85:0});
    {const a=S.t/S.cfg.dur*Math.PI;fnDeco.hands[0].rotation.z=-a;fnDeco.hands[1].rotation.z=-a*12}
    lamp.intensity=V.lampOn?2.6:0;
    BAL.forEach(q=>{q.b.position.y=q.y+Math.sin(time*.7+q.p)*.07});
    poseAll(time,dt);syncHud();
  },
  view(dt){
    const want=doors.L.held?1:doors.R.held?-1:0,por=camera.aspect<1;
    V.yaw=lerp(V.yaw,want*(por?1.12:.5),1-Math.exp(-9*dt));
    camera.position.set(Math.sin(time*.8)*.006,1.72+Math.sin(time*1.5)*.005,por?3.2:2.6);
    camera.rotation.set(-.14-ptr.y*.14-(por?.02:0),V.yaw-ptr.x*.35,0);
  },
  key(e,k){
    if(k==='KeyQ'||k==='KeyA'||k==='ArrowLeft'){if(!e.repeat)hold('L',true);return true}
    if(k==='KeyE'||k==='KeyD'||k==='ArrowRight'){if(!e.repeat)hold('R',true);return true}
    if(k==='Space'){closeEyes(true);return true}
    if(k==='KeyF'){if(!e.repeat)lampT();return true}
    if(k==='KeyC'){if(!e.repeat)place();return true}
    return false;
  }
});
window.addEventListener('keyup',e=>{if(S.set!=='final')return;const k=e.code;if(k==='KeyQ'||k==='KeyA'||k==='ArrowLeft')hold('L',false);if(k==='KeyE'||k==='KeyD'||k==='ArrowRight')hold('R',false);if(k==='Space')closeEyes(false)});
if(window.__mod)Object.assign(window.__mod,{FIN:V,finScene:sc,DONO,finStart:start,FINA:{hold,closeEyes,lampT,place,hitHand,light,CANDLES,doors}});
Object.defineProperty(window.__mod||{},'finP',{get:()=>P,configurable:true});
})();
