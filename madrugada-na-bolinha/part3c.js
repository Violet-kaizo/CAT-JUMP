/* ---------- cenário mais rico: palco, salão, cozinha, corredor e escritório ---------- */
const PR=(o,x,y,z)=>{o.castShadow=false;scene.add(at(o,x,y,z));return o};      /* adereço sem sombra */
const PSH=(o,x,y,z)=>{scene.add(at(o,x,y,z));return o};                          /* adereço com sombra */
const beamM=(c,op)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const checkCloth=mat(0xffffff,{map:TEX.check,roughness:.9});
const gold=mat(0xe0b040,{roughness:.35,metalness:.7}),blk=mat(0x15161a,{roughness:.6,metalness:.4});
function decal(r,sx,sz,m,x,z,rot){const d=new THREE.Mesh(new THREE.CircleGeometry(r,14),m);d.rotation.x=-Math.PI/2;d.scale.set(sx,sz,1);d.rotation.z=rot||0;d.castShadow=false;d.position.set(x,.013,z);scene.add(d);return d}
function pixelTex(rows,fg,bg,w,h){
  return canvasTex(w||64,h||64,(g,W,H)=>{
    g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;
    const cw=W/rows[0].length,ch=H/rows.length;
    rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='#')g.fillRect(x*cw,y*ch,cw+.5,ch+.5)}));
    for(let y=0;y<H;y+=3){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,y,W,1)}
  },1,1);
}
function chalkTex(w,h,lines,title){
  return posterTex(w,h,(g,W,H)=>{
    g.fillStyle='#1f2a25';g.fillRect(0,0,W,H);
    const r=mulberry(5);for(let i=0;i<300;i++){g.fillStyle='rgba(255,255,255,'+(r()*.05)+')';g.fillRect(r()*W,r()*H,r()*40,1+r()*2)}
    g.fillStyle='#f3efe2';g.textAlign='center';g.font='bold '+Math.round(H*.16)+'px sans-serif';g.fillText(title,W/2,H*.2);
    g.textAlign='left';g.font=Math.round(H*.1)+'px sans-serif';
    lines.forEach((l,i)=>g.fillText(l,W*.08,H*.38+i*H*.14));
    g.strokeStyle='#8a5c34';g.lineWidth=14;g.strokeRect(0,0,W,H);
  });
}

/* ===== palco ===== */
(function(){
  const wood=mat(0x7a2e2a,{roughness:.6});
  PSH(box(2.6,.17,.5,wood),-60,.085,-1.55);
  PSH(box(2.6,.34,.3,wood),-60,.17,-1.85);
  /* refletores com feixes de luz falsos */
  [0xff6a5a,0xffd35a,0x7ad0ff,0xb08aff,0x6aeaa0,0xff9ad0].forEach((c,i)=>{
    const x=-64.2+i*1.7;
    const can=cyl(.12,.1,.3,blk,12);can.rotation.x=.45;PR(can,x,3.2,-2.7);
    PR(cyl(.1,.1,.02,emi(c,2),12),x,3.08,-2.83).rotation.x=.45;
    const bm=cone(.85,2.6,beamM(c,.05),18);bm.rotation.x=.12;PR(bm,x,1.85,-3.1);
  });
  /* cortinas dobradas e borlas */
  for(const cx of [-65.3,-54.7]){
    for(let k=0;k<5;k++)PR(cyl(.075,.085,3.25,mat(k%2?0x6e1420:0x8f1c28,{roughness:.9}),10),cx-.44+k*.22,1.75,-4.02);
    PR(sph(.09,gold,8,6),cx,1.3,-3.95);PR(cone(.07,.28,gold,8),cx,1.1,-3.95).rotation.x=Math.PI;
  }
  /* caixas de som, microfones e bateria */
  for(const sx of [-65.5,-54.5]){
    PSH(box(.7,1.1,.6,blk),sx,1.05,-3.0);
    for(const dy of [.22,-.22])PR(faceRot(cyl(.2,.2,.05,mat(0x2c2f36,{roughness:.5}),16),'z'),sx,1.05+dy,-2.69);
    PR(faceRot(cyl(.05,.05,.04,MAT.steel,10),'z'),sx,1.45,-2.69);
  }
  [-61.8,-60,-58.2].forEach((x,i)=>{
    PR(cyl(.15,.15,.02,MAT.metal,12),x,.51,-2.55);
    PR(cyl(.012,.012,1.3,MAT.metal,6),x,1.15,-2.55);
    const m=sph(.045,MAT.steel,8,6);PR(m,x,1.82,-2.5);
    const cap=cyl(.025,.03,.1,MAT.black,8);cap.rotation.x=1.0;PR(cap,x,1.79,-2.47);
  });
  const dr=mat(0xb02a34,{roughness:.4});
  PSH(faceRot(cyl(.36,.36,.42,dr,18),'z'),-56.6,.86,-4.0);
  [-.3,.3].forEach(dx=>PSH(cyl(.17,.17,.18,dr,14),-56.6+dx,1.35,-4.1));
  PR(cyl(.2,.2,.012,gold,14),-57.4,1.55,-3.8).rotation.z=.15;
  PR(cyl(.012,.012,1.1,MAT.metal,5),-57.4,1.0,-3.8);
  PR(cyl(.22,.22,.012,gold,14),-55.7,1.5,-3.8).rotation.z=-.15;
  PR(cyl(.012,.012,1.0,MAT.metal,5),-55.7,1.0,-3.8);
  PR(cyl(.16,.16,.05,mat(0x2a2a30),12),-56.6,.8,-3.2);
  /* letreiro de estrelas */
  for(let i=0;i<5;i++){const s=cyl(.2,.2,.03,emi(0xffd36a,1.3),5);s.rotation.x=Math.PI/2;s.rotation.z=i*.3;PR(s,-63+i*1.5+(i%2?.2:0),(i%2?3.0:2.6),-4.86)}
  /* tapete redondo em frente ao palco */
  const rug=new THREE.Mesh(new THREE.CircleGeometry(3.1,40),mat(0xffffff,{roughness:1,map:canvasTex(256,256,(g,w,h)=>{
    g.fillStyle='#2a1a48';g.fillRect(0,0,w,h);
    for(let i=7;i>0;i--){g.fillStyle=i%2?'#4a2a7a':'#e8493b';g.beginPath();g.arc(w/2,h/2,i*17,0,TAU);g.fill()}
    g.fillStyle='#ffd36a';for(let k=0;k<10;k++){const a=k/10*TAU;g.beginPath();g.arc(w/2+Math.cos(a)*90,h/2+Math.sin(a)*90,7,0,TAU);g.fill()}
    speckle(g,w,h,500,.25);
  },1,1)}));
  rug.rotation.x=-Math.PI/2;rug.position.set(-60,.011,0.4);rug.receiveShadow=true;scene.add(rug);
})();

/* ===== salão ===== */
(function(){
  const r=mulberry(31),cc=[0xe8493b,0xf7c948,0x3a8fd6,0x4fbf8a,0xb08aff];
  for(let i=0;i<(LOW?18:46);i++){
    const c=box(.07,.004,.04,mat(cc[i%5],{roughness:.6}));c.rotation.y=r()*3;PR(c,-66+r()*12,.016,-1.6+r()*6.2);
  }
  /* toalhas xadrez, bolo e pratos nas mesas */
  [[-64,1.2],[-56,1.2],[-62,3.4],[-58,3.4]].forEach((p,i)=>{
    PR(cyl(.82,.8,.02,checkCloth,22),p[0],.8,p[1]);
    if(i===0){
      PR(cyl(.24,.24,.04,MAT.white,16),p[0],.83,p[1]);
      PR(cyl(.2,.2,.12,mat(0xf7d9a8,{roughness:.6}),16),p[0],.9,p[1]);
      PR(cyl(.15,.15,.1,mat(0xf0a0b8,{roughness:.6}),16),p[0],1.0,p[1]);
      for(let k=0;k<3;k++){PR(cyl(.008,.008,.07,MAT.white,5),p[0]-.06+k*.06,1.09,p[1]);PR(glowSprite(0xffb347,.12,.9),p[0]-.06+k*.06,1.14,p[1])}
    }else{
      for(let k=0;k<3;k++){const a=k*2.1+i;PR(cyl(.11,.11,.012,MAT.white,12),p[0]+Math.cos(a)*.42,.815,p[1]+Math.sin(a)*.42);PR(cyl(.04,.032,.08,mat(cc[(k+i)%5],{roughness:.4}),8),p[0]+Math.cos(a)*.4,.86,p[1]+Math.sin(a)*.4+.14)}
    }
  });
  /* fliperamas ao longo da parede oeste */
  const inv=['..#.....#..','...#...#...','..#######..','.##.###.##.','###########','#.#######.#','#.#.....#.#','...##.##...'];
  function arcade(x,z,ry,c,fg){
    const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
    g.add(at(box(.8,1.75,.7,mat(c,{roughness:.55})),0,.875,0));
    g.add(at(box(.82,.1,.5,mat(0x14151a,{roughness:.5})),0,.95,.38));
    g.add(at(cyl(.015,.015,.14,MAT.steel,6),-.15,1.04,.4));g.add(at(sph(.03,redM(),8,6),-.15,1.12,.4));
    [.05,.16,.27].forEach((bx,i)=>g.add(at(NS(cyl(.03,.03,.02,emi([0xff4a3a,0xffd23f,0x4aa8ff][i],1.2),8)),bx,1.0,.42)));
    const sc=mat(0x000000,{map:pixelTex(inv,fg,'#06100c'),emissive:0xffffff,emissiveIntensity:1});sc.emissiveMap=sc.map;
    const s=plane(.62,.46,sc);s.rotation.x=-.18;g.add(at(s,0,1.35,.355));
    g.add(at(box(.8,.2,.12,emi(0xff8ad0,.9)),0,1.68,.32));
    const gs=glowSprite(c===0x6a2a8a?0xd08aff:0x6aa8ff,1.7,.35);g.add(at(gs,0,1.3,.9));
    g.traverse(o=>{if(o.isMesh)o.castShadow=false});
  }
  const redM=()=>mat(0xd83a3a,{roughness:.4});
  arcade(-66.45,-1.2,Math.PI/2,0x1e2a5a,'#7dff9a');
  arcade(-66.45,.2,Math.PI/2,0x6a2a8a,'#ffe27a');
  /* guirlanda de bandeirinhas e luminárias */
  for(let i=0;i<15;i++){
    const f=box(.2,.24,.01,mat(cc[i%5],{roughness:.7}));f.rotation.z=(i%2?.1:-.1);PR(f,-66+i*.86,3.3-Math.sin(i/14*Math.PI)*.35,-1.9);
  }
  PR(cyl(.004,.004,12.4,MAT.black,4),-60,3.38,-1.9).rotation.z=Math.PI/2;
  for(let i=0;i<4;i++)PR(box(1.2,.05,.25,emi(0xe9f6ff,.9)),-64.5+i*3,3.57,.4+(i%2)*2);
  /* placa de fundação e desenhos de criança */
  posterMesh(posterTex(384,224,(g,w,h)=>{
    g.fillStyle='#2a1d12';g.fillRect(0,0,w,h);g.strokeStyle='#d6a640';g.lineWidth=8;g.strokeRect(10,10,w-20,h-20);
    g.fillStyle='#e6c26a';g.textAlign='center';g.font='bold 34px sans-serif';g.fillText('PIZZARIA BOLINHA',w/2,70);
    g.font='22px sans-serif';g.fillText('desde 1984',w/2,108);g.font='italic 18px sans-serif';g.fillText('"Aqui todo dia é festa!"',w/2,160);
    g.fillText('Osvaldo Bolinha, fundador',w/2,190);
  }),1.3,.76,-66.97,2.2,3.2,Math.PI/2);
  posterMesh(crayon((g)=>{blobFill(g,'#4fbf8a',128,170,70,56);scribble(g,'#222',[[80,140],[128,128],[176,140]],5);scribble(g,'#e33',[[60,250],[200,250]],7)}),.46,.58,-66.97,1.5,2.0,Math.PI/2);
  posterMesh(crayon((g)=>{scribble(g,'#3a8fd6',[[40,240],[90,90],[130,200],[170,90],[216,240]],8);blobFill(g,'#ffd23f',128,60,26,26)}),.46,.58,-66.97,1.5,-2.6,Math.PI/2);
  /* prateleira de peças reserva */
  const sh=new THREE.Group();sh.position.set(-53.3,0,3.1);sh.rotation.y=-Math.PI/2;scene.add(sh);
  [1.0,1.65].forEach(y=>sh.add(at(box(.4,.05,2.3,MAT.wood),0,y,0)));
  [-1.1,1.1].forEach(z=>sh.add(at(box(.05,1.7,.05,MAT.metal),0,.85,z)));
  for(let i=0;i<5;i++){
    const hd=new THREE.Group();hd.position.set(.0,1.68+.16,-.85+i*.42);sh.add(hd);
    hd.add(sph(.15,mat([0xe9e4d6,0xc7c2d6,0xb7d3b0,0xe9c9c9,0xd9d9d9][i],{roughness:.6}),12,10));
    [-.06,.06].forEach(x=>hd.add(at(NS(sph(.04,MAT.black,8,6)),x,.02,.12)));
    hd.add(at(NS(box(.1,.012,.012,MAT.black)),0,-.07,.14));
    if(i%2===0)hd.add(at(cone(.06,.14,mat(0xe8493b,{roughness:.5}),8),0,.2,0));
    hd.rotation.y=(i-2)*.25;
  }
  for(let i=0;i<4;i++){const a=cyl(.04,.035,.5,mat(0x8f95a3,{roughness:.3,metalness:.8}),8);a.rotation.z=Math.PI/2;a.rotation.y=i*.3;sh.add(at(a,0,1.05,-.8+i*.5))}
  gear(sh,0,1.1,.7,.11,9,MAT.metal,'y');
  posterMesh(posterTex(256,64,(g,w,h)=>{g.fillStyle='#e8d9a0';g.fillRect(0,0,w,h);g.fillStyle='#a31d1d';g.font='bold 30px sans-serif';g.textAlign='center';g.fillText('PEÇAS RESERVA',w/2,42)}),.9,.22,-53.02,2.45,3.1,-Math.PI/2);
})();

/* ===== cozinha ===== */
(function(){
  const steel=mat(0x9aa3a8,{roughness:.35,metalness:.8});
  /* panelas no fogão, queijos e utensílios */
  [[-63.05,26.3],[-62.35,26.6]].forEach((p,i)=>{
    PSH(cyl(.17,.15,.2,mat(0x6a7278,{roughness:.4,metalness:.8}),16),p[0],1.03,p[1]);
    PR(cyl(.175,.175,.02,steel,16),p[0],1.14,p[1]);
    if(i)PR(box(.3,.02,.04,MAT.black),p[0]+.27,1.1,p[1]);
  });
  PR(cyl(.11,.11,.015,mat(0x3a3d44,{roughness:.4,metalness:.7}),14),-61.1,.96,26.4);
  for(let k=0;k<3;k++)PR(cyl(.3-k*.02,.3-k*.02,.1,mat(0xf1c33c,{roughness:.55}),18),-60.4,.99+k*.1,30.5).rotation.y=k;
  PR(cone(.2,.1,mat(0xf1c33c,{roughness:.55}),3),-60.0,1.0,30.9);
  PR(sph(.22,steel,14,8),-59.4,1.05,30.4).scale.set(1,.55,1);
  PR(cyl(.02,.02,.4,MAT.wood,6),-59.4,.97,30.9).rotation.z=Math.PI/2;
  PR(box(.5,.03,.32,MAT.wood),-60.8,.95,30.8);
  decal(.8,1.2,.7,mat(0xffffff,{transparent:true,opacity:.35,roughness:1,depthWrite:false}),-60,30.6,0).position.y=.955;
  /* touca reserva penduradas na parede + cardápio */
  for(let i=0;i<3;i++){
    const hk=new THREE.Group();hk.position.set(-63.86,1.85,29.2+i*.55);hk.rotation.y=Math.PI/2;scene.add(hk);
    const pg=NS(cyl(.015,.015,.1,MAT.steel,6));pg.rotation.x=Math.PI/2;hk.add(at(pg,0,0,.05));
    const hatm=mat(0xffffff,{map:TEX.hat,roughness:.9});
    hk.add(at(cyl(.13,.115,.16,hatm,14),0,-.1,.12));
    const pf=sph(.15,hatm,12,8);pf.scale.set(1,.6,1);hk.add(at(pf,0,.04,.12));
    hk.traverse(o=>{if(o.isMesh)o.castShadow=false});
  }
  posterMesh(chalkTex(384,256,['Pizza de queijo','Pizza de calabresa','Suco de uva','Hoje: festa às 4!'],'CARDÁPIO'),1.4,.93,-63.88,1.7,31.8,Math.PI/2);
  /* prateleiras com latas e sacos */
  [1.0,1.7].forEach(y=>PSH(box(3.2,.05,.4,MAT.wood),-60,y,33.75));
  const rr=mulberry(3);
  for(let i=0;i<9;i++)PR(cyl(.07,.07,.16,mat([0xb02a34,0xe0b040,0x4fbf8a][i%3],{roughness:.5}),10),-61.4+i*.33,1.1,33.75);
  for(let i=0;i<4;i++)PR(box(.28,.3,.2,mat(0xe6e1d2,{roughness:.9})),-61.2+i*.42,1.88,33.75);
  /* geladeira de câmara fria + relógio parado */
  PSH(box(.12,2.1,1.0,steel),-63.9,1.05,27.8);
  PR(box(.06,.5,.06,MAT.black),-63.8,1.0,27.4);
  PR(plane(.35,.5,emi(0xbfe8ff,.5)),-63.83,1.6,27.8).rotation.y=Math.PI/2;
  posterMesh(posterTex(128,128,(g,w,h)=>{
    g.fillStyle='#e9e4d6';g.fillRect(0,0,w,h);g.strokeStyle='#222';g.lineWidth=7;g.beginPath();g.arc(64,64,56,0,TAU);g.stroke();
    g.lineWidth=3;for(let i=0;i<12;i++){const a=i/12*TAU;g.beginPath();g.moveTo(64+Math.sin(a)*46,64-Math.cos(a)*46);g.lineTo(64+Math.sin(a)*54,64-Math.cos(a)*54);g.stroke()}
    g.lineWidth=6;g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.sin(TAU*3.25/12)*28,64-Math.cos(TAU*3.25/12)*28);g.stroke();
    g.lineWidth=4;g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.sin(TAU*.25)*44,64-Math.cos(TAU*.25)*44);g.stroke();
  }),.5,.5,-58.2,2.55,34.08,Math.PI);
  /* chão: gordura, poça, ralo e caixas de pizza */
  const grease=mat(0x1a1208,{transparent:true,opacity:.4,roughness:1,depthWrite:false});
  decal(.7,1,.6,grease,-60.8,28.2,.4);decal(.5,1,.8,grease,-58.2,30.0,1.2);decal(.9,1.2,.5,grease,-62.4,31.8,2.1);
  decal(.55,1,.65,mat(0x0a1420,{transparent:true,opacity:.65,roughness:.05,metalness:.6,depthWrite:false}),-58.8,27.9,.3);
  PR(box(.5,.01,.5,MAT.dark),-60,.012,29.0);
  for(let k=0;k<3;k++)PSH(box(.4,.06,.4,mat(0xd8c9a0,{roughness:.9})),-57.9,.1+k*.06,29.6).rotation.y=k*.3;
  const spl=mat(0xe8e4d2,{roughness:.9});
  for(let i=0;i<3;i++)PR(box(.16,.4,.02,spl),-57.4+i*.01,.2,30.6+i*.0).rotation.z=.3;
})();

/* ===== corredor ===== */
(function(){
  const stripe=mat(0x2f5a58,{roughness:.8});
  PR(box(6.8,.9,.03,stripe),-6.6,.45,-2.18);PR(box(6.8,.9,.03,stripe),-6.6,.45,.18);
  PR(box(6.8,.05,.05,MAT.wood),-6.6,.92,-2.16);PR(box(6.8,.05,.05,MAT.wood),-6.6,.92,.16);
  [-1.95,-.05].forEach(z=>{
    PR(cyl(.06,.06,6.6,mat(0x6a7278,{roughness:.5,metalness:.7}),10),-6.6,2.78,z).rotation.z=Math.PI/2;
    for(let k=0;k<4;k++)PR(cyl(.075,.075,.06,MAT.metal,10),-9+k*1.8,2.78,z).rotation.z=Math.PI/2;
  });
  const vw=M(new THREE.TorusGeometry(.11,.014,6,16),redMat(),false);vw.position.set(-5.2,2.55,-2.15);scene.add(vw);
  function redMat(){return mat(0xb02a34,{roughness:.5})}
  PSH(cyl(.08,.08,.42,redMat(),12),-7.4,1.1,-2.1);PR(sph(.08,redMat(),10,6),-7.4,1.34,-2.1);PR(box(.2,.05,.03,MAT.black),-7.4,1.5,-2.1);
  PR(box(.3,.4,.04,mat(0xf5f0e0,{roughness:.8})),-7.4,1.9,-2.17);
  /* pegadas do Jorjão em direção à porta */
  const mud=mat(0x1c2a1c,{transparent:true,opacity:.55,roughness:1,depthWrite:false});
  for(let i=0;i<9;i++){
    const z=-1.0+(i%2?.3:-.3),x=-9.5+i*.78,rot=i%2?.1:-.1;
    decal(.13,1,1.5,mud,x,z,rot);
    for(let k=-1;k<=1;k++)decal(.04,1,1.4,mud,x+.22,z+k*.09,rot);
  }
  /* caixas empilhadas no fundo e papéis */
  PSH(box(.7,.5,.6,mat(0xb18b52,{roughness:.9})),-9.4,.25,-.4).rotation.y=.2;
  PSH(box(.55,.4,.5,mat(0xa27c46,{roughness:.9})),-9.35,.7,-.42).rotation.y=-.2;
  const rp=mulberry(8);
  for(let i=0;i<6;i++)PR(box(.2,.004,.28,mat(0xf0ecd8,{roughness:.9})),-8.5+rp()*5,.016,-1.8+rp()*1.6).rotation.y=rp()*3;
  PR(plane(.62,.46,mat(0x232a30,{roughness:.9})),-4.2,1.55,.185).rotation.y=Math.PI;
  posterMesh(posterTex(256,160,(g,w,h)=>{g.fillStyle='#1d3f3d';g.fillRect(0,0,w,h);g.fillStyle='#f3efe2';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText('BANHEIROS',w/2,50);g.fillText('→ SALÃO',w/2,100);g.font='16px sans-serif';g.fillText('Cozinha: só funcionários',w/2,138)}),.62,.4,-4.2,1.55,.18,Math.PI);
})();

/* ===== escritório ===== */
(function(){
  /* calendário e estante */
  posterMesh(posterTex(192,256,(g,w,h)=>{
    g.fillStyle='#f4efe2';g.fillRect(0,0,w,h);g.fillStyle='#a31d1d';g.fillRect(0,0,w,46);
    g.fillStyle='#fff';g.font='bold 24px sans-serif';g.textAlign='center';g.fillText('1993',w/2,32);
    g.fillStyle='#222';g.font='14px sans-serif';g.textAlign='center';
    for(let d=0;d<30;d++){const x=22+(d%7)*24,y=76+Math.floor(d/7)*30;g.fillText(String(d+1),x,y)}
    g.strokeStyle='#a31d1d';g.lineWidth=2.5;
    for(let d=0;d<26;d++){const x=22+(d%7)*24,y=76+Math.floor(d/7)*30;g.beginPath();g.moveTo(x-9,y-14);g.lineTo(x+9,y+3);g.moveTo(x+9,y-14);g.lineTo(x-9,y+3);g.stroke()}
    g.beginPath();g.arc(22+(26%7)*24,76+Math.floor(26/7)*30-6,13,0,TAU);g.stroke();
    g.fillStyle='#a31d1d';g.font='bold 20px sans-serif';g.fillText('?',w-24,h-16);
  }),.5,.66,-2.98,1.6,.8,Math.PI/2);
  const sh=new THREE.Group();sh.position.set(2.82,0,1.45);sh.rotation.y=-Math.PI/2;scene.add(sh);
  sh.add(at(box(.34,.05,1.3,MAT.wood),0,1.25,0));sh.add(at(box(.34,.05,1.3,MAT.wood),0,.95,0));
  for(let i=0;i<5;i++)sh.add(at(NS(box(.05,.26,.2,mat([0x3a6fc2,0xb02a34,0x3a9a5a,0xd8b028,0x6a4a9a][i],{roughness:.7}))),0,1.4,-.5+i*.07));
  /* bonecos de pelúcia: Queijinho e Jorjão */
  const q=new THREE.Group();q.position.set(0,1.37,.2);sh.add(q);
  const gf=mat(0xb9b3c9,{roughness:.9});
  q.add(sph(.09,gf,10,8));q.add(at(sph(.06,gf,10,8),0,.1,.06));
  [-1,1].forEach(s=>{const e=cyl(.05,.05,.01,mat(0xf2a0b8,{roughness:.8}),10);e.rotation.x=Math.PI/2;q.add(at(e,s*.05,.17,.04));q.add(at(NS(sph(.01,MAT.black,5,4)),s*.025,.12,.11))});
  q.add(at(cone(.04,.09,mat(0xf2c744,{roughness:.6}),8),0,.2,.06));
  const jg=new THREE.Group();jg.position.set(0,1.38,-.1);sh.add(jg);
  const gm=mat(0x3f9a4f,{roughness:.9});
  jg.add(sph(.1,gm,10,8));jg.add(at(box(.07,.06,.14,gm),0,.08,.1));jg.add(at(cyl(.06,.055,.08,MAT.white,10),0,.2,.02));
  [-1,1].forEach(s=>jg.add(at(NS(sph(.014,MAT.black,5,4)),s*.03,.13,.07)));
  sh.traverse(o=>{if(o.isMesh)o.castShadow=false});
  /* mesa: caneca, porta-retrato, papéis, gravador */
  PR(cyl(.045,.04,.09,mat(0xe8493b,{roughness:.5}),12),-1.0,.86,-.2);
  PR(glowSprite(0xdde6ee,.18,.18),-1.0,.98,-.2);
  const pf=box(.16,.2,.015,mat(0xffffff,{map:posterTex(96,128,(g,w,h)=>{
    g.fillStyle='#caa86a';g.fillRect(0,0,w,h);g.fillStyle='#3a2a1c';
    for(let i=0;i<6;i++){g.beginPath();g.arc(14+i*14,86,7,0,TAU);g.fill();g.fillRect(8+i*14,92,12,26)}
    g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,w,10);
  }),roughness:.6}));pf.rotation.x=-.2;PR(pf,1.1,.9,-.7);
  PR(box(.22,.012,.3,mat(0xefe9d4,{roughness:.9})),-.9,.82,-.05).rotation.y=.2;
  PR(box(.2,.012,.28,mat(0xe6e0cb,{roughness:.9})),-.82,.832,-.1).rotation.y=-.1;
  PR(box(.26,.06,.16,mat(0x2a2d33,{roughness:.5,metalness:.5})),.5,.84,-.5);
  [-.07,.07].forEach(x=>PR(faceRot(cyl(.032,.032,.01,MAT.steel,10),'y'),.5+x,.875,-.5));
  [[.0,.9],[-.35,.62]].forEach(p=>{const n=box(.07,.07,.002,mat(0xf6f08a,{roughness:.8}));n.rotation.z=p[0]*2;PR(n,-.45+p[0],p[1]+.0,-.3)});
  const sp=mulberry(15);
  for(let i=0;i<5;i++)PR(box(.22,.003,.3,mat(0xf0ecd8,{roughness:.9})),-1.3+sp()*2.6,.013,.2+sp()*1.6).rotation.y=sp()*3;
  /* canos no teto, cabo solto e teia de aranha */
  PR(cyl(.05,.05,5.8,mat(0x5d6068,{roughness:.5,metalness:.7}),10),0,2.88,1.7).rotation.z=Math.PI/2;
  PR(cyl(.05,.05,4.6,mat(0x5d6068,{roughness:.5,metalness:.7}),10),-2.6,2.88,0).rotation.x=Math.PI/2;
  cable(scene,[[1.6,2.88,1.7],[1.65,2.5,1.72],[1.55,2.2,1.65]],.012,mat(0x111,{roughness:.6}));
  PR(sph(.025,emi(0xff3b3b,1.5),6,5),1.55,2.16,1.65);
})();
